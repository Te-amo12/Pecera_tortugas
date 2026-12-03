#!/usr/bin/env python3
"""Revisa que la carpeta esté lista para subir a GitHub Pages."""
import pathlib, re, sys, json
raiz = pathlib.Path(__file__).resolve().parent.parent
errores = 0
def ok(c, msg):
    global errores
    print(("  OK  " if c else " FALTA ") + msg); errores += (not c)
for f in ["index.html", "css/style.css", "js/app.js", "js/datos.js", "manifest.webmanifest", "sw.js", "icons/icon-192.png", "icons/icon-512.png"]:
    ok((raiz / f).exists(), f)
html = (raiz / "index.html").read_text(encoding="utf-8")
for ref in re.findall(r'(?:src|href)="([^"#:]+)"', html):
    ok((raiz / ref).exists(), f"referenciado en index.html: {ref}")
if (raiz / "js/datos.js").exists() and (raiz / "datos/frases.json").exists():
    ok((raiz / "js/datos.js").stat().st_mtime >= (raiz / "datos/frases.json").stat().st_mtime, "datos.js está al día con frases.json (si no: python3 herramientas/build_data.py)")
ok((raiz / "js/app.js").exists() and (raiz / "js/app.js").stat().st_mtime >= max(p.stat().st_mtime for p in (raiz / "src").glob("*.ts")), "app.js está al día con src/*.ts (si no: npx tsc)")
print("\nTodo listo para subir." if not errores else f"\n{errores} problema(s).")
sys.exit(1 if errores else 0)
