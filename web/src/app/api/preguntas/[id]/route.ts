// web/src/app/api/preguntas/[id]/route.ts
import { pool } from "@/lib/db";
import { exigirAdmin } from "@/lib/auth";
import { hashPregunta } from "@/lib/hash";
import { blockInDemo } from "@/lib/demo-guard";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

// En Next.js 16 los parámetros de la ruta llegan como una promesa
type Contexto = { params: Promise<{ id: string }> };

async function leerId(ctx: Contexto): Promise<number | null> {
  const { id } = await ctx.params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function normalizar(t: string): string {
  return t.toLowerCase().split(/\s+/).filter(Boolean).join(" ");
}

type OpcionEntrada = { id: number; texto: string; es_correcta: boolean };

// ------------------------------------------------------------------ GET
// Devuelve la pregunta CON la correcta marcada (solo administradores).
export async function GET(_request: Request, ctx: Contexto) {
  const guarda = await exigirAdmin();
  if (!guarda.ok) return guarda.respuesta;

  const id = await leerId(ctx);
  if (id === null) return NextResponse.json({ error: "Id inválido" }, { status: 400 });

  const [pregs] = await pool.query<RowDataPacket[]>(
    "SELECT id, regla_id, enunciado FROM preguntas WHERE id = ?",
    [id]
  );
  if (pregs.length === 0) {
    return NextResponse.json({ error: "Pregunta no encontrada" }, { status: 404 });
  }
  const [ops] = await pool.query<RowDataPacket[]>(
    "SELECT id, texto, es_correcta FROM opciones WHERE pregunta_id = ? ORDER BY id",
    [id]
  );

  return NextResponse.json({
    pregunta: {
      id: Number(pregs[0].id),
      regla_id: pregs[0].regla_id === null ? null : Number(pregs[0].regla_id),
      enunciado: pregs[0].enunciado as string,
      opciones: ops.map((o) => ({
        id: Number(o.id),
        texto: o.texto as string,
        es_correcta: Number(o.es_correcta) === 1,
      })),
    },
  });
}

// ------------------------------------------------------------------ PATCH
export async function PATCH(request: Request, ctx: Contexto) {
  // En modo demo no se puede editar el banco de preguntas (403)
  const demoBloqueo = blockInDemo();
  if (demoBloqueo) return demoBloqueo;

  const guarda = await exigirAdmin();
  if (!guarda.ok) return guarda.respuesta;

  const id = await leerId(ctx);
  if (id === null) return NextResponse.json({ error: "Id inválido" }, { status: 400 });

  const body = await request.json().catch(() => null);

  const enunciado = typeof body?.enunciado === "string" ? body.enunciado.trim() : "";
  const reglaId =
    body?.regla_id === null || body?.regla_id === undefined ? null : Number(body.regla_id);
  const reiniciar = body?.reiniciar_historial === true;
  const opciones = body?.opciones;

  // --- Validación: nada de lo que llega del cliente se da por bueno ---
  if (reglaId !== null && (!Number.isInteger(reglaId) || reglaId < 1 || reglaId > 17)) {
    return NextResponse.json({ error: "La regla debe estar entre 1 y 17" }, { status: 400 });
  }
  if (enunciado.length < 10 || enunciado.length > 2000) {
    return NextResponse.json(
      { error: "El enunciado debe tener entre 10 y 2000 caracteres" },
      { status: 400 }
    );
  }
  if (
    !Array.isArray(opciones) ||
    opciones.length !== 4 ||
    !opciones.every(
      (o: any) =>
        Number.isInteger(o?.id) &&
        typeof o?.texto === "string" &&
        o.texto.trim() !== "" &&
        o.texto.trim().length <= 2000 &&
        typeof o?.es_correcta === "boolean"
    )
  ) {
    return NextResponse.json(
      { error: "Deben ser 4 opciones con texto (hasta 2000 caracteres cada una)" },
      { status: 400 }
    );
  }

  const items: OpcionEntrada[] = opciones.map((o: any) => ({
    id: o.id as number,
    texto: (o.texto as string).trim(),
    es_correcta: o.es_correcta as boolean,
  }));

  if (items.filter((o) => o.es_correcta).length !== 1) {
    return NextResponse.json({ error: "Debe haber exactamente 1 opción correcta" }, { status: 400 });
  }
  if (new Set(items.map((o) => o.id)).size !== 4) {
    return NextResponse.json({ error: "Opciones repetidas en la petición" }, { status: 400 });
  }
  if (new Set(items.map((o) => normalizar(o.texto))).size !== 4) {
    return NextResponse.json({ error: "Hay dos opciones con el mismo texto" }, { status: 400 });
  }

  const hash = hashPregunta(enunciado, items.map((o) => o.texto));

  // --- Transacción: o se guarda todo, o nada ---
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // FOR UPDATE bloquea la fila mientras dura la edición
    const [pregs] = await conn.query<RowDataPacket[]>(
      "SELECT regla_id, confianza_regla FROM preguntas WHERE id = ? FOR UPDATE",
      [id]
    );
    if (pregs.length === 0) {
      await conn.rollback();
      return NextResponse.json({ error: "Pregunta no encontrada" }, { status: 404 });
    }

    // Las 4 opciones enviadas deben ser exactamente las de esta pregunta
    const [actuales] = await conn.query<RowDataPacket[]>(
      "SELECT id FROM opciones WHERE pregunta_id = ?",
      [id]
    );
    const idsActuales = new Set(actuales.map((o) => Number(o.id)));
    if (idsActuales.size !== 4 || !items.every((o) => idsActuales.has(o.id))) {
      await conn.rollback();
      return NextResponse.json(
        { error: "Las opciones no corresponden a esta pregunta" },
        { status: 400 }
      );
    }

    // Si cambias la regla, la clasificación queda marcada como revisada a mano
    const reglaAnterior = pregs[0].regla_id === null ? null : Number(pregs[0].regla_id);
    const reglaCambio = reglaAnterior !== reglaId;
    const confianza = reglaCambio
      ? reglaId === null
        ? null
        : "alta"
      : (pregs[0].confianza_regla as string | null);

    await conn.query(
      `UPDATE preguntas
       SET enunciado = ?, regla_id = ?, hash_enunciado = ?, confianza_regla = ?
       WHERE id = ?`,
      [enunciado, reglaId, hash, confianza, id]
    );

    for (const o of items) {
      await conn.query(
        "UPDATE opciones SET texto = ?, es_correcta = ? WHERE id = ? AND pregunta_id = ?",
        [o.texto, o.es_correcta, o.id, id]
      );
    }

    if (reiniciar) {
      await conn.query("DELETE FROM historial_respuestas WHERE pregunta_id = ?", [id]);
    }

    await conn.commit();
    return NextResponse.json({
      ok: true,
      correcta_id: items.find((o) => o.es_correcta)!.id,
      historial_reiniciado: reiniciar,
    });
  } catch (e: any) {
    await conn.rollback();
    if (e?.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { error: "Ya existe otra pregunta con ese mismo enunciado y opciones" },
        { status: 409 }
      );
    }
    console.error("Error al actualizar la pregunta:", e);
    return NextResponse.json({ error: "No se pudo guardar la pregunta" }, { status: 500 });
  } finally {
    conn.release();
  }
}