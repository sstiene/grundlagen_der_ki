"""Tutorial PyTorch-Quantisierung – das vollständige Skript (Grundlagen der KI, Kapitel 11).

Benötigt: pip install torch torchao numpy pillow
Dateien im selben Ordner: weed_model.py, weed_cnn.pt, test.npz, calib.npz, erzeuge_modell.py
Erzeugt aus pytorch.qmd – bitte dort ändern.
Lizenz: CC BY 4.0, Prof. Dr. Stefan Stiene, Hochschule Osnabrück
"""
import time
import numpy as np
import torch
from weed_model import WeedCNN

model = WeedCNN()
model.load_state_dict(torch.load("weed_cnn.pt"))
model.eval()

daten = np.load("test.npz")
X = torch.tensor(daten["images"]).permute(0, 3, 1, 2).float() / 255   # [200, 3, 96, 96]
y = torch.tensor(daten["labels"])                                       # 0 = Kultur, 1 = Unkraut

@torch.no_grad()
def bewerten(m):
    """Genauigkeit und Recall für Unkraut – der Wert, auf den es beim Spot Spraying ankommt."""
    p = m(X).argmax(1)
    genau = (p == y).float().mean().item()
    recall = ((p == 1) & (y == 1)).sum().item() / (y == 1).sum().item()
    return f"Genauigkeit {genau:.3f} · Recall Unkraut {recall:.3f}"

@torch.no_grad()
def messen(m, x=X[:1], n=100):
    for _ in range(10):
        m(x)
    zeiten = []
    for _ in range(n):
        t0 = time.perf_counter(); m(x); zeiten.append((time.perf_counter() - t0) * 1000)
    return f"{np.median(zeiten):.2f} ms"

print("FP32:", bewerten(model), "·", messen(model))

import copy
from torchao.quantization import quantize_, Int8WeightOnlyConfig

m_wo = copy.deepcopy(model)
quantize_(m_wo, Int8WeightOnlyConfig())     # Gewichte auf INT8, Aktivierungen bleiben FP32

for name, schicht in m_wo.named_modules():
    if isinstance(schicht, (torch.nn.Conv2d, torch.nn.Linear)):
        print(f"{name:6} {type(schicht).__name__:7} Gewichte: {type(schicht.weight).__name__}")

n_lin = sum(p.numel() for m in model.modules()
            if isinstance(m, torch.nn.Linear) for p in m.parameters())
n_all = sum(p.numel() for p in model.parameters())
print(f"Anteil der Parameter in linearen Schichten: {n_lin / n_all:.2%}")

from torch.export import export, Dim

beispiel = (X[:4],)                                  # Beispiel mit 4 Bildern, nicht mit 1!
graph = export(copy.deepcopy(model), beispiel,
               dynamic_shapes={"input": {0: Dim("batch")}}).module()

import torchao.quantization.pt2e.quantizer.x86_inductor_quantizer as xiq

konfig = xiq.get_default_x86_inductor_quantization_config()
quantizer = xiq.X86InductorQuantizer()
quantizer.set_global(konfig)

print("Gewichte:    ", konfig.weight.dtype, konfig.weight.qscheme,
      f"[{konfig.weight.quant_min}, {konfig.weight.quant_max}]")
print("Aktivierung: ", konfig.input_activation.dtype, konfig.input_activation.qscheme,
      f"[{konfig.input_activation.quant_min}, {konfig.input_activation.quant_max}]")

from torchao.quantization.pt2e.quantize_pt2e import prepare_pt2e, convert_pt2e

vorbereitet = prepare_pt2e(graph, quantizer)

kalib = torch.tensor(np.load("calib.npz")["images"]).permute(0, 3, 1, 2).float() / 255
with torch.no_grad():
    for i in range(0, len(kalib), 10):                # 100 Bilder in Paketen zu 10
        vorbereitet(kalib[i:i + 10])

int8 = convert_pt2e(vorbereitet)
print("INT8 (PTQ):", bewerten(int8))

