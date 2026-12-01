# -*- coding: utf-8 -*-
"""Zeichenfunktionen für Neuronale-Netz-Abbildungen (Perceptron, Netze, Plots).

Alle Abbildungen sind Code -> eigene Werke, in jeder Sprache erzeugbar (Parameter lang).
"""
import numpy as np
import matplotlib.pyplot as plt
import functools
from matplotlib.patches import Circle, FancyArrowPatch

plt.rcParams.update({
    'font.family': 'sans-serif', 'font.sans-serif': ['Arial', 'Liberation Sans', 'DejaVu Sans'],
    'font.size': 14, 'svg.fonttype': 'path', 'mathtext.fontset': 'cm',
    'axes.spines.top': False, 'axes.spines.right': False,
})

C_IN, C_SUM, C_ACT, C_OUT, C_BIAS = '#5B8DEF', '#F5B800', '#7DC242', '#F4A6D7', '#C00000'
BLUE, RED, GREY = '#2F6FDF', '#D62728', '#666666'

T = {
    'de': dict(inp='Input', w='Gewichte', s='Summe', nl='Nichtlinearität', out='Output', bias='Bias',
               hid='Hidden Layer', il='Input Layer', ol='Output Layer',
               nob='Ohne Bias: nur Skalarprodukt', wb='Mit Bias: zusätzliche Verschiebung'),
    'en': dict(inp='Input', w='Weights', s='Sum', nl='Non-linearity', out='Output', bias='Bias',
               hid='Hidden layer', il='Input layer', ol='Output layer',
               nob='Without bias: dot product only', wb='With bias: additional shift'),
}


def _show(f):
    """Abbildung anzeigen statt zurückgeben (verhindert Doppelanzeige in Quarto/Jupyter)."""
    @functools.wraps(f)
    def w(*a, **k):
        f(*a, **k); plt.show()
    return w


def _node(ax, xy, color, label, r=0.32, fs=17, ec='#333'):
    ax.add_patch(Circle(xy, r, facecolor=color, edgecolor=ec, lw=1.3, zorder=3))
    ax.text(*xy, label, ha='center', va='center', fontsize=fs, zorder=4)


def _arrow(ax, a, b, color='k', lw=1.4, r=0.32):
    a, b = np.array(a, float), np.array(b, float)
    d = (b - a) / np.linalg.norm(b - a)
    ax.add_patch(FancyArrowPatch(a + d * r, b - d * r, arrowstyle='-|>', mutation_scale=14, color=color, lw=lw, zorder=2))


@_show
def perceptron(weights=('$w_1$', '$w_2$', '$w_m$'), inputs=('$x_1$', '$x_2$', '$x_m$'), bias='$w_0$',
               labels=False, lang='de', figsize=(7.2, 3.6), y_hat=r'$\hat{y}$'):
    t = T[lang]
    fig, ax = plt.subplots(figsize=figsize)
    ys = np.linspace(1.6, -1.6, len(inputs))
    s, a, o = (3.2, 0), (4.8, 0), (6.4, 0)
    for y, lab, w in zip(ys, inputs, weights):
        _node(ax, (0.6, y), C_IN, lab)
        _arrow(ax, (0.6, y), s)
        # Gewicht neben (nicht auf) den Pfeil: Punkt bei 40 % der Strecke, senkrecht nach oben versetzt
        p0, p1 = np.array([0.6, y]), np.array(s, float)
        d = (p1 - p0) / np.linalg.norm(p1 - p0); n = np.array([-d[1], d[0]])
        if n[1] < 0: n = -n
        p = p0 + 0.42 * (p1 - p0) + 0.44 * n
        ax.text(*p, w, fontsize=17, ha='center', va='center', bbox=dict(fc='white', ec='none', pad=0.5), zorder=5)
    if bias:
        _node(ax, (3.2, 2.1), C_BIAS, '1', fs=15)
        _arrow(ax, (3.2, 2.1), s, color=C_BIAS)
        ax.text(3.45, 1.05, bias, fontsize=17, bbox=dict(fc='white', ec='none', pad=0.5), zorder=5)
    _node(ax, s, C_SUM, r'$\Sigma$', fs=17)
    _node(ax, a, C_ACT, r'$\int$', fs=17)
    _node(ax, o, C_OUT, y_hat)
    _arrow(ax, s, a, color='#E0A800'); _arrow(ax, a, o, color=C_ACT)
    if labels:
        for x, lab in ((0.6, t['inp']), (1.85, t['w']), (3.2, t['s']), (4.8, t['nl']), (6.4, t['out'])):
            ax.text(x, -2.45, lab, ha='center', fontsize=12)
    ax.set_xlim(0, 7); ax.set_ylim(-2.7, 2.6); ax.set_aspect('equal'); ax.axis('off')
    return fig


