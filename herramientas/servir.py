#!/usr/bin/env python3
"""Servidor local para probar la pecera: python3 herramientas/servir.py  ->  http://localhost:8000"""
import http.server, socketserver, pathlib, os
os.chdir(pathlib.Path(__file__).resolve().parent.parent)
PORT = 8000
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
with socketserver.TCPServer(("", PORT), H) as s:
    print(f"Pecera en http://localhost:{PORT}  (Ctrl+C para salir)"); s.serve_forever()
