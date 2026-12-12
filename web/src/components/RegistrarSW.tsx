// web/src/components/RegistrarSW.tsx
"use client";
import { useEffect } from "react";

export default function RegistrarSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    } else {
      // En desarrollo: elimina cualquier service worker antiguo y su caché
      navigator.serviceWorker
        .getRegistrations()
        .then((registros) => registros.forEach((r) => r.unregister()));
      if ("caches" in window) {
        caches.keys().then((claves) => claves.forEach((k) => caches.delete(k)));
      }
    }
  }, []);

  return null;
}