# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 3 (Daten und Training). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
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
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.01, top=0.99)
    return fig, ax

from matplotlib.colors import LinearSegmentedColormap
LBLUE, LORANGE, LGREY, LGREEN = '#DCE8FB', '#FCE6CF', '#EEEEEE', '#DFF2E7'


def _circ(ax, x, y, r, color, text='', fs=10, tc='white'):
    ax.add_patch(Circle((x, y), r, fc=color, ec='none'))
    if text:
        ax.text(x, y, text, ha='center', va='center', color=tc, fontsize=fs, fontweight='bold')




import scipy.ndimage as ndi


# ------------------------------------------------------------------ 3.1 Schritte beim KI-Training
@_show
def pipeline_fig(lang='de', figsize=(12, 3.2)):
    fig, ax = _canvas(figsize, 24, 6.4)
    steps = [(_de(lang, 'Daten\nsammeln', 'collect\ndata'), BLUE), (_de(lang, 'labeln', 'label'), BLUE),
             (_de(lang, 'bereinigen', 'clean'), BLUE), (_de(lang, 'aufbereiten,\nMerkmale', 'preprocess,\nfeatures'), BLUE),
             (_de(lang, 'aufteilen', 'split'), BLUE), (_de(lang, 'Modell\nwählen', 'choose\nmodel'), ORANGE),
             (_de(lang, 'trainieren', 'train'), ORANGE), (_de(lang, 'bewerten,\ntunen', 'evaluate,\ntune'), ORANGE),
             (_de(lang, 'einsetzen', 'deploy'), GREEN), (_de(lang, 'überwachen', 'monitor'), GREEN)]
    w, gap, y = 2.05, 0.3, 2.6
    for i, (t, c) in enumerate(steps):
        x = 0.2 + i * (w + gap)
        _box(ax, x, y, w, 1.6, t, c, fs=11)
        ax.text(x + w / 2, y + 1.85, str(i + 1), ha='center', fontsize=10, color='#555')
        if i < 9: _arrow(ax, (x + w + 0.02, y + 0.8), (x + w + gap - 0.02, y + 0.8), ms=10, lw=1.2)
    xe = 0.2 + 5 * (w + gap) - gap / 2
    ax.add_patch(FancyBboxPatch((0.1, 1.15), xe - 0.15, 0.9, boxstyle='round,pad=0.02,rounding_size=0.15', fc=LBLUE, ec='none'))
    ax.text(xe / 2, 1.6, _de(lang, 'Daten: oft der größte Teil der Arbeit (Kapitel 3)', 'data: often most of the work (chapter 3)'),
            ha='center', va='center', fontsize=12, color=BLUE, fontweight='bold')
    ax.text(xe + 6 * (w + gap) / 2 - 0.4, 1.6, _de(lang, 'Kapitel 4–11', 'chapters 4–11'), ha='center', va='center', fontsize=12, color='#555')
    _arrow(ax, (0.2 + 7 * (w + gap) + w / 2, 4.5), (0.2 + 1.5 * (w + gap), 4.5), color=RED, lw=1.6, rad=0.18)
    ax.text(0.2 + 4.6 * (w + gap), 5.95, _de(lang, 'iterativ: bei schlechter Bewertung zurück zu den Daten',
                                          'iterative: if the evaluation is poor, go back to the data'), ha='center', fontsize=11.5, color=RED)


# ------------------------------------------------------------------ 3.2 Repräsentative Daten
@_show
def coverage_fig(lang='de', figsize=(12, 3.4)):
    rng = np.random.default_rng(2)
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    fig.subplots_adjust(left=0.07, right=0.99, bottom=0.2, top=0.88, wspace=0.25)
    tr = np.c_[rng.normal(0.72, 0.08, 120), rng.normal(0.35, 0.1, 120)]
    de = np.c_[rng.uniform(0.1, 0.95, 160), rng.uniform(0.05, 0.95, 160)]
    for ax, ttl in zip(axs, [_de(lang, 'Trainingsdaten', 'training data'), _de(lang, 'Einsatz', 'deployment')]):
        ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.set_xticks([]); ax.set_yticks([])
        ax.set_xlabel(_de(lang, 'Helligkeit (bewölkt → sonnig)', 'brightness (cloudy → sunny)'))
        ax.set_ylabel(_de(lang, 'Wachstumsstadium', 'growth stage'))
        ax.set_title(ttl, fontsize=13)
    axs[0].scatter(tr[:, 0], tr[:, 1], s=14, color=BLUE)
    axs[1].scatter(de[:, 0], de[:, 1], s=14, color=GREY)
    from matplotlib.patches import Ellipse
    axs[1].add_patch(Ellipse((0.72, 0.35), 0.38, 0.5, fc=LBLUE, ec=BLUE, lw=1.5, alpha=0.6, zorder=0))
    axs[1].text(0.72, 0.35, _de(lang, 'bekannt', 'known'), ha='center', va='center', color=BLUE, fontweight='bold')
    axs[1].text(0.3, 0.85, _de(lang, 'nie gesehen →\nModell muss\nextrapolieren', 'never seen →\nmodel must\nextrapolate'),
                ha='center', va='center', color=RED, fontsize=11.5, fontweight='bold',
                bbox=dict(fc='white', ec='none', alpha=0.85))


# ------------------------------------------------------------------ 3.2 Klassenungleichgewicht
@_show
def imbalance_fig(lang='de', figsize=(12, 3.3)):
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1.3, 1]})
    fig.subplots_adjust(left=0.08, right=0.98, bottom=0.2, top=0.88, wspace=0.35)
    names = _de(lang, ['Mais', 'Gänsefuß', 'Hirse', 'Distel', 'Ampfer'], ['maize', 'goosefoot', 'millet', 'thistle', 'dock'])
    n = [9200, 520, 180, 70, 30]
    ax = axs[0]
    ax.bar(names, n, color=[GREEN, ORANGE, ORANGE, ORANGE, ORANGE])
    ax.set_yscale('log'); ax.set_ylabel(_de(lang, 'Anzahl Bilder (log)', 'number of images (log)'))
    for i, v in enumerate(n): ax.text(i, v * 1.15, f'{v:,}'.replace(',', '.' if lang == 'de' else ','), ha='center', fontsize=10.5)
    ax.set_title(_de(lang, 'Beispiel: Pflanzen in Maisbild-Kacheln', 'example: plants in maize image tiles'), fontsize=12.5)
    ax = axs[1]
    acc = [92, 0]
    ax.barh([_de(lang, 'Genauigkeit', 'accuracy'), _de(lang, 'Recall Distel', 'recall thistle')], acc, color=[BLUE, RED])
    ax.set_xlim(0, 100); ax.set_xlabel('%')
    ax.text(93, 0, '92 %', va='center', fontsize=11); ax.text(2, 1, '0 %', va='center', fontsize=11, color=RED, fontweight='bold')
    ax.set_title(_de(lang, 'Modell sagt immer „Mais“', 'model always says “maize”'), fontsize=12.5)
    ax.invert_yaxis()


