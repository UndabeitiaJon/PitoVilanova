// web/src/app/api/auth/invitado/route.ts
import { pool } from "@/lib/db";
import { hashPassword, iniciarSesion } from "@/lib/auth";
import { guardInvitado } from "@/lib/rate-limit";
import { isDemo } from "@/lib/demo";
import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2";

export async function POST(request: NextRequest) {
  if (!isDemo()) {
    return NextResponse.json({ error: "Solo disponible en la demo" }, { status: 403 });
  }
  const bloqueo = await guardInvitado(request);
  if (bloqueo) return bloqueo;

  try {
    // Limpieza ocasional de invitados sin sesión activa (y su historial)
    if (Math.random() < 0.1) {
      await pool.query("DELETE FROM sesiones WHERE expira_en < NOW()");
      const inactivos = `SELECT id FROM usuarios WHERE nombre_usuario LIKE 'invitado\\_%'
                         AND id NOT IN (SELECT usuario_id FROM sesiones)`;
      await pool.query(`DELETE FROM historial_respuestas WHERE usuario_id IN (${inactivos})`);
      await pool.query(
        `DELETE FROM usuarios WHERE nombre_usuario LIKE 'invitado\\_%'
         AND id NOT IN (SELECT usuario_id FROM sesiones)`
      );
    }

    const nombre = `invitado_${randomBytes(5).toString("hex")}`;
    // Contraseña aleatoria que nadie conoce: la cuenta solo se usa vía sesión
    const hash = await hashPassword(randomBytes(32).toString("hex"));
    const [res] = await pool.query<ResultSetHeader>(
      "INSERT INTO usuarios (nombre_usuario, password_hash, rol) VALUES (?, ?, 'usuario')",
      [nombre, hash]
    );
    await iniciarSesion(res.insertId);
    return NextResponse.json(
      { usuario: { id: res.insertId, nombre, rol: "usuario" } },
      { status: 201 }
    );
  } catch (e) {
    console.error("Error al crear invitado:", e);
    return NextResponse.json({ error: "No se pudo crear la sesión" }, { status: 500 });
  }
}