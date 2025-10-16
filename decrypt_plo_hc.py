#!/usr/bin/env python3

import base64
import json
import sys
from pathlib import Path
from Crypto.Cipher import AES
from Crypto.Util.Padding import unpad
import hashlib

class PloHCDecryptor:
    def __init__(self):
        self.key_patterns = [
            b"plohardcoded2023",
            b"secureplaylist01",
            b"mediaencryptkey1"
        ]
        
    def generate_key(self, password):
        return hashlib.sha256(password).digest()[:32]
    
    def decrypt_aes(self, encrypted_data, key):
        try:
            iv = encrypted_data[:16]
            cipher = AES.new(key, AES.MODE_CBC, iv)
            decrypted = unpad(cipher.decrypt(encrypted_data[16:]), AES.block_size)
            return decrypted
        except Exception:
            return None
    
    def decode_base64_variants(self, data):
        variants = [
            data,
            data.replace('-', '+').replace('_', '/'),
            data + '=' * (4 - len(data) % 4)
        ]
        
        for variant in variants:
            try:
                return base64.b64decode(variant)
            except Exception:
                continue
        return None
    
    def decrypt_file(self, file_path):
        with open(file_path, 'rb') as f:
            raw_data = f.read()
        
        if raw_data.startswith(b'#EXTM3U'):
            return raw_data.decode('utf-8')
        
        decoded_data = None
        try:
            decoded_data = base64.b64decode(raw_data)
        except Exception:
            decoded_data = self.decode_base64_variants(raw_data.decode('utf-8', errors='ignore'))
        
        if not decoded_data:
            decoded_data = raw_data
        
        for password in self.key_patterns:
            key = self.generate_key(password)
            result = self.decrypt_aes(decoded_data, key)
            if result:
                try:
                    text = result.decode('utf-8')
                    if '#EXTM3U' in text or 'http' in text:
                        return text
                except Exception:
                    pass
        
        try:
            return decoded_data.decode('utf-8', errors='ignore')
        except Exception:
            return raw_data.decode('utf-8', errors='ignore')

def main():
    if len(sys.argv) < 2:
        print("Uso: python decrypt_plo_hc.py <arquivo.plo.hc>")
        print("Exemplo: python decrypt_plo_hc.py lista.plo.hc")
        sys.exit(1)
    
    input_file = Path(sys.argv[1])
    
    if not input_file.exists():
        print(f"Erro: Arquivo '{input_file}' não encontrado")
        sys.exit(1)
    
    decryptor = PloHCDecryptor()
    
    try:
        decrypted = decryptor.decrypt_file(input_file)
        
        output_file = input_file.with_suffix('.m3u')
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(decrypted)
        
        print(f"Arquivo descriptografado salvo em: {output_file}")
        print(f"Total de linhas: {len(decrypted.splitlines())}")
        
        if '#EXTM3U' in decrypted[:100]:
            print("✓ Arquivo M3U válido detectado")
        
    except Exception as e:
        print(f"Erro ao descriptografar: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()