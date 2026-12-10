"""Beispieldaten und Beispielmodell für die Tutorials (nur für Autoren – Studierende laden die fertigen Dateien herunter).

Erzeugt synthetische Bildausschnitte 96 × 96 px „Kulturpflanze“ (schmale, aufrechte Blätter wie in feldbild.png) und
„Unkraut“ (rundliche Rosette), trainiert ein kleines CNN mit PyTorch und exportiert es nach ONNX.

    python erzeuge_modell.py          # benötigt torch, onnx, onnxscript, numpy, pillow

Ergebnis in diesem Ordner:
    weed_cnn.onnx   Modell (Eingang "image": float32 [N, 3, 96, 96] in [0, 1], Ausgang "logits": [N, 2])
    test.npz        200 Testbilder ("images": uint8, N × 96 × 96 × 3) und "labels" (0 = Kultur, 1 = Unkraut)
    calib.npz       100 weitere Bilder ohne Labels für die Kalibrierung der Quantisierung
    img1.png …      sechs Einzelbilder für die Tutorials (Klassen siehe labels.txt)
Namen sind englisch, damit DE- und EN-Tutorial dieselben Dateien nutzen.

Lizenz: CC BY 4.0 (Prof. Dr. Stefan Stiene, Hochschule Osnabrück).
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GROESSE = 96
KLASSEN = ["kultur", "unkraut"]
HIER = Path(__file__).parent


def boden(rng):
    """Brauner Boden mit Körnung und ein paar Steinen."""
    basis = np.array([110, 80, 50]) + rng.integers(-18, 18, 3)
    img = np.ones((GROESSE, GROESSE, 3)) * basis
    img += rng.normal(0, 9, (GROESSE, GROESSE, 1))
    img += rng.normal(0, 4, (GROESSE, GROESSE, 3))
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    for _ in range(rng.integers(0, 6)):
        x, y, r = rng.integers(0, GROESSE), rng.integers(0, GROESSE), rng.integers(1, 4)
        g = int(rng.integers(120, 170))
        d.ellipse([x - r, y - r, x + r, y + r], fill=(g, g - 10, g - 25))
    return im


def gruen(rng, hell):
    g = rng.integers(115, 170) if hell else rng.integers(85, 140)
    return (int(rng.integers(30, 70) + (35 if hell else 0)), int(g), int(rng.integers(30, 60)))


def blatt(d, cx, cy, laenge, breite, winkel, farbe):
    """Blatt als Polygon (spitz zulaufende Ellipse) vom Punkt (cx, cy) in Richtung winkel."""
    t = np.linspace(0, 1, 14)
    w = breite * np.sin(np.pi * t) ** 0.8
    links = np.stack([t * laenge, w], 1)
    rechts = np.stack([t * laenge, -w], 1)[::-1]
    p = np.concatenate([links, rechts])
    c, s = np.cos(winkel), np.sin(winkel)
    p = p @ np.array([[c, s], [-s, c]]) + [cx, cy]
    d.polygon([tuple(q) for q in p], fill=farbe)


def kultur(rng, im):
    """Schmale, überwiegend aufrechte Blätter (Mais/Getreide-artig), wie die Reihen in feldbild.png."""
    d = ImageDraw.Draw(im)
    cx, cy = rng.uniform(30, 66), rng.uniform(55, 80)
    farbe = gruen(rng, hell=False)
    skala = rng.uniform(0.35, 1.0)                 # auch junge, kleine Pflanzen
    for _ in range(rng.integers(2, 6)):
        winkel = -np.pi / 2 + rng.normal(0, 0.6)
        blatt(d, cx, cy, skala * rng.uniform(30, 55), rng.uniform(2.5, 7), winkel, farbe)


def unkraut(rng, im):
    """Rosette aus rundlichen Blättern (Melde/Löwenzahn-artig), heller grün."""
    d = ImageDraw.Draw(im)
    cx, cy = rng.uniform(28, 68), rng.uniform(28, 68)
    farbe = gruen(rng, hell=True)
    skala = rng.uniform(0.35, 1.0)
    n = rng.integers(3, 10)
    start = rng.uniform(0, 2 * np.pi)
    for i in range(n):
        winkel = start + 2 * np.pi * i / n + rng.normal(0, 0.35)
        blatt(d, cx, cy, skala * rng.uniform(14, 30), rng.uniform(3.5, 9), winkel, farbe)


def stoerung(rng, im):
    """Störungen, die in beiden Klassen vorkommen: Halm, Schatten, Unschärfe, Helligkeit."""
    d = ImageDraw.Draw(im)
    if rng.random() < 0.3:      # Strohhalm
        x, y = rng.uniform(0, GROESSE, 2)
        w = rng.uniform(0, np.pi)
        d.line([x, y, x + 40 * np.cos(w), y + 40 * np.sin(w)], fill=(200, 180, 110), width=2)
    if rng.random() < 0.3:      # Schatten
        a = np.asarray(im).astype(float)
        a[:, : rng.integers(20, 60)] *= rng.uniform(0.55, 0.8)
        im = Image.fromarray(a.astype(np.uint8))
    if rng.random() < 0.5:      # Bewegungs-/Fokusunschärfe
        im = im.filter(ImageFilter.GaussianBlur(rng.uniform(0.4, 2.8)))
    a = np.asarray(im).astype(float) + rng.normal(0, rng.uniform(0, 14), (GROESSE, GROESSE, 1))  # Sensorrauschen
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    a = np.asarray(im).astype(float) * rng.uniform(0.75, 1.25)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def bild(rng, klasse):
    im = boden(rng)
    (kultur if klasse == 0 else unkraut)(rng, im)
    im = stoerung(rng, im)
    if rng.random() < 0.5:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return np.asarray(im)


def datensatz(n, seed):
    rng = np.random.default_rng(seed)
    y = rng.integers(0, 2, n)
    X = np.stack([bild(rng, k) for k in y])
    falsch = rng.random(n) < 0.03                  # 3 % Fehlannotationen, wie in echten Datensätzen
    return X, np.where(falsch, 1 - y, y)


def main():
    import torch
    import torch.nn as nn

    torch.manual_seed(42)
    X, y = datensatz(4000, 1)
    Xt, yt = datensatz(200, 2)
    Xk, _ = datensatz(100, 3)

    def tensor(a):
        return torch.tensor(a, dtype=torch.float32).permute(0, 3, 1, 2) / 255.0

    def block(i, o, s):
        return nn.Sequential(nn.Conv2d(i, o, 3, s, 1, bias=False), nn.BatchNorm2d(o), nn.ReLU())

    model = nn.Sequential(
        block(3, 32, 2), block(32, 32, 1),
        block(32, 64, 2), block(64, 64, 1),
        block(64, 128, 2), block(128, 128, 1),
        block(128, 256, 2),
        nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(256, 2),
    )
    EPOCHEN = 10
    opt = torch.optim.AdamW(model.parameters(), 2e-3)
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, 4e-3, total_steps=EPOCHEN * ((len(X) + 63) // 64))
    Xtr, ytr = tensor(X), torch.tensor(y)
    for epoche in range(EPOCHEN):
        model.train()
        perm = torch.randperm(len(Xtr))
        for i in range(0, len(Xtr), 64):
            idx = perm[i:i + 64]
            loss = nn.functional.cross_entropy(model(Xtr[idx]), ytr[idx])
            opt.zero_grad(); loss.backward(); opt.step(); sched.step()
        model.eval()
        with torch.no_grad():
            acc = (model(tensor(Xt)).argmax(1).numpy() == yt).mean()
        print(f"Epoche {epoche + 1}: Test-Genauigkeit {acc:.3f}")

    beispiel = torch.zeros(1, 3, GROESSE, GROESSE)
    torch.onnx.export(model, beispiel, HIER / "weed_cnn.onnx", input_names=["image"], output_names=["logits"],
                      dynamic_shapes={"input": {0: "batch"}}, dynamo=True, external_data=False)
    # Metadaten ins Modell schreiben (Version, Klassen) – siehe Kapitel 11 „Was zu einer Modellversion gehört“
    import onnx
    m = onnx.load(HIER / "weed_cnn.onnx")
    for k, v in {"version": "1.0.0", "klassen": json.dumps(KLASSEN), "classes": json.dumps(["crop", "weed"]),
                 "input": "RGB, 96x96, float32 in [0,1], NCHW",
                 "lizenz": "CC BY 4.0, Prof. Dr. Stefan Stiene, Hochschule Osnabrück"}.items():
        e = m.metadata_props.add(); e.key, e.value = k, v
    onnx.save(m, HIER / "weed_cnn.onnx")

    np.savez_compressed(HIER / "test.npz", images=Xt, labels=yt)
    np.savez_compressed(HIER / "calib.npz", images=Xk)
    with open(HIER / "labels.txt", "w") as f:
        for i in range(6):
            Image.fromarray(Xt[i]).save(HIER / f"img{i + 1}.png")
            f.write(f"img{i + 1}.png {KLASSEN[yt[i]]} / {['crop', 'weed'][yt[i]]}\n")
    print("fertig")


if __name__ == "__main__":
    main()