@_show
def network(layers=(3, 2), in_labels=None, out_labels=None, colors=None, outputs=None, figsize=(6, 4), lw=1.2, r=0.28,
            layer_names=None, edge_color='k'):
    fig, ax = plt.subplots(figsize=figsize)
    xs = np.linspace(0.5, 0.5 + 2.2 * (len(layers) - 1), len(layers))
    pos = []
    for li, (x, n) in enumerate(zip(xs, layers)):
        ys = np.linspace((n - 1) * 0.8, -(n - 1) * 0.8, n)
        pos.append([(x, y) for y in ys])
    for l in range(len(layers) - 1):
        for a in pos[l]:
            for b in pos[l + 1]:
                _arrow(ax, a, b, color=edge_color, lw=lw, r=r)
    for li, P in enumerate(pos):
        for k, p in enumerate(P):
            lab = ''
            if li == 0 and in_labels: lab = in_labels[k]
            if li == len(pos) - 1 and out_labels: lab = out_labels[k]
            col = (colors or [C_IN] * len(layers))[li]
            _node(ax, p, col, lab, r=r, fs=15)
    if outputs:
        for (x, y), lab in zip(pos[-1], outputs):
            _arrow(ax, (x, y), (x + 1.9, y), r=r)
            ax.text(x + 0.45, y + 0.12, lab, fontsize=16)
    if layer_names:
        for x, n in zip(xs, layer_names):
            ax.text(x, -max(layers) * 0.8 - 0.3, n, ha='center', va='top', fontsize=13)
    ax.set_aspect('equal'); ax.axis('off'); ax.autoscale_view()
    return fig


@_show
def bias_plots(lang='de'):
    t = T[lang]
    fig, axs = plt.subplots(1, 2, figsize=(9, 3.6))
    x = np.linspace(-3, 3, 10)
    for ax, b, title in zip(axs, (0, 1.2), (t['nob'], t['wb'])):
        ax.plot(x, 0.6 * x + b, color='#00B0F0', lw=2)
        ax.plot(0, b, 'o', color=RED)
        for s in ('left', 'bottom'):
            ax.spines[s].set_position('zero')
        ax.set_xticks([]); ax.set_yticks([]); ax.set_xlim(-3, 3); ax.set_ylim(-3, 3)
        ax.set_xlabel('$x$', loc='right'); ax.set_ylabel('$y$', loc='top', rotation=0)
        ax.set_title(title, fontsize=13, pad=22)
    return fig


@_show
def activation(name, deriv=False, lang='de', figsize=(4.2, 3)):
    z = np.linspace(-5, 5, 400)
    f = {'Sigmoid': 1 / (1 + np.exp(-z)), 'Tanh': np.tanh(z), 'ReLU': np.maximum(0, z)}[name]
    d = {'Sigmoid': f * (1 - f), 'Tanh': 1 - np.tanh(z) ** 2, 'ReLU': (z > 0).astype(float)}[name]
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot(z, f, lw=3, color=BLUE, label='$g(z)$')
    if deriv:
        ax.plot(z, d, lw=2, ls='--', color=RED, label="$g'(z)$")
        ax.legend(frameon=False, loc='upper left')
    for s in ('left', 'bottom'):
        ax.spines[s].set_position('zero')
    ax.set_ylim(-1.15, 1.25 if name != 'ReLU' else 3); ax.set_yticks([-1, 1] if name == 'Tanh' else [0.5, 1] if name == 'Sigmoid' else [1, 2])
    return fig


