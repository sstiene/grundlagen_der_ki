"""Nachbearbeitung der von Quarto/Pandoc erzeugten PowerPoint-Dateien.

Pandoc schreibt Formeln als <mc:AlternateContent><mc:Choice Requires="a14">…</mc:Choice> ohne Fallback.
PowerPoint zeigt die Formeln korrekt; LibreOffice, Google Slides und Keynote verwerfen aber die ganze
Textbox. Hier wird ein <mc:Fallback> ergänzt: dieselbe Textbox, Formeln als einfacher Text.

Außerdem: Pandoc verkleinert zu lange Texte nicht. Für jede Textbox wird die Höhe grob geschätzt und
bei Bedarf eine Schriftverkleinerung (normAutofit fontScale) eingetragen, die PowerPoint direkt anwendet.

Aufruf: python pptx_fix.py datei.pptx [weitere.pptx …]
"""
import re, sys, zipfile, shutil, os

A14 = 'xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main"'
MC = re.compile(r'<mc:AlternateContent[^>]*>\s*<mc:Choice[^>]*>(.*?)</mc:Choice>\s*(?:<mc:Fallback>.*?</mc:Fallback>\s*)?</mc:AlternateContent>', re.S)

def mathtext(m):
    t = ''.join(re.findall(r'<m:t(?:\s[^>]*)?>(.*?)</m:t>', m.group(0), re.S))
    return f'<a:r><a:rPr i="1"/><a:t>{t}</a:t></a:r>'

def fallback(m):
    choice = m.group(1)
    fb = re.sub(r'<a14:m>.*?</a14:m>', mathtext, choice, flags=re.S)
    head = m.group(0)[:m.group(0).index('<mc:Choice')]
    ch = re.search(r'<mc:Choice[^>]*>', m.group(0)).group(0)
    return f'{head}{ch}{choice}</mc:Choice><mc:Fallback>{fb}</mc:Fallback></mc:AlternateContent>'

import math
GROESSE = {0: 20, 1: 18, 2: 16, 3: 14}        # Standardgrößen der Vorlage (pt) je Gliederungsebene
HOEHE = 3394472 / 12700                        # Höhe des Inhaltsbereichs (pt)

def schaetze(sp, breite_pt):
    h = 0
    for p in re.findall(r'<a:p>.*?</a:p>|<a:p/>', sp, re.S):
        lvl = int((re.search(r'lvl="(\d)"', p) or [0, 0])[1])
        sz = GROESSE.get(lvl, 14)
        m = re.search(r'<a:rPr[^>]*sz="(\d+)"', p)
        if m: sz = int(m.group(1)) / 100
        mono = 'Courier' in p or 'Consolas' in p or 'Mono' in p
        text = ''.join(re.findall(r'<(?:a|m):t(?:\s[^>]*)?>(.*?)</(?:a|m):t>', p, re.S))
        text = re.sub(r'&[a-z]+;', 'x', text)
        marl = int((re.search(r'marL="(\d+)"', p) or [0, 342900])[1]) / 12700
        w = max(50, breite_pt - 15 - marl)
        zeilen = max(1, math.ceil(len(text) * sz * (0.6 if mono else 0.55) * 1.08 / w))
        if '<a14:m' in p and len(text) > 0: zeilen = max(zeilen, 1) * 1.6   # Formeln sind höher
        zeilen += len(re.findall(r'<a:br', p))
        h += zeilen * sz * 1.2 + sz * 0.25
    return h

def autofit(s):
    sps = re.findall(r'<p:sp>.*?</p:sp>', s, re.S)
    koerper = [x for x in sps if '<p:ph' in x and 'type="title"' not in x and 'type="ctrTitle"' not in x and 'type="subTitle"' not in x]
    def ersetze(m):
        sp = m.group(0)
        if sp not in koerper or 'normAutofit' in sp: return sp
        kopf = 'type="body"' in sp and 'sz="quarter"' in sp            # Kopftext im Vergleichs-Layout
        breite = (4038600 if ('sz="half"' in sp or 'sz="quarter"' in sp) else 8229600) / 12700   # Spalte oder volle Breite
        hoehe = 1000000 / 12700 if kopf else HOEHE
        h = schaetze(sp, breite) * (14 / 20 if kopf else 1)
        if h <= hoehe: return sp
        f = max(0.4, hoehe / h * 0.97)
        red = 20000 if f < 0.7 else 10000
        auto = f'<a:bodyPr><a:normAutofit fontScale="{int(f * 100000)}" lnSpcReduction="{red}"/></a:bodyPr>'
        return re.sub(r'<a:bodyPr\s*/>|<a:bodyPr>\s*</a:bodyPr>', auto, sp, count=1)
    return re.sub(r'<p:sp>.*?</p:sp>', ersetze, s, flags=re.S)

def tabellen(s):
    """Tabellen: Schrift je nach Zeilenzahl verkleinern (Pandoc nutzt sonst die volle Größe)."""
    def t(m):
        tb = m.group(0); n = tb.count('<a:tr')
        sz = 1400 if n <= 4 else 1100 if n <= 7 else 900
        return re.sub(r'<a:rPr(?![^>]*sz=)', f'<a:rPr sz="{sz}"', tb)
    return re.sub(r'<a:tbl>.*?</a:tbl>', t, s, flags=re.S)

def fix(path):
    tmp = path + '.tmp'
    with zipfile.ZipFile(path) as zin, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if re.match(r'ppt/(slides|notesSlides)/.*\.xml$', item.filename):
                s = data.decode('utf-8')
                if 'a14:' in s and '<mc:Fallback' not in s:
                    s = MC.sub(fallback, s)
                if item.filename.startswith('ppt/slides/'):
                    s = tabellen(autofit(s))
                if 'a14:' in s and A14 not in s[:600]:      # a14 an der Wurzel deklarieren (sonst ungültiges XML)
                    s = re.sub(r'<p:(sld|notes) ', lambda m: f'<p:{m.group(1)} {A14} ', s, count=1)
                data = s.encode('utf-8')
            zout.writestr(item, data)
    shutil.move(tmp, path)

if __name__ == '__main__':
    for p in sys.argv[1:]:
        fix(p); print('repariert:', p)
