// web/src/app/layout.tsx
import type { Metadata, Viewport } from "next";
import "./globals.css";
import RegistrarSW from "@/components/RegistrarSW";
import AuthProvider from "@/components/AuthProvider";
import Navegacion from "@/components/Navegacion";

export const metadata: Metadata = {
  title: "Test de Arbitraje",
  description: "Prepara el examen de arbitraje con las 17 Reglas de Juego",
  appleWebApp: { capable: true, title: "Arbitraje" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#16a34a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-dvh bg-slate-50 text-slate-900 antialiased">
        <AuthProvider>
          <Navegacion />
          <main className="mx-auto w-full max-w-2xl px-4 py-6">{children}</main>
        </AuthProvider>
        <RegistrarSW />
      </body>
    </html>
  );
}