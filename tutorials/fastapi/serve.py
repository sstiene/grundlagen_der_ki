"""serve.py – das Unkraut-Modell als Web-Dienst (Tutorial FastAPI, Grundlagen der KI, Kapitel 11).

Starten:   fastapi dev serve.py                       (nur auf dem eigenen Rechner erreichbar)
           fastapi run serve.py --port 8000           (auch für andere im selben Netz)
Benötigt:  pip install "fastapi[standard]" onnxruntime numpy pillow
Dateien:   weed_cnn.onnx im selben Ordner (oder Pfad in der Umgebungsvariablen MODELL)
Lizenz:    CC BY 4.0, Prof. Dr. Stefan Stiene, Hochschule Osnabrück
"""
import io
import json
import logging
import os
import time

import numpy as np
import onnxruntime as ort
from fastapi import FastAPI, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel

log = logging.getLogger("unkraut")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s")

# Das Modell wird EINMAL beim Start geladen – nicht bei jeder Anfrage.
MODELL = os.environ.get("MODELL", "weed_cnn.onnx")
sitzung = ort.InferenceSession(MODELL, providers=["CPUExecutionProvider"])
meta = sitzung.get_modelmeta().custom_metadata_map
KLASSEN = json.loads(meta.get("klassen", '["kultur", "unkraut"]'))
VERSION = meta.get("version", "unbekannt")

app = FastAPI(title="Unkrauterkennung", version=VERSION,
              description="Klassifiziert einen Bildausschnitt als Kulturpflanze oder Unkraut.")


class Vorhersage(BaseModel):
    klasse: str
    wahrscheinlichkeit: float
    modellversion: str
    latenz_ms: float


def vorverarbeiten(bild: Image.Image) -> np.ndarray:
    """Genau dieselbe Vorverarbeitung wie beim Training und im onnxruntime-Tutorial."""
    x = np.asarray(bild.convert("RGB").resize((96, 96)), dtype=np.float32) / 255.0
    return x.transpose(2, 0, 1)[np.newaxis]


@app.get("/health")
def health():
    """Lebenszeichen für Monitoring und Load-Balancer."""
    return {"status": "ok", "modell": os.path.basename(MODELL), "modellversion": VERSION}


@app.post("/predict", response_model=Vorhersage)
async def predict(datei: UploadFile):
    """Ein Bild (PNG/JPEG) hochladen und klassifizieren lassen."""
    inhalt = await datei.read()
    try:
        bild = Image.open(io.BytesIO(inhalt))
    except UnidentifiedImageError:
        raise HTTPException(status_code=415,
                            detail="Die Datei ist kein lesbares Bild (PNG oder JPEG).")
    t0 = time.perf_counter()
    logits = sitzung.run(None, {"image": vorverarbeiten(bild)})[0][0]
    latenz = (time.perf_counter() - t0) * 1000
    p = np.exp(logits - logits.max())
    p /= p.sum()
    k = int(p.argmax())
    # Jede Vorhersage protokollieren: Grundlage für Monitoring und Feedback (Kapitel 11.10)
    log.info("vorhersage datei=%s klasse=%s p=%.3f latenz_ms=%.2f version=%s",
             datei.filename, KLASSEN[k], p[k], latenz, VERSION)
    return Vorhersage(klasse=KLASSEN[k], wahrscheinlichkeit=round(float(p[k]), 4),
                      modellversion=VERSION, latenz_ms=round(latenz, 3))
