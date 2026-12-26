#!/usr/bin/env python3
"""Soukromá data mapy (AES-256-GCM). Klíč nikdy neukládat do repozitáře.
  JEDLICE_KLIC=... python3 nastroje/data.py rozbal /tmp/data.json
  JEDLICE_KLIC=... python3 nastroje/data.py zabal  /tmp/data.json
Klíče v JSON: z zařízení, sn slaniska, u úlovky, kry kryty, ak akce (naháňky)."""
import base64, json, os, sys
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
S = Path(__file__).resolve().parent.parent / 'data.enc.json'
K = AESGCM(base64.b64decode(os.environ['JEDLICE_KLIC']))
co, f = sys.argv[1], Path(sys.argv[2])
if co == 'zabal':
    d = json.loads(f.read_text())
    assert all(isinstance(d.get(k), list) for k in ('z', 'sn', 'u', 'kry', 'ak')), 'chybí část dat'
    iv = os.urandom(12)
    ct = K.encrypt(iv, json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode(), None)
    S.write_text(json.dumps({'iv': base64.b64encode(iv).decode(), 'd': base64.b64encode(ct).decode()}))
else:
    e = json.loads(S.read_text())
    f.write_text(json.dumps(json.loads(K.decrypt(base64.b64decode(e['iv']), base64.b64decode(e['d']), None)), ensure_ascii=False, indent=1))
