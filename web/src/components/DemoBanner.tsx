// web/src/components/DemoBanner.tsx
export default function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return null;
  return (
    <div className="bg-amber-100 px-3 py-2 text-center text-sm text-amber-900">
      Modo demo: la IA tiene límite diario y no se pueden guardar preguntas.{" "}
      <a
        href="https://github.com/UndabeitiaJon/TestArbitraje.git"
        className="underline"
        target="_blank"
        rel="noopener noreferrer"
      >
        Ver código
      </a>
    </div>
  );
}