# ------------------------------------------------------------------ 3.2 Lernkurve (schematisch)
@_show
def learning_curve_fig(lang='de', figsize=(10, 3.4)):
    fig, ax = plt.subplots(figsize=figsize)
    fig.subplots_adjust(left=0.08, right=0.98, bottom=0.18, top=0.95)
    n = np.logspace(1.5, 5, 100)
    for c, a, b, e0, lab in [(BLUE, 1.0, 0.33, 0.12, _de(lang, 'kleines Modell', 'small model')),
                             (ORANGE, 3.5, 0.42, 0.05, _de(lang, 'großes Modell', 'large model'))]:
        ax.plot(n, e0 + a * n ** -b, color=c, lw=2.5, label=lab)
    ax.set_xscale('log'); ax.set_ylim(0, 0.55)
    ax.set_xlabel(_de(lang, 'Anzahl Trainingsbeispiele (log)', 'number of training examples (log)'))
    ax.set_ylabel(_de(lang, 'Validierungsfehler', 'validation error'))
    ax.axhline(0.12, color=BLUE, ls=':', lw=1); ax.axhline(0.05, color=ORANGE, ls=':', lw=1)
    ax.text(40, 0.135, _de(lang, 'Plateau: mehr Daten helfen kaum noch', 'plateau: more data barely helps'), color=BLUE, fontsize=11)
    ax.annotate(_de(lang, 'große Modelle brauchen mehr Daten,\nkönnen aber mehr daraus lernen', 'large models need more data\nbut can learn more from it'),
                xy=(3e3, 0.05 + 3.5 * 3e3 ** -0.42), xytext=(4e3, 0.33), fontsize=11, arrowprops=dict(arrowstyle='->', color='#444'))
    ax.legend(frameon=False, loc='upper right', fontsize=11)
    ax.text(0.01, 0.02, _de(lang, 'schematisch', 'schematic'), transform=ax.transAxes, fontsize=9.5, color=GREY)


