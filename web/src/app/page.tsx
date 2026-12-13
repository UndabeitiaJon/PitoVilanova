// web/src/app/page.tsx
"use client";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const OPCIONES = [
  { href: "/test/aleatorio", titulo: "Test aleatorio", texto: "20 preguntas de todos los temas", icono: "🎲", admin: false },
  { href: "/test/temas", titulo: "Test por temas", texto: "20 preguntas de las reglas que elijas", icono: "🎯", admin: false },
  { href: "/test/fallos", titulo: "Test de fallos", texto: "Repasa lo que has fallado", icono: "🔁", admin: false },
  { href: "/estadisticas", titulo: "Estadísticas", texto: "Acierto por Regla de Juego", icono: "📊", admin: false },
  { href: "/generador", titulo: "Generador con IA", texto: "Crea preguntas nuevas con IA", icono: "✨", admin: true },
];

export default function Inicio() {
  const { usuario } = useAuth();
  // En la demo el generador es visible para todos; fuera de ella, solo para el admin
  const visibles = OPCIONES.filter((o) => !o.admin || usuario?.rol === "admin" || DEMO);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Hola, {usuario?.nombre}</h1>
      <p className="text-slate-600">Prepara tu examen con las 17 Reglas de Juego de la IFAB.</p>
      <div className="grid gap-3">
        {visibles.map((o) => (
          <Link
            key={o.href}
            href={o.href}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm active:bg-green-50"
          >
            <span className="text-3xl">{o.icono}</span>
            <span>
              <span className="block font-semibold">{o.titulo}</span>
              <span className="text-sm text-slate-500">{o.texto}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}