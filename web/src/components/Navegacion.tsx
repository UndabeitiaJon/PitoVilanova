// web/src/components/Navegacion.tsx
"use client";
import Link from "next/link";
import { useAuth } from "./AuthProvider";

const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function Navegacion() {
  const { usuario, salir } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3 text-sm">
        <Link href="/" className="font-bold text-green-700">
          ⚽ Arbitraje
        </Link>
        {usuario && (
          <div className="flex items-center gap-3 text-slate-600">
            <Link href="/test/aleatorio">Test</Link>
            <Link href="/test/fallos">Fallos</Link>
            <Link href="/estadisticas">Stats</Link>
            {(usuario.rol === "admin" || DEMO) && <Link href="/generador">IA</Link>}
            <button
              onClick={salir}
              title={`Sesión de ${usuario.nombre}`}
              className="rounded-md border border-slate-300 px-2 py-1 text-xs"
            >
              Salir
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}