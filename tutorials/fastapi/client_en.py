"""client_en.py – send images to the weed service (FastAPI tutorial, Foundations of AI, chapter 11).

    python client_en.py                                   # your own computer
    python client_en.py http://192.168.0.23:8000 *.png    # service on another computer, your own images

Requires: pip install requests
Licence: CC BY 4.0, Prof. Dr. Stefan Stiene, Osnabrück University of Applied Sciences
"""
import glob
import sys
import time

import requests

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000"
files = sys.argv[2:] or sorted(glob.glob("img*.png"))

print(requests.get(f"{url}/health", timeout=5).json())
for path in files:
    t0 = time.perf_counter()
    with open(path, "rb") as f:
        response = requests.post(f"{url}/predict", timeout=10,
                                 files={"file": (path, f, "image/png")})
    total = (time.perf_counter() - t0) * 1000
    response.raise_for_status()
    p = response.json()
    print(f"{path:24} {p['label']:6} {p['probability']:6.1%}   "
          f"model {p['latency_ms']:5.1f} ms · total incl. network {total:6.1f} ms")
