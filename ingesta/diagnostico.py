# ingesta/diagnostico.py
import pymupdf
from collections import defaultdict
from extraer import extraer_elementos
from parser import agrupar_preguntas

def normalizar(t):
    return " ".join(t.lower().split())


doc = pymupdf.open("ingesta/data/preguntas.pdf")
preguntas = agrupar_preguntas(extraer_elementos(doc))
print("Total:", len(preguntas))

# --- Agrupar por enunciado normalizado ---
grupos = defaultdict(list)
for p in preguntas:
    grupos[normalizar(p["enunciado"])].append(p)

repetidos = {k: v for k, v in grupos.items() if len(v) > 1}
print(len(repetidos), "enunciados repetidos")

# --- Clasificar en A / B / C (con la correcta ya normalizada) ---
caso_a = caso_b = caso_c = 0
for enun, lista in repetidos.items():
    firmas = {
        (tuple(normalizar(p["opciones"][l]) for l in "abcd"),
         normalizar(p["opciones"][p["correcta"]]))
        for p in lista
    }
    opciones = {f[0] for f in firmas}
    if len(firmas) == 1:
        caso_a += 1
    elif len(opciones) > 1:
        caso_b += 1
    else:
        caso_c += 1
        print("REVISAR:", [p["numero"] for p in lista], enun[:60])

print("A (duplicadas):", caso_a, "| B (opciones distintas):", caso_b,
      "| C (correcta distinta):", caso_c)

# --- Duplicadas barajadas ---
casos_barajados = 0
ejemplos = []
for enun, lista in repetidos.items():
    firmas_exactas = {
        tuple(normalizar(p["opciones"][l]) for l in "abcd") for p in lista}
    firmas_ordenadas = {
        tuple(sorted(normalizar(p["opciones"][l]) for l in "abcd")) for p in lista}
    correctas = {normalizar(p["opciones"][p["correcta"]]) for p in lista}

    if len(firmas_ordenadas) == 1 and len(firmas_exactas) > 1 and len(correctas) == 1:
        casos_barajados += 1
        ejemplos.append([p["numero"] for p in lista])

print("Mismas opciones en distinto orden:", casos_barajados)
print("Ejemplos:", ejemplos[:10])

import random

for p in random.sample(preguntas, 5):
    print("=" * 60)
    print("Nº", p["numero"], "| correcta:", p["correcta"])
    print(p["enunciado"])
    for l in "abcd":
        marca = "  <-- TICK" if l == p["correcta"] else ""
        print(f"  {l}) {p['opciones'][l]}{marca}")