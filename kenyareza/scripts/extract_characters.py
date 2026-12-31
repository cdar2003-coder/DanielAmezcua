#!/usr/bin/env python3
"""Recorta la lámina oficial en referencias individuales (sin texto).

Uso: python3 scripts/extract_characters.py
Entrada: assets/characters/reference_sheet.png (1672x941, diseño oficial)
Salida:  assets/characters/<id>/full.png  cuerpo entero, 9:16
         assets/characters/<id>/bust.png  rostro y torso, 4:5
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "assets" / "characters"
# (x0, y0, x1, y1) en la lámina original; se corta antes de los nombres (y=870).
FULL = {
    "kenyareza": (132, 0, 478, 870),
    "bananiel": (484, 0, 790, 870),
    "uvaleria": (850, 20, 1140, 870),
    "pinardo": (1205, 0, 1515, 870),
}
BUST = {
    "kenyareza": (155, 0, 475, 400),
    "bananiel": (485, 0, 785, 375),
    "uvaleria": (840, 25, 1140, 400),
    "pinardo": (1205, 0, 1515, 388),
}


def fit(img: Image.Image, w: int, h: int) -> Image.Image:
    """Escala dentro de w x h y rellena con el gris del fondo de la lámina."""
    s = min(w / img.width, h / img.height)
    r = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    bg = Image.new("RGB", (w, h), img.getpixel((2, img.height // 2)))
    bg.paste(r, ((w - r.width) // 2, (h - r.height) // 2))
    return bg


def main() -> None:
    sheet = Image.open(ROOT / "reference_sheet.png").convert("RGB")
    assert sheet.size == (1672, 941), f"Lámina inesperada: {sheet.size}"
    for cid in FULL:
        out = ROOT / cid
        out.mkdir(exist_ok=True)
        fit(sheet.crop(FULL[cid]), 1080, 1920).save(out / "full.png", optimize=True)
        fit(sheet.crop(BUST[cid]), 1024, 1280).save(out / "bust.png", optimize=True)
        print("ok", cid)


if __name__ == "__main__":
    main()
