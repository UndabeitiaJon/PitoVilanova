// web/src/app/test/temas/page.tsx
"use client";
import { useEffect, useState } from "react";
import TestRunner from "@/components/TestRunner";
import type { EstadisticaRegla } from "@/components/StatsTable";

const TAMANO_TEST = 20;

export default function TestPorTemas() {
  const [temas, setTemas] = useState<EstadisticaRegla[] | null>(null);
  const [error, setError] = useState(false);
  const [seleccion, setSeleccion] = useState<Set<number>>(new Set());
  const [empezado, setEmpezado] = useState(false);

  useEffect(() => {
    fetch("/api/estadisticas", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => setTemas(d.reglas as EstadisticaRegla[]))
      .catch(() => setError(true));
  }, []);

  if (error) return <p className="text-red-700">No se pudieron cargar los temas.</p>;
  if (!temas) return <p className="text-slate-500">Cargando temas…</p>;

  const ids = [...seleccion].sort((a, b) => a - b);
  const disponibles = temas
    .filter((t) => seleccion.has(t.regla_id))
    .reduce((suma, t) => suma + t.preguntas, 0);
  const tamano = Math.min(TAMANO_TEST, disponibles);

  function alternar(id: number) {
    const nueva = new Set(seleccion);
    if (nueva.has(id)) nueva.delete(id);
    else nueva.add(id);
    setSeleccion(nueva);
  }

  function seleccionarTodos() {
    setSeleccion(new Set(temas!.filter((t) => t.preguntas > 0).map((t) => t.regla_id)));
  }

  // ------------------------------------------------------------ test en marcha
  if (empezado) {
    const url = `/api/preguntas/aleatorias?n=${TAMANO_TEST}&reglas=${ids.join(",")}`;
    return (
      <div>
        <div className="mb-4 flex items-center justify-between gap-2 text-sm">
          <button
            onClick={() => setEmpezado(false)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5"
          >
            ← Cambiar temas
          </button>
          <span className="truncate text-slate-500">
            Reglas: {ids.join(", ")}
          </span>
        </div>
        {/* key: si cambias de temas, el test se reinicia desde cero */}
        <TestRunner key={url} url={url} titulo="Test por temas" />
      </div>
    );
  }

  // ------------------------------------------------------------ selector
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Test por temas</h1>
      <p className="text-slate-600">
        Elige una o varias Reglas de Juego. El test tendrá {TAMANO_TEST} preguntas al azar,
        solo de los temas que marques.
      </p>

      <div className="flex gap-2 text-sm">
        <button
          onClick={seleccionarTodos}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5"
        >
          Marcar todos
        </button>
        <button
          onClick={() => setSeleccion(new Set())}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5"
        >
          Quitar todos
        </button>
      </div>

      <ul className="space-y-2">
        {temas.map((t) => {
          const marcado = seleccion.has(t.regla_id);
          const vacio = t.preguntas === 0;
          return (
            <li key={t.regla_id}>
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 ${
                  vacio
                    ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                    : marcado
                      ? "border-green-600 bg-green-50"
                      : "border-slate-200 bg-white"
                }`}
              >
                <input
                  type="checkbox"
                  checked={marcado}
                  disabled={vacio}
                  onChange={() => alternar(t.regla_id)}
                  className="h-5 w-5 shrink-0 accent-green-600"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {t.regla_id}. {t.nombre}
                  </span>
                  <span className="text-xs text-slate-500">
                    {t.preguntas} preguntas
                    {t.intentos > 0 && t.pct_acierto !== null && ` · ${t.pct_acierto}% de acierto`}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {ids.length > 0 && disponibles < TAMANO_TEST && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Los temas elegidos solo tienen {disponibles} preguntas, así que el test será de{" "}
          {disponibles}.
        </p>
      )}

      <button
        onClick={() => setEmpezado(true)}
        disabled={ids.length === 0 || disponibles === 0}
        className="sticky bottom-3 w-full rounded-xl bg-green-600 py-3 font-semibold text-white shadow-lg disabled:opacity-40"
      >
        {ids.length === 0
          ? "Elige al menos un tema"
          : `Empezar test (${tamano} preguntas de ${ids.length} ${ids.length === 1 ? "tema" : "temas"})`}
      </button>
    </div>
  );
}