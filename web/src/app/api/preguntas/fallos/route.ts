// web/src/app/api/preguntas/fallos/route.ts
import { pool } from "@/lib/db";
import { exigirUsuario } from "@/lib/auth";
import { cargarOpciones, leerN } from "@/lib/preguntas";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

// Pendiente = el ÚLTIMO intento DE ESTE USUARIO fue un fallo.
const SQL_PENDIENTES = `
  SELECT p.id, p.regla_id, p.enunciado
  FROM preguntas p
  JOIN (
    SELECT pregunta_id, es_acierto,
           ROW_NUMBER() OVER (
             PARTITION BY pregunta_id
             ORDER BY fecha DESC, id DESC
           ) AS orden
    FROM historial_respuestas
    WHERE usuario_id = ?
  ) h ON h.pregunta_id = p.id
  WHERE h.orden = 1 AND h.es_acierto = FALSE
`;

export async function GET(request: Request) {
  const guarda = await exigirUsuario();
  if (!guarda.ok) return guarda.respuesta;
  const uid = guarda.usuario.id;
  const n = leerN(request, 20, 50);

  const [total] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM (${SQL_PENDIENTES}) t`,
    [uid]
  );
  const [filas] = await pool.query<RowDataPacket[]>(
    `${SQL_PENDIENTES} ORDER BY RAND() LIMIT ?`,
    [uid, n]
  );

  const preguntas = await cargarOpciones(filas as any);
  return NextResponse.json({ pendientes_totales: Number(total[0].total), preguntas });
}