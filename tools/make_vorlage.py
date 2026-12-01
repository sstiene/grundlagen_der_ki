"""Erzeugt tools/hsos-vorlage.pptx (PowerPoint-Vorlage im HS-Look) aus der Pandoc-Standardvorlage.

Aufruf (im Ordner tools/):  quarto pandoc -o pandoc-default.pptx --print-default-data-file reference.pptx
                            python make_vorlage.py
"""
import re, zipfile, io, os
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(HERE, 'pandoc-default.pptx'), os.path.join(HERE, 'hsos-vorlage.pptx')
LOGO = os.path.join(HERE, '..', 'kapitel07', 'bilder', 'hs-logo.png')
CYAN = RGBColor(0x00, 0xB0, 0xF0)

# 1) XML: Schriften, Größen, Farben
buf = io.BytesIO()
with zipfile.ZipFile(SRC) as zin, zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as zout:
    for it in zin.infolist():
        d = zin.read(it.filename)
        if it.filename == 'ppt/theme/theme1.xml':
            s = d.decode()
            s = re.sub(r'(<a:majorFont><a:latin typeface=")[^"]*', r'\1Arial Narrow', s)
            s = re.sub(r'(<a:minorFont><a:latin typeface=")[^"]*', r'\1Arial', s)
            s = re.sub(r'(<a:accent1>)(.*?)(</a:accent1>)', r'\1<a:srgbClr val="00B0F0"/>\3', s, flags=re.S)
            s = re.sub(r'(<a:accent2>)(.*?)(</a:accent2>)', r'\1<a:srgbClr val="6A4FC8"/>\3', s, flags=re.S)
            s = re.sub(r'(<a:hlink>)(.*?)(</a:hlink>)', r'\1<a:srgbClr val="0070C0"/>\3', s, flags=re.S)
            d = s.encode()
        if it.filename == 'ppt/slideMasters/slideMaster1.xml':
            s = d.decode()
            t0, t1 = s.index('<p:titleStyle>'), s.index('</p:titleStyle>')
            title = s[t0:t1].replace('sz="3300"', 'sz="2800" b="1"')
            s = s[:t0] + title + s[t1:]
            b0, b1 = s.index('<p:bodyStyle>'), s.index('</p:bodyStyle>')
            body = s[b0:b1]
            for alt, neu in (('2400', '2000'), ('2100', '1800'), ('1800', '1600'), ('1500', '1400')):
                body = body.replace(f'sz="{alt}" kern', f'sz="{neu}" kern', 1)
            body = body.replace('<a:buFont typeface="Arial"/>', '<a:buClr><a:srgbClr val="00B0F0"/></a:buClr><a:buFont typeface="Arial"/>')
            s = s[:b0] + body + s[b1:]
            d = s.encode()
        zout.writestr(it, d)

# 2) Folienmaster: Linie unter dem Titel, Fußzeile, Logo
#    (python-pptx kann auf Master/Layouts keine Formen anlegen -> auf einer Hilfsfolie bauen und verschieben)
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.oxml.ns import qn
prs = Presentation(io.BytesIO(buf.getvalue()))
W, H = prs.slide_width, prs.slide_height
m = prs.slide_master
hilf = prs.slides.add_slide(prs.slide_layouts[6])

def verschiebe(shape, ziel):
    el = shape._element
    for blip in el.iter(qn('a:blip')):
        rid = blip.get(qn('r:embed'))
        part = hilf.part.related_part(rid)
        blip.set(qn('r:embed'), ziel.part.relate_to(part, RT.IMAGE))
    ziel.shapes._spTree.append(el)

def linie(ziel, x, y, w, dicke=Pt(1.5)):
    l = hilf.shapes.add_connector(1, x, y, x + w, y)
    l.line.color.rgb = CYAN; l.line.width = dicke
    verschiebe(l, ziel)

def logo(ziel, h, left_von_rechts, top):
    p = hilf.shapes.add_picture(LOGO, 0, 0, height=h)
    p.left = W - left_von_rechts - p.width; p.top = top
    verschiebe(p, ziel)

# Platzhalter für Datum/Fußzeile aus Master und Layouts entfernen (Pandoc füllt sie nicht)
for tgt in [m] + list(prs.slide_layouts):
    for sh in list(tgt.placeholders):
        if sh.placeholder_format.type in (16, 15):   # DATE, FOOTER
            sh._element.getparent().remove(sh._element)

linie(m, Emu(457200), Emu(1090000), Emu(8229600))
linie(m, Emu(457200), Emu(4790000), Emu(8229600), Pt(1))
tb = hilf.shapes.add_textbox(Emu(457200), Emu(4810000), Emu(6200000), Emu(260000))
p = tb.text_frame.paragraphs[0]; p.text = 'Prof. Dr. Stefan Stiene · Hochschule Osnabrück · CC BY 4.0'
p.runs[0].font.size = Pt(9); p.runs[0].font.bold = True; p.runs[0].font.color.rgb = RGBColor(0x33, 0x33, 0x33)
verschiebe(tb, m)
logo(m, Emu(250000), Emu(457200), Emu(4830000))

# Titelfolie und Abschnittsfolie: eigener Look ohne Master-Elemente
for idx in (0, 2):
    tl = prs.slide_layouts[idx]
    tl._element.set('showMasterSp', '0')
    bar = hilf.shapes.add_shape(1, 0, 0, Emu(230000), H); bar.fill.solid(); bar.fill.fore_color.rgb = CYAN; bar.line.fill.background()
    verschiebe(bar, tl)
    logo(tl, Emu(520000), Emu(480000), Emu(360000))
    for ph in tl.placeholders:
        if ph.placeholder_format.type in (1, 3, 4, 2):
            for par in ph.text_frame.paragraphs: par.alignment = PP_ALIGN.LEFT
linie(prs.slide_layouts[0], Emu(685800), Emu(2780000), Emu(7772400), Pt(2))

# Vergleichs-Layout (Spalte mit Text und darunter Tabelle/Bild): Kopftext oben verankert und höher,
# damit lange Texte nicht in den Titel ragen
from pptx.util import Emu as E
cmp = [l for l in prs.slide_layouts if l.name == 'Comparison'][0]
for ph in cmp.placeholders:
    t = ph.placeholder_format.type
    if t == 2:      # Kopftext der Spalte
        ph.top, ph.height = E(1180000), E(1000000)
        ph.text_frame._txBody.bodyPr.set('anchor', 't')
        for par in ph.text_frame.paragraphs:
            for r in par.runs: r.font.size = Pt(14)
    elif t == 7:    # Inhalt der Spalte
        ph.top, ph.height = E(2200000), E(2500000)

# Hilfsfolie wieder entfernen
sldIdLst = prs.slides._sldIdLst
sid = sldIdLst[-1]; prs.part.drop_rel(sid.rId); sldIdLst.remove(sid)
prs.save(OUT)
print('geschrieben:', OUT)
