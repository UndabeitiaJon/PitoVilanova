// web/src/app/api/preguntas/aleatorias/route.ts
import { pool } from "@/lib/db";
import { exigirUsuario } from "@/lib/auth";
import { cargarOpciones, leerN, leerReglas } from "@/lib/preguntas";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

// GET /api/preguntas/aleatorias?n=20                  -> todos los temas
// GET /api/preguntas/aleatorias?n=20&reglas=1,11,12   -> solo esas reglas
export async function GET(request: Request) {
  const guarda = await exigirUsuario();
  if (!guarda.ok) return guarda.respuesta;

  const n = leerN(request, 20, 50);
  const reglas = leerReglas(request);

  if (reglas === "invalido") {
    return NextResponse.json({ error: "Las reglas deben estar entre 1 y 17" }, { status: 400 });
  }

  const [filas] =
    reglas === null
      ? await pool.query<RowDataPacket[]>(
          "SELECT id, regla_id, enunciado FROM preguntas ORDER BY RAND() LIMIT ?",
          [n]
        )
      : await pool.query<RowDataPacket[]>(
          "SELECT id, regla_id, enunciado FROM preguntas WHERE regla_id IN (?) ORDER BY RAND() LIMIT ?",
          [reglas, n]
        );

  const preguntas = await cargarOpciones(filas as any);
  return NextResponse.json({ preguntas });
}