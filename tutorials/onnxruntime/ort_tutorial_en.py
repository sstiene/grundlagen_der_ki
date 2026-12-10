"""onnxruntime tutorial – the complete script (Foundations of AI, chapter 11).

Requires: pip install onnxruntime numpy pillow
Files in the same folder: weed_cnn.onnx, test.npz, calib.npz, img1.png
Licence: CC BY 4.0, Prof. Dr. Stefan Stiene, Osnabrück University of Applied Sciences
"""
import json
import os
import time

import numpy as np
import onnxruntime as ort
from PIL import Image
from onnxruntime.quantization import CalibrationDataReader, QuantFormat, QuantType, quantize_dynamic, quantize_static
from onnxruntime.quantization.shape_inference import quant_pre_process

# 1. Load and inspect the model
session = ort.InferenceSession("weed_cnn.onnx", providers=["CPUExecutionProvider"])
for i in session.get_inputs():
    print("Input:", i.name, i.shape, i.type)
for o in session.get_outputs():
    print("Output:", o.name, o.shape, o.type)
meta = session.get_modelmeta().custom_metadata_map
CLASSES = json.loads(meta["classes"])
print("Version:", meta["version"], "classes:", CLASSES)


# 2. Pre-process and classify one image
def preprocess(img: Image.Image) -> np.ndarray:
    """PIL image -> float32 tensor [1, 3, 96, 96] with values in [0, 1] – exactly as in training."""
    x = np.asarray(img.convert("RGB").resize((96, 96)), dtype=np.float32) / 255.0
    return x.transpose(2, 0, 1)[np.newaxis]          # HWC -> CHW, batch axis in front


def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    return np.exp(z) / np.exp(z).sum(axis=1, keepdims=True)


x = preprocess(Image.open("img1.png"))
logits = session.run(None, {"image": x})[0]
p = softmax(logits)[0]
print(f"Prediction: {CLASSES[p.argmax()]} ({p.max():.1%})")

# 3. Accuracy on the test data
data = np.load("test.npz")
X = data["images"].astype(np.float32).transpose(0, 3, 1, 2) / 255.0
y = data["labels"]
pred = session.run(None, {"image": X})[0].argmax(axis=1)
print(f"Accuracy FP32: {(pred == y).mean():.3f}")


# 4. Measuring latency properly
def measure(session, x, n=200, warmup=20):
    for _ in range(warmup):
        session.run(None, {"image": x})
    times = []
    for _ in range(n):
        t0 = time.perf_counter()
        session.run(None, {"image": x})
        times.append((time.perf_counter() - t0) * 1000)
    return np.median(times), np.percentile(times, 95)


med, p95 = measure(session, X[:1])
print(f"FP32, 1 image: median {med:.2f} ms, p95 {p95:.2f} ms")


# 5. Static quantisation (INT8, with calibration)
class CalibrationData(CalibrationDataReader):
    def __init__(self, path):
        b = np.load(path)["images"].astype(np.float32).transpose(0, 3, 1, 2) / 255.0
        self.images = iter(b[i:i + 1] for i in range(len(b)))

    def get_next(self):
        b = next(self.images, None)
        return None if b is None else {"image": b}


quant_pre_process("weed_cnn.onnx", "weed_cnn_pre.onnx")
quantize_static("weed_cnn_pre.onnx", "weed_cnn_int8.onnx", CalibrationData("calib.npz"),
                quant_format=QuantFormat.QDQ, per_channel=True)   # default: INT8 weights and activations

# 6. For comparison: dynamic quantisation
quantize_dynamic("weed_cnn_pre.onnx", "weed_cnn_dyn.onnx", weight_type=QuantType.QInt8)

print(f"{'Model':22} {'Size':>8} {'Median':>9} {'p95':>9} {'Accuracy':>10}")
for path in ["weed_cnn.onnx", "weed_cnn_int8.onnx", "weed_cnn_dyn.onnx"]:
    s = ort.InferenceSession(path, providers=["CPUExecutionProvider"])
    med, p95 = measure(s, X[:1])
    acc = (s.run(None, {"image": X})[0].argmax(axis=1) == y).mean()
    print(f"{path:22} {os.path.getsize(path) / 1e6:6.2f} MB {med:7.2f} ms {p95:7.2f} ms {acc:10.3f}")
