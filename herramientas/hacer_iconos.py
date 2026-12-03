#!/usr/bin/env python3
"""Genera los iconos de la app (icons/icon-192.png y icon-512.png). Requiere: pip install pillow"""
from PIL import Image, ImageDraw
import pathlib
out = pathlib.Path(__file__).resolve().parent.parent / "icons"; out.mkdir(exist_ok=True)
def icono(n):
    s = n * 4; im = Image.new("RGB", (s, s)); d = ImageDraw.Draw(im)
    for y in range(s):
        t = y / s; d.line([(0, y), (s, y)], fill=(int(120 - 80 * t), int(210 - 90 * t), int(235 - 70 * t)))
    d.ellipse([s*.2, s*.34, s*.78, s*.78], fill=(110, 207, 127), outline=(31, 95, 74), width=int(s*.02))
    d.ellipse([s*.62, s*.46, s*.9, s*.7], fill=(201, 240, 160), outline=(31, 95, 74), width=int(s*.02))
    d.ellipse([s*.78, s*.52, s*.82, s*.57], fill=(18, 50, 74)); d.ellipse([s*.7, s*.6, s*.75, s*.64], fill=(255, 159, 176))
    for i, (x, y) in enumerate([(.34, .5), (.46, .44), (.46, .58), (.58, .5)]): d.ellipse([s*x, s*y, s*(x+.09), s*(y+.09)], outline=(31, 95, 74), width=int(s*.012))
    for x, y, r in [(.2, .2, .04), (.26, .12, .025), (.12, .3, .02)]: d.ellipse([s*(x-r), s*(y-r), s*(x+r), s*(y+r)], outline="white", width=int(s*.01))
    return im.resize((n, n), Image.LANCZOS)
for n in (192, 512): icono(n).save(out / f"icon-{n}.png"); print("icons/icon-%d.png" % n)