@_show
def decision_boundary(w0=1, w1=3, w2=-2, point=(-1, 2), figsize=(4.8, 4.6)):
    fig, ax = plt.subplots(figsize=figsize)
    x = np.linspace(-4, 4, 300); X1, X2 = np.meshgrid(x, x)
    Z = 1 / (1 + np.exp(-(w0 + w1 * X1 + w2 * X2)))
    ax.contourf(X1, X2, Z, levels=20, cmap='RdBu', alpha=0.35)
    ax.plot(x, (w0 + w1 * x) / -w2, '--', color=BLUE, lw=2.5)
    if point is not None:
        ax.plot(*point, 'o', ms=10, color='k')
    for s in ('left', 'bottom'):
        ax.spines[s].set_position('zero')
    ax.set_xlim(-4, 4); ax.set_ylim(-4, 4); ax.set_xticks([]); ax.set_yticks([])
    ax.set_xlabel('$x_1$', loc='right'); ax.set_ylabel('$x_2$', loc='top', rotation=0)
    return fig


# ---------------------------------------------------------------------------------------------
# Training, Backpropagation, Optimierung, Regularisierung
# ---------------------------------------------------------------------------------------------
GREEN, ORANGE, PURPLE = '#1f9d6b', '#E67E22', '#8E44AD'
U = {
    'de': dict(before='Vor dem Training', after='Nach dem Training', target='Soll (Label)', pred='Ausgabe',
               digit='Ziffer', cost='Kosten', small='Lernrate zu klein', good='Lernrate passend', big='Lernrate zu groß',
               epoch='Epoche', loss='Loss', train='Training', val='Validierung', under='Underfitting',
               fit='Gute Anpassung', over='Overfitting', stop='Early Stopping', const='konstant', step='Stufen (StepLR)',
               cos='Warmup + Cosinus', lr='Lernrate', very='viel zu groß', low='zu klein', high='zu groß',
               ok='passend', p='Wahrscheinlichkeit $p$ der richtigen Klasse', ce='Cross-Entropy $-\\log p$',
               full='Vollständiges Netz', drop='Mit Dropout ($p=0{,}5$)', start='Start'),
    'en': dict(before='Before training', after='After training', target='Target (label)', pred='Output',
               digit='Digit', cost='Cost', small='Learning rate too small', good='Learning rate suitable', big='Learning rate too large',
               epoch='Epoch', loss='Loss', train='Training', val='Validation', under='Underfitting',
               fit='Good fit', over='Overfitting', stop='Early stopping', const='constant', step='Step (StepLR)',
               cos='Warmup + cosine', lr='Learning rate', very='far too large', low='too small', high='too large',
               ok='suitable', p='Probability $p$ of the correct class', ce='Cross-entropy $-\\log p$',
               full='Full network', drop='With dropout ($p=0.5$)', start='Start'),
}


@_show
def loss_example(lang='de', figsize=(10, 3.4)):
    """Ausgaben eines MNIST-Netzes für eine '3' vor und nach dem Training, mit quadratischem Fehler."""
    t = U[lang]
    rng = np.random.default_rng(3)
    before = rng.uniform(0.1, 0.9, 10)
    after = np.array([.02, .01, .05, .93, .01, .04, .0, .03, .06, .02])
    target = np.eye(10)[3]
    fig, axs = plt.subplots(1, 2, figsize=figsize, sharey=True)
    for ax, y, title in zip(axs, (before, after), (t['before'], t['after'])):
        x = np.arange(10)
        ax.bar(x - 0.2, target, 0.4, color='#cfd8e3', label=t['target'])
        ax.bar(x + 0.2, y, 0.4, color=BLUE, label=t['pred'])
        c = np.sum((y - target) ** 2)
        sep = '{,}' if lang == 'de' else '.'
        ax.set_title(f"{title}:  {t['cost']} $= {c:.2f}$".replace('.', sep), fontsize=13)
        ax.set_xticks(x); ax.set_xlabel(t['digit']); ax.set_ylim(0, 1.05)
    axs[0].legend(frameon=False, fontsize=11, loc='upper right')
    fig.tight_layout()


@_show
def cross_entropy(lang='de', figsize=(4.6, 3.2)):
    t = U[lang]
    p = np.linspace(0.01, 1, 300)
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot(p, -np.log(p), lw=3, color=BLUE)
    ax.set_xlabel(t['p'], fontsize=12); ax.set_ylabel(t['ce'], fontsize=12)
    ax.set_ylim(0, 4.6); ax.set_xlim(0, 1.02)
    fig.tight_layout()


