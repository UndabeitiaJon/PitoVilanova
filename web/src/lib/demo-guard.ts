import { NextResponse } from "next/server";
import { isDemo } from "./demo";

/** Para rutas que modifican contenido compartido (preguntas, admin...). */
export function blockInDemo(): NextResponse | null {
  if (!isDemo()) return null;
  return NextResponse.json(
    { error: "Esta acción está desactivada en el modo demo." },
    { status: 403 }
  );
}