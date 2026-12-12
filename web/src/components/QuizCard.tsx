// web/src/components/QuizCard.tsx
"use client";
import { useState } from "react";
import ExplicarIAPanel from "./ExplicarIAPanel";
import EditorPregunta, { type EdicionAplicada } from "./EditorPregunta";
import { useAuth } from "./AuthProvider";
import { REGLAS } from "@/lib/reglas";
import type { PreguntaTest } from "@/lib/preguntas";

export type Resultado = { es_acierto: boolean; opcion_correcta_id: number };

type Props = {
  pregunta: PreguntaTest;
  elegida: number | null;
  resultado: Resultado | null;
  bloqueado: boolean;
  onElegir: (opcionId: number) => void;
  onEditada: (edicion: EdicionAplicada) => void;
};

export default function QuizCard({
  pregunta,
  elegida,
  resultado,
  bloqueado,
  onElegir,
  onEditada,
}: Props) {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === "admin";
  const [editando, setEditando] = useState(false);
  const regla = REGLAS.find((r) => r.id === pregunta.regla_id);

  function estilo(id: number): string {
    if (!resultado) return "border-slate-300 bg-white active:bg-green-50 hover:border-green-500";
    if (id === resultado.opcion_correcta_id) return "border-green-600 bg-green-100 text-green-900";
    if (id === elegida) return "border-red-600 bg-red-100 text-red-900";
    return "border-slate-200 bg-white text-slate-400";
  }

  return (
    <article>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        {esAdmin && (
          <>
            <span className="rounded-md bg-slate-200 px-2 py-1 font-mono font-semibold text-slate-700">
              ID {pregunta.id}
            </span>
            <button
              onClick={() => setEditando(true)}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 active:bg-slate-100"
            >
              ✏️ Editar
            </button>
          </>
        )}
        {regla ? (
          <span className="rounded-md bg-indigo-100 px-2 py-1 font-medium text-indigo-800">
            Regla {regla.id}: {regla.nombre}
          </span>
        ) : (
          <span className="rounded-md bg-amber-100 px-2 py-1 font-medium text-amber-800">
            Sin clasificar
          </span>
        )}
      </div>

      <h2 className="mb-4 text-lg font-semibold leading-snug">{pregunta.enunciado}</h2>

      <ul className="space-y-2">
        {pregunta.opciones.map((o, i) => (
          <li key={o.id}>
            <button
              onClick={() => onElegir(o.id)}
              disabled={bloqueado || resultado !== null}
              className={`flex w-full items-start gap-3 rounded-xl border-2 p-3 text-left transition ${estilo(o.id)}`}
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                {"ABCD"[i]}
              </span>
              <span className="flex-1">{o.texto}</span>
              {resultado && o.id === resultado.opcion_correcta_id && <span>✓</span>}
              {resultado && o.id === elegida && !resultado.es_acierto && <span>✗</span>}
            </button>
          </li>
        ))}
      </ul>

      {resultado && (
        <>
          <p
            className={`mt-4 font-semibold ${resultado.es_acierto ? "text-green-700" : "text-red-700"}`}
          >
            {resultado.es_acierto ? "¡Correcto!" : "Incorrecto"}
          </p>
          <ExplicarIAPanel preguntaId={pregunta.id} opcionElegidaId={elegida} />
        </>
      )}

      {editando && (
        <EditorPregunta
          preguntaId={pregunta.id}
          onCerrar={() => setEditando(false)}
          onGuardada={onEditada}
        />
      )}
    </article>
  );
}