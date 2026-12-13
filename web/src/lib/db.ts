// web/src/lib/db.ts
import mysql from "mysql2/promise";

// En desarrollo, Next.js recarga los módulos al guardar. Guardamos el pool en
// globalThis para reutilizarlo y no crear uno nuevo en cada recarga.
const globalForDb = globalThis as unknown as { pool?: mysql.Pool };

export const pool =
  globalForDb.pool ??
  mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl:
      process.env.DB_SSL === "true"
        ? {
            rejectUnauthorized: true,
            ...(process.env.DB_CA ? { ca: process.env.DB_CA } : {}),
          }
        : undefined,
    waitForConnections: true,
    connectionLimit: 5, // serverless: pocas conexiones por instancia
    charset: "utf8mb4",
  });

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;