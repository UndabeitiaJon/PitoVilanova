# ingesta/generar_iconos.py
from pathlib import Path
from PIL import Image, ImageDraw

salida = Path(__file__).parent.parent / "web" / "public" / "icons"
salida.mkdir(parents=True, exist_ok=True)

for t in (192, 512):
    img = Image.new("RGB", (t, t), "#16a34a")
    d = ImageDraw.Draw(img)
    m = t * 0.22
    d.ellipse([m, m, t - m, t - m], fill="white")
    r = t * 0.1
    d.ellipse([t / 2 - r, t / 2 - r, t / 2 + r, t / 2 + r], fill="#16a34a")
    img.save(salida / f"icon-{t}.png")
    print("creado", t)