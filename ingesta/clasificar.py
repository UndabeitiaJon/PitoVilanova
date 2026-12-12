# ingesta/clasificar.py
import os
import re
import json
import time
import argparse
from collections import Counter
from pathlib import Path

import mysql.connector
from dotenv import load_dotenv
from google import genai
from google.genai import types

from prompt_clasificacion import (
    construir_prompt_sistema,
    construir_prompt_usuario,
    REGLAS_VALIDAS,
    CONFIANZAS_VALIDAS,
)

load_dotenv(Path(__file__).parent / ".env")

MAX_REINTENTOS = 3
PAUSA_ENTRE_LOTES = 1.0   # segundos; evita saturar el límite de peticiones


# ---------------------------------------------------------------- MySQL
def conectar():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        charset="utf8mb4",
    )


def obtener_pendientes(cursor, limite=None):
    """Devuelve las preguntas con regla_id NULL, con sus 4 opciones."""
    sql = "SELECT id, enunciado FROM preguntas WHERE regla_id IS NULL ORDER BY id"
    if limite:
        sql += " LIMIT %s"
        cursor.execute(sql, (limite,))
    else:
        cursor.execute(sql)
    preguntas = [{"id": i, "enunciado": e, "opciones": {}} for i, e in cursor.fetchall()]
    if not preguntas:
        return []

    por_id = {p["id"]: p for p in preguntas}
    marcadores = ", ".join(["%s"] * len(por_id))
    cursor.execute(
        f"SELECT pregunta_id, texto FROM opciones "
        f"WHERE pregunta_id IN ({marcadores}) ORDER BY pregunta_id, id",
        list(por_id.keys()),
    )
    contador = Counter()
    for pregunta_id, texto in cursor.fetchall():
        letra = "abcd"[contador[pregunta_id]]   # se insertaron en orden a, b, c, d
        contador[pregunta_id] += 1
        por_id[pregunta_id]["opciones"][letra] = texto
    return preguntas


def guardar(cursor, conn, validos):
    """validos: lista de (id, regla, confianza). Un commit por lote."""
    cursor.executemany(
        "UPDATE preguntas SET regla_id = %s, confianza_regla = %s "
        "WHERE id = %s AND regla_id IS NULL",
        [(regla, confianza, id_) for id_, regla, confianza in validos],
    )
    conn.commit()


# ---------------------------------------------------------------- Gemini
def llamar_modelo(client, lote, prompt_sistema):
    """Llama a Gemini y devuelve el texto de la respuesta."""
    respuesta = client.models.generate_content(
        model=os.getenv("GEMINI_MODEL"),
        contents=construir_prompt_usuario(lote),
        config=types.GenerateContentConfig(
            system_instruction=prompt_sistema,
            response_mime_type="application/json",
            temperature=0,
        ),
    )
    return respuesta.text


def parsear_json(texto):
    """Convierte la respuesta en lista. Tolera bloques ```json por si acaso."""
    texto = re.sub(r"^```(?:json)?\s*|\s*```$", "", texto.strip())
    datos = json.loads(texto)
    if not isinstance(datos, list):
        raise ValueError("La respuesta no es una lista JSON")
    return datos


def validar_lote(datos, ids_esperados):
    """
    Devuelve (validos, rechazados).
      validos:    lista de (id, regla, confianza) correctos
      rechazados: ids esperados que faltan o llegaron con datos inválidos
    """
    validos, vistos = [], set()
    for item in datos:
        if not isinstance(item, dict):
            continue
        id_ = item.get("id")
        regla = item.get("regla")
        confianza = item.get("confianza")

        if id_ not in ids_esperados or id_ in vistos:
            continue                      # id inventado o repetido
        if not isinstance(regla, int) or isinstance(regla, bool):
            continue
        if regla not in REGLAS_VALIDAS:
            continue                      # fuera de 1-17
        if confianza not in CONFIANZAS_VALIDAS:
            continue

        vistos.add(id_)
        validos.append((id_, regla, confianza))

    rechazados = [i for i in ids_esperados if i not in vistos]
    return validos, rechazados


def clasificar_lote(client, lote, prompt_sistema):
    """Llama al modelo con reintentos. Devuelve (validos, rechazados)."""
    ids_esperados = [p["id"] for p in lote]
    for intento in range(1, MAX_REINTENTOS + 1):
        try:
            texto = llamar_modelo(client, lote, prompt_sistema)
            return validar_lote(parsear_json(texto), ids_esperados)
        except Exception as e:
            print(f"   intento {intento}/{MAX_REINTENTOS} falló: {type(e).__name__}: {str(e)[:150]}")
            if intento < MAX_REINTENTOS:
                time.sleep(2 ** intento)     # espera 2 s, 4 s...
    return [], ids_esperados


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=None,
                    help="procesar solo N preguntas (para pruebas)")
    ap.add_argument("--lote", type=int, default=20, help="preguntas por llamada")
    ap.add_argument("--dry-run", action="store_true",
                    help="muestra la clasificación sin guardar nada")
    args = ap.parse_args()

    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    prompt_sistema = construir_prompt_sistema()

    conn = conectar()
    cursor = conn.cursor()

    pendientes = obtener_pendientes(cursor, args.limit)
    print(f"Pendientes de clasificar: {len(pendientes)}")
    if not pendientes:
        return

    total_validos, total_rechazados = [], []
    por_id = {p["id"]: p for p in pendientes}

    for i in range(0, len(pendientes), args.lote):
        lote = pendientes[i:i + args.lote]
        n_lote = i // args.lote + 1
        print(f"Lote {n_lote}: preguntas {lote[0]['id']}-{lote[-1]['id']}")

        validos, rechazados = clasificar_lote(client, lote, prompt_sistema)

        if args.dry_run:
            for id_, regla, conf in validos:
                print(f"   [{id_}] regla {regla} ({conf}) | {por_id[id_]['enunciado'][:70]}")
        elif validos:
            guardar(cursor, conn, validos)

        total_validos.extend(validos)
        total_rechazados.extend(rechazados)
        time.sleep(PAUSA_ENTRE_LOTES)

    # ------------------------------------------------------------ resumen
    print("\n=== RESUMEN ===")
    print("Clasificadas:", len(total_validos), "| Rechazadas (siguen en NULL):", len(total_rechazados))
    print("Por confianza:", dict(Counter(c for _, _, c in total_validos)))
    print("Por regla:    ", dict(sorted(Counter(r for _, r, _ in total_validos).items())))
    if total_rechazados:
        print("Ids rechazados:", total_rechazados[:30])
    if args.dry_run:
        print("(dry-run: no se ha guardado nada)")

    cursor.close()
    conn.close()


if __name__ == "__main__":
    main()