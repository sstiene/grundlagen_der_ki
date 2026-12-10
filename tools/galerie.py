"""Widget-Galerie erzeugen: findet in den gerenderten Folien aller Kapitel jedes interaktive Widget (.nn-widget),
macht davon ein Vorschaubild (DE und EN) und schreibt galerie/widgets.js mit Kapitel, Folientitel und Link.

    python tools/galerie.py          # nach dem Rendern von Kapiteln, deren Widgets sich geändert haben

Benötigt: pip install playwright pillow && playwright install chromium
Die Seite selbst ist galerie/index.html (von Hand gepflegt, liest widgets.js).
"""
import functools
import http.server
import io
import json
import re
import threading
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ZIEL = ROOT / "galerie"
BILDER = ZIEL / "bilder"
BREITE = 720          # Breite der Vorschaubilder in Pixeln
MAX_HOEHE = 520


def server():
    class Leise(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Leise, directory=str(ROOT))
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def widgets_der_seite(pg):
    """Alle Folien mit Widget: id, Titel, Widget-Typ (in Folienreihenfolge)."""
    return pg.evaluate("""() => Reveal.getSlides().flatMap((s, i) =>
        [...s.querySelectorAll('.nn-widget')].map(w => ({
            i, id: s.id, titel: (s.querySelector('h2') || {}).textContent || '', typ: w.dataset.widget || ''
        })))""")


def foto(pg, i, k, pfad):
    pg.evaluate(f"Reveal.slide({i})")
    pg.wait_for_timeout(1500)
    el = pg.locator("section.present .nn-widget").nth(k)
    png = el.screenshot(animations="disabled")
    im = Image.open(io.BytesIO(png)).convert("RGB")
    # weißen Rand abschneiden (das Widget-Element ist oft so breit wie die Folie)
    maske = Image.eval(im.convert("L"), lambda v: 255 if v < 232 else 0)
    box = maske.getbbox()
    if box:
        r = 24
        im = im.crop((max(0, box[0] - r), max(0, box[1] - r), min(im.width, box[2] + r), min(im.height, box[3] + r)))
    if im.width > BREITE:
        im = im.resize((BREITE, round(im.height * BREITE / im.width)), Image.LANCZOS)
    if im.height > MAX_HOEHE:
        im = im.crop((0, 0, im.width, MAX_HOEHE))
    im.save(pfad, "JPEG", quality=80, optimize=True)


def main():
    BILDER.mkdir(parents=True, exist_ok=True)
    for alt in BILDER.glob("*.jpg"):
        alt.unlink()
    s = server()
    basis = f"http://127.0.0.1:{s.server_port}"
    eintraege = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=2)
        for kap in sorted(ROOT.glob("kapitel[0-9][0-9]")):
            nr = int(kap.name[-2:])
            listen = {}
            for lang, datei in [("de", f"{kap.name}.html"), ("en", f"{kap.name}.en.html")]:
                if not (kap / datei).exists():
                    continue
                pg.goto(f"{basis}/{kap.name}/{datei}", wait_until="networkidle")
                pg.wait_for_function("window.Reveal && Reveal.isReady()")
                pg.wait_for_timeout(1000)
                funde = widgets_der_seite(pg)
                zaehler = {}
                for f in funde:
                    k = zaehler.get(f["i"], 0); zaehler[f["i"]] = k + 1
                    name = f"k{nr:02d}_{len([g for g in listen.get(lang, [])]) + 1:02d}_{lang}.jpg"
                    foto(pg, f["i"], k, BILDER / name)
                    f["bild"] = f"bilder/{name}"
                    listen.setdefault(lang, []).append(f)
            de, en = listen.get("de", []), listen.get("en", [])
            if len(de) != len(en):
                raise SystemExit(f"{kap.name}: {len(de)} Widgets auf DE-, {len(en)} auf EN-Folien")
            for d, e in zip(de, en):
                eintraege.append({
                    "kapitel": nr, "typ": d["typ"],
                    "de": {"titel": d["titel"].strip(), "link": f"../{kap.name}/{kap.name}.html#/{d['id']}", "bild": d["bild"]},
                    "en": {"titel": e["titel"].strip(), "link": f"../{kap.name}/{kap.name}.en.html#/{e['id']}", "bild": e["bild"]},
                })
            print(f"{kap.name}: {len(de)} Widgets")
        b.close()
    s.shutdown()
    js = ("/* Erzeugt von tools/galerie.py – nicht von Hand bearbeiten. */\n"
          "window.GALERIE = " + json.dumps(eintraege, ensure_ascii=False, indent=1) + ";\n")
    (ZIEL / "widgets.js").write_text(js, encoding="utf-8")
    groesse = sum(f.stat().st_size for f in BILDER.glob("*.jpg")) / 1e6
    print(f"{len(eintraege)} Widgets, Vorschaubilder {groesse:.1f} MB")


if __name__ == "__main__":
    main()
