import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const demo = process.env.DEMO_MODE === "true";
  const { pathname } = req.nextUrl;

  if (demo) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "Desactivado en demo." }, { status: 403 });
    }
    if (pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  const res = NextResponse.next();

  // Identificador anónimo por visitante (sin datos personales)
  if (!req.cookies.get("visitor_id")) {
    res.cookies.set("visitor_id", crypto.randomUUID(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 90,
      path: "/",
    });
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};