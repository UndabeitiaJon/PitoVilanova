// web/src/lib/preguntas.ts
import { pool } from "@/lib/db";
import { barajar } from "@/lib/shuffle";
import type { RowDataPacket } from "mysql2";

export type PreguntaTest = {
  id: number;
  regla_id: number | null;
  enunciado: string;
  opciones: { id: number; texto: string }[]; // sin es_correcta, a propósito
};

type FilaPregunta = { id: number; regla_id: number | null; enunciado: string };

/** Lee el parámetro `n` de la URL y lo limita a un rango. */
export function leerN(request: Request, porDefecto = 20, max = 50): number {
  const n = Number(new URL(request.url).searchParams.get("n"));
  return Math.min(Math.max(Number.isFinite(n) && n > 0 ? Math.floor(n) : porDefecto, 1), max);
}

/**
 * Lee el parámetro `reglas` (por ejemplo "1,11,12").
 *  - null: no viene el parámetro (test de todos los temas)
 *  - "invalido": viene mal formado o con reglas fuera de 1-17
 *  - number[]: lista de reglas sin repetidos
 */
export function leerReglas(request: Request): number[] | null | "invalido" {
  const bruto = new URL(request.url).searchParams.get("reglas");
  if (bruto === null) return null;

  const ids = bruto.split(",").map((s) => Number(s.trim()));
  if (ids.length === 0 || ids.length > 17 || ids.some((n) => !Number.isInteger(n) || n < 1 || n > 17)) {
    return "invalido";
  }
  return [...new Set(ids)];
}

/** Añade a cada pregunta sus opciones barajadas, sin revelar la correcta. */
export async function cargarOpciones(filas: FilaPregunta[]): Promise<PreguntaTest[]> {
  if (filas.length === 0) return [];

  const ids = filas.map((f) => f.id);
  const [ops] = await pool.query<RowDataPacket[]>(
    "SELECT id, pregunta_id, texto FROM opciones WHERE pregunta_id IN (?)",
    [ids]
  );

  return filas.map((f) => ({
    id: f.id,
    regla_id: f.regla_id,
    enunciado: f.enunciado,
    opciones: barajar(
      ops
        .filter((o) => o.pregunta_id === f.id)
        .map((o) => ({ id: o.id as number, texto: o.texto as string }))
    ),
  }));
}