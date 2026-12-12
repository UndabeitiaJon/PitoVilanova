// web/src/components/StatsTable.tsx
export type EstadisticaRegla = {
  regla_id: number;
  nombre: string;
  preguntas: number;
  intentos: number;
  aciertos: number;
  fallos: number;
  pct_acierto: number | null;
  pct_fallo: number | null;
};

export default function StatsTable({ reglas }: { reglas: EstadisticaRegla[] }) {
  return (
    <ul className="space-y-3">
      {reglas.map((r) => (
        <li key={r.regla_id} className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-medium">
              {r.regla_id}. {r.nombre}
            </span>
            <span className="shrink-0 text-xs text-slate-500">{r.preguntas} preg.</span>
          </div>

          {r.intentos === 0 ? (
            <p className="mt-2 text-sm text-slate-400">Sin intentos todavía — </p>
          ) : (
            <>
              <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="bg-green-500" style={{ width: `${r.pct_acierto}%` }} />
                <div className="bg-red-500" style={{ width: `${r.pct_fallo}%` }} />
              </div>
              <p className="mt-1 text-sm">
                <span className="text-green-700">{r.pct_acierto}% acierto</span>
                {" · "}
                <span className="text-red-700">{r.pct_fallo}% fallo</span>
                <span className="text-slate-400"> ({r.intentos} intentos)</span>
              </p>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}