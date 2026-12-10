"""Erzeugt pytorch_quant.py / pytorch_quant_en.py aus den ausgeführten Code-Zellen des Tutorials.
Nach jeder Änderung am Tutorial ausführen:  python pytorch/skript_aus_qmd.py"""
import re
from pathlib import Path

HIER = Path(__file__).parent
KOPF = {
    "de": '"""Tutorial PyTorch-Quantisierung – das vollständige Skript (Grundlagen der KI, Kapitel 11).\n\n'
          'Benötigt: pip install torch torchao numpy pillow\n'
          'Dateien im selben Ordner: weed_model.py, weed_cnn.pt, test.npz, calib.npz, erzeuge_modell.py\n'
          'Erzeugt aus pytorch.qmd – bitte dort ändern.\n'
          'Lizenz: CC BY 4.0, Prof. Dr. Stefan Stiene, Hochschule Osnabrück\n"""\n',
    "en": '"""PyTorch quantisation tutorial – the complete script (Foundations of AI, chapter 11).\n\n'
          'Requires: pip install torch torchao numpy pillow\n'
          'Files in the same folder: weed_model.py, weed_cnn.pt, test.npz, calib.npz, erzeuge_modell.py\n'
          'Generated from pytorch.en.qmd – please edit there.\n'
          'Licence: CC BY 4.0, Prof. Dr. Stefan Stiene, Osnabrück University of Applied Sciences\n"""\n',
}
for lang, qmd, ziel in [("de", "pytorch.qmd", "pytorch_quant.py"), ("en", "pytorch.en.qmd", "pytorch_quant_en.py")]:
    text = (HIER / qmd).read_text(encoding="utf-8")
    zellen = re.findall(r"```\{python\}\n(.*?)```", text, re.S)
    teile = [z for z in zellen if "#| include: false" not in z]
    code = KOPF[lang] + "\n\n".join(t.strip("\n") for t in teile) + "\n"
    (HIER / ziel).write_text(code, encoding="utf-8")
    print(ziel, len(teile), "Zellen")
