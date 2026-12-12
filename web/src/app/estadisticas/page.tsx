// web/src/app/estadisticas/page.tsx
"use client";
import { useEffect, useState } from "react";
import StatsTable, { type EstadisticaRegla } from "@/components/StatsTable";

type Datos = {
  total: { intentos: number; aciertos: number; pct_acierto: number | null };
  reglas: EstadisticaRegla[];
};

export default function Estadisticas() {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/estadisticas", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setDatos)
      .catch(() => setError(true));
  }, []);

  if (error) return <p className="text-red-700">No se pudieron cargar las estadísticas.</p>;
  if (!datos) return <p className="text-slate-500">Cargando…</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Estadísticas</h1>
      <div className="rounded-2xl bg-green-600 p-4 text-white">
        <p className="text-sm opacity-90">Acierto global</p>
        <p className="text-4xl font-bold">
          {datos.total.pct_acierto === null ? "—" : `${datos.total.pct_acierto}%`}
        </p>
        <p className="text-sm opacity-90">
          {datos.total.aciertos} aciertos en {datos.total.intentos} intentos
        </p>
      </div>
      <StatsTable reglas={datos.reglas} />
    </div>
  );
}