def _parabola(w): return 0.5 * (w - 1.0) ** 2 + 0.3 * np.sin(2.2 * w) + 0.4


def _dparabola(w): return (w - 1.0) + 0.66 * np.cos(2.2 * w)


@_show
def gd_1d(lang='de', lr=0.3, steps=7, w0=-1.6, figsize=(6.2, 3.6)):
    """Gradientenabstieg auf einer eindimensionalen Verlustkurve."""
    w = np.linspace(-2.2, 3.2, 400)
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot(w, _parabola(w), lw=3, color='#333')
    ws = [w0]
    for _ in range(steps): ws.append(ws[-1] - lr * _dparabola(ws[-1]))
    ws = np.array(ws)
    ax.plot(ws, _parabola(ws), 'o', color=RED, ms=8, zorder=3)
    for a, b in zip(ws[:-1], ws[1:]):
        ax.annotate('', (b, _parabola(b)), (a, _parabola(a)), arrowprops=dict(arrowstyle='->', color=RED, lw=1.5))
    g = _dparabola(w0)
    tw = np.linspace(w0 - 0.6, w0 + 0.6, 2)
    ax.plot(tw, _parabola(w0) + g * (tw - w0), '--', color=ORANGE, lw=2)
    ax.text(w0 - 0.15, _parabola(w0) + 0.35, r"$\frac{\partial J}{\partial w}$", color=ORANGE, fontsize=17, ha='right')
    ax.set_xlabel('$w$', loc='right'); ax.set_ylabel('$J(w)$', loc='top', rotation=0)
    ax.set_xticks([]); ax.set_yticks([])
    fig.tight_layout()


@_show
def lr_panels(lang='de', figsize=(11, 3.2)):
    t = U[lang]
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    f = lambda w: (w - 1) ** 2
    w = np.linspace(-1.6, 3.6, 300)
    for ax, lr, title, n in zip(axs, (0.04, 0.3, 1.02), (t['small'], t['good'], t['big']), (8, 8, 7)):
        ax.plot(w, f(w), lw=2.5, color='#333')
        ws = [-1.2]
        for _ in range(n): ws.append(ws[-1] - lr * 2 * (ws[-1] - 1))
        ws = np.array(ws)
        ax.plot(ws, f(ws), '-o', color=RED, ms=6, lw=1.2)
        ax.set_title(title, fontsize=13); ax.set_xticks([]); ax.set_yticks([]); ax.set_ylim(-0.3, 7.5); ax.set_xlim(-1.6, 3.6)
        ax.set_xlabel('$w$', loc='right')
    fig.tight_layout()


@_show
def lr_loss_curves(lang='de', figsize=(7.4, 3.6)):
    """Typische Loss-Verläufe je nach Lernrate (schematisch, nach cs231n)."""
    t = U[lang]
    e = np.linspace(0, 50, 300)
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot(e, 0.5 + 2.0 * np.exp(e / 18) - 2.0 + 2.5, color=RED, lw=2.5, label=t['very'])
    ax.plot(e, 2.5 - 1.2 * (1 - np.exp(-e / 3)), color=ORANGE, lw=2.5, label=t['high'])
    ax.plot(e, 2.5 - 1.95 * (1 - np.exp(-e / 25)), color=BLUE, lw=2.5, label=t['low'])
    ax.plot(e, 2.5 - 2.25 * (1 - np.exp(-e / 7)), color=GREEN, lw=2.5, label=t['ok'])
    ax.set_ylim(0, 4.2); ax.set_xlabel(t['epoch']); ax.set_ylabel(t['loss'])
    ax.set_xticks([]); ax.set_yticks([])
    ax.legend(frameon=False, fontsize=12, title=t['lr'], title_fontsize=12, loc='center left', bbox_to_anchor=(1.0, 0.5))
    fig.tight_layout()


