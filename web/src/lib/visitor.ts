// src/lib/visitor.ts
import { cookies } from "next/headers";

export async function getVisitorId(): Promise<string> {
  const c = await cookies();
  return c.get("visitor_id")?.value ?? "local";
}