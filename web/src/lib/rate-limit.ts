import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextRequest, NextResponse } from "next/server";
import { DEMO, isDemo } from "./demo";

let cache: {
  rafaga: Ratelimit;
  visitante: Ratelimit;
  total: Ratelimit;
  invitados: Ratelimit;
} | null = null;

function limitadores() {
  if (cache) return cache;
  const redis = Redis.fromEnv();
  cache = {
    rafaga: new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "1 m"), prefix: "rl:burst" }),
    visitante: new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(DEMO.aiPerVisitorPerDay, "1 d"),
      prefix: "rl:visitor",
    }),
    total: new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(DEMO.aiGlobalPerDay, "1 d"),
      prefix: "rl:global",
    }),
    invitados: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "1 h"),
      prefix: "rl:guest",
    }),
  };
  return cache;
}

function ip(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
}

function identificar(req: NextRequest): string {
  return `${ip(req)}:${req.cookies.get("sid")?.value ?? ""}`;
}

const error = (mensaje: string, status: number) =>
  NextResponse.json({ error: mensaje }, { status });

/** Al inicio de TODA ruta que llame al LLM. Fuera de la demo no hace nada. */
export async function guardIA(req: NextRequest): Promise<NextResponse | null> {
  if (!isDemo()) return null;
  try {
    const l = limitadores();
    const id = identificar(req);

    if (!(await l.rafaga.limit(id)).success)
      return error("Demasiadas peticiones seguidas. Espera un minuto.", 429);
    if (!(await l.visitante.limit(id)).success)
      return error(`Límite de ${DEMO.aiPerVisitorPerDay} consultas de IA al día en la demo.`, 429);
    if (!(await l.total.limit("all")).success)
      return error("La demo ha alcanzado su límite diario de IA. Vuelve mañana.", 429);
    return null;
  } catch (e) {
    console.error("[rate-limit]", e);
    return error("Servicio de IA no disponible temporalmente.", 503); // falla cerrado
  }
}

/** Limita la creación de cuentas de invitado por IP. */
export async function guardInvitado(req: NextRequest): Promise<NextResponse | null> {
  try {
    if (!(await limitadores().invitados.limit(ip(req))).success)
      return error("Demasiados accesos desde tu red. Inténtalo más tarde.", 429);
    return null;
  } catch (e) {
    console.error("[rate-limit]", e);
    return error("No se pudo crear la sesión de invitado.", 503);
  }
}