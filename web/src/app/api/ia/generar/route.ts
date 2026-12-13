// web/src/app/api/ia/generar/route.ts
import { pool } from "@/lib/db";
import { barajar } from "@/lib/shuffle";
import { generarTexto, errorLLM } from "@/lib/llm";
import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { exigirAdmin, exigirUsuario } from "@/lib/auth";
import { guardIA } from "@/lib/rate-limit";
import { DEMO, isDemo } from "@/lib/demo";

type Generada = {
  enunciado: string;
  opciones: { texto: string; es_correcta: boolean }[];
  explicacion: string;
};

function normalizar(t: string) {
  return t.toLowerCase().split(/\s+/).filter(Boolean).join(" ");
}

/** Valida la respuesta del modelo. Devuelve la pregunta o null si es inválida. */
function validar(d: any): Generada | null {
  if (!d || typeof d !== "object") return null;
  const { enunciado, opciones, correcta, explicacion } = d;

  if (typeof enunciado !== "string" || enunciado.trim().length < 10) return null;
  if (!Array.isArray(opciones) || opciones.length !== 4) return null;
  if (!opciones.every((o) => typeof o === "string" && o.trim() !== "")) return null;
  if (!Number.isInteger(correcta) || correcta < 0 || correcta > 3) return null;
  if (new Set(opciones.map(normalizar)).size !== 4) return null; // opciones repetidas

  return {
    enunciado: enunciado.trim(),
    // se baraja aquí para que la correcta no caiga siempre en la misma posición
    opciones: barajar(
      opciones.map((t: string, i: number) => ({ texto: t.trim(), es_correcta: i === correcta }))
    ),
    explicacion: typeof explicacion === "string" ? explicacion.trim() : "",
  };
}

function parsearJson(texto: string): any {
  const limpio = texto.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  return JSON.parse(limpio);
}

export async function POST(request: NextRequest) {
  // En la demo cualquier usuario puede generar (pero no guardar). Fuera de ella, solo el admin.
  const guarda = isDemo() ? await exigirUsuario() : await exigirAdmin();
  if (!guarda.ok) return guarda.respuesta;

  // Rate limiting (no hace nada fuera del modo demo)
  const bloqueo = await guardIA(request);
  if (bloqueo) return bloqueo;

  const body = await request.json().catch(() => null);
  const reglaId = Number(body?.regla_id);
  if (!Number.isInteger(reglaId) || reglaId < 1 || reglaId > 17) {
    return NextResponse.json({ error: "regla_id debe estar entre 1 y 17" }, { status: 400 });
  }

  let reglas: RowDataPacket[];
  let refs: RowDataPacket[];
  let ops: RowDataPacket[];
  try {
    [reglas] = await pool.query<RowDataPacket[]>("SELECT nombre FROM reglas WHERE id = ?", [reglaId]);
    if (reglas.length === 0) {
      return NextResponse.json({ error: "Regla no encontrada" }, { status: 404 });
    }

    // 3 preguntas REALES de esa regla (no generadas por IA) como referencia de estilo
    [refs] = await pool.query<RowDataPacket[]>(
      `SELECT id, enunciado FROM preguntas
       WHERE regla_id = ? AND es_generada_por_ia = FALSE
       ORDER BY RAND() LIMIT 3`,
      [reglaId]
    );
    if (refs.length === 0) {
      return NextResponse.json(
        { error: "No hay preguntas de referencia para esa regla" },
        { status: 404 }
      );
    }
    [ops] = await pool.query<RowDataPacket[]>(
      "SELECT pregunta_id, texto, es_correcta FROM opciones WHERE pregunta_id IN (?) ORDER BY id",
      [refs.map((r) => r.id)]
    );
  } catch (e) {
    console.error("Error de base de datos en /api/ia/generar:", e);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }

  const ejemplos = refs
    .map((r, i) => {
      const lista = ops.filter((o) => o.pregunta_id === r.id);
      return `EJEMPLO ${i + 1}:\n${r.enunciado}\n${lista
        .map((o) => `- ${o.texto}${Number(o.es_correcta) === 1 ? "  [CORRECTA]" : ""}`)
        .join("\n")}`;
    })
    .join("\n\n");

  const sistema = `Eres un redactor de preguntas de examen de arbitraje de fútbol basadas en las Reglas de Juego de la IFAB.
Escribe UNA pregunta nueva sobre la Regla ${reglaId}: ${reglas[0].nombre}.

Requisitos:
- Mismo estilo, tono y dificultad que los ejemplos, pero sobre una situación DISTINTA: no copies ni parafrasees un ejemplo.
- Exactamente 4 opciones, con UNA sola correcta y tres incorrectas plausibles.
- La correcta debe ser indiscutible según las Reglas de Juego vigentes. Si no estás seguro de un dato, elige otro aspecto de la regla.
- Sin opciones del tipo "todas las anteriores". Sin letras ni numeración dentro del texto de las opciones.
- En español.

Responde ÚNICAMENTE con un objeto JSON:
{"enunciado": "...", "opciones": ["...", "...", "...", "..."], "correcta": <índice 0-3 de la opción correcta>, "explicacion": "<2-3 frases que justifican la respuesta>"}`;

  const usuario = `Ejemplos reales de esta regla:\n\n${ejemplos}\n\nGenera la pregunta nueva.`;

  let ultimoError: unknown = null;
  for (let intento = 1; intento <= 2; intento++) {
    try {
      const texto = await generarTexto(sistema, [{ rol: "user", texto: usuario }], {
        json: true,
        temperatura: 0.8,
        maxTokens: isDemo() ? DEMO.maxOutputTokens : undefined,
      });
      const pregunta = validar(parsearJson(texto));
      if (pregunta) {
        return NextResponse.json({
          regla_id: reglaId,
          regla: reglas[0].nombre,
          pregunta,
          referencias: refs.map((r) => r.id),
        });
      }
      ultimoError = new Error("La respuesta del modelo no cumple el formato");
    } catch (e) {
      ultimoError = e;
    }
  }

  const { status, mensaje } = errorLLM(ultimoError);
  return NextResponse.json({ error: mensaje }, { status });
}