// web/src/app/api/salud/route.ts
import { pool } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const [filas] = await pool.query("SELECT COUNT(*) AS total FROM preguntas");
  return NextResponse.json({ total: (filas as any)[0].total });
}