#!/usr/bin/env python3

import base64
from pathlib import Path

def create_test_file():
    m3u_content = """#EXTM3U

#EXTINF:-1 tvg-id="test1" tvg-name="Canal Teste 1" tvg-logo="logo1.png" group-title="Teste",Canal Teste 1
http://exemplo.com/stream1.m3u8

#EXTINF:-1 tvg-id="test2" tvg-name="Canal Teste 2" tvg-logo="logo2.png" group-title="Teste",Canal Teste 2
http://exemplo.com/stream2.m3u8

#EXTINF:-1 tvg-id="test3" tvg-name="Canal Teste 3" tvg-logo="logo3.png" group-title="Teste",Canal Teste 3
http://exemplo.com/stream3.m3u8"""
    
    encoded = base64.b64encode(m3u_content.encode('utf-8'))
    
    with open('teste.plo.hc', 'wb') as f:
        f.write(encoded)
    
    print("Arquivo teste.plo.hc criado com sucesso!")
    print(f"Tamanho: {len(encoded)} bytes")

if __name__ == "__main__":
    create_test_file()