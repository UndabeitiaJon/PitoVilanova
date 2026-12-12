// web/src/app/api/auth/login/route.ts
import { pool } from "@/lib/db";
import {
  HASH_FALSO,
  estaBloqueado,
  iniciarSesion,
  limpiarFallos,
  registrarFallo,
  verificarPassword,
} from "@/lib/auth";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const nombre = typeof body?.nombre === "string" ? body.nombre.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  // Límites de tamaño: evita enviar contraseñas enormes para gastar CPU
  if (!nombre || !password || nombre.length > 50 || password.length > 200) {
    return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 400 });
  }

  if (estaBloqueado(nombre)) {
    return NextResponse.json(
      { error: "Demasiados intentos fallidos. Espera 15 minutos." },
      { status: 429 }
    );
  }

  const [filas] = await pool.query<RowDataPacket[]>(
    "SELECT id, nombre_usuario, rol, password_hash FROM usuarios WHERE nombre_usuario = ? AND activo = TRUE",
    [nombre]
  );
  const fila = filas[0];

  // Se verifica siempre (con un hash falso si no existe) para no delatar usuarios por tiempo
  const correcta = await verificarPassword(password, fila?.password_hash ?? HASH_FALSO);

  if (!fila || !correcta) {
    registrarFallo(nombre);
    // Mismo mensaje para "no existe" y "contraseña mala"
    return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 401 });
  }

  limpiarFallos(nombre);
  await pool.query("DELETE FROM sesiones WHERE expira_en < NOW()"); // limpieza de caducadas
  await iniciarSesion(Number(fila.id));

  return NextResponse.json({
    usuario: { id: Number(fila.id), nombre: fila.nombre_usuario, rol: fila.rol },
  });
}