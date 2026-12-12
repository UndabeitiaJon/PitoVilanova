// web/src/lib/auth.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { pool } from "@/lib/db";
import type { RowDataPacket } from "mysql2";

export const COOKIE = "sid";
const DURACION_DIAS = 14;

export type Usuario = { id: number; nombre: string; rol: "admin" | "usuario" };

// ---------------------------------------------------------------- contraseñas
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_LARGO = 64;

function derivar(password: string, sal: Buffer, n: number, r: number, p: number, largo: number) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, sal, largo, { N: n, r, p }, (err, clave) =>
      err ? reject(err) : resolve(clave)
    );
  });
}

/** Mismo formato que crear_usuario.py: scrypt$N$r$p$salHex$hashHex */
export async function hashPassword(password: string): Promise<string> {
  const sal = randomBytes(16);
  const clave = await derivar(password, sal, SCRYPT_N, SCRYPT_R, SCRYPT_P, SCRYPT_LARGO);
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${sal.toString("hex")}$${clave.toString("hex")}`;
}

// Se verifica contra este hash cuando el usuario no existe, para que el
// tiempo de respuesta no delate qué nombres de usuario son válidos.
export const HASH_FALSO = `scrypt$16384$8$1$${"00".repeat(16)}$${"00".repeat(64)}`;

export async function verificarPassword(password: string, guardado: string): Promise<boolean> {
  const partes = guardado.split("$");
  if (partes.length !== 6 || partes[0] !== "scrypt") return false;
  const [, n, r, p, salHex, hashHex] = partes;
  const esperado = Buffer.from(hashHex, "hex");
  const calculado = await derivar(
    password,
    Buffer.from(salHex, "hex"),
    Number(n),
    Number(r),
    Number(p),
    esperado.length
  );
  return timingSafeEqual(calculado, esperado);
}

// ---------------------------------------------------------------- límites en memoria
// Se reinician al reiniciar el servidor. Suficiente para uso personal.
type Intentos = { fallos: number; bloqueadoHasta: number };
type Cubo = { n: number; reinicio: number };
const global_ = globalThis as unknown as {
  intentosLogin?: Map<string, Intentos>;
  intentosRegistro?: Map<string, Cubo>;
};
const intentos = (global_.intentosLogin ??= new Map<string, Intentos>());
const registros = (global_.intentosRegistro ??= new Map<string, Cubo>());

const MAX_FALLOS = 5;
const BLOQUEO_MS = 15 * 60 * 1000;

export function estaBloqueado(nombre: string): boolean {
  const i = intentos.get(nombre.toLowerCase());
  return !!i && i.bloqueadoHasta > Date.now();
}

export function registrarFallo(nombre: string) {
  const clave = nombre.toLowerCase();
  const i = intentos.get(clave) ?? { fallos: 0, bloqueadoHasta: 0 };
  i.fallos += 1;
  if (i.fallos >= MAX_FALLOS) {
    i.bloqueadoHasta = Date.now() + BLOQUEO_MS;
    i.fallos = 0;
  }
  intentos.set(clave, i);
}

export function limpiarFallos(nombre: string) {
  intentos.delete(nombre.toLowerCase());
}

const MAX_REGISTROS_HORA = 10;

/** Cuenta un intento de registro de esta IP. Devuelve true si supera el límite. */
export function registroLimitado(ip: string): boolean {
  const ahora = Date.now();
  if (registros.size > 1000) {
    for (const [k, c] of registros) if (c.reinicio < ahora) registros.delete(k);
  }
  const c = registros.get(ip);
  if (!c || c.reinicio < ahora) {
    registros.set(ip, { n: 1, reinicio: ahora + 60 * 60 * 1000 });
    return false;
  }
  c.n += 1;
  return c.n > MAX_REGISTROS_HORA;
}

// ---------------------------------------------------------------- sesiones
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function iniciarSesion(usuarioId: number) {
  const token = randomBytes(32).toString("base64url");
  await pool.query(
    "INSERT INTO sesiones (id, usuario_id, expira_en) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))",
    [hashToken(token), usuarioId, DURACION_DIAS]
  );
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Solo true si sirves la app por HTTPS; con HTTP por WiFi el navegador la descartaría
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: DURACION_DIAS * 24 * 60 * 60,
  });
}

export async function obtenerUsuario(): Promise<Usuario | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;

  const [filas] = await pool.query<RowDataPacket[]>(
    `SELECT u.id, u.nombre_usuario, u.rol
     FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
     WHERE s.id = ? AND s.expira_en > NOW() AND u.activo = TRUE`,
    [hashToken(token)]
  );
  if (filas.length === 0) return null;
  return {
    id: Number(filas[0].id),
    nombre: filas[0].nombre_usuario as string,
    rol: filas[0].rol as "admin" | "usuario",
  };
}

export async function cerrarSesion() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await pool.query("DELETE FROM sesiones WHERE id = ?", [hashToken(token)]);
  jar.delete(COOKIE);
}

// ---------------------------------------------------------------- guardas para las rutas
type Guarda = { ok: true; usuario: Usuario } | { ok: false; respuesta: NextResponse };

/** 401 si no hay sesión válida. */
export async function exigirUsuario(): Promise<Guarda> {
  const usuario = await obtenerUsuario();
  if (!usuario) {
    return { ok: false, respuesta: NextResponse.json({ error: "No autenticado" }, { status: 401 }) };
  }
  return { ok: true, usuario };
}

/** 401 si no hay sesión, 403 si el usuario no es administrador. */
export async function exigirAdmin(): Promise<Guarda> {
  const guarda = await exigirUsuario();
  if (!guarda.ok) return guarda;
  if (guarda.usuario.rol !== "admin") {
    return {
      ok: false,
      respuesta: NextResponse.json({ error: "Requiere administrador" }, { status: 403 }),
    };
  }
  return guarda;
}