// web/src/app/generador/page.tsx
"use client";
import { useState } from "react";
import { REGLAS } from "@/lib/reglas";
import { useAuth } from "@/components/AuthProvider";

// En la demo cualquier usuario puede generar, pero no guardar
const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

type Generada = {
  regla_id: number;
  regla: string;
  pregunta: {
    enunciado: string;
    opciones: { texto: string; es_correcta: boolean }[];
    explicacion: string;
  };
};

export default function Generador() {
  const [reglaId, setReglaId] = useState(11);
  const { usuario } = useAuth();
  const [generada, setGenerada] = useState<Generada | null>(null);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  async function generar() {
    setCargando(true);
    setGenerada(null);
    setMensaje(null);
    try {
      const r = await fetch("/api/ia/generar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regla_id: reglaId }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "No se pudo generar");
      setGenerada(d);
    } catch (e) {
      setMensaje({ tipo: "error", texto: e instanceof Error ? e.message : "Error" });
    } finally {
      setCargando(false);
    }
  }

  async function guardar() {
    if (!generada || DEMO) return;
    setGuardando(true);
    setMensaje(null);
    try {
      const r = await fetch("/api/preguntas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          regla_id: generada.regla_id,
          enunciado: generada.pregunta.enunciado,
          opciones: generada.pregunta.opciones,
          explicacion_base: generada.pregunta.explicacion,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "No se pudo guardar");
      setMensaje({ tipo: "ok", texto: `Guardada en el banco (id ${d.id}).` });
      setGenerada(null);
    } catch (e) {
      setMensaje({ tipo: "error", texto: e instanceof Error ? e.message : "Error" });
    } finally {
      setGuardando(false);
    }
  }

  // En la demo entra cualquier usuario; fuera de ella, solo el administrador
  if (!DEMO && usuario?.rol !== "admin") {
    return (
      <p className="rounded-lg bg-amber-50 p-3 text-amber-900">
        Esta sección es solo para administradores.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Generador con IA</h1>

      {DEMO && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          En la demo puedes generar preguntas, pero no guardarlas en el banco.
        </p>
      )}

      <label className="block text-sm font-medium">
        Regla de Juego
        <select
          value={reglaId}
          onChange={(e) => setReglaId(Number(e.target.value))}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        >
          {REGLAS.map((r) => (
            <option key={r.id} value={r.id}>
              Regla {r.id}: {r.nombre}
            </option>
          ))}
        </select>
      </label>

      <button
        onClick={generar}
        disabled={cargando || guardando}
        className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white disabled:opacity-50"
      >
        {cargando ? "Generando…" : "✨ Generar pregunta"}
      </button>

      {mensaje && (
        <p
          className={`rounded-lg p-3 text-sm ${
            mensaje.tipo === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
          }`}
        >
          {mensaje.texto}
        </p>
      )}

      {generada && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900">
            Revisa la pregunta contra el reglamento antes de guardarla: la IA puede equivocarse.
          </p>
          <h2 className="font-semibold">{generada.pregunta.enunciado}</h2>
          <ul className="space-y-2">
            {generada.pregunta.opciones.map((o, i) => (
              <li
                key={i}
                className={`rounded-lg border p-2 text-sm ${
                  o.es_correcta ? "border-green-600 bg-green-50" : "border-slate-200"
                }`}
              >
                {"ABCD"[i]}) {o.texto} {o.es_correcta && "✓"}
              </li>
            ))}
          </ul>
          {generada.pregunta.explicacion && (
            <p className="text-sm text-slate-600">{generada.pregunta.explicacion}</p>
          )}
          <div className="flex gap-2">
            <button
              onClick={guardar}
              disabled={guardando || DEMO}
              title={DEMO ? "Desactivado en la demo" : undefined}
              className="flex-1 rounded-xl bg-green-600 py-2 font-semibold text-white disabled:opacity-50"
            >
              {DEMO
                ? "Guardar (desactivado en la demo)"
                : guardando
                  ? "Guardando…"
                  : "Guardar en el banco"}
            </button>
            <button
              onClick={generar}
              disabled={cargando || guardando}
              className="rounded-xl border border-slate-300 px-4 py-2"
            >
              Otra
            </button>
          </div>
        </div>
      )}
    </div>
  );
}