@_show
def learning_curves(lang='de', figsize=(11, 3.3)):
    t = U[lang]
    e = np.linspace(0, 60, 300)
    fig, axs = plt.subplots(1, 3, figsize=figsize, sharey=True)
    curves = [
        (1.5 - 0.6 * (1 - np.exp(-e / 10)), 1.6 - 0.6 * (1 - np.exp(-e / 10)), t['under']),
        (1.6 * np.exp(-e / 10) + 0.25, 1.6 * np.exp(-e / 10) + 0.38, t['fit']),
        (1.6 * np.exp(-e / 9) + 0.05, 1.6 * np.exp(-e / 9) + 0.3 + 0.012 * np.maximum(0, e - 14) ** 1.25 / 2.2, t['over']),
    ]
    for ax, (tr, va, title) in zip(axs, curves):
        ax.plot(e, tr, lw=2.5, color=BLUE, label=t['train'])
        ax.plot(e, va, lw=2.5, color=ORANGE, label=t['val'])
        ax.set_title(title, fontsize=13); ax.set_xlabel(t['epoch']); ax.set_xticks([]); ax.set_yticks([])
    i = np.argmin(curves[2][1])
    axs[2].axvline(e[i], color='#999', ls='--'); axs[2].text(e[i] + 1.5, 1.5, t['stop'], fontsize=11, color='#555')
    axs[0].set_ylabel(t['loss']); axs[0].legend(frameon=False, fontsize=11)
    axs[0].set_ylim(0, 1.9)
    fig.tight_layout()


@_show
def lr_schedules(lang='de', figsize=(8.2, 3.3)):
    t = U[lang]
    s = np.linspace(0, 100, 500)
    cos = np.where(s < 8, s / 8, 0.5 * (1 + np.cos(np.pi * (s - 8) / 92)))
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot(s, np.ones_like(s), lw=2.5, color='#999', label=t['const'])
    ax.plot(s, 0.1 ** np.floor(s / 35), lw=2.5, color=BLUE, label=t['step'])
    ax.plot(s, cos, lw=2.5, color=GREEN, label=t['cos'])
    ax.set_xlabel(t['epoch']); ax.set_ylabel(t['lr']); ax.set_yticks([0, 1]); ax.set_yticklabels(['0', r'$\eta_{max}$'])
    ax.set_xticks([]); ax.set_ylim(-0.03, 1.15)
    ax.legend(frameon=False, fontsize=11, loc='center left', bbox_to_anchor=(1.0, 0.5))
    fig.tight_layout()


@_show
def dropout_fig(lang='de', figsize=(9, 3.4)):
    t = U[lang]
    layers = (3, 5, 5, 2)
    dropped = {(1, 1), (1, 3), (2, 0), (2, 2), (2, 4)}
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    for ax, use, title in zip(axs, (False, True), (t['full'], t['drop'])):
        xs = np.arange(len(layers)) * 1.6
        pos = [[(x, y) for y in np.linspace((n - 1) * 0.5, -(n - 1) * 0.5, n)] for x, n in zip(xs, layers)]
        off = lambda l, k: use and (l, k) in dropped
        for l in range(len(layers) - 1):
            for i, a in enumerate(pos[l]):
                for j, b in enumerate(pos[l + 1]):
                    if off(l, i) or off(l + 1, j): continue
                    ax.plot([a[0], b[0]], [a[1], b[1]], color='#999', lw=0.9, zorder=1)
        for l, P in enumerate(pos):
            for k, p in enumerate(P):
                ax.add_patch(Circle(p, 0.18, facecolor='#eee' if off(l, k) else C_IN, edgecolor='#333', lw=1.2, zorder=3))
                if off(l, k):
                    ax.plot([p[0] - .15, p[0] + .15], [p[1] - .15, p[1] + .15], color=RED, lw=2, zorder=4)
                    ax.plot([p[0] - .15, p[0] + .15], [p[1] + .15, p[1] - .15], color=RED, lw=2, zorder=4)
        ax.set_title(title, fontsize=13); ax.set_aspect('equal'); ax.axis('off'); ax.autoscale_view()
    fig.tight_layout()


# Backpropagation-Beispiel (eigene Zahlen; Aufbau wie bei hmkcode.com): 2-2-1, linear, ohne Bias
BP = dict(x=(1.0, 2.0), y=1.0, lr=0.1, w=dict(w1=0.2, w2=0.1, w3=-0.1, w4=0.3, w5=0.5, w6=0.4))


