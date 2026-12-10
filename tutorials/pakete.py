"""Baut die Download-Pakete der Tutorials (downloads/<tutorial>.zip). Nach jeder Änderung an Skripten oder Daten ausführen:

    cd tutorials && python pakete.py

Jedes Paket enthält alles, was die Studierenden für ein Tutorial brauchen, in einem flachen Ordner (DE- und EN-Skripte).
"""
import zipfile
from pathlib import Path

HIER = Path(__file__).parent
BILDER = [f"daten/img{i}.png" for i in range(1, 7)] + ["daten/labels.txt"]

PAKETE = {
    "onnxruntime": ["daten/weed_cnn.onnx", "daten/test.npz", "daten/calib.npz", *BILDER,
                    "onnxruntime/ort_tutorial.py", "onnxruntime/ort_tutorial_en.py"],
    "pytorch": ["daten/weed_model.py", "daten/weed_cnn.pt", "daten/test.npz", "daten/calib.npz", "daten/erzeuge_modell.py",
                "pytorch/pytorch_quant.py", "pytorch/pytorch_quant_en.py"],
    "fastapi": ["daten/weed_cnn.onnx", *BILDER,
                "fastapi/serve.py", "fastapi/serve_en.py", "fastapi/client.py", "fastapi/client_en.py"],
}

(HIER / "downloads").mkdir(exist_ok=True)
for name, dateien in PAKETE.items():
    ziel = HIER / "downloads" / f"{name}.zip"
    with zipfile.ZipFile(ziel, "w", zipfile.ZIP_DEFLATED) as z:
        for d in dateien:
            # feste Zeitstempel, damit sich das ZIP nur bei inhaltlichen Änderungen ändert
            info = zipfile.ZipInfo(f"{name}/{Path(d).name}", date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, (HIER / d).read_bytes())
    print(f"{ziel.relative_to(HIER)}: {len(dateien)} Dateien, {ziel.stat().st_size / 1e6:.1f} MB")
