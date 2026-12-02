# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 9 (Sequenzen und Transformer). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
Als „schematisch“ oder „Beispielwerte“ markierte Zahlen illustrieren Zusammenhänge und sind keine Messergebnisse."""
import numpy as np
import matplotlib.pyplot as plt
import functools
from matplotlib.patches import Rectangle, FancyBboxPatch, Circle, FancyArrowPatch, Polygon

plt.rcParams.update({
    'font.family': 'sans-serif', 'font.sans-serif': ['Arial', 'Liberation Sans', 'DejaVu Sans'],
    'font.size': 13, 'svg.fonttype': 'path', 'mathtext.fontset': 'cm',
    'axes.spines.top': False, 'axes.spines.right': False,
})
BLUE, ORANGE, GREEN, RED, GREY, PURPLE, CYAN = '#2F6FDF', '#E67E22', '#1f9d6b', '#D62728', '#888888', '#8E44AD', '#00B0F0'


def _show(f):
    @functools.wraps(f)
    def w(*a, **k):
        f(*a, **k); plt.show()
    return w


def _de(lang, de, en):
    return de if lang == 'de' else en


def _box(ax, x, y, w, h, text, color, fs=12, tc='white', alpha=0.9, bold=True, ha='center'):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.12', fc=color, ec='none', alpha=alpha))
    tx = x + w / 2 if ha == 'center' else x + 0.25
    ax.text(tx, y + h / 2, text, ha=ha, va='center', color=tc, fontsize=fs, fontweight='bold' if bold else 'normal')


def _arrow(ax, a, b, color='#444', lw=1.6, style='-|>', ms=14, rad=0.0):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle=style, mutation_scale=ms, color=color, lw=lw, connectionstyle=f'arc3,rad={rad}'))


def _canvas(figsize, xmax, ymax):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, xmax); ax.set_ylim(0, ymax); ax.axis('off')
    return fig, ax


# ------------------------------------------------------------------ 9.12 Vision-Language-Modell und VLA
@_show
def vlm_fig(lang='de', figsize=(12, 3.8)):
    fig, ax = _canvas(figsize, 24, 7.6)
    # Bild mit Patches
LBLUE, LORANGE, LGREY = '#DCE8FB', '#FCE6CF', '#EEEEEE'


def _circ(ax, x, y, r, color, text='', fs=10, tc='white'):
    ax.add_patch(Circle((x, y), r, fc=color, ec='none'))
    if text:
        ax.text(x, y, text, ha='center', va='center', color=tc, fontsize=fs, fontweight='bold')


# ------------------------------------------------------------------ 9.1 Sequenzielle Daten
@_show
def seq_fig(lang='de', figsize=(12, 3.4)):
    fig, axs = plt.subplots(1, 3, figsize=figsize, gridspec_kw=dict(width_ratios=[1.15, 1, 1.05]))
    rng = np.random.default_rng(3)
    # (a) Bodenfeuchte mit Regenereignissen
    ax = axs[0]
    t = np.arange(40); rain = np.zeros(40); rain[[6, 7, 19, 30]] = [8, 14, 22, 10]
    m = np.zeros(40); m[0] = 24
    for i in range(1, 40):
        m[i] = m[i - 1] - 0.045 * (m[i - 1] - 14) + 0.55 * rain[i] + rng.normal(0, 0.15)
    ax.bar(t, rain, color=CYAN, alpha=0.55, width=0.8, label=_de(lang, 'Regen (mm)', 'rain (mm)'))
    ax.plot(t, m, color=BLUE, lw=2.2, label=_de(lang, 'Bodenfeuchte (%)', 'soil moisture (%)'))
    ax.set_xlabel(_de(lang, 'Tag', 'day')); ax.set_ylim(0, 50)
    ax.legend(fontsize=10, frameon=False, loc='upper left', ncol=2, columnspacing=0.8, handlelength=1.2)
    ax.set_title(_de(lang, 'Sensor-Zeitreihe', 'sensor time series'), fontsize=13)
    # (b) NDVI über die Saison
    ax = axs[1]
    d = np.linspace(0, 1, 160)
    ndvi = 0.18 + 0.66 * np.exp(-(np.abs(d - 0.5) / 0.2) ** 2.4)
    ax.plot(d, ndvi, color=GREEN, lw=2.2)
    pts = np.sort(rng.choice(160, 13, replace=False))
    ax.plot(d[pts], ndvi[pts] + rng.normal(0, 0.025, 13), 'o', color=GREEN, ms=5)
    ax.set_xticks([0, 0.33, 0.66, 1]); ax.set_xticklabels(_de(lang, ['Apr', 'Jun', 'Aug', 'Okt'], ['Apr', 'Jun', 'Aug', 'Oct']))
    ax.set_ylim(0, 1); ax.set_ylabel('NDVI')
    ax.set_title(_de(lang, 'Satelliten-Zeitreihe', 'satellite time series'), fontsize=13)
    # (c) Text: Reihenfolge entscheidet
    ax = axs[2]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 6)
    s1 = _de(lang, ['Der', 'Hund', 'biss', 'den', 'Mann'], ['The', 'dog', 'bit', 'the', 'man'])
    s2 = _de(lang, ['Der', 'Mann', 'biss', 'den', 'Hund'], ['The', 'man', 'bit', 'the', 'dog'])
    for row, (s, y) in enumerate([(s1, 3.9), (s2, 1.6)]):
        x = 0.1
        for w in s:
            wd = 0.28 * len(w) + 0.55
            hl = w in (_de(lang, 'Hund', 'dog'), _de(lang, 'Mann', 'man'))
            ax.add_patch(FancyBboxPatch((x, y), wd, 0.95, boxstyle='round,pad=0.02,rounding_size=0.1', fc=ORANGE if hl else LBLUE, ec='none'))
            ax.text(x + wd / 2, y + 0.47, w, ha='center', va='center', fontsize=12, color='white' if hl else '#222', fontweight='bold' if hl else 'normal')
            x += wd + 0.15
    ax.text(5, 3.15, '≠', ha='center', va='center', fontsize=22, color=RED)
    ax.text(5, 0.7, _de(lang, 'gleiche Wörter, andere Bedeutung', 'same words, different meaning'), ha='center', fontsize=11, color='#444')
    ax.set_title(_de(lang, 'Text', 'text'), fontsize=13)
    fig.tight_layout(w_pad=2.5)


# ------------------------------------------------------------------ 9.2 RNN kompakt und ausgerollt
@_show
def rnn_fig(lang='de', figsize=(12, 3.5)):
    fig, ax = _canvas(figsize, 24, 7)
    # kompakt
    _box(ax, 1.2, 2.8, 2.6, 1.5, 'RNN', GREY, fs=13)
    _circ(ax, 2.5, 0.8, 0.55, BLUE, '$x_t$', fs=12)
    _circ(ax, 2.5, 6.2, 0.55, ORANGE, '$y_t$', fs=12)
    _arrow(ax, (2.5, 1.38), (2.5, 2.75)); _arrow(ax, (2.5, 4.35), (2.5, 5.6))
    ax.plot([3.8, 4.6, 4.6], [3.95, 3.95, 3.15], color=RED, lw=1.8)
    _arrow(ax, (4.6, 3.15), (3.82, 3.15), color=RED, lw=1.8)
    ax.text(4.8, 3.55, '$h_{t-1}$', color=RED, fontsize=13, va='center')
    ax.text(2.5, -0.35, _de(lang, 'kompakt', 'compact'), ha='center', fontsize=12, color='#444')
    ax.text(7.0, 3.55, '=', fontsize=28, ha='center', va='center')
    # ausgerollt
    xs = [9.0, 12.6, 16.2, 19.8]
    labs = ['1', '2', '3', 't']
    for i, (x, l) in enumerate(zip(xs, labs)):
        _box(ax, x - 1.1, 2.8, 2.2, 1.5, 'RNN', GREY, fs=12)
        _circ(ax, x, 0.8, 0.55, BLUE, f'$x_{l}$', fs=12)
        _circ(ax, x, 6.2, 0.55, ORANGE, f'$y_{l}$', fs=12)
        _arrow(ax, (x, 1.38), (x, 2.75)); _arrow(ax, (x, 4.35), (x, 5.6))
        if i < 3:
            _arrow(ax, (x + 1.15, 3.55), (xs[i + 1] - 1.15, 3.55), color=RED, lw=2)
            ax.text((x + xs[i + 1]) / 2, 3.95, f'$h_{l}$' if i < 2 else '…', ha='center', fontsize=12, color=RED)
    ax.text(14.4, -0.35, _de(lang, 'ausgerollt über die Zeit – dieselben Gewichte in jedem Schritt',
                         'unrolled over time – the same weights in every step'), ha='center', fontsize=12, color='#444')
    ax.set_ylim(-0.8, 7)


# ------------------------------------------------------------------ 9.2 Eingabe-/Ausgabe-Muster
@_show
def rnn_types_fig(lang='de', figsize=(12, 3.4)):
    fig, ax = _canvas(figsize, 24, 7.2)
    pats = [  # (Name, Eingaben-Maske, Ausgaben-Maske, Beispiel)
        (_de(lang, 'eins → viele', 'one → many'), [1, 0, 0], [1, 1, 1], _de(lang, 'Bild → Beschreibung', 'image → caption')),
        (_de(lang, 'viele → eins', 'many → one'), [1, 1, 1], [0, 0, 1], _de(lang, 'Wetterverlauf →\nErtragsprognose', 'weather history →\nyield forecast')),
        (_de(lang, 'viele → viele\n(versetzt)', 'many → many\n(delayed)'), [1, 1, 0, 0], [0, 0, 1, 1], _de(lang, 'Übersetzung', 'translation')),
        (_de(lang, 'viele → viele\n(synchron)', 'many → many\n(synchronous)'), [1, 1, 1], [1, 1, 1], _de(lang, 'Sensorwerte →\nZustand je Zeitpunkt', 'sensor values →\nstate per time step')),
    ]
    x0 = 0.6
    for name, xin, yout, ex in pats:
        n = len(xin); dx = 1.25
        ax.text(x0 + (n - 1) * dx / 2, 6.85, name, ha='center', va='top', fontsize=11.5, fontweight='bold')
        for i in range(n):
            x = x0 + i * dx
            ax.add_patch(Rectangle((x - 0.42, 2.9), 0.84, 0.84, fc=GREY, ec='none'))
            if xin[i]:
                ax.add_patch(Rectangle((x - 0.42, 1.4), 0.84, 0.84, fc=BLUE, ec='none')); _arrow(ax, (x, 2.25), (x, 2.88), ms=9, lw=1.3)
            if yout[i]:
                ax.add_patch(Rectangle((x - 0.42, 4.4), 0.84, 0.84, fc=ORANGE, ec='none')); _arrow(ax, (x, 3.75), (x, 4.38), ms=9, lw=1.3)
            if i < n - 1:
                _arrow(ax, (x + 0.43, 3.32), (x + dx - 0.43, 3.32), color=RED, ms=9, lw=1.3)
        ax.text(x0 + (n - 1) * dx / 2, 1.05, ex, ha='center', va='top', fontsize=10.5, color='#333')
        x0 += n * dx + 1.3
    ax.text(23.8, 1.8, _de(lang, 'Eingabe', 'input'), color=BLUE, ha='right', fontsize=10.5)
    ax.text(23.8, 3.3, _de(lang, 'Zustand', 'state'), color=GREY, ha='right', fontsize=10.5)
    ax.text(23.8, 4.8, _de(lang, 'Ausgabe', 'output'), color=ORANGE, ha='right', fontsize=10.5)


# ------------------------------------------------------------------ 9.2 Verschwindende Gradienten
@_show
def vanish_fig(lang='de', figsize=(10, 3.3)):
    fig, ax = plt.subplots(figsize=figsize)
    k = np.arange(0, 41)
    for w, c, l in [(0.5, RED, '0,5'), (0.9, ORANGE, '0,9'), (0.99, GREEN, '0,99'), (1.1, PURPLE, '1,1')]:
        lab = l if lang == 'de' else l.replace(',', '.')
        ax.semilogy(k, w ** k, color=c, lw=2.2, label=f'$w = {lab}$')
    ax.axhspan(1e-12, 1e-3, color=LGREY, zorder=0)
    ax.text(39, 2e-5, _de(lang, 'praktisch kein Einfluss mehr\n(verschwindender Gradient)', 'practically no influence left\n(vanishing gradient)'),
            ha='right', va='center', fontsize=11, color='#555')
    ax.text(27, 120, _de(lang, 'explodierender Gradient', 'exploding gradient'), ha='right', fontsize=11, color=PURPLE)
    ax.set_ylim(1e-8, 2000); ax.set_xlim(0, 40)
    ax.set_xlabel(_de(lang, 'Schritte zurück in der Zeit  $k$', 'steps back in time  $k$'))
    ax.set_ylabel(_de(lang, 'Einfluss  $\\approx w^k$', 'influence  $\\approx w^k$'))
    ax.legend(fontsize=11, frameon=False, loc='lower left', bbox_to_anchor=(1.0, 0.25), ncol=1)
    fig.tight_layout()


# ------------------------------------------------------------------ 9.3 LSTM-Zelle
@_show
def lstm_fig(lang='de', figsize=(12, 3.8)):
    fig, ax = _canvas(figsize, 24, 7.6)
    ax.add_patch(FancyBboxPatch((1.4, 0.9), 12.6, 5.7, boxstyle='round,pad=0.02,rounding_size=0.3', fc='#F7F9FB', ec='#bbb'))
    # Zellzustand oben
    ax.plot([0.2, 15.2], [5.8, 5.8], color=GREEN, lw=4, solid_capstyle='round')
    ax.text(0.2, 6.25, '$c_{t-1}$', fontsize=13, color=GREEN); ax.text(15.2, 6.25, '$c_t$', fontsize=13, color=GREEN, ha='right')
    _arrow(ax, (14.6, 5.8), (15.4, 5.8), color=GREEN, lw=3)
    for x, s in [(4.0, '×'), (8.0, '+'), ]:
        _circ(ax, x, 5.8, 0.42, '#555', s, fs=15)
    # Gates
    gates = [(2.4, 'σ', 'f', RED, 4.0, '×'), (5.3, 'σ', 'i', ORANGE, 8.0, None), (7.2, 'tanh', 'g', BLUE, 8.0, None), (10.4, 'σ', 'o', PURPLE, None, None)]
    for x, fn, nm, c, tx, _ in gates:
        _box(ax, x, 2.6, 1.6, 1.0, fn, c, fs=12)
        ax.text(x + 0.8, 2.25, nm, ha='center', va='top', fontsize=12, color=c, fontweight='bold')
    _arrow(ax, (3.2, 3.65), (4.0, 5.35), color=RED)
    _circ(ax, 8.0, 4.4, 0.38, '#555', '×', fs=13)
    _arrow(ax, (6.1, 3.65), (7.7, 4.25), color=ORANGE); _arrow(ax, (8.0, 3.65), (8.0, 4.0), color=BLUE)
    _arrow(ax, (8.0, 4.8), (8.0, 5.35), color='#555')
    # Ausgang
    _box(ax, 11.6, 4.3, 1.4, 0.8, 'tanh', BLUE, fs=10.5)
    _arrow(ax, (12.3, 5.75), (12.3, 5.15), color=GREEN)
    _circ(ax, 12.3, 3.1, 0.38, '#555', '×', fs=13)
    _arrow(ax, (12.3, 4.25), (12.3, 3.5)); _arrow(ax, (12.05, 3.1), (11.95, 3.1), color=PURPLE)
    ax.plot([11.2, 11.9], [3.1, 3.1], color=PURPLE, lw=1.6)
    _arrow(ax, (12.7, 3.1), (15.3, 1.5)); ax.text(15.3, 1.0, '$h_t$', fontsize=13, ha='right')
    # Eingänge unten
    ax.plot([0.2, 11.2], [1.5, 1.5], color='#444', lw=1.6)
    for x in [3.2, 6.1, 8.0, 11.2]:
        _arrow(ax, (x, 1.5), (x, 2.55), lw=1.3, ms=10)
    ax.text(0.2, 1.0, '$h_{t-1},\\ x_t$', fontsize=13)
    # Erklärungen
    tx = [(RED, 'f', _de(lang, 'Vergessens-Gate: was aus dem Speicher gelöscht wird', 'forget gate: what is erased from memory')),
          (ORANGE, 'i', _de(lang, 'Eingangs-Gate: was neu gespeichert wird', 'input gate: what is newly stored')),
          (BLUE, 'g', _de(lang, 'Kandidat: neuer Inhalt', 'candidate: new content')),
          (PURPLE, 'o', _de(lang, 'Ausgangs-Gate: was nach außen geht', 'output gate: what is passed on')),
          (GREEN, 'c', _de(lang, 'Zellzustand: „Förderband“ für Erinnerung', 'cell state: “conveyor belt” for memory'))]
    for j, (c, nm, t) in enumerate(tx):
        y = 6.4 - j * 1.25
        ax.text(16.4, y, nm, color=c, fontsize=13, fontweight='bold', va='center')
        ax.text(17.1, y, t, fontsize=10.8, va='center', wrap=True)
    ax.set_ylim(0.6, 7.2)


# ------------------------------------------------------------------ 9.4 Tokenisierung
@_show
def token_fig(lang='de', figsize=(12, 3.5)):
    fig, ax = _canvas(figsize, 24, 7.4)
    toks = _de(lang, ['Die', ' Feld', 'spr', 'itze', ' ist', ' voll', '.'], ['The', ' field', ' spr', 'ayer', ' is', ' full', '.'])
    ids = _de(lang, [8640, 18853, 3036, 7915, 1898, 30441, 13], [791, 2115, 8314, 1155, 374, 2539, 13])
    ax.text(0.2, 6.6, _de(lang, 'Text', 'text'), fontsize=12, color='#666', va='center')
    ax.text(0.2, 4.9, _de(lang, 'Token', 'token'), fontsize=12, color='#666', va='center')
    ax.text(0.2, 3.3, _de(lang, 'Token-ID', 'token ID'), fontsize=12, color='#666', va='center')
    ax.text(0.2, 1.4, _de(lang, 'Vektor', 'vector'), fontsize=12, color='#666', va='center')
    ax.text(3.0, 6.6, '„' + ''.join(toks) + '“' if lang == 'de' else '“' + ''.join(toks) + '”', fontsize=15, va='center')
    x = 3.0; cols = [BLUE, ORANGE, GREEN, PURPLE, CYAN, RED, GREY]
    rng = np.random.default_rng(1)
    for t, i, c in zip(toks, ids, cols):
        w = max(1.5, 0.42 * len(t) + 0.8)
        ax.add_patch(FancyBboxPatch((x, 4.4), w, 1.0, boxstyle='round,pad=0.02,rounding_size=0.1', fc=c, ec='none', alpha=0.85))
        ax.text(x + w / 2, 4.9, t.replace(' ', '_'), ha='center', va='center', color='white', fontsize=12.5, fontweight='bold')
        ax.text(x + w / 2, 3.3, str(i), ha='center', va='center', fontsize=12, family='monospace')
        _arrow(ax, (x + w / 2, 4.35), (x + w / 2, 3.7), ms=9, lw=1.1); _arrow(ax, (x + w / 2, 2.95), (x + w / 2, 2.45), ms=9, lw=1.1)
        v = rng.normal(0, 1, 6)
        for k, val in enumerate(v):
            ax.add_patch(Rectangle((x + w / 2 - 0.3, 2.25 - (k + 1) * 0.3), 0.6, 0.28, fc=plt.cm.RdBu_r(0.5 + val / 4), ec='white', lw=0.5))
        x += w + 0.25
    ax.text(x + 0.2, 1.4, _de(lang, '… z. B. 4096 Zahlen\nje Token', '… e.g. 4096 numbers\nper token'), fontsize=11, va='center', color='#444')
    ax.text(23.9, 3.3, _de(lang, '(Beispiel-IDs)', '(example IDs)'), ha='right', va='center', fontsize=10, color='#888')
    ax.set_ylim(0, 7.2)


# ------------------------------------------------------------------ 9.5 Embedding-Tabelle
@_show
def lookup_fig(lang='de', figsize=(11.5, 3.5)):
    fig, ax = _canvas(figsize, 23, 7)
    rng = np.random.default_rng(5)
    # Matrix
    x0, y0, cw, ch, R, C = 6.2, 0.6, 0.62, 0.52, 11, 12
    M = rng.normal(0, 1, (R, C)); sel = 6
    for r in range(R):
        for c in range(C):
            ax.add_patch(Rectangle((x0 + c * cw, y0 + (R - 1 - r) * ch), cw, ch, fc=plt.cm.RdBu_r(0.5 + M[r, c] / 4), ec='white', lw=0.6, alpha=1 if r == sel else 0.35))
    yr = y0 + (R - 1 - sel) * ch
    ax.add_patch(Rectangle((x0, yr), C * cw, ch, fc='none', ec=ORANGE, lw=2.5))
    rows = ['0', '1', '2', '…', '', '', '1898', '', '…', '', '50 000']
    for r, t in enumerate(rows):
        ax.text(x0 - 0.2, y0 + (R - 1 - r) * ch + ch / 2, t, ha='right', va='center', fontsize=10, family='monospace', color=ORANGE if r == sel else '#666')
    ax.text(x0 + C * cw / 2, y0 + R * ch + 0.25, _de(lang, 'Embedding-Tabelle: eine Zeile je Token im Vokabular', 'embedding table: one row per token in the vocabulary'),
            ha='center', fontsize=11.5)
    ax.text(x0 + C * cw / 2, 0.1, _de(lang, '$d$ Spalten (z. B. 4096) – gelernt im Training', '$d$ columns (e.g. 4096) – learned in training'), ha='center', fontsize=11, va='top')
    # ID links
    _box(ax, 0.4, yr - 0.3, 3.2, 1.1, _de(lang, '„ ist“ → ID 1898', '“ is” → ID 1898'), ORANGE, fs=11.5)
    _arrow(ax, (3.7, yr + 0.25), (x0 - 1.6, yr + 0.25), color=ORANGE, lw=2)
    # Vektor rechts
    xv = x0 + C * cw + 2.0
    _arrow(ax, (x0 + C * cw + 0.2, yr + ch / 2), (xv - 0.2, yr + ch / 2), color=ORANGE, lw=2)
    for c in range(C):
        ax.add_patch(Rectangle((xv + c * 0.45, yr), 0.42, ch, fc=plt.cm.RdBu_r(0.5 + M[sel, c] / 4), ec='white', lw=0.6))
    ax.text(xv + C * 0.45 / 2, yr - 0.35, _de(lang, 'Embedding-Vektor', 'embedding vector'), ha='center', va='top', fontsize=11.5)
    ax.set_ylim(-0.6, 7)


# ------------------------------------------------------------------ 9.5 Bedeutungsraum
@_show
def embspace_fig(lang='de', figsize=(12, 3.9)):
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw=dict(width_ratios=[1.25, 1]))
    ax = axs[0]
    W = {  # (x, y, Gruppe)
        _de(lang, 'Kuh', 'cow'): (5.2, 5.0, 0), _de(lang, 'Bulle', 'bull'): (6.8, 5.6, 0),
        _de(lang, 'Sau', 'sow'): (5.0, 3.4, 0), _de(lang, 'Eber', 'boar'): (6.6, 4.0, 0),
        _de(lang, 'Weizen', 'wheat'): (1.0, 5.4, 1), _de(lang, 'Gerste', 'barley'): (1.6, 6.0, 1), _de(lang, 'Roggen', 'rye'): (0.7, 6.3, 1), _de(lang, 'Mais', 'maize'): (2.0, 5.0, 1),
        _de(lang, 'Traktor', 'tractor'): (1.4, 1.2, 2), _de(lang, 'Mähdrescher', 'combine'): (2.4, 1.8, 2), _de(lang, 'Pflug', 'plough'): (0.6, 1.9, 2),
        _de(lang, 'Regen', 'rain'): (6.2, 1.0, 3), _de(lang, 'Frost', 'frost'): (7.0, 1.6, 3), _de(lang, 'Hagel', 'hail'): (7.4, 0.8, 3),
    }
    cols = [ORANGE, GREEN, BLUE, CYAN]
    for w, (x, y, g) in W.items():
        ax.plot(x, y, 'o', color=cols[g], ms=8)
        ax.text(x + 0.12, y + 0.18, w, fontsize=11)
    k, b = _de(lang, 'Kuh', 'cow'), _de(lang, 'Bulle', 'bull'); s, e = _de(lang, 'Sau', 'sow'), _de(lang, 'Eber', 'boar')
    for a, c in [(k, b), (s, e)]:
        ax.annotate('', xy=W[c][:2], xytext=W[a][:2], arrowprops=dict(arrowstyle='-|>', color=RED, lw=1.8, shrinkA=6, shrinkB=6))
    ax.text(4.2, 6.85, _de(lang, 'gleiche Richtung = gleiche Beziehung', 'same direction = same relation'), color=RED, fontsize=10.5)
    ax.set_xlim(0, 8.4); ax.set_ylim(0.3, 7.2); ax.set_xticks([]); ax.set_yticks([])
    ax.set_xlabel(_de(lang, 'Dimension 1', 'dimension 1')); ax.set_ylabel(_de(lang, 'Dimension 2', 'dimension 2'))
    ax.set_title(_de(lang, 'statisch: ein Vektor je Wort (schematisch, 2 von z. B. 4096 Dim.)', 'static: one vector per word (schematic, 2 of e.g. 4096 dims)'), fontsize=11.5)
    # rechts: kontextabhängig
    ax = axs[1]
    bank = _de(lang, 'Bank', 'bank')
    ax.plot(3, 3, 'o', color=GREY, ms=10); ax.text(3.15, 2.55, _de(lang, '„Bank“ allein', '“bank” alone'), fontsize=10.5, color='#555')
    p1, p2 = (1.3, 5.2), (5.2, 5.0)
    ax.plot(*p1, 'o', color=GREEN, ms=10); ax.plot(*p2, 'o', color=BLUE, ms=10)
    ax.annotate('', xy=p1, xytext=(3, 3), arrowprops=dict(arrowstyle='-|>', color=GREEN, lw=1.8, shrinkA=7, shrinkB=7))
    ax.annotate('', xy=p2, xytext=(3, 3), arrowprops=dict(arrowstyle='-|>', color=BLUE, lw=1.8, shrinkA=7, shrinkB=7))
    ax.text(p1[0], p1[1] + 0.45, _de(lang, '„… auf der Bank\nam Feldrand“', '“… on the bank\nof the river”'), ha='center', fontsize=10.5, color=GREEN)
    ax.text(p2[0], p2[1] + 0.45, _de(lang, '„… Kredit\nbei der Bank“', '“… a loan\nfrom the bank”'), ha='center', fontsize=10.5, color=BLUE)
    ax.set_xlim(0, 6.6); ax.set_ylim(1.8, 7.2); ax.set_xticks([]); ax.set_yticks([])
    ax.set_title(_de(lang, 'kontextabhängig: Attention verschiebt den Vektor', 'contextual: attention shifts the vector'), fontsize=11.5)
    fig.tight_layout(w_pad=2)


# ------------------------------------------------------------------ 9.6 Positionskodierung
@_show
def posenc_fig(lang='de', figsize=(12, 3.4)):
    n, d = 64, 64
    pos = np.arange(n)[:, None]; i = np.arange(d // 2)[None, :]
    ang = pos / 10000 ** (2 * i / d)
    PE = np.zeros((n, d)); PE[:, 0::2] = np.sin(ang); PE[:, 1::2] = np.cos(ang)
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw=dict(width_ratios=[1.1, 1]))
    ax = axs[0]
    im = ax.imshow(PE, cmap='RdBu_r', aspect='auto', vmin=-1, vmax=1)
    ax.set_xlabel(_de(lang, 'Dimension des Vektors', 'vector dimension')); ax.set_ylabel(_de(lang, 'Position im Text', 'position in text'))
    fig.colorbar(im, ax=ax, fraction=0.04)
    ax = axs[1]
    for j, c in [(4, RED), (10, ORANGE), (20, GREEN), (32, BLUE)]:
        ax.plot(np.arange(n), PE[:, j], color=c, lw=2, label=f'{_de(lang, "Dim.", "dim.")} {j}')
    ax.set_xlabel(_de(lang, 'Position im Text', 'position in text')); ax.set_ylim(-1.15, 1.6)
    ax.legend(fontsize=10, frameon=False, ncol=4, loc='upper center')
    ax.set_title(_de(lang, 'schnelle und langsame Wellen', 'fast and slow waves'), fontsize=12)
    fig.tight_layout(w_pad=2)


# ------------------------------------------------------------------ 9.7 Bezüge im Satz
def _sentence(ax, words, y, hl):
    xs = []; x = 0.4
    for i, w in enumerate(words):
        wd = 0.3 * len(w) + 0.5
        c = hl.get(i)
        ax.add_patch(FancyBboxPatch((x, y), wd, 0.9, boxstyle='round,pad=0.02,rounding_size=0.1', fc=c or LBLUE, ec='none'))
        ax.text(x + wd / 2, y + 0.45, w, ha='center', va='center', fontsize=12.5, color='white' if c else '#222', fontweight='bold' if c else 'normal')
        xs.append(x + wd / 2); x += wd + 0.18
    return xs


@_show
def attn_ref_fig(lang='de', figsize=(12, 3.2)):
    fig, ax = _canvas(figsize, 24, 6.6)
    if lang == 'de':
        s1 = ['Der', 'Traktor', 'zieht', 'die', 'Spritze,', 'weil', 'sie', 'voll', 'ist.']; a1, b1, o1 = 6, 4, 1
        s2 = ['Der', 'Traktor', 'zieht', 'die', 'Spritze,', 'weil', 'er', 'stark', 'ist.']; a2, b2, o2 = 6, 1, 4
    else:
        s1 = ['The', 'tractor', 'pulls', 'the', 'sprayer', 'because', 'it', 'is', 'full.']; a1, b1, o1 = 6, 4, 1
        s2 = ['The', 'tractor', 'pulls', 'the', 'sprayer', 'because', 'it', 'is', 'powerful.']; a2, b2, o2 = 6, 1, 4
    for s, a, b, o, y in [(s1, a1, b1, o1, 3.6), (s2, a2, b2, o2, 0.4)]:
        xs = _sentence(ax, s, y, {a: ORANGE, b: BLUE})
        ax.add_patch(FancyArrowPatch((xs[a], y + 0.95), (xs[b], y + 0.95), connectionstyle='arc3,rad=0.35', arrowstyle='-|>', mutation_scale=14, color=BLUE, lw=3.2))
        ax.add_patch(FancyArrowPatch((xs[a], y + 0.95), (xs[o], y + 0.95), connectionstyle='arc3,rad=0.3', arrowstyle='-|>', mutation_scale=10, color='#bbb', lw=1.0))
        ax.text(xs[-1] + 1.9, y + 0.45, _de(lang, f'„{s[a]}“ → {s[b].strip(",")}', f'“{s[a]}” → {s[b]}'), fontsize=12, va='center', color=BLUE, fontweight='bold')
    ax.set_ylim(0.2, 6.6)


# ------------------------------------------------------------------ 9.7 Q, K, V
@_show
def qkv_fig(lang='de', figsize=(12, 3.6)):
    fig, ax = _canvas(figsize, 24, 7.2)
    _box(ax, 0.2, 2.8, 2.4, 1.6, _de(lang, 'Token-\nvektoren\n$X$', 'token\nvectors\n$X$'), GREY, fs=11)
    for (y, n, c, t) in [(5.4, 'Q', ORANGE, _de(lang, 'Query: wonach\nsuche ich?', 'query: what am\nI looking for?')),
                          (3.1, 'K', BLUE, _de(lang, 'Key: was\nbiete ich an?', 'key: what do\nI offer?')),
                          (0.8, 'V', GREEN, _de(lang, 'Value: welchen\nInhalt gebe ich weiter?', 'value: what content\ndo I pass on?'))]:
        _arrow(ax, (2.65, 3.6), (3.9, y + 0.55))
        ax.text(3.2, y + 0.95 if y > 3 else y + 0.1, f'$W_{n}$', fontsize=12, color=c)
        _box(ax, 4.0, y, 1.3, 1.1, f'${n}$', c, fs=14)
        ax.text(5.5, y + 0.55, t, fontsize=9.8, va='center', color=c)
    _arrow(ax, (8.4, 5.9), (10.1, 4.6)); _arrow(ax, (8.4, 3.65), (10.1, 4.1))
    _box(ax, 10.2, 3.6, 2.9, 1.5, r'$\frac{Q K^\top}{\sqrt{d_k}}$', '#555', fs=15)
    ax.text(11.65, 3.3, _de(lang, 'Ähnlichkeit\njedes Paars', 'similarity of\nevery pair'), ha='center', va='top', fontsize=10)
    _arrow(ax, (13.15, 4.35), (14.2, 4.35))
    rng = np.random.default_rng(2); A = rng.random((5, 5)) ** 3; A[np.arange(5), [1, 0, 1, 4, 1]] += 1.5; A /= A.sum(1, keepdims=True)
    for r in range(5):
        for c in range(5):
            ax.add_patch(Rectangle((14.3 + c * 0.5, 5.4 - r * 0.5), 0.48, 0.48, fc=plt.cm.Oranges(A[r, c]), ec='white', lw=0.5))
    ax.text(15.55, 2.75, _de(lang, 'softmax:\nGewichte je Zeile = 1', 'softmax:\nweights per row = 1'), ha='center', va='top', fontsize=10)
    _arrow(ax, (16.9, 4.35), (18.2, 4.35)); _arrow(ax, (9.9, 1.35), (18.4, 3.6), rad=0.15, color=GREEN)
    _box(ax, 18.3, 3.6, 1.3, 1.5, '×', '#555', fs=18)
    _arrow(ax, (19.65, 4.35), (20.6, 4.35))
    _box(ax, 20.7, 3.4, 3.1, 1.9, _de(lang, 'neue Vektoren\nmit Kontext', 'new vectors\nwith context'), PURPLE, fs=11)
    ax.set_ylim(0.4, 7.0)


# ------------------------------------------------------------------ 9.8 Transformer-Block
@_show
def block_fig(lang='de', figsize=(12, 3.9)):
    fig, ax = _canvas(figsize, 24, 7.8)
    ax.add_patch(FancyBboxPatch((4.0, 1.0), 12.4, 5.2, boxstyle='round,pad=0.02,rounding_size=0.3', fc='#F4F5F7', ec='#aaa', ls='--'))
    ax.text(16.2, 6.45, _de(lang, '× N Blöcke (z. B. 32–100)', '× N blocks (e.g. 32–100)'), ha='right', fontsize=11.5, fontweight='bold', color='#555')
    _box(ax, 0.1, 2.6, 3.2, 2.0, _de(lang, 'Embedding\n+ Position', 'embedding\n+ position'), GREY, fs=11)
    _arrow(ax, (3.35, 3.6), (4.6, 3.6))
    _box(ax, 4.7, 2.6, 3.4, 2.0, 'Multi-Head\nAttention', ORANGE, fs=11.5)
    _arrow(ax, (8.15, 3.6), (8.75, 3.6))
    _circ(ax, 9.2, 3.6, 0.4, '#555', '+', fs=14)
    ax.text(9.2, 2.6, 'Norm', ha='center', fontsize=10, color='#555')
    _arrow(ax, (9.65, 3.6), (10.6, 3.6))
    _box(ax, 10.7, 2.6, 3.4, 2.0, 'Feed-\nForward', BLUE, fs=11.5)
    _arrow(ax, (14.15, 3.6), (14.75, 3.6))
    _circ(ax, 15.2, 3.6, 0.4, '#555', '+', fs=14)
    ax.text(15.2, 2.6, 'Norm', ha='center', fontsize=10, color='#555')
    # Residualverbindungen
    ax.add_patch(FancyArrowPatch((4.3, 3.6), (9.2, 4.05), connectionstyle='bar,fraction=-0.25', arrowstyle='-|>', mutation_scale=12, color=GREEN, lw=1.6))
    ax.add_patch(FancyArrowPatch((10.1, 3.6), (15.2, 4.05), connectionstyle='bar,fraction=-0.25', arrowstyle='-|>', mutation_scale=12, color=GREEN, lw=1.6))
    ax.text(6.7, 5.55, _de(lang, 'Residualverbindung', 'residual connection'), ha='center', fontsize=10, color=GREEN)
    _arrow(ax, (15.65, 3.6), (17.2, 3.6))
    _box(ax, 17.3, 2.6, 2.6, 2.0, _de(lang, 'Linear +\nSoftmax', 'linear +\nsoftmax'), PURPLE, fs=11)
    _arrow(ax, (19.95, 3.6), (20.7, 3.6))
    for k, (w, p) in enumerate(_de(lang, [('voll', .62), ('leer', .21), ('schwer', .09)], [('full', .62), ('empty', .21), ('heavy', .09)])):
        y = 5.0 - k * 1.05
        ax.add_patch(Rectangle((20.8, y - 0.3), 3.2 * p, 0.45, fc=PURPLE, alpha=0.7))
        ax.text(20.8, y + 0.3, f'{w}  {int(p * 100)} %', fontsize=10)
    ax.text(22.3, 1.5, _de(lang, 'nächstes Token', 'next token'), ha='center', fontsize=10.5, color=PURPLE)
    ax.text(6.4, 0.45, _de(lang, 'Token tauschen Information aus', 'tokens exchange information'), ha='center', fontsize=10.5, color=ORANGE)
    ax.text(12.4, 0.45, _de(lang, 'jedes Token einzeln: Wissen abrufen', 'each token on its own: recall knowledge'), ha='center', fontsize=10.5, color=BLUE)
    ax.set_ylim(0, 7.2)


# ------------------------------------------------------------------ 9.9 Drei Familien
def _mask(ax, x, y, s, kind, n=5):
    for r in range(n):
        for c in range(n):
            on = kind == 'full' or c <= r
            ax.add_patch(Rectangle((x + c * s, y + (n - 1 - r) * s), s * 0.92, s * 0.92, fc=ORANGE if on else LGREY, ec='none'))


@_show
def arch_fig(lang='de', figsize=(12, 3.9)):
    fig, ax = _canvas(figsize, 24, 7.8)
    cols = [(0.3, _de(lang, 'Nur Encoder', 'encoder-only'), 'BERT', _de(lang, 'versteht Text:\nKlassifikation, Suche,\nEmbeddings (Kap. 10)', 'understands text:\nclassification, search,\nembeddings (ch. 10)'), 'full', BLUE),
            (8.3, 'Encoder-Decoder', _de(lang, 'Original 2017, T5', 'original 2017, T5'), _de(lang, 'Eingabe → Ausgabe:\nÜbersetzung,\nZusammenfassung', 'input → output:\ntranslation,\nsummarisation'), 'both', GREEN),
            (16.3, _de(lang, 'Nur Decoder', 'decoder-only'), 'GPT, Llama, Qwen …', _de(lang, 'erzeugt Text:\nheutige LLMs\nund Chatbots', 'generates text:\ntoday’s LLMs\nand chatbots'), 'causal', ORANGE)]
    for x, t, ex, use, kind, c in cols:
        ax.text(x + 3.6, 7.5, t, ha='center', va='top', fontsize=13, fontweight='bold', color=c)
        ax.text(x + 3.6, 6.85, ex, ha='center', va='top', fontsize=11, color='#444')
        if kind == 'both':
            _mask(ax, x + 0.1, 2.5, 0.66, 'full'); _mask(ax, x + 3.9, 2.5, 0.66, 'causal')
            ax.text(x + 1.75, 2.2, 'Encoder', ha='center', va='top', fontsize=10); ax.text(x + 5.55, 2.2, 'Decoder', ha='center', va='top', fontsize=10)
            _arrow(ax, (x + 3.4, 4.1), (x + 3.85, 4.1), color=GREEN)
        else:
            _mask(ax, x + 1.95, 2.5, 0.66, kind)
            ax.text(x + 3.6, 2.25, _de(lang, 'sieht alle Token', 'sees all tokens') if kind == 'full' else _de(lang, 'sieht nur Vergangenheit', 'sees only the past'),
                    ha='center', va='top', fontsize=10.5)
        ax.text(x + 3.6, 1.3, use, ha='center', va='top', fontsize=11)
    ax.set_ylim(-0.6, 7.8)


# ------------------------------------------------------------------ 9.9 Erzeugen Token für Token
@_show
def gen_fig(lang='de', figsize=(12, 3.3)):
    fig, ax = _canvas(figsize, 24, 6.6)
    prompt = _de(lang, ['Der', ' Boden', ' ist'], ['The', ' soil', ' is'])
    out = _de(lang, [' sehr', ' trocken', '.', '<EOS>'], [' very', ' dry', '.', '<EOS>'])
    for step in range(4):
        y = 5.4 - step * 1.45; x = 0.3
        seq = prompt + out[:step]
        for k, t in enumerate(seq):
            w = 0.3 * len(t) + 0.6
            ax.add_patch(FancyBboxPatch((x, y), w, 0.85, boxstyle='round,pad=0.02,rounding_size=0.1', fc=LBLUE if k < 3 else LORANGE, ec='none'))
            ax.text(x + w / 2, y + 0.42, t.replace(' ', '_'), ha='center', va='center', fontsize=11)
            x += w + 0.12
        _arrow(ax, (x + 0.1, y + 0.42), (x + 0.9, y + 0.42))
        _box(ax, x + 1.0, y, 1.8, 0.85, 'LLM', GREY, fs=11)
        _arrow(ax, (x + 2.85, y + 0.42), (x + 3.6, y + 0.42))
        t = out[step]; w = 0.3 * len(t) + 0.6
        ax.add_patch(FancyBboxPatch((x + 3.7, y), w, 0.85, boxstyle='round,pad=0.02,rounding_size=0.1', fc=ORANGE, ec='none'))
        ax.text(x + 3.7 + w / 2, y + 0.42, t.replace(' ', '_'), ha='center', va='center', fontsize=11, color='white', fontweight='bold')
    ax.text(23.9, 5.8, _de(lang, '… bis das Modell <EOS> wählt\n(Ende der Sequenz)', '… until the model chooses <EOS>\n(end of sequence)'), ha='right', va='center', fontsize=11, color='#444')
    ax.set_ylim(0.8, 6.5)


# ------------------------------------------------------------------ 9.10 Skalierung und Kosten
@_show
def scaling_fig(lang='de', figsize=(12, 3.4)):
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    ax = axs[0]
    C = np.logspace(0, 6, 200)
    for n, c in [(1, GREY), (2, CYAN), (3, BLUE), (4, PURPLE)]:
        Cs = 10 ** (n * 1.5)
        L = 1.7 + 3.5 * (C ** (-0.36) + Cs ** (-0.36)) ** (1 / 3)
        ax.loglog(C, L, color=c, lw=1.6, alpha=0.9)
    env = 1.7 + 3.5 * C ** -0.12
    ax.loglog(C, env, color=RED, lw=2.6, ls='--', label=_de(lang, 'Potenzgesetz', 'power law'))
    ax.set_xlabel(_de(lang, 'Rechenaufwand im Training (log)', 'training compute (log)')); ax.set_ylabel(_de(lang, 'Fehler (Loss, log)', 'error (loss, log)'))
    ax.set_xticks([]); ax.set_yticks([]); ax.minorticks_off()
    ax.legend(frameon=False, fontsize=10.5)
    ax.set_title(_de(lang, 'mehr Rechnen, Daten, Parameter → vorhersagbar besser', 'more compute, data, parameters → predictably better'), fontsize=11.5)
    ax.text(0.03, 0.05, _de(lang, 'schematisch', 'schematic'), transform=ax.transAxes, ha='left', fontsize=9.5, color='#888')
    ax = axs[1]
    n = np.array([8, 16, 32, 64, 128])
    ax.set_xticks(n); ax.set_xticklabels([f'{v}k' for v in n])
    ax.plot(n, n / 8, 'o-', color=BLUE, lw=2, label=_de(lang, 'Feed-Forward: $\\propto n$', 'feed-forward: $\\propto n$'))
    ax.plot(n, (n / 8) ** 2, 'o-', color=ORANGE, lw=2, label=_de(lang, 'Attention-Matrix: $\\propto n^2$', 'attention matrix: $\\propto n^2$'))
    ax.set_xlabel(_de(lang, 'Kontextlänge n (Token)', 'context length n (tokens)')); ax.set_ylabel(_de(lang, 'relativer Aufwand (8k = 1)', 'relative cost (8k = 1)'))
    ax.legend(frameon=False, fontsize=10.5)
    ax.set_title(_de(lang, 'doppelter Kontext → vierfache Attention', 'double context → four times the attention'), fontsize=11.5)
    fig.tight_layout(w_pad=2.5)


# ------------------------------------------------------------------ 9.11 Mixture of Experts
@_show
def moe_fig(lang='de', figsize=(12, 3.7)):
    fig, ax = _canvas(figsize, 24, 7.4)
    _box(ax, 0.2, 3.0, 2.6, 1.3, _de(lang, 'Token-\nvektor', 'token\nvector'), GREY, fs=11)
    _arrow(ax, (2.85, 3.65), (3.9, 3.65))
    _box(ax, 4.0, 2.9, 2.6, 1.5, 'Router', RED, fs=12)
    gates = [0.05, 0.55, 0.02, 0.03, 0.30, 0.02, 0.02, 0.01]
    top = sorted(range(8), key=lambda i: -gates[i])[:2]
    for i, g in enumerate(gates):
        y = 6.6 - i * 0.85; act = i in top
        _arrow(ax, (6.65, 3.65), (9.4, y + 0.3), color=RED if act else '#ccc', lw=2.2 if act else 0.9, ms=10)
        _box(ax, 9.5, y, 3.4, 0.62, f'Expert {i + 1}' + (f'   {int(g * 100)} %' if act else ''), BLUE if act else '#c7cfdc', fs=10.5)
        if act:
            _arrow(ax, (12.95, y + 0.3), (15.3, 3.65), color=BLUE, lw=2, ms=10)
    _circ(ax, 15.8, 3.65, 0.5, '#555', 'Σ', fs=14)
    _arrow(ax, (16.35, 3.65), (17.3, 3.65))
    _box(ax, 17.4, 3.0, 2.6, 1.3, _de(lang, 'Ausgabe', 'output'), PURPLE, fs=11)
    ax.text(21.0, 5.6, _de(lang, 'Nur 2 von 8 Experts\nrechnen je Token', 'only 2 of 8 experts\ncompute per token'), fontsize=11, va='top')
    ax.text(21.0, 3.4, _de(lang, 'Mixtral 8×7B:\n47 Mrd. Parameter,\n13 Mrd. aktiv', 'Mixtral 8×7B:\n47 B parameters,\n13 B active'), fontsize=11, va='top', color='#444')
    ax.set_xlim(0, 24.5)


# ------------------------------------------------------------------ 9.12 Vision-Language-Modell und VLA
@_show
def vlm_fig(lang='de', figsize=(12, 3.8)):
    fig, ax = _canvas(figsize, 24, 7.6)
    # Bild mit Patches
    for i in range(4):
        for j in range(4):
            ax.add_patch(Rectangle((0.3 + i * 0.75, 3.4 + j * 0.75), 0.7, 0.7, color=GREEN if (i + j) % 3 else '#7cb342', alpha=0.85))
    ax.text(1.8, 2.8, _de(lang, 'Bild → Patches\n(z. B. 16×16 Pixel)', 'image → patches\n(e.g. 16×16 pixels)'), ha='center', va='top', fontsize=10)
    _arrow(ax, (3.5, 4.9), (4.4, 4.9))
    _box(ax, 4.5, 3.8, 3.6, 2.2, _de(lang, 'Bild-Encoder\n(ViT)', 'image encoder\n(ViT)'), PURPLE, fs=11)
    _arrow(ax, (8.15, 4.9), (8.95, 4.9))
    _box(ax, 9.0, 3.8, 3.0, 2.2, _de(lang, 'Projektion', 'projection'), GREY, fs=10.5)
    _arrow(ax, (12.05, 4.9), (12.95, 4.9))
    for k in range(4):
        ax.add_patch(Rectangle((13.0 + k * 0.6, 4.4), 0.5, 1.0, color=PURPLE, alpha=0.8))
    for k in range(4):
        ax.add_patch(Rectangle((15.6 + k * 0.6, 4.4), 0.5, 1.0, color=BLUE, alpha=0.8))
    ax.text(14.1, 5.7, _de(lang, 'Bild-Token', 'image tokens'), ha='center', fontsize=9.5, color=PURPLE)
    ax.text(16.7, 5.7, _de(lang, 'Text-Token', 'text tokens'), ha='center', fontsize=9.5, color=BLUE)
    ax.text(16.7, 3.9, _de(lang, '„Ist das Unkraut?“', '“is this a weed?”'), ha='center', fontsize=9.5, color=BLUE)
    _arrow(ax, (18.1, 4.9), (18.85, 4.9))
    _box(ax, 18.9, 3.8, 2.4, 2.2, 'LLM', ORANGE, fs=12)
    _arrow(ax, (21.35, 5.4), (22.0, 6.2)); ax.text(22.1, 6.4, _de(lang, 'Text: „Ja, Melde“', 'text: “yes, goosefoot”'), fontsize=10, va='center')
    _arrow(ax, (21.35, 4.4), (22.0, 3.0), color=RED); ax.text(22.1, 2.6, _de(lang, 'VLA: Aktions-\nToken → Roboter', 'VLA: action\ntokens → robot'), fontsize=10, va='center', color=RED)
    ax.text(12, 0.8, _de(lang, 'VLM: Bild + Text rein, Text raus · VLA (Vision-Language-Action): zusätzlich Steuerbefehle raus',
                         'VLM: image + text in, text out · VLA (vision-language-action): additionally control commands out'), ha='center', fontsize=10.5, color='#444')
    fig.tight_layout()
