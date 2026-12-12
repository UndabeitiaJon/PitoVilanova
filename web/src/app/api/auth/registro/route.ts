// web/src/app/api/auth/registro/route.ts
import { pool } from "@/lib/db";
import { hashPassword, iniciarSesion, registroLimitado } from "@/lib/auth";
import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2";

function config() {
  return {
    activo: process.env.REGISTRO_ACTIVO !== "false",
    codigo: process.env.REGISTRO_CODIGO?.trim() || "",
  };
}

function ipCliente(request: Request): string {
  // Detrás de Caddy o de otro proxy, la IP real llega en x-forwarded-for
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "desconocida";
}

function codigoValido(dado: string, esperado: string): boolean {
  // Se comparan los hashes para que la longitud no filtre información
  const a = createHash("sha256").update(dado).digest();
  const b = createHash("sha256").update(esperado).digest();
  return timingSafeEqual(a, b);
}

/** La pantalla de login pregunta aquí si debe mostrar el registro y si pide código. */
export async function GET() {
  const { activo, codigo } = config();
  return NextResponse.json({ activo, requiereCodigo: activo && codigo !== "" });
}

export async function POST(request: Request) {
  const { activo, codigo } = config();
  if (!activo) {
    return NextResponse.json({ error: "El registro está desactivado" }, { status: 403 });
  }

  // Cada intento cuenta, también los fallidos: frena la búsqueda del código por fuerza bruta
  if (registroLimitado(ipCliente(request))) {
    return NextResponse.json(
      { error: "Demasiados intentos de registro. Inténtalo más tarde." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const nombre = typeof body?.nombre === "string" ? body.nombre.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const codigoDado = typeof body?.codigo === "string" ? body.codigo.trim() : "";

  if (!/^[A-Za-z0-9_.-]{3,50}$/.test(nombre)) {
    return NextResponse.json(
      { error: "El usuario debe tener 3-50 caracteres: letras, números, _ . -" },
      { status: 400 }
    );
  }
  if (password.length < 10 || password.length > 200) {
    return NextResponse.json(
      { error: "La contraseña debe tener entre 10 y 200 caracteres" },
      { status: 400 }
    );
  }
  if (codigo !== "" && !codigoValido(codigoDado, codigo)) {
    return NextResponse.json({ error: "Código de invitación incorrecto" }, { status: 403 });
  }

  const hash = await hashPassword(password);

  try {
    // El rol va fijo en la consulta: no se lee nunca de la petición
    const [res] = await pool.query<ResultSetHeader>(
      "INSERT INTO usuarios (nombre_usuario, password_hash, rol) VALUES (?, ?, 'usuario')",
      [nombre, hash]
    );
    await iniciarSesion(res.insertId);
    return NextResponse.json(
      { usuario: { id: res.insertId, nombre, rol: "usuario" } },
      { status: 201 }
    );
  } catch (e: any) {
    if (e?.code === "ER_DUP_ENTRY") {
      return NextResponse.json({ error: "Ese nombre de usuario ya está en uso" }, { status: 409 });
    }
    console.error("Error al registrar:", e);
    return NextResponse.json({ error: "No se pudo crear la cuenta" }, { status: 500 });
  }
}