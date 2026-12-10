"""Tutorial onnxruntime – das vollständige Skript (Grundlagen der KI, Kapitel 11).

Benötigt: pip install onnxruntime numpy pillow
Dateien im selben Ordner: weed_cnn.onnx, test.npz, calib.npz, img1.png
Lizenz: CC BY 4.0, Prof. Dr. Stefan Stiene, Hochschule Osnabrück
"""
import json
import os
import time

import numpy as np
import onnxruntime as ort
from PIL import Image
from onnxruntime.quantization import CalibrationDataReader, QuantFormat, QuantType, quantize_dynamic, quantize_static
from onnxruntime.quantization.shape_inference import quant_pre_process

# 1. Modell laden und ansehen
sitzung = ort.InferenceSession("weed_cnn.onnx", providers=["CPUExecutionProvider"])
for e in sitzung.get_inputs():
    print("Eingang:", e.name, e.shape, e.type)
for a in sitzung.get_outputs():
    print("Ausgang:", a.name, a.shape, a.type)
meta = sitzung.get_modelmeta().custom_metadata_map
KLASSEN = json.loads(meta["klassen"])
print("Version:", meta["version"], "Klassen:", KLASSEN)


# 2. Ein Bild vorverarbeiten und klassifizieren
def vorverarbeiten(bild: Image.Image) -> np.ndarray:
    """PIL-Bild -> float32-Tensor [1, 3, 96, 96] mit Werten in [0, 1] – genau wie beim Training."""
    x = np.asarray(bild.convert("RGB").resize((96, 96)), dtype=np.float32) / 255.0
    return x.transpose(2, 0, 1)[np.newaxis]          # HWC -> CHW, Batch-Achse davor


def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    return np.exp(z) / np.exp(z).sum(axis=1, keepdims=True)


x = vorverarbeiten(Image.open("img1.png"))
logits = sitzung.run(None, {"image": x})[0]
p = softmax(logits)[0]
print(f"Vorhersage: {KLASSEN[p.argmax()]} ({p.max():.1%})")

# 3. Genauigkeit auf den Testdaten
daten = np.load("test.npz")
X = daten["images"].astype(np.float32).transpose(0, 3, 1, 2) / 255.0
y = daten["labels"]
vorhersage = sitzung.run(None, {"image": X})[0].argmax(axis=1)
print(f"Genauigkeit FP32: {(vorhersage == y).mean():.3f}")


# 4. Latenz richtig messen
def messen(sitzung, x, n=200, aufwaermen=20):
    for _ in range(aufwaermen):
        sitzung.run(None, {"image": x})
    zeiten = []
    for _ in range(n):
        t0 = time.perf_counter()
        sitzung.run(None, {"image": x})
        zeiten.append((time.perf_counter() - t0) * 1000)
    return np.median(zeiten), np.percentile(zeiten, 95)


med, p95 = messen(sitzung, X[:1])
print(f"FP32, 1 Bild: Median {med:.2f} ms, p95 {p95:.2f} ms")


# 5. Statisch quantisieren (INT8, mit Kalibrierung)
class Kalibrierdaten(CalibrationDataReader):
    def __init__(self, pfad):
        b = np.load(pfad)["images"].astype(np.float32).transpose(0, 3, 1, 2) / 255.0
        self.bilder = iter(b[i:i + 1] for i in range(len(b)))

    def get_next(self):
        b = next(self.bilder, None)
        return None if b is None else {"image": b}


quant_pre_process("weed_cnn.onnx", "weed_cnn_pre.onnx")
quantize_static("weed_cnn_pre.onnx", "weed_cnn_int8.onnx", Kalibrierdaten("calib.npz"),
                quant_format=QuantFormat.QDQ, per_channel=True)   # Standard: INT8 für Gewichte und Aktivierungen

# 6. Zum Vergleich: dynamische Quantisierung
quantize_dynamic("weed_cnn_pre.onnx", "weed_cnn_dyn.onnx", weight_type=QuantType.QInt8)

print(f"{'Modell':22} {'Größe':>8} {'Median':>9} {'p95':>9} {'Genauigk.':>10}")
for pfad in ["weed_cnn.onnx", "weed_cnn_int8.onnx", "weed_cnn_dyn.onnx"]:
    s = ort.InferenceSession(pfad, providers=["CPUExecutionProvider"])
    med, p95 = messen(s, X[:1])
    acc = (s.run(None, {"image": X})[0].argmax(axis=1) == y).mean()
    print(f"{pfad:22} {os.path.getsize(pfad) / 1e6:6.2f} MB {med:7.2f} ms {p95:7.2f} ms {acc:10.3f}")
