// web/src/app/api/auth/logout/route.ts
import { cerrarSesion } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST() {
  await cerrarSesion();
  return NextResponse.json({ ok: true });
}