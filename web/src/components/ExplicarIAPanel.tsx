// web/src/components/ExplicarIAPanel.tsx
"use client";
import { useState } from "react";

type Msg = { rol: "user" | "model"; texto: string };

const PRIMERO = "Explícame por qué esa es la respuesta correcta y por qué las otras no lo son.";

/** Convierte **negrita** en <strong>, sin interpretar nada más. */
function Texto({ texto }: { texto: string }) {
  const partes = texto.split(/\*\*(.+?)\*\*/g);
  return (
    <span className="whitespace-pre-wrap">
      {partes.map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : p))}
    </span>
  );
}

export default function ExplicarIAPanel({
  preguntaId,
  opcionElegidaId,
}: {
  preguntaId: number;
  opcionElegidaId: number | null;
}) {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Msg[]>([]);
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function enviar(historial: Msg[]) {
    setMensajes(historial);
    setCargando(true);
    setError("");
    try {
      const r = await fetch("/api/ia/explicar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pregunta_id: preguntaId,
          opcion_elegida_id: opcionElegidaId,
          mensajes: historial,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Error de la IA");
      setMensajes([...historial, { rol: "model", texto: d.respuesta }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error de la IA");
    } finally {
      setCargando(false);
    }
  }

  function alternar() {
    const abrir = !abierto;
    setAbierto(abrir);
    if (abrir && mensajes.length === 0) enviar([{ rol: "user", texto: PRIMERO }]);
  }

  function repreguntar(e: React.FormEvent) {
    e.preventDefault();
    const t = texto.trim();
    if (!t || cargando) return;
    setTexto("");
    enviar([...mensajes, { rol: "user", texto: t }]);
  }

  return (
    <div className="mt-4">
      <button
        onClick={alternar}
        className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-800"
      >
        {abierto ? "Ocultar explicación" : "✨ Explicar con IA"}
      </button>

      {abierto && (
        <div className="mt-3 space-y-3 rounded-xl border border-indigo-200 bg-white p-3 text-sm">
          {/* el primer mensaje del usuario es automático, no se muestra */}
          {mensajes.slice(1).map((m, i) => (
            <div
              key={i}
              className={
                m.rol === "user"
                  ? "ml-8 rounded-lg bg-slate-100 p-2"
                  : "rounded-lg bg-indigo-50 p-2"
              }
            >
              <Texto texto={m.texto} />
            </div>
          ))}
          {mensajes[0] && mensajes.length === 1 && !cargando && !error && null}

          {cargando && <p className="text-slate-500">La IA está pensando…</p>}
          {error && (
            <div className="rounded-lg bg-red-50 p-2 text-red-800">
              {error}{" "}
              <button className="underline" onClick={() => enviar(mensajes)}>
                Reintentar
              </button>
            </div>
          )}

          <form onSubmit={repreguntar} className="flex gap-2">
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Pregunta sobre la jugada…"
              maxLength={500}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"
            />
            <button
              disabled={cargando || !texto.trim()}
              className="rounded-lg bg-indigo-600 px-3 py-2 font-medium text-white disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
          <p className="text-xs text-slate-500">
            La IA puede equivocarse. Contrasta lo importante con las Reglas de Juego.
          </p>
        </div>
      )}
    </div>
  );
}