# ------------------------------------------------------------------ synthetische Pflanzenszene (Draufsicht)
def _plant_scene(h=150, w=220, seed=5):
    """Boden mit zwei Maispflanzen (lange Blätter) und drei Unkräutern (runde Blätter). Liefert Bild und Objekte."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    soil = np.array([0.52, 0.40, 0.29])
    img = soil + rng.normal(0, 0.035, (h, w, 1)) + 0.05 * np.sin(xx / 9 + yy / 13)[..., None]
    lab = np.zeros((h, w), int)
    objs = []

    def leaf(cx, cy, ang, L, W):
        c, s = np.cos(ang), np.sin(ang)
        u = (xx - cx) * c + (yy - cy) * s; v = -(xx - cx) * s + (yy - cy) * c
        return ((u - L / 2) / (L / 2)) ** 2 + (v / W) ** 2 < 1

    plants = [(60, 75, 'mais', 0), (165, 72, 'mais', 1), (110, 40, 'weed', 2), (120, 118, 'weed', 3), (28, 125, 'weed', 4)]
    for cx, cy, kind, k in plants:
        m = np.zeros((h, w), bool)
        if kind == 'mais':
            for a in np.linspace(0, 2 * np.pi, 6, endpoint=False) + rng.uniform(0, 1):
                m |= leaf(cx, cy, a, rng.uniform(34, 44), 4.2)
            col = np.array([0.30, 0.62, 0.22])
        else:
            r = 6 if k != 4 else 4.5
            for a in np.linspace(0, 2 * np.pi, 5, endpoint=False) + rng.uniform(0, 1):
                m |= ((xx - cx - r * np.cos(a)) ** 2 + (yy - cy - r * np.sin(a)) ** 2) < (r * 0.95) ** 2
            col = np.array([0.45, 0.66, 0.20])
        img[m] = col + rng.normal(0, 0.03, (m.sum(), 3))
        lab[m] = 1 if kind == 'mais' else 2
        ys, xs = np.nonzero(m)
        objs.append(dict(kind=kind, mask=m, box=(xs.min(), ys.min(), xs.max(), ys.max()), c=(cx, cy)))
    return np.clip(img, 0, 1), lab, objs


# ------------------------------------------------------------------ 3.3 Arten der Annotation
@_show
def annotation_types_fig(lang='de', figsize=(12, 3.3)):
    img, lab, objs = _plant_scene()
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    fig.subplots_adjust(left=0.005, right=0.995, bottom=0.02, top=0.84, wspace=0.04)
    cm = {'mais': GREEN, 'weed': RED}
    tt = [_de(lang, 'Bildklasse', 'image class'), _de(lang, 'Begrenzungsrahmen', 'bounding boxes'),
          _de(lang, 'Segmentierung (Pixel)', 'segmentation (pixels)'), _de(lang, 'Punkte (Pflanzenmitte)', 'points (plant centre)')]
    for ax, t in zip(axs, tt):
        ax.imshow(img); ax.set_xticks([]); ax.set_yticks([]); ax.set_title(t, fontsize=12.5)
        for s in ax.spines.values(): s.set_visible(False)
    axs[0].text(110, 140, _de(lang, '„enthält Unkraut“', '“contains weeds”'), ha='center', fontsize=12, color='white', fontweight='bold',
                bbox=dict(fc=RED, ec='none', boxstyle='round,pad=0.3'))
    for o in objs:
        x0, y0, x1, y1 = o['box']
        axs[1].add_patch(Rectangle((x0 - 1, y0 - 1), x1 - x0 + 2, y1 - y0 + 2, fill=False, ec=cm[o['kind']], lw=2))
        axs[3].plot(*o['c'], marker='o', ms=7, color=cm[o['kind']], mec='white', mew=1.5)
    ov = np.zeros(lab.shape + (4,))
    ov[lab == 1] = [0.12, 0.62, 0.42, 0.75]; ov[lab == 2] = [0.84, 0.15, 0.16, 0.75]
    axs[2].imshow(ov)
    axs[1].text(4, 10, _de(lang, 'Mais', 'maize'), color='white', fontsize=10, fontweight='bold', bbox=dict(fc=GREEN, ec='none', pad=1.5))
    axs[1].text(4, 24, _de(lang, 'Unkraut', 'weed'), color='white', fontsize=10, fontweight='bold', bbox=dict(fc=RED, ec='none', pad=1.5))
    for ax, t in zip(axs, ['1 s', '10–30 s', '1–5 min', '2–5 s']):
        ax.text(214, 6, t, ha='right', va='top', fontsize=10, color='white', bbox=dict(fc='#333', ec='none', alpha=0.75, pad=1.5))


# ------------------------------------------------------------------ 3.3 Manuell, semi-automatisch, automatisch
@_show
def labeling_modes_fig(lang='de', figsize=(12, 3.3)):
    fig, ax = _canvas(figsize, 24, 6.6)
    cols = [(0.2, _de(lang, 'manuell', 'manual'), BLUE), (8.2, _de(lang, 'semi-automatisch', 'semi-automatic'), ORANGE),
            (16.2, _de(lang, 'automatisch', 'automatic'), PURPLE)]
    for x, t, c in cols:
        ax.add_patch(FancyBboxPatch((x, 0.2), 7.4, 6.1, boxstyle='round,pad=0.02,rounding_size=0.2', fc='#f6f7f9', ec='none'))
        ax.text(x + 3.7, 5.8, t, ha='center', fontsize=14, color=c, fontweight='bold')
    # manuell
    _box(ax, 0.6, 3.6, 3.0, 1.3, _de(lang, 'Bilder', 'images'), GREY, fs=11)
    _box(ax, 4.4, 3.6, 2.9, 1.3, _de(lang, 'Mensch\nlabelt alles', 'human\nlabels all'), BLUE, fs=10.5)
    _arrow(ax, (3.65, 4.25), (4.35, 4.25))
    ax.text(3.9, 1.6, _de(lang, 'genau, aber langsam und teuer;\nExpertenwissen oft knapp', 'accurate but slow and costly;\nexpert time is scarce'),
            ha='center', fontsize=10.5, color='#444')
    # semi
    _box(ax, 8.6, 3.9, 2.9, 1.2, _de(lang, 'Modell n\nschlägt vor', 'model n\nproposes'), ORANGE, fs=10.5)
    _box(ax, 12.3, 3.9, 3.0, 1.2, _de(lang, 'Mensch\nkorrigiert', 'human\ncorrects'), BLUE, fs=10.5)
    _box(ax, 10.4, 1.95, 3.0, 1.1, _de(lang, 'Modell n+1', 'model n+1'), ORANGE, fs=10.5)
    _arrow(ax, (11.55, 4.5), (12.25, 4.5)); _arrow(ax, (13.8, 3.85), (12.9, 3.1), rad=-0.2); _arrow(ax, (10.9, 3.05), (10.0, 3.85), rad=-0.2)
    ax.text(11.9, 0.7, _de(lang, 'Mensch prüft nur noch', 'human only checks'), ha='center', fontsize=10.5, color='#444')
    # automatisch
    _box(ax, 16.6, 3.6, 3.2, 1.3, _de(lang, 'großes\nBasismodell', 'large\nbase model'), PURPLE, fs=10.5)
    _box(ax, 20.6, 3.6, 2.8, 1.3, _de(lang, 'kleines\nZielmodell', 'small\ntarget model'), GREEN, fs=10.5)
    _arrow(ax, (19.85, 4.25), (20.55, 4.25))
    ax.text(20.2, 5.05, _de(lang, 'Labels', 'labels'), ha='center', fontsize=9.5, color='#444')
    ax.text(19.9, 1.6, _de(lang, 'z. B. SAM + Sprachprompt;\nStichproben prüfen!', 'e.g. SAM + text prompt;\ncheck samples!'),
            ha='center', fontsize=10.5, color='#444')


# ------------------------------------------------------------------ 3.4 Typische Datenprobleme
@_show
def cleaning_problems_fig(lang='de', figsize=(12, 3.2)):
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    fig.subplots_adjust(left=0.05, right=0.99, bottom=0.17, top=0.84, wspace=0.32)
    rng = np.random.default_rng(3)
    t = np.arange(48); s = 18 + 6 * np.sin((t - 8) / 24 * 2 * np.pi) + rng.normal(0, 0.5, 48)
    ax = axs[0]; s1 = s.copy(); s1[20:27] = np.nan
    ax.plot(t, s1, color=BLUE, lw=2); ax.axvspan(19.5, 26.5, color=RED, alpha=0.15)
    ax.text(23, 11.5, _de(lang, 'Sensor\nausgefallen', 'sensor\noffline'), ha='center', fontsize=10, color=RED)
    ax.set_title(_de(lang, 'fehlende Werte', 'missing values'), fontsize=12.5); ax.set_xlabel(_de(lang, 'Stunde', 'hour'))
    ax.set_ylabel('°C')
    ax = axs[1]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    ax.set_title(_de(lang, 'Duplikate, Inkonsistenz', 'duplicates, inconsistency'), fontsize=12.5)
    rows = [('Schlag 12', 'Weizen', '8,1'), ('Schlag 12', 'Weizen', '8,1'), ('schlag12 ', 'W. Weizen', '8.1'), ('Schlag 7', 'Gerste', '7,4')]
    if lang != 'de': rows = [('field 12', 'wheat', '8.1'), ('field 12', 'wheat', '8.1'), ('Field12 ', 'w. wheat', '8,1'), ('field 7', 'barley', '7.4')]
    for i, r in enumerate(rows):
        y = 8 - i * 2.0
        fc = '#fde2e2' if i in (1, 2) else '#f4f5f7'
        ax.add_patch(Rectangle((0, y - 0.8), 10, 1.6, fc=fc, ec='white'))
        for j, v in enumerate(r): ax.text([0.3, 4.0, 7.6][j], y, v, va='center', fontsize=10.5, family='monospace')
    ax = axs[2]
    x = rng.normal(8, 0.7, 60); x[[11, 40]] = [0.0, 19.5]
    ax.scatter(np.arange(60), x, s=12, color=BLUE); ax.scatter([11, 40], x[[11, 40]], s=40, color=RED)
    ax.set_title(_de(lang, 'Ausreißer', 'outliers'), fontsize=12.5); ax.set_ylabel('t/ha'); ax.set_xticks([])
    ax.text(14, 1.0, _de(lang, 'Wendemanöver', 'headland turn'), fontsize=10, color=RED)
    ax.text(31, 17.5, _de(lang, 'Messfehler', 'sensor spike'), fontsize=10, color=RED)
    ax = axs[3]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    ax.set_title(_de(lang, 'Formate, Einheiten', 'formats, units'), fontsize=12.5)
    ex = [('03.07.2025', '2025-07-03'), ('8,1 t/ha' if lang == 'de' else '8.1 t/ha', '81 dt/ha'), ('8100 kg/ha', '8,1 t/ha' if lang == 'de' else '8.1 t/ha'),
          ("52,28°" if lang == 'de' else '52.28°', "52°16'48\"")]
    for i, (a, b) in enumerate(ex):
        y = 8.6 - i * 2.2
        ax.text(4.3, y, a, fontsize=10.5, family='monospace', color=BLUE, ha='right', va='center')
        ax.text(5.0, y, '=', fontsize=11, ha='center', va='center')
        ax.text(5.7, y, b, fontsize=10.5, family='monospace', color=ORANGE, va='center')
    ax.text(5, 0.2, _de(lang, 'gleiche Bedeutung, andere Schreibweise', 'same meaning, different notation'), ha='center', fontsize=10, color='#444')


# ------------------------------------------------------------------ 3.5 Skalierung: Beispieldaten Bodenproben
def soil_data(seed=7):
    """Synthetische Standorte: Jahresniederschlag (mm) und Boden-pH; zwei Gruppen, die sich vor allem im pH unterscheiden."""
    rng = np.random.default_rng(seed)
    a = np.c_[rng.uniform(450, 850, 25), rng.normal(5.6, 0.25, 25)]
    b = np.c_[rng.uniform(450, 850, 25), rng.normal(7.0, 0.25, 25)]
    return np.r_[a, b], np.r_[np.zeros(25, int), np.ones(25, int)]


@_show
def scaling_fig(lang='de', figsize=(12, 3.4)):
    X, g = soil_data()
    q = np.array([640, 5.6])
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.06, right=0.99, bottom=0.2, top=0.86, wspace=0.3)
    mn, mx, mu, sd = X.min(0), X.max(0), X.mean(0), X.std(0)
    variants = [(_de(lang, 'unskaliert (gleicher Maßstab)', 'unscaled (same scale)'), lambda Z: Z),
                ('Min-Max [0, 1]', lambda Z: (Z - mn) / (mx - mn)), (_de(lang, 'z-Score', 'z-score'), lambda Z: (Z - mu) / sd)]
    for ax, (t, f) in zip(axs, variants):
        Z, zq = f(X), f(q[None])[0]
        nn = np.argsort(((Z - zq) ** 2).sum(1))[:5]
        ax.scatter(Z[:, 0], Z[:, 1], c=[BLUE if k == 0 else ORANGE for k in g], s=18)
        ax.scatter(Z[nn, 0], Z[nn, 1], s=110, facecolors='none', edgecolors=RED, lw=1.6)
        ax.plot(*zq, marker='*', ms=15, color=RED, mec='white')
        ax.set_title(t, fontsize=12.5)
        if f is variants[0][1]:
            ax.set_aspect('equal', adjustable='datalim'); ax.set_ylim(-120, 130)
            ax.set_xlabel(_de(lang, 'Niederschlag (mm)', 'precipitation (mm)')); ax.set_ylabel('pH')
        else:
            ax.set_aspect('equal', adjustable='datalim')
            ax.set_xlabel(_de(lang, 'Niederschlag (skaliert)', 'precipitation (scaled)')); ax.set_ylabel(_de(lang, 'pH (skaliert)', 'pH (scaled)'))
        same = (g[nn] == 0).sum()
        ax.text(0.02, 0.97, _de(lang, f'{same} von 5 Nachbarn\nmit ähnlichem pH', f'{same} of 5 neighbours\nwith similar pH'),
                transform=ax.transAxes, va='top', fontsize=10.5, color=RED if same < 5 else GREEN, fontweight='bold', zorder=5,
                bbox=dict(fc='white', ec='none', alpha=0.85, pad=1))


# ------------------------------------------------------------------ 3.5 Skalierung nur auf Trainingsdaten anpassen
@_show
def fit_transform_fig(lang='de', figsize=(12, 3.0)):
    fig, ax = _canvas(figsize, 24, 6)
    _box(ax, 0.2, 2.2, 3.2, 1.6, _de(lang, 'Datensatz', 'dataset'), GREY, fs=12)
    for i, (t, c, y) in enumerate([(_de(lang, 'Training', 'training'), BLUE, 4.3), (_de(lang, 'Validierung', 'validation'), ORANGE, 2.2),
                                   ('Test', PURPLE, 0.1)]):
        _box(ax, 4.8, y, 3.2, 1.5, t, c, fs=12)
        _arrow(ax, (3.45, 3.0), (4.75, y + 0.75), ms=10)
    _box(ax, 9.6, 4.3, 4.6, 1.5, _de(lang, 'Scaler.fit()\nMittelwert, Std. lernen', 'scaler.fit()\nlearn mean, std'), BLUE, fs=11)
    _arrow(ax, (8.05, 5.05), (9.55, 5.05))
    for y in (4.3, 2.2, 0.1):
        _box(ax, 15.6, y, 3.6, 1.5, 'transform()', GREEN, fs=11)
        _arrow(ax, (8.05, y + 0.75), (15.55, y + 0.75), ms=10, color='#999', lw=1.2) if y < 4 else _arrow(ax, (14.25, 5.05), (15.55, 5.05))
    _arrow(ax, (12.0, 4.25), (15.55, 2.95), color=BLUE, rad=0.1); _arrow(ax, (12.0, 4.25), (15.55, 0.85), color=BLUE, rad=0.15)
    ax.text(13.6, 1.6, _de(lang, 'dieselben\nParameter', 'same\nparameters'), fontsize=10.5, color=BLUE, ha='center')
    _box(ax, 20.2, 2.2, 3.6, 1.6, _de(lang, 'Modell', 'model'), ORANGE, fs=12)
    for y in (4.3, 2.2, 0.1): _arrow(ax, (19.25, y + 0.75), (20.15, 3.0), ms=10)
    ax.text(12, -0.15, '', fontsize=1)


# ------------------------------------------------------------------ 3.6 Kategorische Daten kodieren
@_show
def encoding_fig(lang='de', figsize=(12, 3.0)):
    fig, ax = _canvas(figsize, 24, 6)
    soils = _de(lang, ['Sand', 'Lehm', 'Ton', 'Lehm'], ['sand', 'loam', 'clay', 'loam'])
    cats = _de(lang, ['Sand', 'Lehm', 'Ton'], ['sand', 'loam', 'clay'])

    def table(x0, header, rows, colw, title, tc):
        ax.text(x0 + sum(colw) / 2, 5.6, title, ha='center', fontsize=13, fontweight='bold', color=tc)
        x = x0
        for j, h in enumerate(header):
            ax.add_patch(Rectangle((x, 4.3), colw[j], 0.8, fc='#dde3ea', ec='white'))
            ax.text(x + colw[j] / 2, 4.7, h, ha='center', va='center', fontsize=11, fontweight='bold'); x += colw[j]
        for i, r in enumerate(rows):
            x = x0
            for j, v in enumerate(r):
                ax.add_patch(Rectangle((x, 3.4 - i * 0.85), colw[j], 0.85, fc='#f4f5f7' if i % 2 else 'white', ec='#e2e2e2'))
                ax.text(x + colw[j] / 2, 3.82 - i * 0.85, str(v), ha='center', va='center', fontsize=11,
                        color=tc if (j > 0 and v == 1) or (j > 0 and isinstance(v, int) and len(header) == 2) else '#222'); x += colw[j]

    table(0.3, [_de(lang, 'Bodenart', 'soil type')], [[s] for s in soils], [3.6], _de(lang, 'Rohdaten', 'raw data'), '#444')
    _arrow(ax, (4.2, 2.6), (5.3, 2.6))
    table(5.5, [_de(lang, 'Bodenart', 'soil type'), 'Code'], [[s, cats.index(s)] for s in soils], [3.2, 1.8],
          _de(lang, 'Label-Encoding', 'label encoding'), ORANGE)
    ax.text(7.9, 0.15, _de(lang, 'suggeriert Ton > Lehm > Sand', 'suggests clay > loam > sand'), ha='center', fontsize=10.5, color=RED)
    _arrow(ax, (10.7, 2.6), (11.8, 2.6))
    table(12.0, [_de(lang, 'Bodenart', 'soil type')] + cats, [[s] + [int(s == c) for c in cats] for s in soils], [3.2, 2.2, 2.2, 2.2],
          'One-Hot-Encoding', GREEN)
    ax.text(16.9, 0.15, _de(lang, 'keine künstliche Reihenfolge, aber mehr Spalten', 'no artificial order, but more columns'), ha='center', fontsize=10.5, color=GREEN)


# ------------------------------------------------------------------ 3.7 Merkmale erzeugen: NDVI
@_show
def ndvi_fig(lang='de', figsize=(12, 3.3)):
    rng = np.random.default_rng(4)
    h, w = 100, 150
    yy, xx = np.mgrid[0:h, 0:w]
    v = 0.75 + 0.2 * np.sin(xx / 25) * np.cos(yy / 30) - 0.55 * np.exp(-((xx - 45) ** 2 + (yy - 65) ** 2) / 350) \
        - 0.35 * np.exp(-((xx - 115) ** 2 + (yy - 25) ** 2) / 200)
    v = ndi.gaussian_filter(np.clip(v + rng.normal(0, 0.05, v.shape), 0, 1), 1)
    rows = (np.sin(xx / 1.6) > -0.5)
    rows = 0.75 + 0.25 * rows
    red = np.clip(0.16 - 0.11 * v * rows + rng.normal(0, 0.008, v.shape), 0.01, 1)
    nir = np.clip(0.22 + 0.36 * v * rows + rng.normal(0, 0.015, v.shape), 0.01, 1)
    ndvi = (nir - red) / (nir + red)
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.95, bottom=0.04, top=0.84, wspace=0.12)
    for ax, im, t, cm, lim in [(axs[0], red, _de(lang, 'Rot (≈ 665 nm)', 'red (≈ 665 nm)'), 'Reds_r', (0, 0.2)),
                               (axs[1], nir, _de(lang, 'Nahinfrarot (≈ 842 nm)', 'near infrared (≈ 842 nm)'), 'Greys_r', (0.1, 0.6)),
                               (axs[2], ndvi, r'NDVI $=\dfrac{NIR-Rot}{NIR+Rot}$' if lang == 'de' else r'NDVI $=\dfrac{NIR-Red}{NIR+Red}$', 'RdYlGn', (0, 0.9))]:
        mappable = ax.imshow(im, cmap=cm, vmin=lim[0], vmax=lim[1]); ax.set_xticks([]); ax.set_yticks([]); ax.set_title(t, fontsize=12.5)
        for s in ax.spines.values(): s.set_visible(False)
    cax = fig.add_axes([0.955, 0.1, 0.012, 0.68]); fig.colorbar(mappable, cax=cax)
    axs[2].annotate(_de(lang, 'Fehlstelle', 'patchy stand'), xy=(45, 65), xytext=(70, 92), fontsize=10.5, color='white', fontweight='bold',
                    arrowprops=dict(arrowstyle='->', color='white'))


# ------------------------------------------------------------------ 3.7 Korrelationen
def _agri_features(seed=9, n=200):
    rng = np.random.default_rng(seed)
    rain = rng.normal(650, 120, n); moist = 0.035 * rain + rng.normal(0, 2.0, n)
    temp = rng.normal(15, 1.6, n); gdd = 140 * temp + rng.normal(0, 70, n)
    ph = rng.normal(6.4, 0.5, n); nfert = rng.uniform(60, 220, n)
    y = 4 + 0.004 * rain + 0.15 * temp + 0.012 * nfert - 0.00003 * nfert ** 2 + 0.25 * ph + rng.normal(0, 0.45, n)
    names = _de('de', ['Niederschlag', 'Bodenfeuchte', 'Temperatur', 'Wärmesumme', 'pH', 'N-Düngung', 'Ertrag'], [])
    return np.c_[rain, moist, temp, gdd, ph, nfert, y]


@_show
def correlation_fig(lang='de', figsize=(12, 3.6)):
    X = _agri_features()
    names = _de(lang, ['Niederschlag', 'Bodenfeuchte', 'Temperatur', 'Wärmesumme', 'pH', 'N-Düngung', 'Ertrag'],
                ['precipitation', 'soil moisture', 'temperature', 'growing deg. days', 'pH', 'N fertiliser', 'yield'])
    R = np.corrcoef(X.T)
    fig = plt.figure(figsize=figsize)
    gs = fig.add_gridspec(1, 3, width_ratios=[1, 1, 1.7], left=0.05, right=0.98, bottom=0.2, top=0.88, wspace=0.35)
    for k, (i, j) in enumerate([(2, 3), (0, 1)]):
        ax = fig.add_subplot(gs[k]); ax.scatter(X[:, i], X[:, j], s=8, color=[BLUE, ORANGE][k], alpha=0.7)
        ax.set_xlabel(names[i]); ax.set_ylabel(names[j]); ax.set_xticks([]); ax.set_yticks([])
        ax.set_title(f'r = {R[i, j]:.2f}'.replace('.', ',' if lang == 'de' else '.'), fontsize=12.5)
    ax = fig.add_subplot(gs[2])
    ax.imshow(R, cmap='RdBu_r', vmin=-1, vmax=1)
    ax.set_xticks(range(7)); ax.set_yticks(range(7)); ax.set_xticklabels(names, rotation=35, ha='right', fontsize=9.5); ax.set_yticklabels(names, fontsize=9.5)
    for i in range(7):
        for j in range(7):
            ax.text(j, i, f'{R[i, j] + 0:.1f}'.replace('-0.0', '0.0').replace('.', ',' if lang == 'de' else '.'), ha='center', va='center', fontsize=8.5,
                    color='white' if abs(R[i, j]) > 0.6 else '#222')
    ax.set_title(_de(lang, 'Korrelationsmatrix (Pearson)', 'correlation matrix (Pearson)'), fontsize=12.5)
    for s in ax.spines.values(): s.set_visible(False)


# ------------------------------------------------------------------ 3.7 Filter, Wrapper, Embedded
@_show
def selection_methods_fig(lang='de', figsize=(12, 3.2)):
    fig, ax = _canvas(figsize, 24, 6.4)
    for x, t, c in [(0.2, 'Filter', BLUE), (8.2, 'Wrapper', ORANGE), (16.2, 'Embedded', PURPLE)]:
        ax.add_patch(FancyBboxPatch((x, 0.2), 7.4, 6.0, boxstyle='round,pad=0.02,rounding_size=0.2', fc='#f6f7f9', ec='none'))
        ax.text(x + 3.7, 5.65, t, ha='center', fontsize=14, color=c, fontweight='bold')
    _box(ax, 0.6, 3.5, 2.6, 1.3, _de(lang, 'alle\nMerkmale', 'all\nfeatures'), GREY, fs=10.5)
    _box(ax, 4.2, 3.5, 3.0, 1.3, _de(lang, 'Kennzahl je\nMerkmal', 'score per\nfeature'), BLUE, fs=10.5)
    _arrow(ax, (3.25, 4.15), (4.15, 4.15))
    ax.text(3.9, 1.5, _de(lang, 'Korrelation, χ², ANOVA –\nohne Modell, schnell', 'correlation, χ², ANOVA –\nno model, fast'), ha='center', fontsize=10.5, color='#444')
    _box(ax, 8.6, 3.5, 2.8, 1.3, _de(lang, 'Teilmenge\nwählen', 'choose\nsubset'), ORANGE, fs=10.5)
    _box(ax, 12.4, 3.5, 2.8, 1.3, _de(lang, 'Modell\ntrainieren', 'train\nmodel'), ORANGE, fs=10.5)
    _arrow(ax, (11.45, 4.4), (12.35, 4.4)); _arrow(ax, (12.35, 3.75), (11.45, 3.75))
    ax.text(11.9, 2.95, _de(lang, 'Güte', 'score'), ha='center', fontsize=10, color='#444')
    ax.text(11.9, 1.5, _de(lang, 'Vorwärts-/Rückwärtsauswahl, RFE –\ngenau, aber viele Trainingsläufe', 'forward/backward selection, RFE –\naccurate but many training runs'),
            ha='center', fontsize=10.5, color='#444')
    _box(ax, 17.0, 3.5, 5.8, 1.3, _de(lang, 'Training wählt selbst aus', 'training selects by itself'), PURPLE, fs=10.5)
    ax.text(19.9, 1.5, _de(lang, 'L1-Regularisierung (Lasso),\nWichtigkeit im Entscheidungsbaum', 'L1 regularisation (lasso),\nimportance in decision trees'),
            ha='center', fontsize=10.5, color='#444')


# ------------------------------------------------------------------ 3.8 Auswählen oder transformieren
@_show
def select_vs_project_fig(lang='de', figsize=(12, 3.4)):
    rng = np.random.default_rng(1)
    t = rng.normal(0, 1, 150); X = np.c_[t + rng.normal(0, 0.35, 150), 0.8 * t + rng.normal(0, 0.35, 150)]
    X -= X.mean(0)
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.04, right=0.99, bottom=0.12, top=0.84, wspace=0.25)
    ev, evec = np.linalg.eigh(np.cov(X.T)); d = evec[:, -1]
    tot = X.var(0).sum()
    for ax in axs:
        ax.scatter(X[:, 0], X[:, 1], s=9, color=GREY, alpha=0.6); ax.set_aspect('equal'); ax.set_xlim(-3.2, 3.2); ax.set_ylim(-3, 3)
        ax.set_xticks([]); ax.set_yticks([]); ax.set_xlabel('$x_1$'); ax.set_ylabel('$x_2$')
    axs[0].set_title(_de(lang, 'zwei korrelierte Merkmale', 'two correlated features'), fontsize=12.5)
    axs[1].scatter(X[:, 0], np.zeros(150) - 2.7, s=9, color=BLUE); axs[1].axhline(-2.7, color=BLUE, lw=1)
    axs[1].set_title(_de(lang, f'auswählen: $x_1$ → {X[:, 0].var() / tot:.0%} Varianz', f'select: $x_1$ → {X[:, 0].var() / tot:.0%} variance').replace('%', ' %'), fontsize=12.5)
    z = X @ d; P = np.outer(z, d)
    axs[2].plot([-3.5 * d[0], 3.5 * d[0]], [-3.5 * d[1], 3.5 * d[1]], color=ORANGE, lw=1.5)
    for k in range(0, 150, 6): axs[2].plot([X[k, 0], P[k, 0]], [X[k, 1], P[k, 1]], color=ORANGE, lw=0.6, alpha=0.6)
    axs[2].scatter(P[:, 0], P[:, 1], s=9, color=ORANGE)
    axs[2].set_title(_de(lang, f'PCA: $z_1$ → {z.var() / tot:.0%} Varianz', f'PCA: $z_1$ → {z.var() / tot:.0%} variance').replace('%', ' %'), fontsize=12.5)


# ------------------------------------------------------------------ 3.8 Einordnung der Technologien
@_show
def techniques_map_fig(lang='de', figsize=(12, 3.3)):
    fig, ax = _canvas(figsize, 24, 6.6)
    cols = _de(lang, ['Vorverarbeitung', 'unüberwacht', 'überwacht', 'Visualisierung'], ['preprocessing', 'unsupervised', 'supervised', 'visualisation'])
    rows = [('PCA', [1, 1, 0, 1]), ('k-Means', [1, 1, 0, 0]), ('Autoencoder', [1, 1, 0, 0]), (_de(lang, 'Entscheidungsbaum', 'decision tree'), [1, 0, 1, 0]),
            ('t-SNE / UMAP', [0, 1, 0, 1])]
    for j, c in enumerate(cols): ax.text(8.0 + j * 4.2, 6.0, c, ha='center', fontsize=12, fontweight='bold')
    for i, (r, v) in enumerate(rows):
        y = 5.15 - i * 1.0
        ax.add_patch(Rectangle((0.2, y - 0.5), 23.6, 1.0, fc='#f4f5f7' if i % 2 == 0 else 'white', ec='none'))
        ax.text(0.5, y, r, va='center', fontsize=12)
        for j, b in enumerate(v):
            if b: _circ(ax, 8.0 + j * 4.2, y, 0.3, [BLUE, ORANGE, GREEN, PURPLE][j])
    ax.text(12, 0.12, _de(lang, 'Beispiele: k-Means als Merkmal „Bodenzone“; Wichtigkeit aus Bäumen zur Merkmalsauswahl',
                         'examples: k-means as a “soil zone” feature; tree importance for feature selection'), ha='center', fontsize=10.5, color='#444')


# ------------------------------------------------------------------ 3.9 FAIR
@_show
def fair_fig(lang='de', figsize=(12, 2.6)):
    fig, ax = _canvas(figsize, 24, 5)
    items = [('F', _de(lang, 'auffindbar', 'findable'), _de(lang, 'dauerhafte ID (DOI),\nMetadaten, Suchkatalog', 'persistent ID (DOI),\nmetadata, catalogue'), BLUE),
             ('A', _de(lang, 'zugänglich', 'accessible'), _de(lang, 'über offenes Protokoll\nabrufbar (ggf. mit Login)', 'retrievable via open\nprotocol (login allowed)'), ORANGE),
             ('I', _de(lang, 'interoperabel', 'interoperable'), _de(lang, 'Standardformate,\nVokabulare, Einheiten', 'standard formats,\nvocabularies, units'), GREEN),
             ('R', _de(lang, 'wiederverwendbar', 'reusable'), _de(lang, 'Lizenz, Herkunft,\nBeschreibung', 'licence, provenance,\ndescription'), PURPLE)]
    for k, (l, t, d, c) in enumerate(items):
        x = 0.1 + k * 5.85
        _circ(ax, x + 0.85, 2.6, 0.8, c, l, fs=22)
        ax.text(x + 1.85, 3.3, t, fontsize=12.5, fontweight='bold', color=c, va='center')
        ax.text(x + 1.85, 2.0, d, fontsize=10.5, va='center', color='#333')


# ------------------------------------------------------------------ 3.3 Labelfehler finden (confident learning, schematisch)
@_show
def label_error_fig(lang='de', figsize=(12, 3.2)):
    rng = np.random.default_rng(6)
    ok = np.clip(rng.beta(9, 1.4, 960), 0, 1); bad = np.clip(rng.beta(1.2, 7, 40), 0, 1)
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1.5, 1]})
    fig.subplots_adjust(left=0.07, right=0.99, bottom=0.2, top=0.88, wspace=0.25)
    ax = axs[0]; b = np.linspace(0, 1, 26)
    ax.hist(ok, bins=b, color=BLUE, alpha=0.8, label=_de(lang, 'Label korrekt', 'label correct'))
    ax.hist(bad, bins=b, color=RED, alpha=0.85, label=_de(lang, 'Label falsch', 'label wrong'))
    ax.axvspan(0, 0.15, color=ORANGE, alpha=0.15); ax.set_yscale('log'); ax.set_ylim(0.8, 600)
    ax.text(0.075, 300, _de(lang, 'prüfen!', 'check!'), ha='center', color=ORANGE, fontweight='bold', fontsize=12)
    ax.set_xlabel(_de(lang, 'Wahrscheinlichkeit des Modells für das vergebene Label', 'model probability for the given label'))
    ax.set_ylabel(_de(lang, 'Anzahl (log)', 'count (log)')); ax.legend(frameon=False, loc='upper center', fontsize=11)
    ax = axs[1]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    img, lab, objs = _plant_scene(seed=8)
    ax.imshow(img[5:115, 60:170], extent=(0.2, 4.6, 1.6, 9.8))
    ax.text(2.4, 0.7, _de(lang, 'Label: „nur Mais“', 'label: “maize only”'), ha='center', fontsize=11.5, color=RED, fontweight='bold')
    ax.text(5.1, 6.6, _de(lang, 'Modell:\n„Unkraut“\nzu 97 %', 'model:\n“weed”\n97 %'), fontsize=12, va='center', color=BLUE, fontweight='bold')
    ax.text(5.1, 2.9, _de(lang, '→ Kandidat für\neinen Labelfehler', '→ candidate for\na label error'), fontsize=11.5, va='center', color='#333')


# ------------------------------------------------------------------ 3.3 Synthetische Daten: Domain Randomization
@_show
def synthetic_fig(lang='de', figsize=(12, 3.0)):
    fig, axs = plt.subplots(1, 5, figsize=figsize)
    fig.subplots_adjust(left=0.005, right=0.995, bottom=0.02, top=0.84, wspace=0.05)
    rng = np.random.default_rng(1)
    for k, ax in enumerate(axs[:4]):
        img, lab, objs = _plant_scene(seed=10 + k)
        tint = np.array([1.0, 1.0, 1.0]) + rng.uniform(-0.25, 0.25, 3); bright = rng.uniform(0.6, 1.3)
        im = np.clip(img * tint * bright, 0, 1)
        if k == 2:
            yy, xx = np.mgrid[0:img.shape[0], 0:img.shape[1]]
            im = np.clip(im * (0.55 + 0.45 * ((xx + yy) % 60 < 30))[..., None], 0, 1)    # harte Schatten
        if k == 3: im = ndi.gaussian_filter(im, (0, 2.5, 0))                                 # Bewegungsunschärfe
        ax.imshow(im); ax.set_xticks([]); ax.set_yticks([])
        for s in ax.spines.values(): s.set_visible(False)
        ax.set_title([_de(lang, 'Variante 1', 'variant 1'), _de(lang, 'anderes Licht', 'other lighting'),
                      _de(lang, 'harte Schatten', 'hard shadows'), _de(lang, 'Bewegungsunschärfe', 'motion blur')][k], fontsize=12)
    ov = np.zeros(lab.shape + (3,)) + 0.12; ov[lab == 1] = [0.12, 0.62, 0.42]; ov[lab == 2] = [0.84, 0.15, 0.16]
    axs[4].imshow(ov); axs[4].set_xticks([]); axs[4].set_yticks([])
    axs[4].set_title(_de(lang, 'Label: automatisch, exakt', 'label: automatic, exact'), fontsize=12, color=GREEN)


# ------------------------------------------------------------------ 3.4 Ertragsmonitor: eine Bahn im Zeitverlauf
@_show
def yield_pass_fig(lang='de', figsize=(12, 3.0)):
    rng = np.random.default_rng(3)
    t = np.arange(0, 140)
    true = 8.5 + 0.8 * np.sin(t / 18)
    y = true + rng.normal(0, 0.35, t.size)
    y[:8] = true[:8] * (np.arange(8) / 8) ** 1.6
    y[60] = 19.0; y[97] = 2.2
    y[124:] = np.r_[true[124:128] * np.linspace(0.8, 0.1, 4), rng.uniform(0, 0.4, 12)]
    v = np.r_[np.full(124, 6.5), np.linspace(6, 1.2, 4), np.full(12, 1.5)] + rng.normal(0, 0.1, 140)
    fig, ax = plt.subplots(figsize=figsize)
    fig.subplots_adjust(left=0.07, right=0.93, bottom=0.2, top=0.95)
    ax.plot(t, y, color=BLUE, lw=1.6, label=_de(lang, 'gemessener Ertrag', 'measured yield'))
    true = true.copy(); true[124:] = np.nan
    ax.plot(t, true, color=GREEN, lw=1.4, ls='--', label=_de(lang, 'wahrer Ertrag', 'true yield'))
    ax.set_ylim(0, 21); ax.set_xlim(0, 139); ax.set_ylabel('t/ha'); ax.set_xlabel(_de(lang, 'Zeit (s)', 'time (s)'))
    a2 = ax.twinx(); a2.plot(t, v, color=GREY, lw=1.2); a2.set_ylim(0, 14); a2.set_ylabel('km/h', color=GREY)
    a2.spines['right'].set_visible(True); a2.tick_params(colors=GREY)
    for x0, x1, txt in [(0, 8, _de(lang, 'Füllzeit', 'fill delay')), (124, 139, _de(lang, 'Wenden', 'turning'))]:
        ax.axvspan(x0, x1, color=ORANGE, alpha=0.15); ax.text((x0 + x1) / 2, 19.6, txt, ha='center', color=ORANGE, fontsize=11.5, fontweight='bold')
    ax.annotate(_de(lang, 'Sensorspitze', 'sensor spike'), xy=(60, 19), xytext=(68, 16.5), fontsize=11, color=RED, arrowprops=dict(arrowstyle='->', color=RED))
    ax.annotate(_de(lang, 'Verstopfung', 'blockage'), xy=(97, 2.2), xytext=(102, 4.5), fontsize=11, color=RED, arrowprops=dict(arrowstyle='->', color=RED))
    ax.text(80, 0.8, _de(lang, 'grau: Fahrgeschwindigkeit', 'grey: driving speed'), color=GREY, fontsize=10.5)
    ax.legend(frameon=False, loc='upper left', bbox_to_anchor=(0.08, 0.86), fontsize=10.5)
