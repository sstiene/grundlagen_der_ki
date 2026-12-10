"""serve_en.py – the weed model as a web service (FastAPI tutorial, Foundations of AI, chapter 11).

Start:     fastapi dev serve_en.py                    (reachable from your own computer only)
           fastapi run serve_en.py --port 8000        (also for others on the same network)
Requires:  pip install "fastapi[standard]" onnxruntime numpy pillow
Files:     weed_cnn.onnx in the same folder (or its path in the environment variable MODEL)
Licence:   CC BY 4.0, Prof. Dr. Stefan Stiene, Osnabrück University of Applied Sciences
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

log = logging.getLogger("weeds")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s")

# The model is loaded ONCE at start-up – not on every request.
MODEL = os.environ.get("MODEL", "weed_cnn.onnx")
session = ort.InferenceSession(MODEL, providers=["CPUExecutionProvider"])
meta = session.get_modelmeta().custom_metadata_map
CLASSES = json.loads(meta.get("classes", '["crop", "weed"]'))
VERSION = meta.get("version", "unknown")

app = FastAPI(title="Weed detection", version=VERSION,
              description="Classifies an image patch as crop or weed.")


class Prediction(BaseModel):
    label: str
    probability: float
    model_version: str
    latency_ms: float


def preprocess(img: Image.Image) -> np.ndarray:
    """Exactly the same pre-processing as in training and in the onnxruntime tutorial."""
    x = np.asarray(img.convert("RGB").resize((96, 96)), dtype=np.float32) / 255.0
    return x.transpose(2, 0, 1)[np.newaxis]


@app.get("/health")
def health():
    """Sign of life for monitoring and load balancers."""
    return {"status": "ok", "model": os.path.basename(MODEL), "model_version": VERSION}


@app.post("/predict", response_model=Prediction)
async def predict(file: UploadFile):
    """Upload an image (PNG/JPEG) and have it classified."""
    content = await file.read()
    try:
        img = Image.open(io.BytesIO(content))
    except UnidentifiedImageError:
        raise HTTPException(status_code=415,
                            detail="The file is not a readable image (PNG or JPEG).")
    t0 = time.perf_counter()
    logits = session.run(None, {"image": preprocess(img)})[0][0]
    latency = (time.perf_counter() - t0) * 1000
    p = np.exp(logits - logits.max())
    p /= p.sum()
    k = int(p.argmax())
    # Log every prediction: the basis for monitoring and feedback (chapter 11.10)
    log.info("prediction file=%s label=%s p=%.3f latency_ms=%.2f version=%s",
             file.filename, CLASSES[k], p[k], latency, VERSION)
    return Prediction(label=CLASSES[k], probability=round(float(p[k]), 4),
                      model_version=VERSION, latency_ms=round(latency, 3))
