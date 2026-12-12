// web/src/lib/hash.ts
import { createHash } from "crypto";

function normalizar(texto: string): string {
  return texto.toLowerCase().split(/\s+/).filter(Boolean).join(" ");
}

export function hashPregunta(enunciado: string, opciones: string[]): string {
  const texto =
    normalizar(enunciado) + "|" + opciones.map(normalizar).sort().join("|");
  return createHash("sha256").update(texto, "utf8").digest("hex");
}