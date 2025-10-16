# Descriptografador de Arquivos PLO.HC

Ferramentas para descriptografar arquivos de playlist no formato .plo.hc

## Instalação

```bash
pip install -r requirements.txt
```

## Uso

### Script Simples (sem dependências externas)
```bash
python3 decrypt_simple.py arquivo.plo.hc
```

### Script Avançado (com suporte AES)
```bash
python3 decrypt_plo_hc.py arquivo.plo.hc
```

## Funcionalidades

### decrypt_simple.py
- Descriptografia Base64 (padrão e URL-safe)
- Descriptografia XOR
- Descriptografia ROT13
- Detecta automaticamente o método de criptografia

### decrypt_plo_hc.py
- Descriptografia AES-CBC
- Múltiplas chaves de teste
- Suporte a variações de codificação Base64
- Detecta automaticamente formatos M3U

## Teste

Para criar um arquivo de teste:
```bash
python3 create_test_plo_hc.py
python3 decrypt_simple.py teste.plo.hc
```

## Saída

Os arquivos descriptografados são salvos com extensão .m3u no mesmo diretório do arquivo original.