skalen = dict(int8.named_buffers())
s, z = skalen["_scale_0"], skalen["_zero_point_0"]
print(f"Gewichte Faltung 1: {len(s)} Skalierungen (eine pro Filter), "
      f"von {s.min():.5f} bis {s.max():.5f}; Nullpunkte alle {int(z.max())}")

for knoten in int8.graph.nodes:
    if knoten.target == torch.ops.quantized_decomposed.quantize_per_tensor.default:
        s_a, z_a, q_min, q_max, typ = knoten.args[1:]
        print(f"Eingangsbild: s = {s_a:.5f}, z = {z_a}, Stufen {q_min} … {q_max} ({typ})")
        break

print("FP32         :", messen(model))
print("INT8 (PTQ)   :", messen(int8))

import torch._inductor.config as inductor_config
inductor_config.freezing = True                     # Gewichte als Konstanten behandeln

with torch.no_grad():
    fp32_c = torch.compile(model)
    int8_c = torch.compile(int8)
    t0 = time.perf_counter()
    fp32_c(X[:1]); int8_c(X[:1])                       # der erste Aufruf kompiliert
print(f"Kompilieren: {time.perf_counter() - t0:.0f} s (beim allerersten Mal oft deutlich länger)")

print("FP32 kompiliert:", messen(fp32_c))
print("INT8 kompiliert:", messen(int8_c))

import dataclasses

def konfig_bits(bits, qat=False):
    """Standardkonfiguration, aber Gewichte mit `bits` Bit (symmetrisch)."""
    k = xiq.get_default_x86_inductor_quantization_config(is_qat=qat)
    w = dataclasses.replace(k.weight, quant_min=-2 ** (bits - 1),
                            quant_max=2 ** (bits - 1) - 1)
    return dataclasses.replace(k, weight=w)

def ptq(bits):
    g = export(copy.deepcopy(model), beispiel,
               dynamic_shapes={"input": {0: Dim("batch")}}).module()
    q = xiq.X86InductorQuantizer(); q.set_global(konfig_bits(bits))
    v = prepare_pt2e(g, q)
    with torch.no_grad():
        for i in range(0, len(kalib), 10):
            v(kalib[i:i + 10])
    return convert_pt2e(v)

for bits in [8, 4, 3]:
    print(f"PTQ {bits} Bit:", bewerten(ptq(bits)))

from erzeuge_modell import datensatz

bilder, labels = datensatz(1000, seed=7)
X_train = torch.tensor(bilder).permute(0, 3, 1, 2).float() / 255
y_train = torch.tensor(labels)

from torchao.quantization.pt2e.quantize_pt2e import prepare_qat_pt2e
from torchao.quantization.pt2e import move_exported_model_to_eval

torch.manual_seed(0)
m_train = copy.deepcopy(model).train()                 # im Trainingsmodus erfassen
g = export(m_train, (X_train[:4],), dynamic_shapes={"input": {0: Dim("batch")}}).module()
q = xiq.X86InductorQuantizer(); q.set_global(konfig_bits(3, qat=True))
qat = prepare_qat_pt2e(g, q)                           # fügt Fake-Quantization-Schritte ein

opt = torch.optim.SGD(qat.parameters(), lr=1e-3, momentum=0.9)   # kleine Lernrate
for epoche in range(3):                                # wenige Epochen genügen
    perm = torch.randperm(len(X_train))
    for i in range(0, len(X_train), 32):
        idx = perm[i:i + 32]
        loss = torch.nn.functional.cross_entropy(qat(X_train[idx]), y_train[idx])
        opt.zero_grad(); loss.backward(); opt.step()

move_exported_model_to_eval(qat)                       # BatchNorm & Co. in den Auswertemodus
qat3 = convert_pt2e(qat)
print("PTQ 3 Bit:", bewerten(ptq(3)))
print("QAT 3 Bit:", bewerten(qat3))
