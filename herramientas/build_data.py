#!/usr/bin/env python3
"""Convierte datos/frases.json en js/datos.js (lo que lee la página).
Uso:  python3 herramientas/build_data.py
Edita datos/frases.json con tus frases y vuelve a ejecutarlo."""
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parent.parent
src, dst = raiz / "datos" / "frases.json", raiz / "js" / "datos.js"
datos = json.loads(src.read_text(encoding="utf-8"))
for k in ("nombre", "inicio", "tortugas", "cofre", "final"):
    if k not in datos:
        sys.exit(f"Falta la clave '{k}' en frases.json")
if len(datos["tortugas"]) < 6:
    sys.exit("Necesitas al menos 6 tortugas en frases.json")
dst.write_text("const DATOS = " + json.dumps(datos, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(f"OK -> {dst.relative_to(raiz)} ({len(datos['tortugas'])} tortugas, {len(datos['cofre'])} razones en el cofre)")
