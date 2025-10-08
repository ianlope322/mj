#!/usr/bin/env python3
"""
Servidor local para el reproductor de TV con controles negros
Permite servir la aplicación y manejar CORS para los streams
"""

import http.server
import socketserver
import os
from urllib.parse import urlparse

class CORSRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Handler HTTP con soporte CORS para streams de video"""
    
    def end_headers(self):
        # Agregar headers CORS
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Range')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()
    
    def guess_type(self, path):
        mimetype = super().guess_type(path)
        # Asegurar tipos MIME correctos para archivos de video
        if path.endswith('.m3u8'):
            mimetype = 'application/vnd.apple.mpegurl'
        elif path.endswith('.m3u'):
            mimetype = 'application/x-mpegURL'
        elif path.endswith('.ts'):
            mimetype = 'video/MP2T'
        return mimetype

def main():
    PORT = 8080
    
    # Cambiar al directorio del script
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    with socketserver.TCPServer(("", PORT), CORSRequestHandler) as httpd:
        print("=" * 60)
        print("🖥️  REPRODUCTOR DE TV - CONTROLES NEGROS")
        print("=" * 60)
        print(f"✅ Servidor iniciado en: http://localhost:{PORT}")
        print(f"✅ También accesible en: http://127.0.0.1:{PORT}")
        print("\nPresiona Ctrl+C para detener el servidor")
        print("-" * 60)
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n⛔ Servidor detenido")

if __name__ == "__main__":
    main()