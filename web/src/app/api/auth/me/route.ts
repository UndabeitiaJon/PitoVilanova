// web/src/app/api/auth/me/route.ts
import { COOKIE, obtenerUsuario } from "@/lib/auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const usuario = await obtenerUsuario();
  if (!usuario) {
    // Si había una cookie caducada o inválida, se elimina para evitar bucles de redirección
    (await cookies()).delete(COOKIE);
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  return NextResponse.json({ usuario });
}