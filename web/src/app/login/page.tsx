// web/src/app/login/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

type Modo = "entrar" | "registro";

// Se resuelve en el build: en la demo se muestra el botón de invitado
const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function Login() {
  const { entrar } = useAuth();
  const router = useRouter();

  const [modo, setModo] = useState<Modo>("entrar");
  const [registro, setRegistro] = useState({ activo: false, requiereCodigo: false });
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [repetir, setRepetir] = useState("");
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Averigua si el registro está activo y si pide código de invitación
  useEffect(() => {
    fetch("/api/auth/registro", { cache: "no-store" })
      .then((r) => r.json())
      .then(setRegistro)
      .catch(() => {});
  }, []);

  function cambiarModo(nuevo: Modo) {
    setModo(nuevo);
    setError("");
    setPassword("");
    setRepetir("");
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setError("");

    if (modo === "registro") {
      if (password.length < 10) return setError("La contraseña debe tener al menos 10 caracteres");
      if (password !== repetir) return setError("Las contraseñas no coinciden");
    }

    setEnviando(true);
    try {
      const r = await fetch(modo === "entrar" ? "/api/auth/login" : "/api/auth/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          modo === "entrar" ? { nombre, password } : { nombre, password, codigo }
        ),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "No se pudo completar la operación");
      entrar(d.usuario);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
      setPassword("");
      setRepetir("");
    } finally {
      setEnviando(false);
    }
  }

  // Demo: crea una cuenta de invitado temporal y entra
  async function entrarInvitado() {
    if (enviando) return;
    setError("");
    setEnviando(true);
    try {
      const r = await fetch("/api/auth/invitado", { method: "POST" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "No se pudo entrar como invitado");
      entrar(d.usuario);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setEnviando(false);
    }
  }

  const campo = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2";

  return (
    <div className="mx-auto max-w-sm space-y-4 pt-6">
      <h1 className="text-2xl font-bold">
        {modo === "entrar" ? "Iniciar sesión" : "Crear cuenta"}
      </h1>

      {DEMO && (
        <div className="space-y-2 rounded-2xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm text-green-900">
            Demo pública: entra sin registrarte. Tus estadísticas son privadas y se borran al
            caducar la sesión.
          </p>
          <button
            type="button"
            onClick={entrarInvitado}
            disabled={enviando}
            className="w-full rounded-xl bg-green-600 py-3 font-semibold text-white disabled:opacity-50"
          >
            {enviando ? "Entrando…" : "Probar como invitado"}
          </button>
          {error && !password && (
            <p className="rounded-lg bg-red-50 p-2 text-sm text-red-800">{error}</p>
          )}
        </div>
      )}

      {registro.activo && (
        <div className="grid grid-cols-2 rounded-xl bg-slate-200 p-1 text-sm font-medium">
          {(["entrar", "registro"] as Modo[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => cambiarModo(m)}
              className={`rounded-lg py-2 ${
                modo === m ? "bg-white shadow-sm" : "text-slate-600"
              }`}
            >
              {m === "entrar" ? "Entrar" : "Registrarse"}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={enviar} className="space-y-3">
        <label className="block text-sm font-medium">
          Usuario
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            maxLength={50}
            required
            className={campo}
          />
          {modo === "registro" && (
            <span className="mt-1 block text-xs font-normal text-slate-500">
              3-50 caracteres: letras, números, guion, guion bajo o punto.
            </span>
          )}
        </label>

        <label className="block text-sm font-medium">
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={modo === "entrar" ? "current-password" : "new-password"}
            maxLength={200}
            required
            className={campo}
          />
          {modo === "registro" && (
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Mínimo 10 caracteres.
            </span>
          )}
        </label>

        {modo === "registro" && (
          <>
            <label className="block text-sm font-medium">
              Repite la contraseña
              <input
                type="password"
                value={repetir}
                onChange={(e) => setRepetir(e.target.value)}
                autoComplete="new-password"
                maxLength={200}
                required
                className={campo}
              />
            </label>

            {registro.requiereCodigo && (
              <label className="block text-sm font-medium">
                Código de invitación
                <input
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  maxLength={100}
                  required
                  className={campo}
                />
              </label>
            )}
          </>
        )}

        {error && !DEMO && (
          <p className="rounded-lg bg-red-50 p-2 text-sm text-red-800">{error}</p>
        )}
        {error && DEMO && password === "" && nombre !== "" && (
          <p className="rounded-lg bg-red-50 p-2 text-sm text-red-800">{error}</p>
        )}

        <button
          disabled={enviando}
          className="w-full rounded-xl bg-green-600 py-3 font-semibold text-white disabled:opacity-50"
        >
          {enviando
            ? modo === "entrar"
              ? "Entrando…"
              : "Creando cuenta…"
            : modo === "entrar"
              ? "Entrar"
              : "Crear cuenta"}
        </button>
      </form>
    </div>
  );
}