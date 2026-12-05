"""Erzeugt die Download-Dateien (PDF und PowerPoint, Deutsch und Englisch) für die Kapitel.

Voraussetzungen: Quarto, Python mit playwright (einmalig: pip install playwright && playwright install chromium)

Aufruf im Repository-Ordner:
    python tools/downloads.py                 # alle Kapitel (Ordner kapitelNN)
    python tools/downloads.py kapitel07       # nur ein Kapitel
Ergebnis: kapitelNN/downloads/kapitelNN.pdf, kapitelNN.en.pdf, kapitelNN.pptx, kapitelNN.en.pptx

Vorher die Folien wie gewohnt mit `quarto render` im Kapitelordner bauen – das PDF wird aus den
fertigen HTML-Folien gedruckt (alle Fragmente sichtbar, interaktive Elemente im Startzustand).
"""
import functools, http.server, os, re, shutil, subprocess, sys, threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from pptx_fix import fix as pptx_fix


def server(ordner):
    class Leise(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Leise, directory=str(ordner))
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def pdf(kap, ziel):
    from playwright.sync_api import sync_playwright
    s = server(kap)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={'width': 1280, 'height': 720})
            for html, out in ((f'{kap.name}.html', f'{kap.name}.pdf'), (f'{kap.name}.en.html', f'{kap.name}.en.pdf')):
                if not (kap / html).exists():
                    print('  fehlt:', html); continue
                pg.goto(f'http://127.0.0.1:{s.server_port}/{html}?print-pdf&pdfSeparateFragments=false', wait_until='networkidle')
                pg.wait_for_timeout(4000)        # MathJax, Abbildungen, Widgets
                lang = 'en' if '.en.' in html else 'de'
                url = online_url(kap, '.en' if lang == 'en' else '')
                pg.evaluate("""([t, u]) => {           // Hinweis auf der Titelfolie (nur im PDF)
                    const t0 = document.querySelector('#title-slide'); if (!t0) return;
                    const s = t0.closest('.pdf-page') || t0;
                    const d = document.createElement('div');
                    d.style.cssText = 'position:absolute;left:0;right:0;bottom:95px;text-align:center;z-index:5;font:22px Arial,sans-serif;color:#444';
                    d.innerHTML = t + '<br><a href="' + u + '" style="color:#0070C0;font-weight:bold">' + u + '</a>';
                    s.append(d);
                }""", [HINWEIS[lang], url])
                pg.pdf(path=str(ziel / out), width='1280px', height='720px', print_background=True, prefer_css_page_size=True)
                print('  PDF:', ziel / out)
            b.close()
    finally:
        s.shutdown()


HINWEIS = {'de': 'Automatisch generierte Folien – für ein besseres Erlebnis mit KI-Unterstützung besuchen Sie:',
           'en': 'Auto-generated slides – for a better experience with AI support visit:'}


def kurs_url():
    """Veröffentlichte Adresse aus kurs.js (Feld url), sonst aus dem Ordnernamen."""
    m = re.search(r"url:\s*'([^']+)'", (ROOT / 'kurs.js').read_text(encoding='utf-8')) if (ROOT / 'kurs.js').exists() else None
    return (m.group(1) if m else f'https://sstiene.github.io/{ROOT.name}/').rstrip('/') + '/'


def online_url(kap, sfx):
    return f'{kurs_url()}{kap.name}/{kap.name}{sfx}.html'


def titel_hinweis_pptx(datei, url, lang):
    """Hinweis + Link auf die Online-Folien unten auf der Titelfolie."""
    from pptx import Presentation
    from pptx.util import Emu, Pt
    from pptx.dml.color import RGBColor
    prs = Presentation(datei)
    s = prs.slides[0]
    tb = s.shapes.add_textbox(Emu(685800), Emu(4330000), Emu(7772400), Emu(520000))
    tf = tb.text_frame; tf.word_wrap = True
    p = tf.paragraphs[0]; r = p.add_run(); r.text = HINWEIS[lang]
    r.font.size = Pt(12); r.font.color.rgb = RGBColor(0x44, 0x44, 0x44)
    p2 = tf.add_paragraph(); r2 = p2.add_run(); r2.text = url
    r2.font.size = Pt(12); r2.font.bold = True; r2.hyperlink.address = url
    prs.save(datei)


def pptx(kap, ziel):
    for sfx in ('', '.en'):
        qmd = kap / f'{kap.name}{sfx}-pptx.qmd'
        if not qmd.exists():
            print('  fehlt:', qmd.name); continue
        subprocess.run(['quarto', 'render', qmd.name], cwd=kap, check=True)
        out = kap / f'{kap.name}{sfx}.pptx'
        pptx_fix(str(out))
        titel_hinweis_pptx(str(out), online_url(kap, sfx), 'en' if sfx else 'de')
        shutil.move(str(out), ziel / out.name)
        print('  PPTX:', ziel / out.name)


def main():
    namen = sys.argv[1:] or sorted(p.name for p in ROOT.iterdir() if re.fullmatch(r'kapitel\d\d', p.name))
    for n in namen:
        kap = ROOT / n
        ziel = kap / 'downloads'; ziel.mkdir(exist_ok=True)
        print(n)
        pptx(kap, ziel)
        pdf(kap, ziel)


if __name__ == '__main__':
    main()
