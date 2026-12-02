# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 8 (Convolutional Neural Networks). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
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

LBLUE, LORANGE, LGREY = '#DCE8FB', '#FCE6CF', '#EEEEEE'
from matplotlib.colors import LinearSegmentedColormap
from scipy.ndimage import gaussian_filter, convolve, rotate as ndrotate, zoom as ndzoom


def _circ(ax, x, y, r, color, text='', fs=10, tc='white'):
    ax.add_patch(Circle((x, y), r, fc=color, ec='none'))
    if text:
        ax.text(x, y, text, ha='center', va='center', color=tc, fontsize=fs, fontweight='bold')


# ------------------------------------------------------------------ Synthetisches Feldbild (Code, kein Foto)
def field(n=128, seed=4):
    """Erzeugt ein synthetisches Draufsicht-Bild: Boden, zwei Maispflanzen in einer Reihe, drei Unkräuter.
    Rückgabe: RGB-Bild (n×n×3, Werte 0…1), Liste der Objekte (Typ, x, y, Radius), Label-Maske (0 Boden, 1 Mais, 2 Unkraut),
    Instanz-Maske (0 = Hintergrund, 1…k)."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:n, 0:n] / n
    soil = 0.5 + 0.5 * gaussian_filter(rng.normal(0, 1, (n, n)), 2) + 0.15 * rng.normal(0, 1, (n, n))
    img = np.stack([0.48 * soil, 0.36 * soil, 0.25 * soil], -1)
    lab = np.zeros((n, n), int); inst = np.zeros((n, n), int)
    objs = [('mais', 0.30, 0.30, 0.20), ('mais', 0.33, 0.76, 0.19), ('unkraut', 0.72, 0.22, 0.07),
            ('unkraut', 0.80, 0.62, 0.09), ('unkraut', 0.60, 0.86, 0.06)]
    for k, (t, cx, cy, r) in enumerate(objs, 1):
        m = np.zeros((n, n), bool)
        if t == 'mais':
            for a in np.linspace(0, np.pi, 5, endpoint=False) + rng.uniform(0, 0.6):
                ca, sa = np.cos(a), np.sin(a)
                u = (xx - cx) * ca + (yy - cy) * sa; v = -(xx - cx) * sa + (yy - cy) * ca
                m |= (u / r) ** 2 + (v / (0.12 * r)) ** 2 < 1
        else:
            ang = np.arctan2(yy - cy, xx - cx); rad = np.hypot(xx - cx, yy - cy)
            m |= rad < r * (0.65 + 0.35 * np.cos(5 * ang + k))
        shade = 0.75 + 0.25 * gaussian_filter(rng.normal(0, 1, (n, n)), 1.5)
        col = np.array([0.30, 0.62, 0.18]) if t == 'mais' else np.array([0.45, 0.70, 0.22])
        img[m] = (col[None, :] * shade[m][:, None])
        lab[m] = 1 if t == 'mais' else 2; inst[m] = k
    return np.clip(img, 0, 1), objs, lab, inst


def gray(img):
    return img @ np.array([0.299, 0.587, 0.114])


# ------------------------------------------------------------------ 8.1 Ein Bild sind Zahlen
@_show
def pixel_fig(lang='de', figsize=(12, 3.6)):
    img, *_ = field(96)
    fig, axs = plt.subplots(1, 3, figsize=figsize, gridspec_kw=dict(width_ratios=[1, 1.15, 1.25]))
    ax = axs[0]; ax.imshow(img); ax.axis('off')
    ax.add_patch(Rectangle((62, 14), 8, 8, fill=False, ec=ORANGE, lw=2.2))
    ax.set_title(_de(lang, 'Bild (96 × 96 Pixel)', 'image (96 × 96 pixels)'), fontsize=12)
    ax = axs[1]; g = (gray(img[14:22, 62:70]) * 255).astype(int)
    ax.imshow(g, cmap='gray', vmin=0, vmax=255)
    for i in range(8):
        for j in range(8):
            ax.text(j, i, g[i, j], ha='center', va='center', fontsize=8.5, color='white' if g[i, j] < 110 else 'black')
    ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_edgecolor(ORANGE); s.set_linewidth(2)
    ax.set_title(_de(lang, 'Ausschnitt als Zahlen (0 … 255)', 'detail as numbers (0 … 255)'), fontsize=12)
    ax = axs[2]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    for k, (c, nm, cm) in enumerate([(2, _de(lang, 'Blau', 'blue'), 'Blues_r'), (1, _de(lang, 'Grün', 'green'), 'Greens_r'), (0, _de(lang, 'Rot', 'red'), 'Reds_r')]):
        x0, y0 = 1.0 + k * 1.3, 0.8 + k * 1.3
        ax.imshow(img[:, :, c], cmap=cm, extent=(x0, x0 + 5.6, y0, y0 + 5.6), vmin=0, vmax=0.8, zorder=k)
        ax.add_patch(Rectangle((x0, y0), 5.6, 5.6, fill=False, ec='#333', lw=0.8, zorder=k))
        ax.text(x0 + 5.8, y0 + 0.3, nm, fontsize=10.5, zorder=5)
    ax.set_aspect('equal')
    ax.set_title(_de(lang, '3 Kanäle: 96 × 96 × 3 = 27 648 Zahlen', '3 channels: 96 × 96 × 3 = 27,648 numbers'), fontsize=12)
    fig.tight_layout(w_pad=2)


# ------------------------------------------------------------------ 8.1 MLP vs. CNN: Verbindungen
@_show
def dense_vs_conv_fig(lang='de', figsize=(12, 3.6)):
    fig, ax = _canvas(figsize, 24, 7.4)
    # links: voll verbunden
    for i in range(6):
        for j in range(6):
            ax.add_patch(Rectangle((0.5 + j * 0.55, 1.6 + i * 0.55), 0.5, 0.5, fc=LBLUE, ec='white'))
    for k in range(4):
        _circ(ax, 7.6, 2.2 + k * 1.05, 0.32, BLUE)
        for i in range(0, 6, 1):
            for j in range(0, 6, 2):
                ax.plot([0.75 + j * 0.55, 7.3], [1.85 + i * 0.55, 2.2 + k * 1.05], color=GREY, lw=0.35, alpha=0.6)
    ax.text(4.0, 7.0, _de(lang, 'Voll verbunden (MLP)', 'fully connected (MLP)'), ha='center', fontsize=13, fontweight='bold')
    ax.text(4.0, 0.9, _de(lang, 'jedes Neuron sieht alle Pixel', 'every neuron sees all pixels'), ha='center', fontsize=11)
    ax.text(4.0, 0.25, _de(lang, '224×224×3 → 1000 Neuronen: 150 Mio. Gewichte', '224×224×3 → 1000 neurons: 150 M weights'), ha='center', fontsize=11, color=RED)
    # rechts: Faltung
    x0 = 13.0
    for i in range(6):
        for j in range(6):
            ax.add_patch(Rectangle((x0 + j * 0.55, 1.6 + i * 0.55), 0.5, 0.5, fc=LBLUE, ec='white'))
    for (pi, pj, c) in [(3, 0, ORANGE), (0, 3, GREEN)]:
        ax.add_patch(Rectangle((x0 + pj * 0.55 - 0.02, 1.6 + pi * 0.55 - 0.02), 1.64, 1.64, fill=False, ec=c, lw=2.2))
    for i in range(4):
        for j in range(4):
            ax.add_patch(Rectangle((x0 + 5.6 + j * 0.55, 2.15 + i * 0.55), 0.5, 0.5, fc='#e8e0f3', ec='white'))
    ax.add_patch(Rectangle((x0 + 5.6, 2.15 + 3 * 0.55), 0.5, 0.5, fc=ORANGE)); ax.add_patch(Rectangle((x0 + 5.6 + 3 * 0.55, 2.15), 0.5, 0.5, fc=GREEN))
    _arrow(ax, (x0 + 1.65, 3.9 + 0.4), (x0 + 5.6, 2.15 + 3 * 0.55 + 0.25), color=ORANGE, lw=1.5)
    _arrow(ax, (x0 + 3.3, 2.4), (x0 + 5.6 + 3 * 0.55, 2.4), color=GREEN, lw=1.5)
    ax.text(x0 + 4.4, 7.0, _de(lang, 'Faltung (CNN)', 'convolution (CNN)'), ha='center', fontsize=13, fontweight='bold')
    ax.text(x0 + 4.4, 0.9, _de(lang, 'jedes Neuron sieht nur einen Ausschnitt –\ndieselben 3×3 Gewichte überall', 'every neuron sees only a patch –\nthe same 3×3 weights everywhere'), ha='center', fontsize=11, va='center')
    ax.text(x0 + 4.4, -0.05, _de(lang, '64 Filter 3×3×3: 1 792 Parameter', '64 filters 3×3×3: 1,792 parameters'), ha='center', fontsize=11, color=GREEN)
    ax.set_ylim(-0.4, 7.4)


# ------------------------------------------------------------------ 8.2 Faltung mit Zahlen
@_show
def conv_fig(lang='de', figsize=(12, 3.6)):
    X = np.array([[0, 0, 1, 1, 1], [0, 0, 1, 1, 1], [0, 0, 1, 1, 1], [0, 0, 1, 1, 1], [0, 0, 1, 1, 1]]) * 9
    K = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
    Y = np.array([[sum((X[i:i + 3, j:j + 3] * K).ravel()) for j in range(3)] for i in range(3)])
    fig, ax = _canvas(figsize, 24, 7.6)
    def grid(x0, y0, M, s, hl=None, cmap=None, vmax=None, fs=12):
        n, m = M.shape
        for i in range(n):
            for j in range(m):
                v = M[i, j]; fc = 'white'
                if cmap is not None:
                    fc = cmap(0.5 + v / (2 * vmax))
                ax.add_patch(Rectangle((x0 + j * s, y0 + (n - 1 - i) * s), s, s, fc=fc, ec='#999', lw=0.8))
                ax.text(x0 + j * s + s / 2, y0 + (n - 1 - i) * s + s / 2, str(v), ha='center', va='center', fontsize=fs)
        if hl:
            (i, j, h, w, c) = hl
            ax.add_patch(Rectangle((x0 + j * s, y0 + (n - i - h) * s), w * s, h * s, fill=False, ec=c, lw=3))
    grid(0.3, 0.9, X, 1.1, hl=(0, 0, 3, 3, ORANGE), cmap=plt.cm.Greys, vmax=18)
    ax.text(3.05, 7.0, _de(lang, 'Eingabe (Ausschnitt)', 'input (patch)'), ha='center', fontsize=12)
    ax.text(7.4, 3.6, '$\\ast$', fontsize=26, ha='center', va='center')
    grid(8.6, 2.0, K, 1.1, cmap=plt.cm.RdBu_r, vmax=4)
    ax.text(10.25, 6.0, _de(lang, 'Filter (Kern) 3×3', 'filter (kernel) 3×3'), ha='center', fontsize=12)
    ax.text(10.25, 1.55, _de(lang, 'senkrechte Kanten', 'vertical edges'), ha='center', fontsize=10.5, color='#555')
    ax.text(13.1, 3.6, '=', fontsize=26, ha='center', va='center')
    grid(14.2, 2.0, Y, 1.1, hl=(0, 0, 1, 1, ORANGE), cmap=plt.cm.RdBu_r, vmax=60)
    ax.text(15.85, 6.0, 'Feature Map', ha='center', fontsize=12)
    ax.text(18.3, 5.6, _de(lang, 'Rechnung für das\norange Feld:', 'computation for\nthe orange cell:'), fontsize=11, va='top')
    ax.text(18.3, 4.0, '$0\\cdot(-1)+0\\cdot 0+9\\cdot 1$\n$+\\,0\\cdot(-2)+0\\cdot 0+9\\cdot 2$\n$+\\,0\\cdot(-1)+0\\cdot 0+9\\cdot 1 = 36$', fontsize=11.5, va='top')


# ------------------------------------------------------------------ 8.3 Padding und Stride
@_show
def padstride_fig(lang='de', figsize=(12, 3.4)):
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    cases = [(_de(lang, 'ohne Padding, Stride 1', 'no padding, stride 1'), 0, 1),
             (_de(lang, 'Padding 1, Stride 1', 'padding 1, stride 1'), 1, 1),
             (_de(lang, 'Padding 1, Stride 2', 'padding 1, stride 2'), 1, 2)]
    for ax, (t, p, s) in zip(axs, cases):
        n = 5 + 2 * p; o = (5 + 2 * p - 3) // s + 1
        for i in range(n):
            for j in range(n):
                pad = i < p or j < p or i >= n - p or j >= n - p
                ax.add_patch(Rectangle((j, n - 1 - i), 1, 1, fc='#f3f3f3' if pad else LBLUE, ec='#bbb', ls='--' if pad else '-', lw=0.8))
        for (oi, oj), c in zip([(0, 0), (0, 1)], [ORANGE, GREEN]):
            ax.add_patch(Rectangle((oj * s, n - 3 - oi * s), 3, 3, fill=False, ec=c, lw=2.5))
        ax.set_xlim(-0.3, n + 0.3); ax.set_ylim(-0.3, n + 0.3); ax.set_aspect('equal'); ax.axis('off')
        ax.set_title(f'{t}\n5×5 → {o}×{o}', fontsize=12)
    fig.tight_layout(w_pad=3)


# ------------------------------------------------------------------ 8.3 Kanäle und viele Filter
def _cube(ax, x, y, w, h, d, color, label=None, alpha=0.9, fs=10):
    dx, dy = 0.45 * d, 0.35 * d
    ax.add_patch(Polygon([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], fc=color, ec='#333', lw=0.8, alpha=alpha))
    ax.add_patch(Polygon([(x, y + h), (x + w, y + h), (x + w + dx, y + h + dy), (x + dx, y + h + dy)], fc=color, ec='#333', lw=0.8, alpha=alpha * 0.75))
    ax.add_patch(Polygon([(x + w, y), (x + w + dx, y + dy), (x + w + dx, y + h + dy), (x + w, y + h)], fc=color, ec='#333', lw=0.8, alpha=alpha * 0.6))
    if label:
        ax.text(x + (w + dx) / 2, y - 0.25, label, ha='center', va='top', fontsize=fs)


@_show
def channels_fig(lang='de', figsize=(12, 3.7)):
    fig, ax = _canvas(figsize, 24, 7.4)
    _cube(ax, 0.4, 1.4, 3.6, 3.6, 1.2, LBLUE, _de(lang, 'Eingabe 32×32×3\n(RGB)', 'input 32×32×3\n(RGB)'))
    _cube(ax, 6.0, 3.0, 1.0, 1.0, 1.2, ORANGE, _de(lang, 'Filter 3×3×3\n(27 Gewichte + Bias)', 'filter 3×3×3\n(27 weights + bias)'))
    _arrow(ax, (4.8, 3.3), (5.8, 3.4))
    _arrow(ax, (7.7, 3.6), (9.2, 3.6))
    _cube(ax, 9.4, 1.6, 3.2, 3.2, 0.12, ORANGE, _de(lang, '1 Feature Map\n32×32×1', '1 feature map\n32×32×1'))
    ax.text(14.6, 3.4, _de(lang, '64 Filter\n→', '64 filters\n→'), ha='center', va='center', fontsize=13)
    colors = plt.cm.viridis(np.linspace(0.1, 0.9, 8))
    for k in range(8):
        _cube(ax, 16.0 + k * 0.28, 1.4 + k * 0.2, 3.2, 3.2, 0.12, colors[k], alpha=0.95)
    ax.text(18.7, 0.95, _de(lang, 'Ausgabe 32×32×64\n(64 Feature Maps)', 'output 32×32×64\n(64 feature maps)'), ha='center', va='top', fontsize=10)
    ax.text(12.0, 7.0, _de(lang, 'Ein Filter reicht durch alle Eingabekanäle – jeder Filter erzeugt eine Feature Map',
                         'a filter reaches through all input channels – every filter produces one feature map'), ha='center', fontsize=12)
    ax.set_ylim(-0.6, 7.4)


# ------------------------------------------------------------------ 8.4 Klassische Filter vs. gelernte Filter
@_show
def filters_fig(lang='de', figsize=(12, 3.7)):
    img, *_ = field(128); g = gray(img)
    ks = [(_de(lang, 'Original', 'original'), None),
          (_de(lang, 'Weichzeichner', 'blur'), np.ones((5, 5)) / 25),
          ('Sobel x', np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])),
          ('Sobel y', np.array([[-1, -2, -1], [0, 0, 0], [1, 2, 1]])),
          ('Laplace', np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]]))]
    fig = plt.figure(figsize=figsize)
    gs = fig.add_gridspec(2, 9, width_ratios=[1, 1, 1, 1, 1, 0.25, 0.55, 0.55, 0.55], hspace=0.15, wspace=0.12)
    for k, (t, K) in enumerate(ks):
        ax = fig.add_subplot(gs[:, k])
        out = g if K is None else convolve(gaussian_filter(g, 1.0), K, mode='nearest')
        ax.imshow(out, cmap='gray' if K is None or k == 1 else 'RdBu_r', vmin=None if K is None or k == 1 else -np.abs(out).max(), vmax=None if K is None or k == 1 else np.abs(out).max())
        ax.set_xticks([]); ax.set_yticks([]); ax.set_title(t, fontsize=11.5)
    # Gabor-ähnliche Filter (schematisch)
    yy, xx = np.mgrid[-5:6, -5:6]
    for k in range(6):
        ax = fig.add_subplot(gs[k // 3, 6 + k % 3])
        th = k * np.pi / 6 + 0.3; f = 0.18 + 0.06 * (k % 2)
        gab = np.exp(-(xx ** 2 + yy ** 2) / 12) * np.cos(2 * np.pi * f * (xx * np.cos(th) + yy * np.sin(th)) + k)
        ax.imshow(gab, cmap='RdBu_r'); ax.set_xticks([]); ax.set_yticks([])
        if k == 1:
            ax.set_title(_de(lang, 'typische gelernte\nFilter (schematisch)', 'typical learned\nfilters (schematic)'), fontsize=10.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.84, bottom=0.03)


# ------------------------------------------------------------------ 8.5 Pooling
@_show
def pool_fig(lang='de', figsize=(11, 3.3)):
    X = np.array([[1, 3, 2, 1], [4, 6, 1, 0], [3, 1, 8, 2], [0, 2, 5, 7]])
    fig, ax = _canvas(figsize, 22, 6.6)
    cols = [[ORANGE, ORANGE, BLUE, BLUE], [ORANGE, ORANGE, BLUE, BLUE], [GREEN, GREEN, PURPLE, PURPLE], [GREEN, GREEN, PURPLE, PURPLE]]
    for i in range(4):
        for j in range(4):
            ax.add_patch(Rectangle((0.5 + j * 1.2, 0.6 + (3 - i) * 1.2), 1.2, 1.2, fc=cols[i][j], alpha=0.3, ec='#777'))
            ax.text(0.5 + j * 1.2 + 0.6, 0.6 + (3 - i) * 1.2 + 0.6, X[i, j], ha='center', va='center', fontsize=14)
    ax.text(2.9, 6.1, _de(lang, 'Feature Map 4×4', 'feature map 4×4'), ha='center', fontsize=12)
    for x0, t, f in [(8.0, _de(lang, 'Max-Pooling 2×2', 'max pooling 2×2'), np.max), (15.5, _de(lang, 'Average-Pooling 2×2', 'average pooling 2×2'), np.mean)]:
        _arrow(ax, (x0 - 1.6, 3.0), (x0 - 0.3, 3.0))
        for i in range(2):
            for j in range(2):
                v = f(X[2 * i:2 * i + 2, 2 * j:2 * j + 2])
                ax.add_patch(Rectangle((x0 + j * 1.5, 1.5 + (1 - i) * 1.5), 1.5, 1.5, fc=[[ORANGE, BLUE], [GREEN, PURPLE]][i][j], alpha=0.45, ec='#777'))
                ax.text(x0 + j * 1.5 + 0.75, 1.5 + (1 - i) * 1.5 + 0.75, f'{v:g}'.replace('.', ',' if lang == 'de' else '.'), ha='center', va='center', fontsize=15, fontweight='bold')
        ax.text(x0 + 1.5, 5.3, t, ha='center', fontsize=12)
    ax.set_ylim(-0.5, 6.6)
    ax.text(11.75, -0.3, _de(lang, 'halbe Breite und Höhe · keine Gewichte · kleine Verschiebungen ändern wenig',
                         'half width and height · no weights · small shifts change little'), ha='center', va='center', fontsize=11, color='#444')


# ------------------------------------------------------------------ 8.5 Rezeptives Feld und Merkmalshierarchie
@_show
def hierarchy_fig(lang='de', figsize=(12, 3.6)):
    fig, ax = _canvas(figsize, 24, 7.2)
    sizes = [(9, 0.32, LBLUE), (7, 0.42, '#d9ecd0'), (5, 0.55, '#fde2c8'), (3, 0.75, '#e8dcf2')]
    xs = [0.5, 5.4, 10.4, 15.6]
    labs = _de(lang, ['Bild', 'Schicht 1:\nKanten', 'Schicht 2:\nTexturen, Blattränder', 'Schicht 3:\nBlätter, Pflanzenteile'],
               ['image', 'layer 1:\nedges', 'layer 2:\ntextures, leaf edges', 'layer 3:\nleaves, plant parts'])
    rf = [None, 3, 5, 7]
    for k, ((n, s, c), x0) in enumerate(zip(sizes, xs)):
        y0 = 3.6 - n * s / 2
        for i in range(n):
            for j in range(n):
                ax.add_patch(Rectangle((x0 + j * s, y0 + i * s), s, s, fc=c, ec='white', lw=0.6))
        ax.text(x0 + n * s / 2, 6.4, labs[k], ha='center', va='center', fontsize=11)
        if k:
            ax.text(x0 + n * s / 2, 0.5, _de(lang, f'sieht {rf[k]}×{rf[k]} Pixel', f'sees {rf[k]}×{rf[k]} pixels'), ha='center', fontsize=10.5, color=RED)
    # Hervorhebung: ein Neuron und sein Einzugsbereich
    ax.add_patch(Rectangle((xs[0] + 1 * 0.32, 3.6 - 9 * 0.32 / 2 + 1 * 0.32), 7 * 0.32, 7 * 0.32, fill=False, ec=RED, lw=2))
    ax.add_patch(Rectangle((xs[1] + 1 * 0.42, 3.6 - 7 * 0.42 / 2 + 1 * 0.42), 5 * 0.42, 5 * 0.42, fill=False, ec=RED, lw=2))
    ax.add_patch(Rectangle((xs[2] + 1 * 0.55, 3.6 - 5 * 0.55 / 2 + 1 * 0.55), 3 * 0.55, 3 * 0.55, fill=False, ec=RED, lw=2))
    ax.add_patch(Rectangle((xs[3] + 1 * 0.75, 3.6 - 3 * 0.75 / 2 + 1 * 0.75), 0.75, 0.75, fc=RED, ec=RED))
    for a, b in [(xs[0] + 3.0, xs[1] - 0.3), (xs[1] + 3.1, xs[2] - 0.3), (xs[2] + 2.9, xs[3] - 0.3)]:
        _arrow(ax, (a, 3.6), (b, 3.6))
    ax.text(21.0, 3.9, _de(lang, 'mit jeder Schicht\nwächst das\nrezeptive Feld –\nPooling verdoppelt\nes zusätzlich', 'with every layer\nthe receptive\nfield grows –\npooling doubles\nit in addition'), fontsize=11, va='center')


# ------------------------------------------------------------------ 8.6 Architektur eines CNN
@_show
def arch_fig(lang='de', figsize=(12, 3.8)):
    img, *_ = field(96)
    fig, ax = _canvas(figsize, 24, 7.6)
    ax.imshow(img, extent=(0.2, 3.2, 2.0, 5.0))
    ax.text(1.7, 1.6, _de(lang, '96×96×3', '96×96×3'), ha='center', va='top', fontsize=10)
    blocks = [(4.0, 2.8, 2.8, 0.5, ORANGE, 'Conv+ReLU\n96×96×16'), (5.9, 2.4, 2.4, 0.5, BLUE, 'Pool\n48×48×16'),
              (7.6, 2.4, 2.4, 0.9, ORANGE, 'Conv+ReLU\n48×48×32'), (9.8, 1.8, 1.8, 0.9, BLUE, 'Pool\n24×24×32'),
              (11.6, 1.8, 1.8, 1.4, ORANGE, 'Conv+ReLU\n24×24×64'), (14.0, 1.2, 1.2, 1.4, BLUE, 'Pool\n12×12×64')]
    for x, w, h, d, c, t in blocks:
        _cube(ax, x, 3.5 - h / 2, w * 0.35, h, d, c, t, fs=9)
    _arrow(ax, (16.6, 3.6), (17.4, 3.6))
    _box(ax, 17.5, 2.9, 1.7, 1.4, _de(lang, 'GAP\n64', 'GAP\n64'), GREY, fs=10)
    _arrow(ax, (19.25, 3.6), (19.9, 3.6))
    probs = _de(lang, [('Mais', 0.08), ('Unkraut', 0.87), ('Boden', 0.05)], [('maize', 0.08), ('weed', 0.87), ('soil', 0.05)])
    for k, (nm, p) in enumerate(probs):
        y = 4.6 - k * 1.0
        ax.add_patch(Rectangle((20.0, y - 0.3), 3.0 * p, 0.5, fc=PURPLE, alpha=0.75))
        ax.text(20.0, y + 0.35, f'{nm} {int(round(p * 100))} %', fontsize=10)
    ax.text(21.5, 1.2, 'Softmax', ha='center', fontsize=10.5, color=PURPLE)
    ax.annotate('', xy=(16.3, 6.4), xytext=(4.0, 6.4), arrowprops=dict(arrowstyle='<->', color=ORANGE, lw=1.5))
    ax.text(10.1, 6.75, _de(lang, 'Merkmale lernen (Feature Extraction)', 'learn features (feature extraction)'), ha='center', fontsize=11.5, color=ORANGE)
    ax.annotate('', xy=(23.2, 6.4), xytext=(17.5, 6.4), arrowprops=dict(arrowstyle='<->', color=PURPLE, lw=1.5))
    ax.text(20.35, 6.75, _de(lang, 'Merkmale nutzen', 'use features'), ha='center', fontsize=11.5, color=PURPLE)
    ax.set_ylim(0.2, 7.4)


# ------------------------------------------------------------------ 8.7 Data Augmentation
@_show
def aug_fig(lang='de', figsize=(12, 2.9)):
    img, *_ = field(96)
    rng = np.random.default_rng(2)
    vs = [(_de(lang, 'Original', 'original'), img),
          (_de(lang, 'gespiegelt', 'flipped'), img[:, ::-1]),
          (_de(lang, 'gedreht', 'rotated'), np.clip(ndrotate(img, 30, reshape=False, mode='reflect'), 0, 1)),
          (_de(lang, 'Ausschnitt', 'crop'), ndzoom(img[20:76, 10:66], (96 / 56, 96 / 56, 1), order=1)[:96, :96]),
          (_de(lang, 'heller', 'brighter'), np.clip(img * 1.45 + 0.05, 0, 1)),
          (_de(lang, 'Schatten', 'shadow'), np.clip(img * np.linspace(0.35, 1.1, 96)[None, :, None], 0, 1)),
          (_de(lang, 'unscharf + Rauschen', 'blur + noise'), np.clip(gaussian_filter(img, (1.3, 1.3, 0)) + rng.normal(0, 0.05, img.shape), 0, 1))]
    fig, axs = plt.subplots(1, len(vs), figsize=figsize)
    for ax, (t, im) in zip(axs, vs):
        ax.imshow(im); ax.set_xticks([]); ax.set_yticks([]); ax.set_title(t, fontsize=11)
    fig.tight_layout(w_pad=0.6)


# ------------------------------------------------------------------ 8.8 ImageNet-Fehlerraten
@_show
def imagenet_fig(lang='de', figsize=(11, 3.4)):
    data = [('2010', 28.2, 'NEC'), ('2011', 25.8, 'XRCE'), ('2012', 15.3, 'AlexNet'), ('2013', 11.7, 'ZFNet'),
            ('2014', 6.7, 'GoogLeNet'), ('2015', 3.6, 'ResNet')]
    fig, ax = plt.subplots(figsize=figsize)
    cols = [GREY, GREY, ORANGE, BLUE, BLUE, GREEN]
    ax.bar(range(6), [d[1] for d in data], color=cols, width=0.62)
    for i, (y, v, n) in enumerate(data):
        ax.text(i, v + 0.6, f'{v:g} %'.replace('.', ',' if lang == 'de' else '.'), ha='center', fontsize=11)
        ax.text(i, -2.6, n, ha='center', fontsize=10.5, color='#333')
    ax.axhline(5.1, color=RED, ls='--', lw=1.4)
    ax.text(5.45, 29.5, _de(lang, '- - Mensch (Schätzung) ≈ 5 %', '- - human (estimate) ≈ 5 %'), ha='right', color=RED, fontsize=10.5)
    ax.set_xticks(range(6)); ax.set_xticklabels([d[0] for d in data]); ax.tick_params(axis='x', pad=18)
    ax.set_ylabel(_de(lang, 'Top-5-Fehler (%)', 'top-5 error (%)')); ax.set_ylim(0, 33)
    ax.text(0.5, 30.5, _de(lang, 'klassische Merkmale', 'hand-crafted features'), ha='center', fontsize=10.5, color=GREY)
    ax.text(3.0, 20, 'CNN', ha='center', fontsize=12, color=ORANGE, fontweight='bold')
    fig.tight_layout()


# ------------------------------------------------------------------ 8.8 Residualblock
@_show
def resblock_fig(lang='de', figsize=(11, 2.8)):
    fig, ax = _canvas(figsize, 22, 5.6)
    _box(ax, 0.3, 1.6, 1.6, 1.3, '$x$', GREY, fs=14)
    for x, t, c in [(3.0, 'Conv 3×3', ORANGE), (6.4, 'ReLU', BLUE), (9.4, 'Conv 3×3', ORANGE)]:
        _box(ax, x, 1.6, 2.6, 1.3, t, c, fs=12)
    for a, b in [(1.95, 2.95), (5.65, 6.35), (9.05, 9.35), (12.05, 13.0)]:
        _arrow(ax, (a, 2.25), (b, 2.25))
    _circ(ax, 13.5, 2.25, 0.45, '#555', '+', fs=16)
    ax.add_patch(FancyArrowPatch((1.1, 2.95), (13.5, 2.72), connectionstyle='bar,fraction=-0.12', arrowstyle='-|>', mutation_scale=14, color=GREEN, lw=2))
    ax.text(7.3, 4.85, _de(lang, 'Abkürzung: $x$ wird unverändert addiert', 'shortcut: $x$ is added unchanged'), ha='center', color=GREEN, fontsize=12)
    _arrow(ax, (14.0, 2.25), (15.0, 2.25))
    _box(ax, 15.1, 1.6, 2.2, 1.3, 'ReLU', BLUE, fs=12)
    _arrow(ax, (17.35, 2.25), (18.2, 2.25))
    ax.text(18.3, 2.25, '$F(x) + x$', fontsize=15, va='center')
    ax.text(7.3, 0.7, _de(lang, 'der Block muss nur die Änderung $F(x)$ lernen', 'the block only has to learn the change $F(x)$'), ha='center', fontsize=11.5, color='#444')


# ------------------------------------------------------------------ 8.9 Transfer Learning
@_show
def transfer_fig(lang='de', figsize=(12, 3.5)):
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw=dict(width_ratios=[1.35, 1]))
    ax = axs[0]; ax.axis('off'); ax.set_xlim(0, 14); ax.set_ylim(0, 7)
    _box(ax, 0.2, 4.3, 9.0, 1.9, _de(lang, 'vortrainiertes Netz, z. B. ResNet\n(ImageNet: 1,2 Mio. Bilder, 1000 Klassen)',
                                     'pre-trained network, e.g. ResNet\n(ImageNet: 1.2 M images, 1000 classes)'), GREY, fs=10.5)
    _box(ax, 9.6, 4.3, 3.6, 1.9, _de(lang, 'Kopf: 1000\nKlassen', 'head: 1000\nclasses'), '#bbb', fs=10.5)
    _arrow(ax, (4.7, 4.25), (4.7, 3.25), color='#444')
    _box(ax, 0.2, 1.3, 9.0, 1.9, _de(lang, 'dieselben Gewichte:\neingefroren oder leicht nachtrainiert', 'same weights:\nfrozen or slightly fine-tuned'), BLUE, fs=10.5)
    _box(ax, 9.6, 1.3, 3.6, 1.9, _de(lang, 'neuer Kopf:\nMais / Unkraut', 'new head:\nmaize / weed'), ORANGE, fs=10.5)
    ax.text(0.2, 0.5, _de(lang, 'nur der neue Kopf (und evtl. die letzten Schichten)\nlernt mit den eigenen Bildern',
                          'only the new head (and maybe the last layers)\nlearns from your own images'), fontsize=10.5, color='#444', va='center')
    ax = axs[1]
    n = np.array([50, 100, 200, 500, 1000, 2000, 5000])
    ax.semilogx(n, 100 - 45 * np.exp(-n / 900) - 8, 'o-', color=GREY, lw=2, label=_de(lang, 'von Grund auf', 'from scratch'))
    ax.semilogx(n, 100 - 14 * np.exp(-n / 600) - 4, 'o-', color=ORANGE, lw=2, label='Transfer Learning')
    ax.set_xlabel(_de(lang, 'eigene Trainingsbilder', 'own training images')); ax.set_ylabel(_de(lang, 'Genauigkeit (%)', 'accuracy (%)'))
    ax.set_ylim(45, 100); ax.legend(frameon=False, fontsize=10.5, loc='lower right')
    ax.text(0.03, 0.92, _de(lang, 'schematisch', 'schematic'), transform=ax.transAxes, fontsize=9.5, color='#888')
    fig.tight_layout(w_pad=2)


# ------------------------------------------------------------------ 8.10 Wohin schaut das Netz? (Grad-CAM, schematisch)
@_show
def cam_fig(lang='de', figsize=(12, 3.5)):
    img, objs, lab, inst = field(128)
    n = 128; yy, xx = np.mgrid[0:n, 0:n] / n
    h1 = np.exp(-((xx - 0.80) ** 2 + (yy - 0.62) ** 2) / 0.012) + 0.6 * np.exp(-((xx - 0.72) ** 2 + (yy - 0.22) ** 2) / 0.008)
    img2 = img.copy(); img2[104:122, 6:40] = [0.95, 0.95, 0.95]
    h2 = np.exp(-((xx - 0.18) ** 2 + (yy - 0.88) ** 2) / 0.01)
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    for ax, im, t in [(axs[0], img, _de(lang, 'Bild', 'image')), (axs[2], img2, _de(lang, 'Bild mit Etikett', 'image with label tag'))]:
        ax.imshow(im); ax.set_title(t, fontsize=11.5)
    def over(h):
        h = h / h.max(); rgba = plt.cm.jet(h); rgba[..., 3] = np.clip(h * 0.85, 0, 0.75); return rgba
    axs[1].imshow(img); axs[1].imshow(over(h1)); axs[1].set_title(_de(lang, '„Unkraut“: schaut auf Unkraut (gut)', '“weed”: looks at the weeds (good)'), fontsize=11.5, color=GREEN)
    axs[3].imshow(img2); axs[3].imshow(over(h2)); axs[3].set_title(_de(lang, '„Unkraut“: schaut aufs Etikett (falsch)', '“weed”: looks at the tag (wrong)'), fontsize=11.5, color=RED)
    axs[2].text(23, 116, 'Versuch 7' if lang == 'de' else 'trial 7', fontsize=8, va='center')
    axs[3].text(23, 116, 'Versuch 7' if lang == 'de' else 'trial 7', fontsize=8, va='center')
    for ax in axs:
        ax.set_xticks([]); ax.set_yticks([])
    fig.text(0.99, 0.02, _de(lang, 'schematisch', 'schematic'), ha='right', fontsize=9.5, color='#888')
    fig.tight_layout(w_pad=1)


# ------------------------------------------------------------------ 8.11 Adversarial Attack (FGSM, schematisch)
@_show
def adv_fig(lang='de', figsize=(12, 3.3)):
    img, *_ = field(96, seed=4)
    rng = np.random.default_rng(1)
    noise = np.sign(gaussian_filter(rng.normal(0, 1, img.shape), (1, 1, 0)))
    fig = plt.figure(figsize=figsize)
    gs = fig.add_gridspec(1, 7, width_ratios=[1, 0.18, 1, 0.18, 1, 0.12, 1.3])
    ax = fig.add_subplot(gs[0]); ax.imshow(img); ax.set_title(_de(lang, 'Original', 'original'), fontsize=11.5)
    ax = fig.add_subplot(gs[1]); ax.axis('off'); ax.text(0.5, 0.5, '+ 0,01 ·' if lang == 'de' else '+ 0.01 ·', ha='center', va='center', fontsize=13)
    ax = fig.add_subplot(gs[2]); ax.imshow((noise + 1) / 2); ax.set_title(_de(lang, 'Störung $\\mathrm{sign}(\\nabla_x L)$', 'perturbation $\\mathrm{sign}(\\nabla_x L)$'), fontsize=11.5)
    ax = fig.add_subplot(gs[3]); ax.axis('off'); ax.text(0.5, 0.5, '=', ha='center', va='center', fontsize=18)
    ax = fig.add_subplot(gs[4]); ax.imshow(np.clip(img + 0.01 * noise, 0, 1)); ax.set_title(_de(lang, 'sieht gleich aus', 'looks the same'), fontsize=11.5)
    for a in fig.axes:
        a.set_xticks([]); a.set_yticks([])
    ax = fig.add_subplot(gs[6])
    cls = _de(lang, ['Unkraut', 'Mais', 'Boden'], ['weed', 'maize', 'soil'])
    ax.barh([0.2, 1.2, 2.2], [0.92, 0.06, 0.02], height=0.35, color=GREEN, label=_de(lang, 'vorher', 'before'))
    ax.barh([-0.2, 0.8, 1.8], [0.11, 0.86, 0.03], height=0.35, color=RED, label=_de(lang, 'nachher', 'after'))
    ax.set_yticks([0, 1, 2]); ax.set_yticklabels(cls); ax.invert_yaxis(); ax.set_xlim(0, 1)
    ax.set_xlabel(_de(lang, 'Wahrscheinlichkeit', 'probability')); ax.legend(frameon=False, fontsize=10, loc='lower right')
    ax.text(1.0, -0.62, _de(lang, 'schematisch', 'schematic'), ha='right', fontsize=9.5, color='#888')
    fig.subplots_adjust(left=0.01, right=0.98, bottom=0.2, top=0.86)


# ------------------------------------------------------------------ 8.12 Vier Aufgaben auf einem Bild
@_show
def tasks_fig(lang='de', figsize=(12, 3.5)):
    img, objs, lab, inst = field(128)
    n = 128
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    axs[0].imshow(img); axs[0].set_title(_de(lang, 'Klassifikation', 'classification'), fontsize=12)
    axs[0].text(64, 118, _de(lang, '„Unkraut vorhanden“', '“weeds present”'), ha='center', fontsize=10.5, color='white', fontweight='bold',
                bbox=dict(fc='#000', alpha=0.5, ec='none'))
    axs[1].imshow(img); axs[1].set_title(_de(lang, 'Objekterkennung', 'object detection'), fontsize=12)
    for t, cx, cy, r in objs:
        c = GREEN if t == 'mais' else RED
        axs[1].add_patch(Rectangle(((cx - r) * n, (cy - r) * n), 2 * r * n, 2 * r * n, fill=False, ec=c, lw=2))
        axs[1].text((cx - r) * n, (cy - r) * n - 2, _de(lang, t.capitalize(), {'mais': 'maize', 'unkraut': 'weed'}[t]), color=c, fontsize=8.5, fontweight='bold')
    sem = np.zeros((n, n, 3)) + [0.55, 0.42, 0.3]; sem[lab == 1] = [0.1, 0.6, 0.2]; sem[lab == 2] = [0.85, 0.15, 0.15]
    axs[2].imshow(sem); axs[2].set_title(_de(lang, 'Semantische Segmentierung', 'semantic segmentation'), fontsize=12)
    cols = plt.cm.tab10(np.arange(10)); ins = np.zeros((n, n, 3)) + [0.55, 0.42, 0.3]
    for k in range(1, inst.max() + 1):
        ins[inst == k] = cols[k][:3]
    axs[3].imshow(ins); axs[3].set_title(_de(lang, 'Instanzsegmentierung', 'instance segmentation'), fontsize=12)
    for ax in axs:
        ax.set_xticks([]); ax.set_yticks([])
    fig.tight_layout(w_pad=1)


# ------------------------------------------------------------------ 8.12 YOLO: Gitter, Boxen, NMS
@_show
def yolo_fig(lang='de', figsize=(12, 3.6)):
    img, objs, lab, inst = field(128)
    n = 128; rng = np.random.default_rng(3)
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    axs[0].imshow(img)
    for k in range(1, 8):
        axs[0].axhline(k * n / 8, color='white', lw=0.7); axs[0].axvline(k * n / 8, color='white', lw=0.7)
    axs[0].set_title(_de(lang, '1. Gitter: jede Zelle sagt Boxen voraus', '1. grid: every cell predicts boxes'), fontsize=11)
    axs[1].imshow(img)
    for t, cx, cy, r in objs:
        c = GREEN if t == 'mais' else RED
        for _ in range(4):
            d = rng.normal(0, 0.025, 3)
            axs[1].add_patch(Rectangle(((cx - r + d[0]) * n, (cy - r + d[1]) * n), 2 * (r + d[2]) * n, 2 * (r + d[2]) * n, fill=False, ec=c, lw=1.0, alpha=0.8))
    axs[1].set_title(_de(lang, '2. viele überlappende Kandidaten', '2. many overlapping candidates'), fontsize=11)
    axs[2].imshow(img)
    for t, cx, cy, r in objs:
        c = GREEN if t == 'mais' else RED
        axs[2].add_patch(Rectangle(((cx - r) * n, (cy - r) * n), 2 * r * n, 2 * r * n, fill=False, ec=c, lw=2.2))
        axs[2].text((cx - r) * n, (cy - r) * n - 2, f'{rng.uniform(0.82, 0.97):.2f}'.replace('.', ',' if lang == 'de' else '.'), color=c, fontsize=8.5, fontweight='bold')
    axs[2].set_title(_de(lang, '3. Non-Maximum Suppression', '3. non-maximum suppression'), fontsize=11)
    for ax in axs:
        ax.set_xticks([]); ax.set_yticks([])
    fig.tight_layout(w_pad=1)


# ------------------------------------------------------------------ 8.12 U-Net
@_show
def unet_fig(lang='de', figsize=(12, 3.7)):
    img, objs, lab, inst = field(96)
    fig, ax = _canvas(figsize, 24, 7.4)
    ax.imshow(img, extent=(0.2, 3.0, 2.3, 5.1))
    sem = np.zeros((96, 96, 3)) + [0.55, 0.42, 0.3]; sem[lab == 1] = [0.1, 0.6, 0.2]; sem[lab == 2] = [0.85, 0.15, 0.15]
    ax.imshow(sem, extent=(21.0, 23.8, 2.3, 5.1))
    enc = [(4.0, 6.0, 2.6), (6.2, 4.6, 1.8), (8.2, 3.4, 1.2)]
    dec = [(16.8, 6.0, 2.6), (14.6, 4.6, 1.8), (12.6, 3.4, 1.2)]
    for (x, ytop, h), (x2, _, _) in zip(enc, dec):
        _box(ax, x, ytop - h, 1.2, h, '', ORANGE, fs=9)
        _box(ax, x2, ytop - h, 1.2, h, '', BLUE, fs=9)
        _arrow(ax, (x + 1.3, ytop - h / 2), (x2 - 0.1, ytop - h / 2), color=GREEN, lw=1.6)
    _box(ax, 10.4, 1.2, 1.2, 1.0, '', PURPLE)
    for a, b in [((5.25, 3.4), (6.15, 3.0)), ((7.45, 2.4), (8.15, 2.2)), ((9.45, 2.0), (10.35, 1.8)),
                 ((11.65, 1.8), (12.55, 2.1)), ((13.85, 2.3), (14.55, 2.7)), ((15.85, 3.1), (16.75, 3.4))]:
        _arrow(ax, a, b, ms=10)
    _arrow(ax, (3.05, 3.7), (3.95, 3.7)); _arrow(ax, (18.05, 3.7), (20.9, 3.7))
    ax.text(6.4, 6.6, _de(lang, 'Encoder: verkleinern, Merkmale', 'encoder: shrink, features'), ha='center', fontsize=11.5, color=ORANGE)
    ax.text(15.0, 6.6, _de(lang, 'Decoder: vergrößern, Maske', 'decoder: enlarge, mask'), ha='center', fontsize=11.5, color=BLUE)
    ax.text(10.7, 4.55, _de(lang, 'Skip-Verbindungen:\nfeine Details', 'skip connections:\nfine details'), ha='center', fontsize=10.5, color=GREEN)
    ax.text(22.4, 1.9, _de(lang, 'Klasse je Pixel', 'class per pixel'), ha='center', va='top', fontsize=10.5)
    ax.set_ylim(0.6, 7.2)
