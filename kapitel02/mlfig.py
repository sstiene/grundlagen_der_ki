# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 2 (Modellbildung und Maschinelles Lernen). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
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




# ------------------------------------------------------------------ Beispieldaten: Stickstoffdüngung und Weizenertrag
def yield_data(seed=4, nmax=240, reps=3):
    """Synthetische Parzellenversuche: N-Düngung (kg N/ha) -> Kornertrag (t/ha), Sättigung nach Mitscherlich + Rauschen."""
    rng = np.random.default_rng(seed)
    n = np.repeat(np.arange(0, nmax + 1, 40), reps).astype(float) + rng.uniform(-6, 6, (nmax // 40 + 1) * reps)
    n = np.clip(n, 0, None)
    y = 10.2 - 6.0 * np.exp(-0.011 * n) + rng.normal(0, 0.38, n.size)
    return n, y


def _field_image(h=120, w=180, seed=3):
    """Synthetisches Luftbild eines Weizenschlags: Reihen, nasse Senke, Baum, Graben."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w]
    img = np.zeros((h, w, 3))
    soil = np.array([0.55, 0.42, 0.30]); crop = np.array([0.36, 0.60, 0.25])
    vigor = 0.65 + 0.35 * np.exp(-((xx - 120) ** 2 + (yy - 40) ** 2) / 2500) - 0.25 * np.exp(-((xx - 40) ** 2 + (yy - 90) ** 2) / 900)
    rows = (np.sin(xx / 2.2) > -0.3).astype(float)
    a = np.clip(rows * vigor + rng.normal(0, 0.08, (h, w)), 0, 1)[..., None]
    img = soil * (1 - a) + crop * a
    pond = ((xx - 40) ** 2 / 300 + (yy - 92) ** 2 / 120) < 1
    img[pond] = [0.42, 0.58, 0.75]
    tree = ((xx - 150) ** 2 + (yy - 98) ** 2) < 90
    img[tree] = [0.15, 0.35, 0.15]
    img[:, 172:] = [0.35, 0.45, 0.6]
    return np.clip(img, 0, 1)


# ------------------------------------------------------------------ 2.1 Ein Feld – drei Modelle
@_show
def map_models_fig(lang='de', figsize=(12, 3.4)):
    from matplotlib.colors import ListedColormap
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.03, top=0.86, wspace=0.08)
    img = _field_image()
    axs[0].imshow(img); axs[0].set_title(_de(lang, 'Realität (Luftbild)', 'reality (aerial image)'), fontsize=13)
    # Ertragszonen
    g = img[..., 1] - img[..., 0]
    zones = np.digitize(g, [0.05, 0.16]); zones[img[..., 2] > 0.55] = -1
    cm = ListedColormap(['#bbbbbb', '#e9c46a', '#a7c957', '#2a9d8f'])
    import scipy.ndimage as ndi
    zs = ndi.median_filter(zones, size=15)
    axs[1].imshow(zs, cmap=cm, vmin=-1, vmax=2)
    axs[1].set_title(_de(lang, 'Ertragszonen – für die Düngung', 'yield zones – for fertilising'), fontsize=13)
    for t, c, y in [(_de(lang, 'hoch', 'high'), '#2a9d8f', 8), (_de(lang, 'mittel', 'medium'), '#a7c957', 22), (_de(lang, 'niedrig', 'low'), '#e9c46a', 36)]:
        axs[1].add_patch(Rectangle((3, y - 5), 8, 9, fc=c, ec='white')); axs[1].text(14, y, t, va='center', fontsize=10.5, color='white', fontweight='bold')
    # Rasterkarte
    occ = np.zeros((12, 18))
    small = img[::10, ::10]
    occ[(small[..., 2] > 0.55)] = 1
    occ[((np.mgrid[0:12, 0:18][1] - 15) ** 2 + (np.mgrid[0:12, 0:18][0] - 9.8) ** 2) < 1.5] = 1
    axs[2].imshow(occ, cmap=ListedColormap(['#eef5e6', '#5b4636']), extent=(0, 18, 12, 0))
    for k in range(19): axs[2].axvline(k, color='white', lw=0.8)
    for k in range(13): axs[2].axhline(k, color='white', lw=0.8)
    axs[2].set_title(_de(lang, 'Rasterkarte – für den Roboter', 'grid map – for the robot'), fontsize=13)
    for ax in axs: ax.set_xticks([]); ax.set_yticks([])
    for s in axs[0].spines.values(): s.set_visible(False)


# ------------------------------------------------------------------ 2.1 Arten von Modellen
@_show
def model_types_fig(lang='de', figsize=(12, 3.3)):
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    fig.subplots_adjust(left=0.03, right=0.99, bottom=0.24, top=0.86, wspace=0.35)
    t = np.arange(0, 30)
    rain = np.zeros(30); rain[[4, 5, 13, 21, 22]] = [12, 6, 18, 9, 14]
    w = [30.0]
    for k in range(1, 30): w.append(min(45, max(5, w[-1] + rain[k] - 2.2)))
    axs[0].plot(t, w, color=BLUE, lw=2.2); axs[0].bar(t, rain, color=CYAN, alpha=0.6)
    axs[0].set_title(_de(lang, 'physikalisch', 'physical'), color=BLUE, fontweight='bold')
    axs[0].text(0.5, -0.2, r'$\frac{dW}{dt} = N - ET - D$', transform=axs[0].transAxes, ha='center', fontsize=13)
    axs[0].set_xlabel(''); axs[0].set_xticks([]); axs[0].set_yticks([])
    rng = np.random.default_rng(1); ys = rng.normal(8.0, 0.9, 400)
    axs[1].hist(ys, bins=22, color=ORANGE, alpha=0.6, density=True)
    xx = np.linspace(5, 11, 100); axs[1].plot(xx, np.exp(-(xx - 8) ** 2 / (2 * 0.81)) / np.sqrt(2 * np.pi * 0.81), color=ORANGE, lw=2)
    axs[1].set_title(_de(lang, 'statistisch', 'statistical'), color=ORANGE, fontweight='bold'); axs[1].set_yticks([])
    axs[1].text(0.5, -0.3, _de(lang, 'Ertrag ~ N(8 t/ha, 0,9²)', 'yield ~ N(8 t/ha, 0.9²)'), transform=axs[1].transAxes, ha='center', fontsize=11.5)
    ax = axs[2]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    ax.set_title(_de(lang, 'regelbasiert', 'rule-based'), color=PURPLE, fontweight='bold')
    _box(ax, 1.0, 6.8, 8.0, 2.0, _de(lang, 'Bodenfeuchte < 20 %?', 'soil moisture < 20 %?'), PURPLE, fs=10.5)
    _box(ax, 0.0, 1.6, 4.4, 2.0, _de(lang, 'bewässern', 'irrigate'), BLUE, fs=10.5)
    _box(ax, 5.6, 1.6, 4.4, 2.0, _de(lang, 'warten', 'wait'), GREY, fs=10.5)
    _arrow(ax, (3.5, 6.7), (2.2, 3.7)); _arrow(ax, (6.5, 6.7), (7.8, 3.7))
    ax.text(2.0, 5.2, _de(lang, 'ja', 'yes'), fontsize=10.5); ax.text(7.4, 5.2, _de(lang, 'nein', 'no'), fontsize=10.5)
    ax.text(5, -1.4, _de(lang, 'Wenn … dann …', 'if … then …'), ha='center', fontsize=11.5)
    n, y = yield_data()
    axs[3].scatter(n, y, s=14, color=GREEN, alpha=0.8)
    nn = np.linspace(0, 240, 100); axs[3].plot(nn, 10.2 - 6.0 * np.exp(-0.011 * nn), color=GREEN, lw=2)
    axs[3].set_title(_de(lang, 'lernend (ML)', 'learned (ML)'), color=GREEN, fontweight='bold')
    axs[3].set_xticks([]); axs[3].set_yticks([])
    axs[3].text(0.5, -0.3, _de(lang, 'Parameter aus Daten', 'parameters from data'), transform=axs[3].transAxes, ha='center', fontsize=11.5)


# ------------------------------------------------------------------ 2.1 Unter-/Überanpassung
@_show
def fit_fig(lang='de', figsize=(12, 3.4)):
    n, y = yield_data(seed=4, reps=1)
    nt, yt = yield_data(seed=11, reps=2)
    fig, axs = plt.subplots(1, 3, figsize=figsize, sharey=True)
    fig.subplots_adjust(left=0.06, right=0.99, bottom=0.18, top=0.86, wspace=0.08)
    nn = np.linspace(0, 240, 300)
    x, xx = n / 240, nn / 240
    fits = [(1, _de(lang, 'zu einfach: Unteranpassung', 'too simple: underfitting'), ORANGE),
            (2, _de(lang, 'passend: generalisiert', 'just right: generalises'), GREEN),
            (6, _de(lang, 'zu komplex: Überanpassung', 'too complex: overfitting'), RED)]
    for ax, (deg, title, c) in zip(axs, fits):
        p = np.polyfit(x, y, deg)
        ax.scatter(n, y, s=30, color='#333', zorder=3, label=_de(lang, 'Trainingsdaten', 'training data'))
        ax.scatter(nt, yt, s=22, facecolors='none', edgecolors=BLUE, zorder=3, label=_de(lang, 'neue Daten', 'new data'))
        ax.plot(nn, np.polyval(p, xx), color=c, lw=2.5)
        ax.set_ylim(3, 11.5); ax.set_title(title, color=c, fontsize=12.5, fontweight='bold')
        ax.set_xlabel(_de(lang, 'N-Düngung (kg N/ha)', 'N fertiliser (kg N/ha)'), fontsize=11)
        etr = np.sqrt(np.mean((np.polyval(p, x) - y) ** 2)); ete = np.sqrt(np.mean((np.polyval(p, nt / 240) - yt) ** 2))
        ax.text(0.97, 0.05, _de(lang, f'Fehler Training {etr:.2f}\nFehler neu {ete:.2f}'.replace('.', ','), f'error training {etr:.2f}\nerror new {ete:.2f}'),
                transform=ax.transAxes, ha='right', fontsize=10.5, bbox=dict(fc='white', ec='#ccc'))
    axs[0].set_ylabel(_de(lang, 'Ertrag (t/ha)', 'yield (t/ha)'), fontsize=11)
    axs[0].legend(loc='upper left', fontsize=9.5, frameon=False)


# ------------------------------------------------------------------ 2.2 Daten, Gerade, Residuen
@_show
def residual_fig(lang='de', figsize=(11, 3.6)):
    n, y = yield_data(seed=4, nmax=160, reps=2)
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1.35, 1]})
    fig.subplots_adjust(left=0.07, right=0.98, bottom=0.18, top=0.9, wspace=0.28)
    x = n / 100
    A = np.c_[x, np.ones_like(x)]; w, b = np.linalg.lstsq(A, y, rcond=None)[0]
    ax = axs[0]
    for xi, ni, yi in zip(x, n, y):
        ax.plot([ni, ni], [yi, w * xi + b], color=RED, lw=1.2, alpha=0.8)
    ax.scatter(n, y, color='#333', s=26, zorder=3)
    nn = np.linspace(0, 170, 10); ax.plot(nn, w * nn / 100 + b, color=GREEN, lw=2.5)
    ax.set_xlabel(_de(lang, 'N-Düngung (kg N/ha)', 'N fertiliser (kg N/ha)')); ax.set_ylabel(_de(lang, 'Ertrag (t/ha)', 'yield (t/ha)'))
    lab = _de(lang, f'Ertrag ≈ {w:.2f} · N/100 + {b:.2f}'.replace('.', ','), f'yield ≈ {w:.2f} · N/100 + {b:.2f}')
    ax.text(0.03, 0.92, lab, transform=ax.transAxes, fontsize=12, color=GREEN, fontweight='bold', va='top')
    ax.text(0.97, 0.06, _de(lang, 'rot: Fehler (Residuen)', 'red: errors (residuals)'), transform=ax.transAxes, ha='right', color=RED, fontsize=11)
    ws = np.linspace(w - 2.5, w + 2.5, 200)
    mse = [np.mean((wi * x + b - y) ** 2) for wi in ws]
    axs[1].plot(ws, mse, color=PURPLE, lw=2.5)
    axs[1].plot(w, np.mean((w * x + b - y) ** 2), 'o', color=GREEN, ms=9)
    axs[1].set_xlabel(_de(lang, 'Steigung w', 'slope w')); axs[1].set_ylabel(_de(lang, 'mittlerer quadr. Fehler', 'mean squared error'))
    axs[1].set_title(_de(lang, 'Fehler in Abhängigkeit von w', 'error as a function of w'), fontsize=12)
    axs[1].annotate(_de(lang, 'Minimum', 'minimum'), (w, np.min(mse)), (w + 0.6, np.max(mse) * 0.45), fontsize=11, color=GREEN, arrowprops=dict(arrowstyle='->', color=GREEN))


# ------------------------------------------------------------------ 2.3 Klassische Programmierung vs. ML
@_show
def paradigm_fig(lang='de', figsize=(12, 3.4)):
    fig, ax = _canvas(figsize, 24, 6.8)
    for y0, head, ins, out, cprog in [(3.7, _de(lang, 'Klassisch programmiert', 'classical programming'),
                                       [(_de(lang, 'Daten', 'data'), BLUE), (_de(lang, 'Regeln / Modell\n(von Fachleuten)', 'rules / model\n(from experts)'), PURPLE)],
                                       (_de(lang, 'Ergebnis', 'result'), GREEN), _de(lang, 'Programm', 'program')),
                                      (0.3, _de(lang, 'Maschinelles Lernen', 'machine learning'),
                                       [(_de(lang, 'Daten', 'data'), BLUE), (_de(lang, 'Ergebnisse\n(Beispiele)', 'results\n(examples)'), GREEN)],
                                       (_de(lang, 'Modell', 'model'), PURPLE), _de(lang, 'Lernverfahren', 'learning algorithm'))]:
        ax.text(0.3, y0 + 2.55, head, fontsize=13.5, fontweight='bold', color='#333')
        _box(ax, 0.3, y0 + 1.25, 5.2, 1.0, ins[0][0], ins[0][1], fs=12)
        _box(ax, 0.3, y0 - 0.05, 5.2, 1.2, ins[1][0], ins[1][1], fs=11)
        _box(ax, 8.2, y0 + 0.35, 6.2, 1.5, cprog, '#555', fs=13)
        _arrow(ax, (5.6, y0 + 1.75), (8.1, y0 + 1.3), lw=2); _arrow(ax, (5.6, y0 + 0.55), (8.1, y0 + 0.9), lw=2)
        _arrow(ax, (14.5, y0 + 1.1), (16.6, y0 + 1.1), lw=2)
        _box(ax, 16.7, y0 + 0.45, 5.0, 1.3, out[0], out[1], fs=13)
    ax.text(21.9, 4.8, _de(lang, 'z. B.\nWetter mit\nPhysik-\ngleichungen', 'e.g.\nweather from\nphysics\nequations'), fontsize=10.5, va='center', color='#555')
    ax.text(21.9, 1.4, _de(lang, 'z. B.\nKI-Wetter-\nmodell aus\nDaten', 'e.g.\nAI weather\nmodel from\ndata'), fontsize=10.5, va='center', color='#555')


# ------------------------------------------------------------------ 2.4 Trainings- und Inferenzphase
@_show
def phases_fig(lang='de', figsize=(12, 3.4)):
    fig, ax = _canvas(figsize, 24, 6.8)
    ax.add_patch(FancyBboxPatch((0.2, 3.6), 23.6, 3.0, boxstyle='round,pad=0.02,rounding_size=0.25', fc='#F4F5F7', ec='none'))
    ax.add_patch(FancyBboxPatch((0.2, 0.2), 23.6, 3.0, boxstyle='round,pad=0.02,rounding_size=0.25', fc='#F4F5F7', ec='none'))
    ax.text(0.6, 6.05, _de(lang, 'Phase 1: Training (einmalig, rechenintensiv)', 'phase 1: training (once, compute-intensive)'), fontsize=12.5, fontweight='bold')
    ax.text(0.6, 2.65, _de(lang, 'Phase 2: Inferenz (im Einsatz, schnell)', 'phase 2: inference (in operation, fast)'), fontsize=12.5, fontweight='bold')
    _box(ax, 0.6, 3.95, 6.6, 1.6, _de(lang, 'Trainingsdaten (x, y)\nParzellen + Ertrag', 'training data (x, y)\nplots + yield'), BLUE, fs=11)
    _box(ax, 9.0, 3.95, 5.6, 1.6, _de(lang, 'Lernverfahren\n(Optimierung)', 'learning algorithm\n(optimisation)'), '#555', fs=11)
    _box(ax, 16.6, 3.95, 5.0, 1.6, _de(lang, 'Modell h\n(Parameter w, b)', 'model h\n(parameters w, b)'), PURPLE, fs=11)
    _arrow(ax, (7.3, 4.75), (8.9, 4.75), lw=2); _arrow(ax, (14.7, 4.75), (16.5, 4.75), lw=2)
    _box(ax, 0.6, 0.55, 6.6, 1.6, _de(lang, 'neue Daten x\nDüngung für Schlag 7', 'new data x\nfertiliser for field 7'), BLUE, fs=11)
    _box(ax, 9.0, 0.55, 5.6, 1.6, _de(lang, 'Modell h', 'model h'), PURPLE, fs=12)
    _box(ax, 16.6, 0.55, 5.0, 1.6, _de(lang, 'Vorhersage ŷ\n≈ 8,9 t/ha', 'prediction ŷ\n≈ 8.9 t/ha'), GREEN, fs=11)
    _arrow(ax, (7.3, 1.35), (8.9, 1.35), lw=2); _arrow(ax, (14.7, 1.35), (16.5, 1.35), lw=2)
    _arrow(ax, (19.1, 3.9), (12.3, 2.25), color=PURPLE, lw=1.8, rad=-0.15)


# ------------------------------------------------------------------ 2.5 Bereiche des Maschinellen Lernens
@_show
def ml_tree_fig(lang='de', figsize=(12, 3.8)):
    fig, ax = _canvas(figsize, 24, 7.6)
    _box(ax, 8.5, 6.4, 7.0, 1.0, _de(lang, 'Maschinelles Lernen', 'machine learning'), '#333', fs=13)
    cols = [(0.3, BLUE, _de(lang, 'Überwachtes Lernen', 'supervised learning'), _de(lang, 'Beispiele mit Label (x, y)', 'examples with labels (x, y)'),
             [(_de(lang, 'Klassifikation', 'classification'), _de(lang, 'Mais oder Unkraut?', 'maize or weed?')),
              (_de(lang, 'Regression', 'regression'), _de(lang, 'Ertrag in t/ha?', 'yield in t/ha?'))], _de(lang, 'Kap. 5–9', 'ch. 5–9')),
            (8.3, ORANGE, _de(lang, 'Unüberwachtes Lernen', 'unsupervised learning'), _de(lang, 'nur Daten x, kein Label', 'only data x, no labels'),
             [('Clustering', _de(lang, 'Kühe mit ähnlichem Verhalten', 'cows with similar behaviour')),
              (_de(lang, 'Anomalien', 'anomalies'), _de(lang, 'ungewöhnliche Sensorwerte', 'unusual sensor values'))], _de(lang, 'Kap. 4', 'ch. 4')),
            (16.3, GREEN, _de(lang, 'Bestärkendes Lernen', 'reinforcement learning'), _de(lang, 'Belohnung für Handlungen', 'reward for actions'),
             [(_de(lang, 'Steuern', 'control'), _de(lang, 'Roboter lernt Fahren', 'robot learns to drive')),
              (_de(lang, 'Strategien', 'strategies'), _de(lang, 'Spiele, Bewässerung', 'games, irrigation'))], _de(lang, '2.6', '2.6'))]
    for x0, c, head, sub, items, ch in cols:
        _arrow(ax, (12.0, 6.35), (x0 + 3.7, 5.55), color='#666', lw=1.4)
        _box(ax, x0, 4.4, 7.4, 1.1, head, c, fs=12.5)
        ax.text(x0 + 3.7, 3.95, sub, ha='center', fontsize=10.5, style='italic', color='#333')
        for k, (a, b) in enumerate(items):
            yy = 2.55 - k * 1.45
            ax.add_patch(FancyBboxPatch((x0, yy - 0.15), 7.4, 1.2, boxstyle='round,pad=0.02,rounding_size=0.12', fc='white', ec=c, lw=1.5))
            ax.text(x0 + 0.3, yy + 0.65, a, fontsize=11, fontweight='bold', color=c, va='center')
            ax.text(x0 + 0.3, yy + 0.18, b, fontsize=10.2, va='center', color='#333')
        ax.text(x0 + 7.3, 4.0 if False else 0.0, ch, ha='right', fontsize=10, color=c, fontweight='bold')
    ax.set_ylim(-0.3, 7.6)


# ------------------------------------------------------------------ 2.5 Unüberwacht vs. überwacht
@_show
def sup_unsup_fig(lang='de', figsize=(12, 3.6)):
    rng = np.random.default_rng(5)
    a = rng.normal([2.0, 6.5], [0.5, 0.6], (40, 2)); b = rng.normal([4.6, 4.0], [0.6, 0.6], (40, 2)); c = rng.normal([2.2, 2.6], [0.5, 0.5], (30, 2))
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.05, right=0.99, bottom=0.16, top=0.86, wspace=0.22)
    X = np.r_[a, b, c]
    for ax in axs: ax.set_xlim(0.3, 6.8); ax.set_ylim(0.8, 8.5); ax.set_xticks([]); ax.set_yticks([])
    axs[0].scatter(X[:, 0], X[:, 1], s=18, color=GREY)
    axs[0].set_title(_de(lang, 'Daten ohne Label', 'data without labels'), fontsize=12.5)
    cols = [BLUE, ORANGE, PURPLE]
    for k, (p, cc) in enumerate(zip([a, b, c], cols)):
        axs[1].scatter(p[:, 0], p[:, 1], s=18, color=cc)
        m = p.mean(0); axs[1].plot(*m, 'X', color='black', ms=10)
    axs[1].set_title(_de(lang, 'unüberwacht: Gruppen finden', 'unsupervised: find groups'), fontsize=12.5, color=ORANGE)
    axs[1].text(0.5, -0.1, _de(lang, 'Was die Gruppen bedeuten, sagt der Mensch', 'a human decides what the groups mean'), transform=axs[1].transAxes, ha='center', fontsize=10, va='top')
    lab = np.r_[np.zeros(40), np.ones(40), np.zeros(30)]
    m0 = axs[2].scatter(X[lab == 0, 0], X[lab == 0, 1], s=22, color=GREEN, marker='o', label=_de(lang, 'Mais', 'maize'))
    m1 = axs[2].scatter(X[lab == 1, 0], X[lab == 1, 1], s=26, color=RED, marker='^', label=_de(lang, 'Unkraut', 'weed'))
    xx = np.linspace(0.3, 6.8, 10); axs[2].plot(xx, 0.95 * xx + 0.6, color='#333', lw=2, ls='--')
    axs[2].set_title(_de(lang, 'überwacht: Grenze lernen', 'supervised: learn a boundary'), fontsize=12.5, color=BLUE)
    axs[2].legend(loc='upper right', fontsize=10, frameon=True)
    for ax in axs:
        ax.set_xlabel(_de(lang, 'Merkmal 1, z. B. Blattbreite', 'feature 1, e.g. leaf width'), fontsize=10)
    axs[0].set_ylabel(_de(lang, 'Merkmal 2, z. B. Grünwert', 'feature 2, e.g. greenness'), fontsize=10)


# ------------------------------------------------------------------ 2.6 Reinforcement Learning: Kreislauf
@_show
def rl_loop_fig(lang='de', figsize=(12, 3.4)):
    fig, ax = _canvas(figsize, 24, 6.8)
    _box(ax, 1.0, 2.4, 6.5, 2.0, _de(lang, 'Agent\n(Feldroboter, Strategie π)', 'agent\n(field robot, policy π)'), PURPLE, fs=12)
    _box(ax, 16.5, 2.4, 6.5, 2.0, _de(lang, 'Umgebung\n(Feld, Wetter, Pflanzen)', 'environment\n(field, weather, plants)'), GREEN, fs=12)
    _arrow(ax, (7.6, 4.0), (16.4, 4.0), color=ORANGE, lw=2.5, rad=-0.25)
    ax.text(12.0, 5.9, _de(lang, 'Aktion $a_t$: fahren, wenden, hacken …', 'action $a_t$: drive, turn, hoe …'), ha='center', fontsize=12, color=ORANGE)
    _arrow(ax, (16.4, 2.8), (7.6, 2.8), color=BLUE, lw=2.5, rad=-0.25)
    ax.text(12.0, 0.55, _de(lang, 'neuer Zustand $s_{t+1}$ und Belohnung $r_{t+1}$', 'new state $s_{t+1}$ and reward $r_{t+1}$'), ha='center', fontsize=12, color=BLUE)
    ax.text(12.0, 3.35, _de(lang, 'Ziel: Summe der\nBelohnungen maximieren', 'goal: maximise the\nsum of rewards'), ha='center', va='center', fontsize=11.5, fontweight='bold', color='#333')


# ------------------------------------------------------------------ 2.7 Notation: Datensatz als Tabelle
@_show
def notation_fig(lang='de', figsize=(12, 3.8)):
    fig, ax = _canvas(figsize, 24, 7.6)
    head = [_de(lang, 'Parzelle', 'plot'), _de(lang, 'N-Düngung\n(kg/ha)', 'N fertiliser\n(kg/ha)'), _de(lang, 'Niederschlag\n(mm)', 'rainfall\n(mm)'),
            _de(lang, 'Bodenpunkte', 'soil score'), _de(lang, 'Ertrag\n(t/ha)', 'yield\n(t/ha)')]
    rows = [['1', '40', '410', '62', '6,8'], ['2', '120', '380', '55', '8,4'], ['3', '160', '450', '71', '9,6'], ['…', '…', '…', '…', '…'], ['m', '80', '395', '48', '7,1']]
    if lang != 'de': rows = [[c.replace(',', '.') for c in r] for r in rows]
    xs = [1.0, 4.2, 7.6, 11.0, 14.6]; wcol = 3.2
    ax.add_patch(Rectangle((xs[1] - 0.1, 0.5), 10.3, 6.4, fc=LBLUE, ec='none'))
    ax.add_patch(Rectangle((xs[4] - 0.1, 0.5), wcol, 6.4, fc=LGREEN, ec='none'))
    ax.add_patch(Rectangle((0.8, 3.35), 17.1, 0.9, fc='none', ec=RED, lw=2.2))
    ax.add_patch(Rectangle((xs[2] - 0.05, 0.55), wcol, 6.3, fc='none', ec=ORANGE, lw=2.2, ls='--'))
    for j, h in enumerate(head):
        ax.text(xs[j] + wcol / 2 - 0.1, 6.15, h, ha='center', va='center', fontsize=11, fontweight='bold')
    for i, r in enumerate(rows):
        for j, v in enumerate(r):
            ax.text(xs[j] + wcol / 2 - 0.1, 4.75 - i * 0.95, v, ha='center', va='center', fontsize=12)
    ax.plot([0.8, 17.9], [5.45, 5.45], color='#333', lw=1)
    ax.text(19.0, 6.4, _de(lang, 'Merkmale $\\mathbf{x}=(x_1,\\dots,x_n)$', 'features $\\mathbf{x}=(x_1,\\dots,x_n)$'), fontsize=13, color=BLUE)
    ax.text(19.0, 5.35, _de(lang, 'Label $y$ (Zielgröße)', 'label $y$ (target)'), fontsize=13, color=GREEN)
    ax.text(19.0, 3.4, _de(lang, 'Datenpunkt $i$:\n$(\\mathbf{x}^{(i)}, y^{(i)})$', 'data point $i$:\n$(\\mathbf{x}^{(i)}, y^{(i)})$'), fontsize=13, color=RED, va='center')
    ax.text(19.0, 1.4, _de(lang, 'Merkmal $j$ aller Punkte:\n$x_j^{(1)}, \\dots, x_j^{(m)}$', 'feature $j$ of all points:\n$x_j^{(1)}, \\dots, x_j^{(m)}$'), fontsize=13, color=ORANGE, va='center')
    ax.text(5.6, 0.05, _de(lang, 'Datensatz $\\mathcal{D} = \\{(\\mathbf{x}^{(i)}, y^{(i)})\\}_{i=1}^{m}$ mit $m$ Datenpunkten und $n$ Merkmalen', 'dataset $\\mathcal{D} = \\{(\\mathbf{x}^{(i)}, y^{(i)})\\}_{i=1}^{m}$ with $m$ data points and $n$ features'), fontsize=12.5)
    ax.set_ylim(-0.4, 7.6)


# ------------------------------------------------------------------ 2.8 ML-Workflow
@_show
def workflow_fig(lang='de', figsize=(12, 3.4)):
    fig, ax = _canvas(figsize, 24, 6.8)
    steps = [(_de(lang, 'Problem\nverstehen', 'understand\nthe problem'), '2', '#555'), (_de(lang, 'Daten\nsammeln', 'collect\ndata'), '3', BLUE),
             (_de(lang, 'Daten\naufbereiten', 'prepare\ndata'), '3', BLUE), (_de(lang, 'Modell\nwählen', 'choose\nmodel'), '4, 5, 7–10', PURPLE),
             (_de(lang, 'trainieren', 'train'), '3, 7', PURPLE), (_de(lang, 'bewerten', 'evaluate'), '6', ORANGE), (_de(lang, 'einsetzen,\nüberwachen', 'deploy,\nmonitor'), '11', GREEN)]
    w = 2.9
    for k, (t, ch, c) in enumerate(steps):
        x = 0.2 + k * 3.4
        _box(ax, x, 2.9, w, 1.8, t, c, fs=11.5)
        ax.text(x + w / 2, 2.45, (_de(lang, 'Kap. ', 'ch. ') + ch), ha='center', fontsize=10, color=c, fontweight='bold')
        if k < len(steps) - 1: _arrow(ax, (x + w + 0.03, 3.8), (x + 3.37, 3.8), lw=1.8)
    ax.add_patch(FancyArrowPatch((21.6, 2.1), (2.0, 2.1), connectionstyle='arc3,rad=-0.12', arrowstyle='-|>', mutation_scale=14, color=GREY, lw=1.6, ls='--'))
    ax.text(12.0, 0.25, _de(lang, 'iterativ: neue Daten, Fehleranalyse und veränderte Bedingungen führen zurück an den Anfang', 'iterative: new data, error analysis and changed conditions lead back to the start'),
            ha='center', fontsize=11, color='#555')
    ax.text(12.0, 5.6, _de(lang, 'Typischer Ablauf eines ML-Projekts (vgl. CRISP-DM)', 'typical course of an ML project (cf. CRISP-DM)'), ha='center', fontsize=12.5, fontweight='bold')
