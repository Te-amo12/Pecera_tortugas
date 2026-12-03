#!/usr/bin/env python3
"""Recorta los animales 3D de las capturas (fondo azul degradado) y los guarda
como WebP transparentes en img/, mirando a la derecha.
Uso:  python3 herramientas/recortar_sprites.py      (necesita: pillow numpy scipy)"""
import os, numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as ndi
AQUI = os.path.dirname(os.path.abspath(__file__)); SALIDA = os.path.join(AQUI, "..", "img")
# orden de aparición en las capturas -> (nombre, giro) giro: 0 nada, 1 espejo, 2 rotar 90°
TORTUGAS = [("tortuga1", 0), ("tortuga2", 0), ("tortuga3", 1)]
MAR = [("tortuga4", 0), ("medusa", 0), ("manta", 0), ("pezazul", 1), ("caballito", 0), ("globo", 0), (None, 0), ("payaso", 0)]

def recortar(ruta, area_min):
    im = np.asarray(Image.open(ruta).convert("RGB")).astype(float)
    med = np.median(im, axis=1); ys = np.arange(len(med)); ok = np.ones(len(med), bool)
    for _ in range(6):  # ajusta el degradado vertical ignorando filas con animales
        fit = np.stack([np.polyval(np.polyfit(ys[ok], med[ok, c], 3), ys) for c in range(3)], 1)
        ok = np.abs(med - fit).sum(1) < 10
    bg = fit[:, None, :]; dist = np.sqrt(((im - bg) ** 2).sum(2)); a = np.clip((dist - 14) / 26, 0, 1)
    m = ndi.binary_fill_holes(ndi.binary_closing(a > .5, iterations=2))
    a = np.maximum(a, ndi.binary_erosion(m).astype(float))
    lab, _ = ndi.label(m); salida = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        reg = lab[sl] == i + 1
        if reg.sum() < area_min: continue
        al = a[sl] * ndi.binary_dilation(reg); rgb = im[sl]; al3 = np.maximum(al, .001)[..., None]
        fg = np.clip((rgb - bg[sl[0]] * (1 - al3)) / al3, 0, 255)
        salida.append((fg, rgb, al))
    return salida

def guardar(piezas, nombres):
    for (fg, rgb, al), (nombre, giro) in zip(piezas, nombres):
        if not nombre: continue
        if nombre == "medusa":  # translúcida: conserva el color original y suaviza la transparencia
            fg = np.clip(rgb * 1.12 + 12, 0, 255); al = np.clip(al * 1.35, 0, .92)
        img = Image.fromarray(np.dstack([fg, al * 255]).astype(np.uint8), "RGBA"); img = img.crop(img.getbbox())
        if giro == 1: img = ImageOps.mirror(img)
        if giro == 2: img = img.rotate(90, expand=True)
        img.save(os.path.join(SALIDA, nombre + ".webp"), "WEBP", quality=88, method=6); print(nombre, img.size)

os.makedirs(SALIDA, exist_ok=True)
guardar(recortar(os.path.join(AQUI, "originales", "tortugas3d.png"), 3000), TORTUGAS)
guardar(recortar(os.path.join(AQUI, "originales", "mar3d.png"), 1500), MAR)
