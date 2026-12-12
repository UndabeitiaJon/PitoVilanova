// web/src/components/TestRunner.tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import QuizCard, { type Resultado } from "./QuizCard";
import type { EdicionAplicada } from "./EditorPregunta";
import type { PreguntaTest } from "@/lib/preguntas";

type Fase = "cargando" | "test" | "fin" | "vacio" | "error";

export default function TestRunner({
  url,
  titulo,
  mensajeVacio = "No hay preguntas disponibles.",
}: {
  url: string;
  titulo: string;
  mensajeVacio?: string;
}) {
  const [ronda, setRonda] = useState(0);
  const [fase, setFase] = useState<Fase>("cargando");
  const [preguntas, setPreguntas] = useState<PreguntaTest[]>([]);
  const [indice, setIndice] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  // Carga las preguntas al entrar y cada vez que cambia `ronda`
  useEffect(() => {
    let cancelado = false;
    fetch(url, { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => {
        if (cancelado) return;
        const lista = d.preguntas as PreguntaTest[];
        setPreguntas(lista);
        setFase(lista.length ? "test" : "vacio");
      })
      .catch(() => {
        if (!cancelado) setFase("error");
      });
    return () => {
      cancelado = true;
    };
  }, [url, ronda]);

  function repetir() {
    setFase("cargando");
    setIndice(0);
    setElegida(null);
    setResultado(null);
    setAciertos(0);
    setError("");
    setRonda((r) => r + 1);
  }

  async function responder(opcionId: number) {
    if (resultado || enviando) return;
    setEnviando(true);
    setError("");
    try {
      const r = await fetch("/api/respuestas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pregunta_id: preguntas[indice].id, opcion_id: opcionId }),
      });
      if (!r.ok) throw new Error();
      const d: Resultado = await r.json();
      setElegida(opcionId);
      setResultado(d);
      if (d.es_acierto) setAciertos((a) => a + 1);
    } catch {
      setError("No se pudo guardar la respuesta. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  // El administrador ha editado la pregunta: se refresca en pantalla sin recargar el test
  function aplicarEdicion(e: EdicionAplicada) {
    setPreguntas((prev) =>
      prev.map((p) =>
        p.id !== e.id
          ? p
          : {
              ...p,
              enunciado: e.enunciado,
              regla_id: e.regla_id,
              opciones: p.opciones.map((o) => ({ ...o, texto: e.opciones[o.id] ?? o.texto })),
            }
      )
    );

    // Si ya habías respondido y la correcta cambió, se recalcula el verde y el rojo
    if (resultado && preguntas[indice]?.id === e.id) {
      const acierto = elegida === e.correcta_id;
      if (acierto !== resultado.es_acierto) setAciertos((a) => a + (acierto ? 1 : -1));
      setResultado({ es_acierto: acierto, opcion_correcta_id: e.correcta_id });
    }
  }

  function siguiente() {
    if (indice + 1 >= preguntas.length) {
      setFase("fin");
    } else {
      setIndice(indice + 1);
      setElegida(null);
      setResultado(null);
    }
  }

  if (fase === "cargando") return <p className="text-slate-500">Cargando preguntas…</p>;

  if (fase === "error")
    return (
      <div className="space-y-3">
        <p className="text-red-700">No se pudieron cargar las preguntas.</p>
        <button onClick={repetir} className="rounded-lg bg-green-600 px-4 py-2 text-white">
          Reintentar
        </button>
      </div>
    );

  if (fase === "vacio")
    return (
      <div className="space-y-3 text-center">
        <p className="text-4xl">🎉</p>
        <p>{mensajeVacio}</p>
        <Link href="/" className="inline-block rounded-lg bg-green-600 px-4 py-2 text-white">
          Volver al inicio
        </Link>
      </div>
    );

  if (fase === "fin") {
    const total = preguntas.length;
    const pct = Math.round((aciertos / total) * 100);
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-xl font-bold">{titulo}: terminado</h1>
        <p className="text-5xl font-bold text-green-700">{pct}%</p>
        <p>
          {aciertos} aciertos de {total}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            onClick={repetir}
            className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white"
          >
            Otro test
          </button>
          <Link href="/test/fallos" className="rounded-lg border border-slate-300 bg-white px-4 py-2">
            Repasar fallos
          </Link>
          <Link
            href="/estadisticas"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2"
          >
            Estadísticas
          </Link>
        </div>
      </div>
    );
  }

  const actual = preguntas[indice];
  const avance = ((indice + (resultado ? 1 : 0)) / preguntas.length) * 100;

  return (
    <div>
      <div className="mb-4">
        <div className="mb-1 flex justify-between text-xs text-slate-500">
          <span>{titulo}</span>
          <span>
            {indice + 1} / {preguntas.length}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-green-500 transition-all" style={{ width: `${avance}%` }} />
        </div>
      </div>

      <QuizCard
        key={actual.id}
        pregunta={actual}
        elegida={elegida}
        resultado={resultado}
        bloqueado={enviando}
        onElegir={responder}
        onEditada={aplicarEdicion}
      />

      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      {resultado && (
        <button
          onClick={siguiente}
          className="mt-6 w-full rounded-xl bg-green-600 py-3 font-semibold text-white"
        >
          {indice + 1 >= preguntas.length ? "Ver resultado" : "Siguiente →"}
        </button>
      )}
    </div>
  );
}