\# Test de Arbitraje



Aplicación web (PWA) para preparar el examen de arbitraje de fútbol con las 17 Reglas de Juego de la IFAB.



\*\*Demo:\*\* https://testarbitraje.vercel.app (entra como invitado)



<!-- Añade aquí una captura: !\[Test](docs/captura-test.png) -->



\## Funcionalidades

\- Test aleatorio, por temas y de fallos, con opciones barajadas y corrección inmediata.

\- Estadísticas de acierto por Regla de Juego.

\- Tutor con IA que explica cada respuesta y admite repreguntas.

\- Generador de preguntas con IA basado en preguntas reales de referencia.

\- Edición de preguntas para administradores.

\- Cuentas de usuario con sesiones propias; en la demo, cuentas de invitado temporales.



\## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · MySQL · Gemini · Upstash Redis · Python (ingesta)



\## Decisiones técnicas

\- \*\*Extracción del PDF:\*\* la respuesta correcta se detecta por la posición (coordenadas) del tick respecto a cada opción, con PyMuPDF. El enunciado se identifica por el color de fondo.

\- \*\*Clasificación por regla:\*\* un LLM clasifica cada pregunta en una de las 17 reglas, con salida JSON validada, reintentos y nivel de confianza.

\- \*\*Sin duplicados:\*\* hash SHA-256 del enunciado y las opciones normalizadas y ordenadas, con índice único en MySQL.

\- \*\*Respuesta correcta solo en el servidor:\*\* la API nunca la envía antes de que el usuario conteste.

\- \*\*Seguridad:\*\* contraseñas con scrypt, sesiones con token hasheado en BD, bloqueo tras intentos fallidos, consultas parametrizadas, validación de toda entrada.

\- \*\*Resiliencia de la IA:\*\* reintentos con espera y modelo de respaldo.

\- \*\*Modo demo:\*\* límite de ráfaga, por visitante y global (Upstash Redis), escrituras bloqueadas, cuentas de invitado temporales y usuario MySQL de permisos mínimos.



\## Ejecutar en local

1\. `docker compose up -d` (MySQL con esquema y preguntas de ejemplo, en el puerto 3307).

2\. `cd web`, copia `.env.example` a `.env.local` y rellénalo (`DB\_HOST=127.0.0.1`, `DB\_PORT=3307`, `DB\_USER=arbitraje`, `DB\_PASSWORD=arbitraje\_local\_dev`, `DB\_NAME=arbitraje`, más tu `GEMINI\_API\_KEY` y `GEMINI\_MODEL`).

3\. Crea un administrador: `py -3 ingesta/crear\_usuario.py admin --admin` (necesita `ingesta/.env`).

4\. `npm install` y `npm run dev`.



\## Sobre el banco de preguntas

El banco original (\~2.000 preguntas) procede de un material con derechos de terceros y \*\*no se incluye\*\*. El repo trae 34 preguntas originales en `db/seed\_demo.sql`. Los scripts de `ingesta/` muestran cómo se procesó el PDF.



> Las preguntas de ejemplo y las generadas por IA pueden contener errores: contrasta siempre con el reglamento IFAB vigente.



\## Licencia

Todos los derechos reservados. Ver `LICENSE`.

