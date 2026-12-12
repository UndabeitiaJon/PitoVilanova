// web/src/app/api/respuestas/route.ts
import { pool } from "@/lib/db";
import { exigirUsuario } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

export async function POST(request: Request) {
  const guarda = await exigirUsuario();
  if (!guarda.ok) return guarda.respuesta;

  const body = await request.json().catch(() => null);
  const preguntaId = Number(body?.pregunta_id);
  const opcionId = Number(body?.opcion_id);

  if (!Number.isInteger(preguntaId) || !Number.isInteger(opcionId)) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const [ops] = await pool.query<RowDataPacket[]>(
    "SELECT id, es_correcta FROM opciones WHERE pregunta_id = ?",
    [preguntaId]
  );
  const elegida = ops.find((o) => o.id === opcionId);
  const correcta = ops.find((o) => Number(o.es_correcta) === 1);

  if (!elegida || !correcta) {
    return NextResponse.json({ error: "Pregunta u opción no encontrada" }, { status: 404 });
  }

  const esAcierto = elegida.id === correcta.id;

  // El usuario sale de la sesión, nunca del cuerpo de la petición
  await pool.query(
    "INSERT INTO historial_respuestas (usuario_id, pregunta_id, es_acierto) VALUES (?, ?, ?)",
    [guarda.usuario.id, preguntaId, esAcierto]
  );

  return NextResponse.json({ es_acierto: esAcierto, opcion_correcta_id: correcta.id });
}