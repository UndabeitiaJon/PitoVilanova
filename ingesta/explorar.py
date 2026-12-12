# ingesta/extraer.py
import pymupdf

PALABRAS_IGNORADAS = {"incorrecto", "correcto"}
ROSA = (1.0, 0.745, 0.745)


def es_rosa(fill, tol=0.02):
    return fill is not None and all(abs(a - b) < tol for a, b in zip(fill, ROSA))


def extraer_elementos(doc, max_paginas=None):
    """Lista plana en orden de lectura. Cada línea de texto lleva
    'enunciado': True si su centro cae dentro de un rectángulo rosa."""
    elementos = []
    total = len(doc) if max_paginas is None else min(max_paginas, len(doc))

    for num_pag in range(total):
        page = doc[num_pag]
        pagina = []

        # Rectángulos rosas de esta página (fondo del enunciado)
        rosas = [d["rect"] for d in page.get_drawings() if es_rosa(d.get("fill"))]

        def en_rosa(x0, y0, x1, y1):
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            return any(r.x0 <= cx <= r.x1 and r.y0 <= cy <= r.y1 for r in rosas)

        for bloque in page.get_text("dict")["blocks"]:
            if bloque["type"] != 0:
                continue
            for linea in bloque["lines"]:
                texto = "".join(s["text"] for s in linea["spans"]).strip()
                if not texto or texto.lower() in PALABRAS_IGNORADAS:
                    continue
                x0, y0, x1, y1 = linea["bbox"]
                pagina.append({"tipo": "texto", "pagina": num_pag, "x0": x0,
                               "y0": y0, "y1": y1, "texto": texto,
                               "enunciado": en_rosa(x0, y0, x1, y1)})

        for img in page.get_image_info():
            x0, y0, x1, y1 = img["bbox"]
            if 10 <= x1 - x0 <= 30 and 10 <= y1 - y0 <= 30:
                pagina.append({"tipo": "tick", "pagina": num_pag,
                               "x0": x0, "y0": y0, "y1": y1})

        pagina.sort(key=lambda e: (e["y0"], e["x0"]))
        elementos.extend(pagina)
    return elementos