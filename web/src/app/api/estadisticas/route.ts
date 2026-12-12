// web/src/app/api/estadisticas/route.ts
import { pool } from "@/lib/db";
import { exigirUsuario } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

export async function GET() {
  const guarda = await exigirUsuario();
  if (!guarda.ok) return guarda.respuesta;

  // El filtro por usuario va en el ON del LEFT JOIN: así las 17 reglas aparecen siempre
  const [filas] = await pool.query<RowDataPacket[]>(
    `SELECT r.id, r.nombre,
            COUNT(DISTINCT p.id) AS preguntas,
            COUNT(h.id)          AS intentos,
            COALESCE(SUM(h.es_acierto), 0) AS aciertos
     FROM reglas r
     LEFT JOIN preguntas p ON p.regla_id = r.id
     LEFT JOIN historial_respuestas h ON h.pregunta_id = p.id AND h.usuario_id = ?
     GROUP BY r.id, r.nombre
     ORDER BY r.id`,
    [guarda.usuario.id]
  );

  const reglas = filas.map((f) => {
    const intentos = Number(f.intentos);
    const aciertos = Number(f.aciertos);
    const fallos = intentos - aciertos;
    return {
      regla_id: Number(f.id),
      nombre: f.nombre as string,
      preguntas: Number(f.preguntas),
      intentos,
      aciertos,
      fallos,
      pct_acierto: intentos ? Math.round((aciertos / intentos) * 1000) / 10 : null,
      pct_fallo: intentos ? Math.round((fallos / intentos) * 1000) / 10 : null,
    };
  });

  const totalIntentos = reglas.reduce((s, r) => s + r.intentos, 0);
  const totalAciertos = reglas.reduce((s, r) => s + r.aciertos, 0);

  return NextResponse.json({
    total: {
      intentos: totalIntentos,
      aciertos: totalAciertos,
      pct_acierto: totalIntentos ? Math.round((totalAciertos / totalIntentos) * 1000) / 10 : null,
    },
    reglas,
  });
}