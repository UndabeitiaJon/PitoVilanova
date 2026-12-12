# ingesta/importar.py
import os
import hashlib
from pathlib import Path

import pymupdf
import mysql.connector
from mysql.connector.errors import IntegrityError
from dotenv import load_dotenv

from extraer import extraer_elementos
from parser import agrupar_preguntas

# Lee el .env que está junto a este archivo, se ejecute desde donde se ejecute
load_dotenv(Path(__file__).parent / ".env")

RUTA_PDF = Path(__file__).parent / "data" / "preguntas.pdf"

# La pregunta 1677 tiene otro formato en el PDF (fondo verde) y el parser no la
# detecta. Se añade a mano con los datos de la captura.
PREGUNTA_1677 = {
    "numero": 1677,
    "enunciado": "Un partido tiene dos tiempos iguales de 45 minutos cada uno. "
                 "¿Puede ser modificado ese tiempo?",
    "opciones": {
        "a": "Sí, por mutuo acuerdo entre el árbitro y los dos equipos "
             "participantes. Siempre que la decisión se tome antes del inicio "
             "del partido y conforme al Reglamento de la Competición.",
        "b": "No, nunca.",
        "c": "Sí, siempre que quiera el equipo visitante.",
        "d": "Ninguna de las respuestas anteriores es correcta.",
    },
    "correcta": "a",
    "avisos": [],
}


def normalizar(texto):
    """Minúsculas y espacios unificados, para comparar sin falsos distintos."""
    return " ".join(texto.lower().split())


def hash_pregunta(enunciado, opciones):
    """
    SHA-256 del enunciado + las opciones ORDENADAS. Así una pregunta con las
    mismas opciones barajadas tiene el mismo hash (es la misma pregunta).
    No incluye la letra correcta.
    """
    texto = normalizar(enunciado) + "|" + "|".join(
        sorted(normalizar(o) for o in opciones))
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def insertar_pregunta(cursor, p, hash_p):
    """
    Inserta 1 fila en preguntas y 4 en opciones. NO hace commit: de eso se
    encarga el bucle principal, para que todo sea una sola transacción.
    """
    cursor.execute(
        "INSERT INTO preguntas (enunciado, hash_enunciado) VALUES (%s, %s)",
        (p["enunciado"], hash_p),
    )
    pregunta_id = cursor.lastrowid   # id autogenerado de la fila recién creada

    filas = [
        (pregunta_id, p["opciones"][letra], letra == p["correcta"])
        for letra in "abcd"
    ]
    cursor.executemany(
        "INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (%s, %s, %s)",
        filas,
    )


def main():
    # 1) Leer el PDF y agrupar en preguntas
    doc = pymupdf.open(RUTA_PDF)
    preguntas = agrupar_preguntas(extraer_elementos(doc))
    preguntas.append(PREGUNTA_1677)
    print(f"Preguntas leídas (con la 1677): {len(preguntas)}")

    # 2) Conectar a MySQL
    conn = mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        charset="utf8mb4",
    )
    cursor = conn.cursor()

    # 3) Insertar, una transacción por pregunta
    vistos = set()           # hashes ya procesados en ESTA ejecución
    insertadas = 0
    duplicadas_pdf = 0       # repetidas dentro del propio PDF
    ya_existentes = 0        # ya estaban en MySQL de una ejecución anterior
    descartadas = []         # preguntas inválidas (sin 4 opciones o sin correcta)
    errores = []

    for p in preguntas:
        # Validación mínima antes de tocar la base de datos
        if p["correcta"] is None or len(p["opciones"]) != 4:
            descartadas.append(p["numero"])
            continue

        h = hash_pregunta(p["enunciado"], list(p["opciones"].values()))

        if h in vistos:
            duplicadas_pdf += 1
            continue
        vistos.add(h)

        try:
            insertar_pregunta(cursor, p, h)
            conn.commit()                  # pregunta + opciones, juntas
            insertadas += 1
        except IntegrityError:
            conn.rollback()                # hash UNIQUE: ya estaba en la BD
            ya_existentes += 1
        except Exception as e:
            conn.rollback()                # cualquier otro fallo: no queda nada a medias
            errores.append((p["numero"], str(e)))

    # 4) Resumen
    print("\n=== RESUMEN ===")
    print("Insertadas ahora:          ", insertadas)
    print("Duplicadas dentro del PDF: ", duplicadas_pdf)
    print("Ya existentes en MySQL:    ", ya_existentes)
    print("Descartadas por inválidas: ", descartadas)
    print("Errores:                   ", errores)

    # 5) Comprobaciones sobre la base de datos
    cursor.execute("SELECT COUNT(*) FROM preguntas")
    print("\nTotal en preguntas:", cursor.fetchone()[0])
    cursor.execute("SELECT COUNT(*) FROM opciones")
    print("Total en opciones: ", cursor.fetchone()[0])
    cursor.execute(
        "SELECT COUNT(*) FROM ("
        "  SELECT pregunta_id FROM opciones"
        "  GROUP BY pregunta_id HAVING SUM(es_correcta) <> 1"
        ") t"
    )
    print("Preguntas sin exactamente 1 correcta:", cursor.fetchone()[0])

    cursor.close()
    conn.close()


if __name__ == "__main__":
    main()