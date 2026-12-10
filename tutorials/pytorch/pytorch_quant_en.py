"""PyTorch quantisation tutorial – the complete script (Foundations of AI, chapter 11).

Requires: pip install torch torchao numpy pillow
Files in the same folder: weed_model.py, weed_cnn.pt, test.npz, calib.npz, erzeuge_modell.py
Generated from pytorch.en.qmd – please edit there.
Licence: CC BY 4.0, Prof. Dr. Stefan Stiene, Osnabrück University of Applied Sciences
"""
import time
import numpy as np
import torch
from weed_model import WeedCNN

model = WeedCNN()
model.load_state_dict(torch.load("weed_cnn.pt"))
model.eval()

data = np.load("test.npz")
X = torch.tensor(data["images"]).permute(0, 3, 1, 2).float() / 255   # [200, 3, 96, 96]
y = torch.tensor(data["labels"])                                      # 0 = crop, 1 = weed

@torch.no_grad()
def evaluate(m):
    """Accuracy and recall for weeds – the value that matters in spot spraying."""
    p = m(X).argmax(1)
    acc = (p == y).float().mean().item()
    recall = ((p == 1) & (y == 1)).sum().item() / (y == 1).sum().item()
    return f"accuracy {acc:.3f} · weed recall {recall:.3f}"

@torch.no_grad()
def measure(m, x=X[:1], n=100):
    for _ in range(10):
        m(x)
    times = []
    for _ in range(n):
        t0 = time.perf_counter(); m(x); times.append((time.perf_counter() - t0) * 1000)
    return f"{np.median(times):.2f} ms"

print("FP32:", evaluate(model), "·", measure(model))

import copy
from torchao.quantization import quantize_, Int8WeightOnlyConfig

m_wo = copy.deepcopy(model)
quantize_(m_wo, Int8WeightOnlyConfig())     # weights to INT8, activations stay FP32

for name, layer in m_wo.named_modules():
    if isinstance(layer, (torch.nn.Conv2d, torch.nn.Linear)):
        print(f"{name:6} {type(layer).__name__:7} weights: {type(layer.weight).__name__}")

n_lin = sum(p.numel() for m in model.modules()
            if isinstance(m, torch.nn.Linear) for p in m.parameters())
n_all = sum(p.numel() for p in model.parameters())
print(f"Share of parameters in linear layers: {n_lin / n_all:.2%}")

from torch.export import export, Dim

example = (X[:4],)                                   # example with 4 images, not with 1!
graph = export(copy.deepcopy(model), example,
               dynamic_shapes={"input": {0: Dim("batch")}}).module()

import torchao.quantization.pt2e.quantizer.x86_inductor_quantizer as xiq

config = xiq.get_default_x86_inductor_quantization_config()
quantizer = xiq.X86InductorQuantizer()
quantizer.set_global(config)

print("weights:    ", config.weight.dtype, config.weight.qscheme,
      f"[{config.weight.quant_min}, {config.weight.quant_max}]")
print("activation: ", config.input_activation.dtype, config.input_activation.qscheme,
      f"[{config.input_activation.quant_min}, {config.input_activation.quant_max}]")

from torchao.quantization.pt2e.quantize_pt2e import prepare_pt2e, convert_pt2e

prepared = prepare_pt2e(graph, quantizer)

calib = torch.tensor(np.load("calib.npz")["images"]).permute(0, 3, 1, 2).float() / 255
with torch.no_grad():
    for i in range(0, len(calib), 10):                # 100 images in batches of 10
        prepared(calib[i:i + 10])

int8 = convert_pt2e(prepared)
print("INT8 (PTQ):", evaluate(int8))

buffers = dict(int8.named_buffers())
s, z = buffers["_scale_0"], buffers["_zero_point_0"]
print(f"weights conv 1: {len(s)} scales (one per filter), "
      f"from {s.min():.5f} to {s.max():.5f}; zero points all {int(z.max())}")

for node in int8.graph.nodes:
    if node.target == torch.ops.quantized_decomposed.quantize_per_tensor.default:
        s_a, z_a, q_min, q_max, dtype = node.args[1:]
        print(f"input image: s = {s_a:.5f}, z = {z_a}, levels {q_min} … {q_max} ({dtype})")
        break

print("FP32         :", measure(model))
print("INT8 (PTQ)   :", measure(int8))

import torch._inductor.config as inductor_config
inductor_config.freezing = True                     # treat weights as constants

with torch.no_grad():
    fp32_c = torch.compile(model)
    int8_c = torch.compile(int8)
    t0 = time.perf_counter()
    fp32_c(X[:1]); int8_c(X[:1])                       # the first call compiles
print(f"Compiling: {time.perf_counter() - t0:.0f} s (often much longer the very first time)")

print("FP32 compiled:", measure(fp32_c))
print("INT8 compiled:", measure(int8_c))

import dataclasses

def config_bits(bits, qat=False):
    """Default configuration, but weights with `bits` bits (symmetric)."""
    c = xiq.get_default_x86_inductor_quantization_config(is_qat=qat)
    w = dataclasses.replace(c.weight, quant_min=-2 ** (bits - 1),
                            quant_max=2 ** (bits - 1) - 1)
    return dataclasses.replace(c, weight=w)

def ptq(bits):
    g = export(copy.deepcopy(model), example,
               dynamic_shapes={"input": {0: Dim("batch")}}).module()
    q = xiq.X86InductorQuantizer(); q.set_global(config_bits(bits))
    p = prepare_pt2e(g, q)
    with torch.no_grad():
        for i in range(0, len(calib), 10):
            p(calib[i:i + 10])
    return convert_pt2e(p)

for bits in [8, 4, 3]:
    print(f"PTQ {bits} bits:", evaluate(ptq(bits)))

from erzeuge_modell import datensatz

images, labels = datensatz(1000, seed=7)
X_train = torch.tensor(images).permute(0, 3, 1, 2).float() / 255
y_train = torch.tensor(labels)

from torchao.quantization.pt2e.quantize_pt2e import prepare_qat_pt2e
from torchao.quantization.pt2e import move_exported_model_to_eval

torch.manual_seed(0)
m_train = copy.deepcopy(model).train()                 # capture in training mode
g = export(m_train, (X_train[:4],), dynamic_shapes={"input": {0: Dim("batch")}}).module()
q = xiq.X86InductorQuantizer(); q.set_global(config_bits(3, qat=True))
qat = prepare_qat_pt2e(g, q)                           # inserts fake quantisation steps

opt = torch.optim.SGD(qat.parameters(), lr=1e-3, momentum=0.9)   # small learning rate
for epoch in range(3):                                 # a few epochs are enough
    perm = torch.randperm(len(X_train))
    for i in range(0, len(X_train), 32):
        idx = perm[i:i + 32]
        loss = torch.nn.functional.cross_entropy(qat(X_train[idx]), y_train[idx])
        opt.zero_grad(); loss.backward(); opt.step()

move_exported_model_to_eval(qat)                       # batch norm etc. into evaluation mode
qat3 = convert_pt2e(qat)
print("PTQ 3 bits:", evaluate(ptq(3)))
print("QAT 3 bits:", evaluate(qat3))
