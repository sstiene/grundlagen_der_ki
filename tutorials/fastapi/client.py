"""client.py – Bilder an den Unkraut-Dienst schicken (Tutorial FastAPI, Grundlagen der KI, Kapitel 11).

    python client.py                                   # eigener Rechner
    python client.py http://192.168.0.23:8000 *.png    # Dienst eines anderen Rechners, eigene Bilder

Benötigt: pip install requests
Lizenz: CC BY 4.0, Prof. Dr. Stefan Stiene, Hochschule Osnabrück
"""
import glob
import sys
import time

import requests

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000"
dateien = sys.argv[2:] or sorted(glob.glob("img*.png"))

print(requests.get(f"{url}/health", timeout=5).json())
for pfad in dateien:
    t0 = time.perf_counter()
    with open(pfad, "rb") as f:
        antwort = requests.post(f"{url}/predict", timeout=10,
                                files={"datei": (pfad, f, "image/png")})
    gesamt = (time.perf_counter() - t0) * 1000
    antwort.raise_for_status()
    v = antwort.json()
    print(f"{pfad:24} {v['klasse']:8} {v['wahrscheinlichkeit']:6.1%}   "
          f"Modell {v['latenz_ms']:5.1f} ms · gesamt mit Netz {gesamt:6.1f} ms")