def bp_compute(w=None):
    w = dict(w or BP['w']); x1, x2 = BP['x']
    h1 = w['w1'] * x1 + w['w2'] * x2
    h2 = w['w3'] * x1 + w['w4'] * x2
    yh = w['w5'] * h1 + w['w6'] * h2
    E = 0.5 * (yh - BP['y']) ** 2
    d = yh - BP['y']
    g = dict(w5=d * h1, w6=d * h2, w1=d * w['w5'] * x1, w2=d * w['w5'] * x2, w3=d * w['w6'] * x1, w4=d * w['w6'] * x2)
    new = {k: w[k] - BP['lr'] * g[k] for k in w}
    return dict(h1=h1, h2=h2, yh=yh, E=E, d=d, g=g, new=new)


def _num(v, lang):
    s = f'{v:.4f}'.rstrip('0').rstrip('.') if abs(v - round(v, 3)) > 1e-9 else f'{v:.3f}'.rstrip('0').rstrip('.')
    return s.replace('.', '{,}') if lang == 'de' else s


@_show
def backprop_net(lang='de', stage='forward', figsize=(8.4, 3.6)):
    """stage: 'forward' (Startgewichte und Werte), 'grad' (Gradienten), 'new' (neue Gewichte)"""
    r = bp_compute(); w = BP['w'] if stage != 'new' else r['new']
    rr = bp_compute(w) if stage == 'new' else r
    fig, ax = plt.subplots(figsize=figsize)
    X = [(0.6, 1.1), (0.6, -1.1)]; H = [(4.0, 1.1), (4.0, -1.1)]; O = (7.2, 0.0)
    edges = [('w1', X[0], H[0]), ('w2', X[1], H[0]), ('w3', X[0], H[1]), ('w4', X[1], H[1]), ('w5', H[0], O), ('w6', H[1], O)]
    lab_pos = {'w1': (0.5, 0.2), 'w2': (0.24, -0.02), 'w3': (0.24, -0.02), 'w4': (0.5, -0.42), 'w5': (0.5, 0.25), 'w6': (0.5, -0.5)}
    for name, a, b in edges:
        col = RED if stage == 'grad' else '#444'
        _arrow(ax, a, b, color=col, lw=1.4, r=0.36)
        fx, dy = lab_pos[name]
        px, py = a[0] + (b[0] - a[0]) * fx, a[1] + (b[1] - a[1]) * fx + dy
        if stage == 'grad':
            txt = rf"$\partial E/\partial {name[0]}_{name[1]}={_num(r['g'][name], lang)}$"
        else:
            txt = rf"${name[0]}_{name[1]}={_num(w[name], lang)}$"
        ax.text(px, py, txt, fontsize=12.5, ha='center', va='center', color=RED if stage == 'grad' else ('#146c48' if stage == 'new' else 'k'),
                bbox=dict(fc='white', ec='none', pad=0.6))
    for p, v, n in zip(X, BP['x'], ('x_1', 'x_2')):
        _node(ax, p, C_IN, rf'${n}$', r=0.36, fs=14); ax.text(p[0] - 0.5, p[1], _num(v, lang).replace('{,}', ','), ha='right', va='center', fontsize=14)
    for p, k, n in zip(H, ('h1', 'h2'), ('h_1', 'h_2')):
        _node(ax, p, C_SUM, rf'${n}$', r=0.36, fs=14)
        ax.text(p[0], p[1] + (0.5 if p[1] > 0 else -0.62), rf"${_num(rr[k], lang)}$", ha='center', fontsize=13, color=BLUE)
    _node(ax, O, C_OUT, r'$\hat y$', r=0.36, fs=14)
    ax.text(O[0], 0.55, rf"${_num(rr['yh'], lang)}$", ha='center', fontsize=13, color=BLUE)
    ax.text(O[0] + 0.6, 0, rf"$y={_num(BP['y'], lang)}$" + '\n' + rf"$E={_num(rr['E'], lang)}$", va='center', fontsize=14)
    ax.set_xlim(-0.4, 9.0); ax.set_ylim(-1.9, 1.8); ax.set_aspect('equal'); ax.axis('off')
