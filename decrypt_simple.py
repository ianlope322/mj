#!/usr/bin/env python3

import base64
import sys
from pathlib import Path

def decrypt_xor(data, key=0x47):
    return bytes([b ^ key for b in data])

def decrypt_rot13(text):
    result = []
    for char in text:
        if 'A' <= char <= 'Z':
            result.append(chr((ord(char) - ord('A') + 13) % 26 + ord('A')))
        elif 'a' <= char <= 'z':
            result.append(chr((ord(char) - ord('a') + 13) % 26 + ord('a')))
        else:
            result.append(char)
    return ''.join(result)

def decrypt_base64_url(data):
    try:
        decoded = base64.b64decode(data)
        return decoded.decode('utf-8')
    except:
        pass
    
    try:
        padding = 4 - (len(data) % 4)
        if padding != 4:
            data += '=' * padding
        decoded = base64.b64decode(data)
        return decoded.decode('utf-8')
    except:
        pass
    
    try:
        data_safe = data.replace('-', '+').replace('_', '/')
        padding = 4 - (len(data_safe) % 4)
        if padding != 4:
            data_safe += '=' * padding
        decoded = base64.b64decode(data_safe)
        return decoded.decode('utf-8')
    except:
        return None

def decrypt_plo_hc(file_path):
    with open(file_path, 'rb') as f:
        raw_data = f.read()
    
    if raw_data.startswith(b'#EXTM3U'):
        return raw_data.decode('utf-8')
    
    text_data = raw_data.decode('utf-8', errors='ignore').strip()
    
    result = decrypt_base64_url(text_data)
    if result and ('#EXTM3U' in result or 'http' in result):
        return result
    
    try:
        xor_result = decrypt_xor(raw_data)
        decoded = xor_result.decode('utf-8', errors='ignore')
        if '#EXTM3U' in decoded or 'http' in decoded:
            return decoded
    except:
        pass
    
    rot13_result = decrypt_rot13(text_data)
    if '#EXTM3U' in rot13_result or 'http' in rot13_result:
        return rot13_result
    
    return text_data

def main():
    if len(sys.argv) < 2:
        print("Uso: python decrypt_simple.py <arquivo>")
        print("Exemplo: python decrypt_simple.py arquivo.plo.hc")
        sys.exit(1)
    
    input_file = Path(sys.argv[1])
    
    if not input_file.exists():
        print(f"Erro: Arquivo '{input_file}' não encontrado")
        sys.exit(1)
    
    try:
        decrypted = decrypt_plo_hc(input_file)
        
        output_file = input_file.with_suffix('.m3u')
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(decrypted)
        
        print(f"Arquivo descriptografado salvo em: {output_file}")
        
        lines = decrypted.splitlines()
        print(f"Total de linhas: {len(lines)}")
        
        if '#EXTM3U' in decrypted[:100]:
            print("✓ Arquivo M3U válido detectado")
            
            channels = [l for l in lines if l.startswith('#EXTINF')]
            print(f"✓ {len(channels)} canais encontrados")
        
    except Exception as e:
        print(f"Erro ao processar: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()