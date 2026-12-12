// web/src/app/test/aleatorio/page.tsx
import TestRunner from "@/components/TestRunner";

export default function TestAleatorio() {
  return <TestRunner titulo="Test aleatorio" url="/api/preguntas/aleatorias?n=20" />;
}