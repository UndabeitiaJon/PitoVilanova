# ingesta/parser.py
from collections import defaultdict
import re
import pymupdf
from extraer import extraer_elementos

RE_OPCION = re.compile(r"^([abcd])\)\s*(.*)$", re.DOTALL)
RE_NUMERO = re.compile(r"^(\d{1,4})(?:\s+(.*))?$", re.DOTALL)
X_MAX_NUMERO = 115


def agrupar_preguntas(elementos):
    preguntas, orden = {}, []
    ticks = []                  # (pagina, y_centro)
    opciones_globales = []      # (pagina, y0, numero, letra)

    grupo = None                # enunciado pendiente: {"numero", "lineas"}
    actual = None               # pregunta cuyas opciones se están leyendo
    letra = None
    previo_era_enunciado = False
    pagina_previa = None

    for e in elementos:
        if e["tipo"] == "tick":
            ticks.append((e["pagina"], (e["y0"] + e["y1"]) / 2))
            continue

        texto = e["texto"]

        # ---------- línea de ENUNCIADO (dentro del rosa) ----------
        if e["enunciado"]:
            if not previo_era_enunciado or e["pagina"] != pagina_previa:
                grupo = {"numero": None, "lineas": []}
            previo_era_enunciado = True
            pagina_previa = e["pagina"]

            m = RE_NUMERO.match(texto)
            if m and e["x0"] < X_MAX_NUMERO and grupo["numero"] is None:
                grupo["numero"] = int(m.group(1))
                if m.group(2):
                    grupo["lineas"].append(m.group(2))
            else:
                grupo["lineas"].append(texto)
            continue

        # ---------- línea que NO es enunciado ----------
        if previo_era_enunciado:
            num = grupo["numero"]
            if num not in preguntas:
                preguntas[num] = {"numero": num,
                                  "enunciado": " ".join(grupo["lineas"]),
                                  "opciones": {}}
                orden.append(num)
            actual = preguntas[num]
            letra = None
            previo_era_enunciado = False

        if actual is None:
            continue

        m = RE_OPCION.match(texto)
        if m:
            letra = m.group(1)
            actual["opciones"][letra] = [m.group(2)]
            opciones_globales.append((e["pagina"], e["y0"], actual["numero"], letra))
        elif letra is not None:
            actual["opciones"][letra].append(texto)

    # ---------- asignar ticks a la opción más cercana (misma página) ----------
    correctas = {}
    for pag, y in ticks:
        cand = [o for o in opciones_globales if o[0] == pag]
        if not cand:
            continue
        _, _, num, let = min(cand, key=lambda o: abs(o[1] - y))
        correctas.setdefault(num, []).append(let)

    # ---------- resultado y validación ----------
    resultado = []
    for n in orden:
        p = preguntas[n]
        avisos = []
        ls = correctas.get(n, [])
        if len(set(ls)) != 1:
            avisos.append(f"ticks: {ls}")
        if len(p["opciones"]) != 4:
            avisos.append(f"{len(p['opciones'])} opciones")
        resultado.append({
            "numero": n,
            "enunciado": p["enunciado"].strip(),
            "opciones": {l: " ".join(t).strip() for l, t in p["opciones"].items()},
            "correcta": ls[0] if len(set(ls)) == 1 else None,
            "avisos": avisos,
        })
    return resultado


if __name__ == "__main__":
    doc = pymupdf.open("ingesta/data/preguntas.pdf")
    preguntas = agrupar_preguntas(extraer_elementos(doc))
    print("Total:", len(preguntas))

    # 1) Preguntas con avisos
    con_avisos = [p for p in preguntas if p["avisos"]]
    print("Con avisos:", len(con_avisos))
    for p in con_avisos[:20]:
        print(p["numero"], p["avisos"])

    # 2) Números que faltan (deberían ser 1..2000)
    numeros = {p["numero"] for p in preguntas}
    faltan = [n for n in range(1, 2001) if n not in numeros]
    print("Faltan:", faltan[:30])

    