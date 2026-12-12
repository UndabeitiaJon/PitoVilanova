import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextRequest, NextResponse } from "next/server";
import { DEMO, isDemo } from "./demo";

const redis = Redis.fromEnv();

const porVisitante = new Ratelimit({
  redis,
  limiter: Ratelimit.fixedWindow(DEMO.aiPerVisitorPerDay, "1 d"),
  prefix: "rl:visitor",
});

const global = new Ratelimit({
  redis,
  limiter: Ratelimit.fixedWindow(DEMO.aiGlobalPerDay, "1 d"),
  prefix: "rl:global",
});

// Ráfaga corta: máx. 5 peticiones por minuto, anti-spam
const rafaga = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "rl:burst",
});

function identificar(req: NextRequest): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  const visitor = req.cookies.get("visitor_id")?.value ?? "";
  return `${ip}:${visitor}`;
}

/**
 * Úsalo al inicio de CUALQUIER ruta que llame al LLM.
 * Devuelve una NextResponse si hay que cortar, o null si puede continuar.
 * Fuera del modo demo no hace nada.
 */
export async function guardIA(req: NextRequest): Promise<NextResponse | null> {
  if (!isDemo()) return null;

  const id = identificar(req);

  const [g, b, v] = await Promise.all([
    global.limit("all"),
    rafaga.limit(id),
    porVisitante.limit(id),
  ]);

  if (!g.success) {
    return NextResponse.json(
      { error: "La demo ha alcanzado su límite diario de IA. Vuelve mañana." },
      { status: 429 }
    );
  }
  if (!b.success) {
    return NextResponse.json(
      { error: "Demasiadas peticiones seguidas. Espera un minuto." },
      { status: 429 }
    );
  }
  if (!v.success) {
    return NextResponse.json(
      { error: `Límite de ${DEMO.aiPerVisitorPerDay} consultas de IA al día en la demo.` },
      { status: 429 }
    );
  }
  return null;
}