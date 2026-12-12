// web/src/components/AuthProvider.tsx
"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export type Usuario = { id: number; nombre: string; rol: "admin" | "usuario" };

type Contexto = {
  usuario: Usuario | null;
  entrar: (u: Usuario) => void;
  salir: () => Promise<void>;
};

const AuthContext = createContext<Contexto>({
  usuario: null,
  entrar: () => {},
  salir: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const enLogin = pathname === "/login";

  // Al arrancar, pregunta al servidor quién es el usuario
  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUsuario(d?.usuario ?? null))
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
  }, []);

  // Redirecciones según haya sesión o no
  useEffect(() => {
    if (cargando) return;
    if (!usuario && !enLogin) router.replace("/login");
    if (usuario && enLogin) router.replace("/");
  }, [cargando, usuario, enLogin, router]);

  async function salir() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUsuario(null);
  }

  if (cargando) return <p className="p-6 text-center text-slate-500">Cargando…</p>;
  if (!usuario && !enLogin) return null; // mientras redirige, no se muestra nada

  return (
    <AuthContext.Provider value={{ usuario, entrar: setUsuario, salir }}>
      {children}
    </AuthContext.Provider>
  );
}