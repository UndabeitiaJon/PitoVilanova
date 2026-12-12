// web/src/components/EditorPregunta.tsx
"use client";
import { useEffect, useState } from "react";
import { REGLAS } from "@/lib/reglas";

type OpcionEditable = { id: number; texto: string; es_correcta: boolean };

type PreguntaCargada = {
  id: number;
  regla_id: number | null;
  enunciado: string;
  opciones: OpcionEditable[];
};

/** Lo que el componente padre necesita para refrescar la pregunta en pantalla. */
export type EdicionAplicada = {
  id: number;
  regla_id: number | null;
  enunciado: string;
  opciones: Record<number, string>; // id de opción -> texto nuevo
  correcta_id: number;
};

export default function EditorPregunta({
  preguntaId,
  onCerrar,
  onGuardada,
}: {
  preguntaId: number;
  onCerrar: () => void;
  onGuardada: (e: EdicionAplicada) => void;
}) {
  const [original, setOriginal] = useState<PreguntaCargada | null>(null);
  const [enunciado, setEnunciado] = useState("");
  const [reglaId, setReglaId] = useState(""); // "" = sin clasificar
  const [textos, setTextos] = useState<Record<number, string>>({});
  const [correctaId, setCorrectaId] = useState<number | null>(null);
  const [reiniciarManual, setReiniciarManual] = useState<boolean | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelado = false;
    fetch(`/api/preguntas/${preguntaId}`, { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "No se pudo cargar la pregunta");
        return d.pregunta as PreguntaCargada;
      })
      .then((p) => {
        if (cancelado) return;
        setOriginal(p);
        setEnunciado(p.enunciado);
        setReglaId(p.regla_id === null ? "" : String(p.regla_id));
        setTextos(Object.fromEntries(p.opciones.map((o) => [o.id, o.texto])));
        setCorrectaId(p.opciones.find((o) => o.es_correcta)?.id ?? null);
      })
      .catch((e) => !cancelado && setError(e instanceof Error ? e.message : "Error"))
      .finally(() => !cancelado && setCargando(false));
    return () => {
      cancelado = true;
    };
  }, [preguntaId]);

  const originalCorrectaId = original?.opciones.find((o) => o.es_correcta)?.id ?? null;
  const cambioCorrecta = correctaId !== originalCorrectaId;
  // Si no has tocado la casilla, se marca sola cuando cambias la opción correcta
  const reiniciar = reiniciarManual ?? cambioCorrecta;

  const hayCambios =
    !!original &&
    (enunciado.trim() !== original.enunciado ||
      reglaId !== (original.regla_id === null ? "" : String(original.regla_id)) ||
      cambioCorrecta ||
      original.opciones.some((o) => (textos[o.id] ?? "").trim() !== o.texto));

  async function guardar() {
    if (!original || correctaId === null || guardando) return;
    setGuardando(true);
    setError("");
    try {
      const reglaNueva = reglaId === "" ? null : Number(reglaId);
      const r = await fetch(`/api/preguntas/${preguntaId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          regla_id: reglaNueva,
          enunciado: enunciado.trim(),
          opciones: original.opciones.map((o) => ({
            id: o.id,
            texto: (textos[o.id] ?? "").trim(),
            es_correcta: o.id === correctaId,
          })),
          reiniciar_historial: reiniciar,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "No se pudo guardar");

      onGuardada({
        id: preguntaId,
        regla_id: reglaNueva,
        enunciado: enunciado.trim(),
        opciones: Object.fromEntries(
          original.opciones.map((o) => [o.id, (textos[o.id] ?? "").trim()])
        ),
        correcta_id: d.correcta_id,
      });
      onCerrar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setGuardando(false);
    }
  }

  const campo = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

  return (
    <div
      className="fixed inset-0 z-30 overflow-y-auto bg-black/50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Editar pregunta (ID {preguntaId})</h2>
          <button
            onClick={onCerrar}
            className="rounded-md border border-slate-300 px-2 py-1 text-sm"
          >
            Cerrar
          </button>
        </div>

        {cargando && <p className="text-slate-500">Cargando…</p>}

        {original && (
          <div className="space-y-4">
            <label className="block text-sm font-medium">
              Regla de Juego
              <select
                value={reglaId}
                onChange={(e) => setReglaId(e.target.value)}
                className={campo}
              >
                <option value="">Sin clasificar</option>
                {REGLAS.map((r) => (
                  <option key={r.id} value={r.id}>
                    Regla {r.id}: {r.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium">
              Enunciado
              <textarea
                value={enunciado}
                onChange={(e) => setEnunciado(e.target.value)}
                rows={4}
                maxLength={2000}
                className={campo}
              />
            </label>

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">
                Opciones (marca la correcta con el círculo)
              </legend>
              {original.opciones.map((o, i) => (
                <div
                  key={o.id}
                  className={`flex items-start gap-2 rounded-lg border p-2 ${
                    correctaId === o.id ? "border-green-600 bg-green-50" : "border-slate-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="correcta"
                    checked={correctaId === o.id}
                    onChange={() => setCorrectaId(o.id)}
                    className="mt-2 h-5 w-5 shrink-0 accent-green-600"
                    aria-label={`Marcar la opción ${"ABCD"[i]} como correcta`}
                  />
                  <label className="min-w-0 flex-1 text-xs font-medium text-slate-500">
                    Opción {"ABCD"[i]}
                    <textarea
                      value={textos[o.id] ?? ""}
                      onChange={(e) => setTextos({ ...textos, [o.id]: e.target.value })}
                      rows={2}
                      maxLength={2000}
                      className={campo}
                    />
                  </label>
                </div>
              ))}
            </fieldset>

            <label className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              <input
                type="checkbox"
                checked={reiniciar}
                onChange={(e) => setReiniciarManual(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0"
              />
              <span>
                Borrar el historial de esta pregunta (de todos los usuarios).
                {cambioCorrecta
                  ? " Recomendado: has cambiado la opción correcta y los intentos antiguos se calcularon con la anterior."
                  : " Déjalo sin marcar si solo corriges una errata."}
              </span>
            </label>
          </div>
        )}

        {error && <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-800">{error}</p>}

        {original && (
          <div className="mt-4 flex gap-2">
            <button
              onClick={guardar}
              disabled={guardando || !hayCambios || correctaId === null}
              className="flex-1 rounded-xl bg-green-600 py-3 font-semibold text-white disabled:opacity-40"
            >
              {guardando ? "Guardando…" : "Guardar cambios"}
            </button>
            <button onClick={onCerrar} className="rounded-xl border border-slate-300 px-4 py-3">
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}