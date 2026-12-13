// web/src/app/api/preguntas/route.ts
import { pool } from "@/lib/db";
import { exigirAdmin } from "@/lib/auth";
import { hashPregunta } from "@/lib/hash";
import { blockInDemo } from "@/lib/demo-guard";
import { NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2";

export async function POST(request: Request) {
  // En modo demo no se puede escribir en el banco de preguntas (403)
  const demoBloqueo = blockInDemo();
  if (demoBloqueo) return demoBloqueo;

  // 401 si no hay sesión, 403 si el usuario no es administrador
  const guarda = await exigirAdmin();
  if (!guarda.ok) return guarda.respuesta;

  const body = await request.json().catch(() => null);

  const reglaId = Number(body?.regla_id);
  const enunciado = typeof body?.enunciado === "string" ? body.enunciado.trim() : "";
  const opciones = body?.opciones;
  const explicacion =
    typeof body?.explicacion_base === "string" && body.explicacion_base.trim() !== ""
      ? body.explicacion_base.trim()
      : null;

  // --- Validación: nunca se confía en lo que llega del cliente ---
  if (!Number.isInteger(reglaId) || reglaId < 1 || reglaId > 17) {
    return NextResponse.json({ error: "regla_id debe estar entre 1 y 17" }, { status: 400 });
  }
  if (enunciado.length < 10 || enunciado.length > 2000) {
    return NextResponse.json({ error: "Enunciado inválido" }, { status: 400 });
  }
  if (
    !Array.isArray(opciones) ||
    opciones.length !== 4 ||
    !opciones.every(
      (o: any) =>
        typeof o?.texto === "string" && o.texto.trim() !== "" && o.texto.length <= 2000
    )
  ) {
    return NextResponse.json({ error: "Deben ser 4 opciones con texto" }, { status: 400 });
  }
  if (opciones.filter((o: any) => o.es_correcta === true).length !== 1) {
    return NextResponse.json({ error: "Debe haber exactamente 1 opción correcta" }, { status: 400 });
  }

  const textos: string[] = opciones.map((o: any) => o.texto.trim());
  const hash = hashPregunta(enunciado, textos);

  // --- Transacción: la pregunta y sus 4 opciones, o nada ---
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [res] = await conn.query<ResultSetHeader>(
      `INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, explicacion_base, es_generada_por_ia)
       VALUES (?, 'alta', ?, ?, ?, TRUE)`,
      [reglaId, enunciado, hash, explicacion]
    );
    const preguntaId = res.insertId;

    await conn.query(
      "INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES ?",
      [opciones.map((o: any, i: number) => [preguntaId, textos[i], o.es_correcta === true])]
    );

    await conn.commit();
    return NextResponse.json({ id: preguntaId }, { status: 201 });
  } catch (e: any) {
    await conn.rollback();
    if (e?.code === "ER_DUP_ENTRY") {
      return NextResponse.json({ error: "Esa pregunta ya existe en el banco" }, { status: 409 });
    }
    console.error("Error al guardar la pregunta:", e);
    return NextResponse.json({ error: "No se pudo guardar la pregunta" }, { status: 500 });
  } finally {
    conn.release();
  }
}