// web/src/app/test/fallos/page.tsx
import TestRunner from "@/components/TestRunner";

export default function TestFallos() {
  return (
    <TestRunner
      titulo="Test de fallos"
      url="/api/preguntas/fallos?n=20"
      mensajeVacio="No tienes preguntas falladas pendientes. ¡Buen trabajo!"
    />
  );
}