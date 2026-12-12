// web/src/lib/llm.ts
import { GoogleGenAI } from "@google/genai";

const globalForAi = globalThis as unknown as { ai?: GoogleGenAI };

function cliente(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) throw new Error("Falta GEMINI_API_KEY en .env.local");
  if (!globalForAi.ai) {
    globalForAi.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return globalForAi.ai;
}

export type Mensaje = { rol: "user" | "model"; texto: string };

type Opciones = { json?: boolean; temperatura?: number; maxTokens?: number };

// Esperas entre reintentos con el mismo modelo (en milisegundos)
const PAUSAS_MS = [1500, 4000];

/** Fallos que suelen ser pasajeros: saturación o error interno del servidor. */
function esTransitorio(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  return /\b(500|502|503|504)\b|UNAVAILABLE|INTERNAL|DEADLINE_EXCEEDED|high demand|overloaded/i.test(
    msg
  );
}

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function llamar(
  modelo: string,
  sistema: string,
  mensajes: Mensaje[],
  { json = false, temperatura = 0.3, maxTokens }: Opciones
): Promise<string> {
  const respuesta = await cliente().models.generateContent({
    model: modelo,
    contents: mensajes.map((m) => ({ role: m.rol, parts: [{ text: m.texto }] })),
    config: {
      systemInstruction: sistema,
      temperature: temperatura,
      ...(maxTokens ? { maxOutputTokens: maxTokens } : {}),
      ...(json ? { responseMimeType: "application/json" } : {}),
    },
  });
  return respuesta.text ?? "";
}

/** Llama a un modelo y reintenta solo si el fallo es pasajero. */
async function conReintentos(
  modelo: string,
  sistema: string,
  mensajes: Mensaje[],
  opciones: Opciones
): Promise<string> {
  for (let intento = 0; ; intento++) {
    try {
      return await llamar(modelo, sistema, mensajes, opciones);
    } catch (e) {
      if (!esTransitorio(e) || intento >= PAUSAS_MS.length) throw e;
      console.warn(
        `[LLM] ${modelo} saturado, reintento ${intento + 1}/${PAUSAS_MS.length} en ${PAUSAS_MS[intento]} ms`
      );
      await dormir(PAUSAS_MS[intento]);
    }
  }
}

/** Llama a Gemini con una instrucción de sistema y un historial de mensajes. */
export async function generarTexto(
  sistema: string,
  mensajes: Mensaje[],
  opciones: Opciones = {}
): Promise<string> {
  const principal = process.env.GEMINI_MODEL;
  if (!principal) throw new Error("Falta GEMINI_MODEL en .env.local");
  const respaldo = process.env.GEMINI_FALLBACK_MODEL?.trim();

  try {
    return await conReintentos(principal, sistema, mensajes, opciones);
  } catch (e) {
    // Si el principal sigue saturado y hay un modelo de respaldo, se prueba con él
    if (esTransitorio(e) && respaldo && respaldo !== principal) {
      console.warn(`[LLM] Usando el modelo de respaldo: ${respaldo}`);
      return await conReintentos(respaldo, sistema, mensajes, opciones);
    }
    throw e;
  }
}

/** Convierte un fallo del LLM en un código HTTP y un mensaje legible. */
export function errorLLM(e: unknown): { status: number; mensaje: string } {
  const msg = e instanceof Error ? e.message : String(e);
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
    return { status: 429, mensaje: "Límite de uso de la IA alcanzado. Inténtalo más tarde." };
  }
  if (esTransitorio(e)) {
    return {
      status: 503,
      mensaje: "La IA está saturada en este momento. Inténtalo de nuevo en unos minutos.",
    };
  }
  console.error("Error del LLM:", msg);
  return { status: 502, mensaje: "La IA no ha podido responder. Inténtalo de nuevo." };
}