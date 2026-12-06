#!/usr/bin/env python3
"""Prüfsummen für die Lernpfade (lernpfade/module/*.js) erzeugen und die Moduldateien prüfen.

Die richtigen Antworten stehen nirgends im Klartext im Repository, nur ihre Prüfsummen (cyrb53 über
"modul|schritt|normierte Antwort", identisch mit lernpfade/lernpfade.js).

    # Zahl: 0,957 mit 3 Nachkommastellen, ±1 in der letzten Stelle ebenfalls richtig
    python tools/lernpfad_hash.py iris-pca s2 --zahl 0.957 --nachkomma 3 --toleranz 1
    # Text (mehrere Schreibweisen möglich; Groß-/Kleinschreibung, Leerzeichen, Anführungszeichen egal)
    python tools/lernpfad_hash.py pinguine-erkunden s4 --text bill_length_mm "bill length"
    # Auswahl: Index der richtigen Option (0 = A)
    python tools/lernpfad_hash.py kmeans s3 --wahl 2
    # alle Moduldateien und pfade.js prüfen (Aufbau, eindeutige IDs, Verweise)
    python tools/lernpfad_hash.py --pruefen

Die Ausgabe ist die Liste für das Feld "ok" des Schritts.
"""
import argparse, glob, json, os, re, sys

M32 = 0xFFFFFFFF

def _imul(a, b):
    return ((a & M32) * (b & M32)) & M32

def cyrb53(s, seed=0):
    h1, h2 = (0xDEADBEEF ^ seed) & M32, (0x41C6CE57 ^ seed) & M32
    units = s.encode('utf-16-le')
    for i in range(0, len(units), 2):
        ch = units[i] | (units[i + 1] << 8)
        h1 = _imul(h1 ^ ch, 2654435761)
        h2 = _imul(h2 ^ ch, 1597334677)
    h1 = _imul(h1 ^ (h1 >> 16), 2246822507); h1 ^= _imul(h2 ^ (h2 >> 13), 3266489909); h1 &= M32
    h2 = _imul(h2 ^ (h2 >> 16), 2246822507); h2 ^= _imul(h1 ^ (h1 >> 13), 3266489909); h2 &= M32
    n = 4294967296 * (2097151 & h2) + h1
    digits = '0123456789abcdefghijklmnopqrstuvwxyz'; out = ''
    while True:
        n, r = divmod(n, 36); out = digits[r] + out
        if n == 0: return out

def norm_text(s):
    s = s.lower()
    s = re.sub(r'[`"\'„“”‚‘’«»]', '', s)
    s = re.sub(r'\s+', '', s)
    return re.sub(r'\.+$', '', s)

def zahl_kandidaten(wert, nachkomma, toleranz):
    from decimal import Decimal, ROUND_HALF_UP
    q = Decimal(1).scaleb(-nachkomma)
    basis = Decimal(str(wert)).quantize(q, rounding=ROUND_HALF_UP)
    out = []
    for k in range(-toleranz, toleranz + 1):
        v = basis + k * q
        txt = f'{v:.{nachkomma}f}'
        if txt.startswith('-') and Decimal(txt) == 0: txt = txt[1:]
        out.append(txt)
    return out

def hashes(modul, schritt, normierte):
    return [cyrb53(f'{modul}|{schritt}|{n}') for n in normierte]

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lernpfade')

def lade_aufrufe(pfad, name):
    txt = open(pfad, encoding='utf-8').read()
    out = []
    for m in re.finditer(r'^LP\.' + name + r'\((\{.*?\})\);\s*$', txt, re.S | re.M):
        out.append(json.loads(m.group(1)))
    return out

def pruefen():
    fehler = []; module = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'module', '*.js'))):
        for m in lade_aufrufe(f, 'modul'):
            if m['id'] in module: fehler.append(f'doppelte Modul-ID {m["id"]}')
            module[m['id']] = m
            ids = [s['id'] for s in m['schritte']]
            if len(ids) != len(set(ids)): fehler.append(f'{m["id"]}: doppelte Schritt-IDs')
            for k in ('titel', 'kurz'):
                if len(m.get(k, [])) != 2: fehler.append(f'{m["id"]}: {k} braucht [de, en]')
            for s in m['schritte']:
                if s['typ'] in ('zahl', 'text', 'wahl') and not s.get('ok'): fehler.append(f'{m["id"]}/{s["id"]}: keine Prüfsummen')
                if s['typ'] == 'wahl' and len(s.get('optionen', [])) < 2: fehler.append(f'{m["id"]}/{s["id"]}: zu wenige Optionen')
                for k in ('titel', 'text', 'frage', 'erklaerung'):
                    if k in s and len(s[k]) != 2: fehler.append(f'{m["id"]}/{s["id"]}: {k} braucht [de, en]')
    pfade = lade_aufrufe(os.path.join(ROOT, 'pfade.js'), 'pfad')
    for p in pfade:
        for a in p['abschnitte']:
            for mid in a['module']:
                if mid not in module: fehler.append(f'Pfad {p["id"]}: unbekanntes Modul {mid}')
    print(f'{len(module)} Module, {sum(len(m["schritte"]) for m in module.values())} Schritte, {len(pfade)} Pfade')
    for f in fehler: print('FEHLER:', f)
    return not fehler

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('modul', nargs='?'); ap.add_argument('schritt', nargs='?')
    ap.add_argument('--zahl', type=float); ap.add_argument('--nachkomma', type=int, default=0); ap.add_argument('--toleranz', type=int, default=0)
    ap.add_argument('--text', nargs='+'); ap.add_argument('--wahl', type=int); ap.add_argument('--pruefen', action='store_true')
    a = ap.parse_args()
    if a.pruefen: sys.exit(0 if pruefen() else 1)
    if not (a.modul and a.schritt): ap.error('modul und schritt angeben')
    if a.zahl is not None: n = zahl_kandidaten(a.zahl, a.nachkomma, a.toleranz)
    elif a.text: n = [norm_text(t) for t in a.text]
    elif a.wahl is not None: n = [f'o{a.wahl}']
    else: ap.error('--zahl, --text oder --wahl angeben')
    print(json.dumps(hashes(a.modul, a.schritt, n)))
