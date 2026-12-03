# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 5 (Überwachtes Lernen). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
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
from sklearn.datasets import make_blobs, make_moons, make_circles
from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.mixture import GaussianMixture
from sklearn.metrics import silhouette_samples, silhouette_score
PAL = [BLUE, ORANGE, GREEN, PURPLE, RED, CYAN, '#8c564b', '#e377c2']


def _cols(lab):
    return [PAL[l % len(PAL)] if l >= 0 else '#bbbbbb' for l in lab]


def _blank(ax):
    ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_color('#cccccc')




# ------------------------------------------------------------------ Beispieldaten: Pflanzenhöhe über die Zeit
def growth_data(n=14, seed=2, noise=4.0):
    rng = np.random.default_rng(seed)
    t = np.linspace(3, 97, n) + rng.uniform(-3, 3, n)
    h = 120 / (1 + np.exp(-(t - 50) / 11)) + rng.normal(0, noise, n)
    return t, h


def _true_growth(t):
    return 120 / (1 + np.exp(-(t - 50) / 11))


# ------------------------------------------------------------------ 5.2 Mehrdimensionale lineare Regression
@_show
def multireg_fig(lang='de', figsize=(12, 3.6)):
    rng = np.random.default_rng(1)
    N = rng.uniform(40, 200, 80); R = rng.uniform(300, 700, 80)
    Y = 2.5 + 0.022 * N + 0.0075 * R + rng.normal(0, 0.5, 80)
    A = np.c_[np.ones(80), N, R]; w = np.linalg.lstsq(A, Y, rcond=None)[0]
    fig = plt.figure(figsize=figsize)
    ax = fig.add_subplot(1, 2, 1, projection='3d')
    gN, gR = np.meshgrid(np.linspace(40, 200, 10), np.linspace(300, 700, 10))
    ax.plot_surface(gN, gR, w[0] + w[1] * gN + w[2] * gR, alpha=0.35, color=ORANGE)
    ax.scatter(N, R, Y, color=BLUE, s=12, depthshade=False)
    ax.set_xlabel(_de(lang, 'N (kg/ha)', 'N (kg/ha)'), labelpad=2); ax.set_ylabel(_de(lang, 'Regen (mm)', 'rain (mm)'), labelpad=2); ax.set_zlabel('t/ha', labelpad=2)
    ax.tick_params(labelsize=8); ax.view_init(18, -55)
    ax2 = fig.add_subplot(1, 2, 2); ax2.axis('off'); ax2.set_xlim(0, 10); ax2.set_ylim(0, 10)
    ax2.text(0.2, 8.8, r'$\hat{y} = w_0 + w_1 x_1 + w_2 x_2 + \dots + w_n x_n = \mathbf{w}^\top\mathbf{x}$', fontsize=15)
    f = lambda v: f'{v:.4f}'.replace('.', ',' if lang == 'de' else '.')
    ax2.text(0.2, 6.6, _de(lang, 'gelernt aus 80 Parzellen (Beispielwerte):', 'learned from 80 plots (example values):'), fontsize=12)
    ax2.text(0.6, 5.2, rf'$\hat{{y}} = {f(w[0])[:4]} + {f(w[1])}\cdot N + {f(w[2])}\cdot R$', fontsize=14, color=ORANGE)
    ax2.text(0.2, 3.2, _de(lang, f'+1 kg N/ha → +{f(w[1])} t/ha (bei gleichem Regen)', f'+1 kg N/ha → +{f(w[1])} t/ha (same rain)'), fontsize=12)
    ax2.text(0.2, 2.0, _de(lang, f'+1 mm Regen → +{f(w[2])} t/ha (bei gleichem N)', f'+1 mm rain → +{f(w[2])} t/ha (same N)'), fontsize=12)
    fig.subplots_adjust(left=0.0, right=0.99, bottom=0.05, top=0.98, wspace=0.0)


# ------------------------------------------------------------------ 5.2 Polynome: Modellkomplexität
@_show
def poly_fig(lang='de', figsize=(12, 3.3)):
    t, h = growth_data(); tt = np.linspace(0, 100, 300)
    rng = np.random.default_rng(9); tv = rng.uniform(0, 100, 40); hv = _true_growth(tv) + rng.normal(0, 4, 40)
    fig, axs = plt.subplots(1, 3, figsize=figsize, sharey=True)
    fig.subplots_adjust(left=0.06, right=0.99, bottom=0.18, top=0.86, wspace=0.08)
    for ax, d, t0 in zip(axs, [1, 3, 11], [_de(lang, 'Grad 1: zu einfach', 'degree 1: too simple'), _de(lang, 'Grad 3: passt', 'degree 3: fits'), _de(lang, 'Grad 11: überangepasst', 'degree 11: overfitted')]):
        z = (t - 50) / 50; c = np.polyfit(z, h, d); p = np.polyval(c, (tt - 50) / 50)
        tr = np.mean((np.polyval(c, z) - h) ** 2); te = np.mean((np.polyval(c, (tv - 50) / 50) - hv) ** 2)
        ax.plot(tt, np.clip(p, -40, 170), color=ORANGE, lw=2.2); ax.scatter(t, h, color=BLUE, s=22, zorder=3, label=_de(lang, 'Training', 'training'))
        ax.scatter(tv, hv, facecolors='none', edgecolors=GREY, s=16, label='Test')
        ax.set_ylim(-30, 160); ax.set_title(t0, fontsize=12.5); ax.set_xlabel(_de(lang, 'Tage nach Aussaat', 'days after sowing'))
        f = lambda v: f'{v:.0f}'
        ax.text(0.03, 0.93, f'MSE Train {f(tr)} · Test {f(te)}', transform=ax.transAxes, fontsize=10.5, va='top')
    axs[0].set_ylabel(_de(lang, 'Wuchshöhe (cm)', 'plant height (cm)')); axs[0].legend(frameon=False, loc='lower right', fontsize=10)


# ------------------------------------------------------------------ 5.2 Merkmal ergänzen statt Modell verkomplizieren
@_show
def feature_trick_fig(lang='de', figsize=(12, 3.3)):
    rng = np.random.default_rng(3)
    X = rng.uniform(-1, 1, (300, 2)); r2 = (X ** 2).sum(1); y = (r2 < 0.42).astype(int)
    fig, axs = plt.subplots(1, 3, figsize=figsize, gridspec_kw={'width_ratios': [1, 0.35, 1]})
    fig.subplots_adjust(left=0.05, right=0.99, bottom=0.18, top=0.86, wspace=0.15)
    axs[0].scatter(*X.T, c=[GREEN if v else RED for v in y], s=10); axs[0].set_aspect('equal')
    axs[0].set_xlabel('$x_1$'); axs[0].set_ylabel('$x_2$'); axs[0].set_title(_de(lang, 'keine Gerade trennt die Klassen', 'no straight line separates the classes'), fontsize=12)
    axs[1].axis('off'); axs[1].set_xlim(0, 1); axs[1].set_ylim(0, 1); _arrow(axs[1], (0.05, 0.5), (0.95, 0.5), ms=20, lw=2.5)
    axs[1].text(0.5, 0.65, r'$x_3 = x_1^2 + x_2^2$', ha='center', fontsize=13)
    axs[2].scatter(r2, X[:, 0], c=[GREEN if v else RED for v in y], s=10); axs[2].axvline(0.42, color='k', ls='--')
    axs[2].set_xlabel(r'$x_3 = x_1^2 + x_2^2$'); axs[2].set_ylabel('$x_1$')
    axs[2].set_title(_de(lang, 'mit neuem Merkmal: linear trennbar', 'with a new feature: linearly separable'), fontsize=12)


# ------------------------------------------------------------------ 5.3 Fluch der Dimensionalität
@_show
def curse_fig(lang='de', figsize=(12, 3.3)):
    d = np.arange(1, 101)
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    fig.subplots_adjust(left=0.07, right=0.99, bottom=0.2, top=0.86, wspace=0.25)
    axs[0].plot(d, 0.1 ** (1 / d), color=BLUE, lw=2.5)
    axs[0].set_xscale('log'); axs[0].set_ylim(0, 1.05)
    axs[0].set_xlabel(_de(lang, 'Anzahl Dimensionen', 'number of dimensions')); axs[0].set_ylabel(_de(lang, 'Kantenlänge', 'edge length'))
    axs[0].set_title(_de(lang, 'Würfel, der 10 % der Daten enthält', 'cube containing 10 % of the data'), fontsize=12.5)
    for dd in (1, 2, 10, 100):
        v = 0.1 ** (1 / dd); axs[0].plot(dd, v, 'o', color=ORANGE)
        axs[0].annotate(f'{v:.2f}'.replace('.', ',' if lang == 'de' else '.'), (dd, v), textcoords='offset points', xytext=(6, -14), fontsize=10.5)
    rng = np.random.default_rng(0); ratios = []
    ds = [1, 2, 5, 10, 20, 50, 100, 200, 500]
    for dd in ds:
        X = rng.uniform(0, 1, (300, dd)); q = rng.uniform(0, 1, dd); dist = np.linalg.norm(X - q, axis=1); ratios.append(dist.min() / dist.max())
    axs[1].plot(ds, ratios, 'o-', color=PURPLE, lw=2); axs[1].set_xscale('log'); axs[1].set_ylim(0, 1)
    axs[1].set_xlabel(_de(lang, 'Anzahl Dimensionen', 'number of dimensions'))
    axs[1].set_ylabel(_de(lang, 'nächster / fernster Abstand', 'nearest / farthest distance'))
    axs[1].set_title(_de(lang, 'Abstände werden alle ähnlich (300 Zufallspunkte)', 'distances become similar (300 random points)'), fontsize=12.5)


# ------------------------------------------------------------------ 5.4 Logistische Regression
@_show
def logistic_fig(lang='de', figsize=(12, 3.3)):
    rng = np.random.default_rng(4)
    ndvi = rng.uniform(0.2, 0.9, 80); p = 1 / (1 + np.exp(-(ndvi - 0.55) / 0.05)); y = (rng.uniform(size=80) < p).astype(int)
    from sklearn.linear_model import LogisticRegression
    m = LogisticRegression(C=100).fit(ndvi[:, None], y); xs = np.linspace(0.15, 0.95, 300)
    fig, axs = plt.subplots(1, 3, figsize=figsize, gridspec_kw={'width_ratios': [1, 1.2, 1]})
    fig.subplots_adjust(left=0.06, right=0.99, bottom=0.2, top=0.86, wspace=0.3)
    z = np.linspace(-6, 6, 200)
    axs[0].plot(z, 1 / (1 + np.exp(-z)), color=PURPLE, lw=2.5); axs[0].axhline(0.5, color='#999', ls=':'); axs[0].axvline(0, color='#999', ls=':')
    axs[0].set_title(r'$\sigma(z) = \dfrac{1}{1 + e^{-z}}$', fontsize=13); axs[0].set_xlabel('z'); axs[0].set_ylim(-0.05, 1.05)
    ax = axs[1]
    ax.scatter(ndvi, y + rng.normal(0, 0.02, 80), c=[GREEN if v else RED for v in y], s=16)
    ax.plot(xs, m.predict_proba(xs[:, None])[:, 1], color=PURPLE, lw=2.5)
    b = -m.intercept_[0] / m.coef_[0, 0]; ax.axvline(b, color='k', ls='--'); ax.axhline(0.5, color='#999', ls=':')
    ax.text(b + 0.01, 0.35, _de(lang, 'Schwelle 0,5', 'threshold 0.5'), fontsize=10.5)
    ax.set_xlabel('NDVI'); ax.set_ylabel(_de(lang, 'P(gesund)', 'P(healthy)'))
    ax.set_title(_de(lang, 'gesund (1) oder gestresst (0)?', 'healthy (1) or stressed (0)?'), fontsize=12.5)
    X = rng.normal(0, 1, (160, 2)); yy = (X[:, 0] + 0.8 * X[:, 1] + rng.normal(0, 0.5, 160) > 0).astype(int)
    m2 = LogisticRegression().fit(X, yy)
    xx, yy2 = np.meshgrid(np.linspace(-3, 3, 200), np.linspace(-3, 3, 200)); P = m2.predict_proba(np.c_[xx.ravel(), yy2.ravel()])[:, 1].reshape(xx.shape)
    axs[2].contourf(xx, yy2, P, levels=20, cmap='RdYlGn', alpha=0.45); axs[2].contour(xx, yy2, P, levels=[0.5], colors='k', linestyles='--')
    axs[2].scatter(*X.T, c=[GREEN if v else RED for v in yy], s=9); _blank(axs[2])
    axs[2].set_title(_de(lang, '2 Merkmale: Grenze = Gerade', '2 features: boundary = line'), fontsize=12)


# ------------------------------------------------------------------ 5.5 Verlustlandschaft
@_show
def landscape_fig(lang='de', figsize=(12, 3.4)):
    f = lambda a, b: 0.6 * (a ** 2 + b ** 2) / 4 - 1.6 * np.exp(-((a - 1.4) ** 2 + (b - 1.1) ** 2) / 0.6) - 0.9 * np.exp(-((a + 1.5) ** 2 + (b + 0.8) ** 2) / 0.5) + 1.5
    xx, yy = np.meshgrid(np.linspace(-3, 3, 200), np.linspace(-3, 3, 200)); Z = f(xx, yy)
    fig = plt.figure(figsize=figsize)
    ax = fig.add_subplot(1, 2, 1, projection='3d'); ax.plot_surface(xx, yy, Z, cmap='viridis', alpha=0.9, linewidth=0)
    ax.set_xlabel('$w_1$'); ax.set_ylabel('$w_2$'); ax.set_zlabel(_de(lang, 'Verlust', 'loss')); ax.view_init(35, -60); ax.tick_params(labelsize=7)
    ax2 = fig.add_subplot(1, 2, 2); ax2.contourf(xx, yy, Z, levels=25, cmap='viridis'); ax2.set_aspect('equal')
    def gd(p, lr=0.08, n=120):
        P = [np.array(p, float)]
        for _ in range(n):
            a, b = P[-1]; e = 1e-4; g = np.array([(f(a + e, b) - f(a - e, b)) / 2 / e, (f(a, b + e) - f(a, b - e)) / 2 / e]); P.append(P[-1] - lr * g * 4)
        return np.array(P)
    for st, c, t, off in [((2.6, -1.0), 'white', _de(lang, 'globales Minimum', 'global minimum'), (-40, 22)), ((-2.4, 1.6), ORANGE, _de(lang, 'lokales Minimum', 'local minimum'), (-40, -24))]:
        P = gd(st); ax2.plot(P[:, 0], P[:, 1], '.-', color=c, lw=1.5, ms=4); ax2.plot(*P[-1], 'o', color=c, ms=9, mec='k')
        ax2.annotate(t, P[-1], textcoords='offset points', xytext=off, color=c, fontsize=11, fontweight='bold')
    ax2.set_xlabel('$w_1$'); ax2.set_ylabel('$w_2$')
    ax2.set_title(_de(lang, 'Gradientenabstieg von zwei Startpunkten', 'gradient descent from two starting points'), fontsize=12)
    fig.subplots_adjust(left=0.0, right=0.98, bottom=0.14, top=0.9, wspace=0.05)


# ------------------------------------------------------------------ Klassifikationsdaten: gesund/gestresst (zwei Merkmale)
def _moons(n=200, seed=0):
    X, y = make_moons(n, noise=0.25, random_state=seed)
    return X, y


def _regions(ax, model, X, y, h=200, lim=None):
    from matplotlib.colors import ListedColormap
    x0, x1 = (X[:, 0].min() - 0.5, X[:, 0].max() + 0.5) if lim is None else lim[0]
    y0, y1 = (X[:, 1].min() - 0.5, X[:, 1].max() + 0.5) if lim is None else lim[1]
    xx, yy = np.meshgrid(np.linspace(x0, x1, h), np.linspace(y0, y1, h))
    Z = model.predict(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)
    ax.contourf(xx, yy, Z, levels=[-0.5, 0.5, 1.5, 2.5], colors=['#F8D9D9', '#DFF2E7', '#DCE8FB'][:len(np.unique(y)) + 1], alpha=0.9)
    ax.scatter(*X.T, c=[[RED, GREEN, BLUE][v] for v in y], s=9, edgecolor='white', linewidth=0.3)
    ax.set_xlim(x0, x1); ax.set_ylim(y0, y1); _blank(ax)


# ------------------------------------------------------------------ 5.6 Überblick: Entscheidungsgrenzen verschiedener Verfahren
@_show
def methods_fig(lang='de', figsize=(12, 2.9)):
    from sklearn.linear_model import LogisticRegression
    from sklearn.neighbors import KNeighborsClassifier
    from sklearn.tree import DecisionTreeClassifier
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.svm import SVC
    from sklearn.naive_bayes import GaussianNB
    X, y = _moons()
    ms = [(_de(lang, 'logistische Regr.', 'logistic regr.'), LogisticRegression()), ('k-NN (k = 15)', KNeighborsClassifier(15)),
          (_de(lang, 'Entscheidungsbaum', 'decision tree'), DecisionTreeClassifier(max_depth=4, random_state=0)),
          ('Random Forest', RandomForestClassifier(100, max_depth=6, random_state=0)), ('SVM (RBF)', SVC(C=1, gamma=1)), ('Naive Bayes', GaussianNB())]
    fig, axs = plt.subplots(1, 6, figsize=figsize)
    fig.subplots_adjust(left=0.005, right=0.995, bottom=0.03, top=0.84, wspace=0.05)
    for ax, (t, m) in zip(axs, ms): m.fit(X, y); _regions(ax, m, X, y, h=150); ax.set_title(t, fontsize=11.5)


# ------------------------------------------------------------------ 5.7 k-nächste Nachbarn
@_show
def knn_fig(lang='de', figsize=(12, 3.2)):
    from sklearn.neighbors import KNeighborsClassifier
    X, y = _moons(160, 3)
    fig, axs = plt.subplots(1, 4, figsize=figsize, gridspec_kw={'width_ratios': [1.15, 1, 1, 1]})
    fig.subplots_adjust(left=0.005, right=0.995, bottom=0.03, top=0.84, wspace=0.06)
    q = np.array([0.45, 0.3]); d = np.linalg.norm(X - q, axis=1); o = np.argsort(d)
    ax = axs[0]; ax.scatter(*X.T, c=[[RED, GREEN][v] for v in y], s=10)
    for j, (k, c) in enumerate([(1, PURPLE), (5, BLUE), (15, ORANGE)]):
        ax.add_patch(Circle(q, d[o[k - 1]] + 0.01, fill=False, ec=c, lw=1.8))
        g = int(y[o[:k]].sum()); ax.text(0.03, 0.95 - j * 0.09, f'k = {k}: {g} : {k - g}', transform=ax.transAxes, color=c, fontsize=10.5, fontweight='bold', va='top', bbox=dict(fc='white', ec='none', alpha=0.85, pad=1))
    ax.plot(*q, marker='*', ms=16, color='k'); ax.set_aspect('equal', adjustable='datalim'); _blank(ax)
    ax.set_title(_de(lang, 'Mehrheit der k Nachbarn (grün:rot)', 'majority of k neighbours (green:red)'), fontsize=11.5)
    for ax, k in zip(axs[1:], [1, 15, 75]):
        m = KNeighborsClassifier(k).fit(X, y); _regions(ax, m, X, y, h=150)
        ax.set_title(f'k = {k}' + _de(lang, [' (überangepasst)', '', ' (zu glatt)'][[1, 15, 75].index(k)], [' (overfitted)', '', ' (too smooth)'][[1, 15, 75].index(k)]), fontsize=11.5)


# ------------------------------------------------------------------ 5.8 Entscheidungsbaum: Beispiel
@_show
def tree_example_fig(lang='de', figsize=(12, 3.6)):
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1.35, 1]})
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.14, top=0.9, wspace=0.12)
    ax = axs[0]; ax.axis('off'); ax.set_xlim(0, 13); ax.set_ylim(0, 8)
    def node(x, y, t, c, w=3.6): _box(ax, x - w / 2, y - 0.55, w, 1.1, t, c, fs=11)
    node(6.5, 7.1, _de(lang, 'Blattnässe > 10 h?', 'leaf wetness > 10 h?'), PURPLE, 4.0)
    node(3.0, 4.6, _de(lang, 'Temperatur > 15 °C?', 'temperature > 15 °C?'), PURPLE, 4.2)
    node(10.0, 4.6, _de(lang, 'geringes Risiko', 'low risk'), GREEN)
    node(1.5, 2.0, _de(lang, 'hohes Risiko', 'high risk'), RED, 3.0)
    node(5.2, 2.0, _de(lang, 'mittleres Risiko', 'medium risk'), ORANGE, 3.4)
    for a, b, t in [((6.0, 6.55), (3.4, 5.15), _de(lang, 'ja', 'yes')), ((7.0, 6.55), (9.6, 5.15), _de(lang, 'nein', 'no')),
                    ((2.6, 4.05), (1.7, 2.55), _de(lang, 'ja', 'yes')), ((3.4, 4.05), (4.9, 2.55), _de(lang, 'nein', 'no'))]:
        _arrow(ax, a, b); ax.text((a[0] + b[0]) / 2 + 0.15, (a[1] + b[1]) / 2, t, fontsize=10.5)
    ax.text(6.5, 0.3, _de(lang, 'innere Knoten: Test eines Merkmals · Blätter: Vorhersage', 'inner nodes: test of a feature · leaves: prediction'), ha='center', fontsize=11, color='#444')
    ax = axs[1]
    ax.add_patch(Rectangle((10, 0), 14, 15, fc='#DFF2E7')); ax.add_patch(Rectangle((0, 15), 10, 9, fc='#F8D9D9')); ax.add_patch(Rectangle((0, 0), 10, 15, fc='#FCE6CF'))
    ax.add_patch(Rectangle((10, 15), 14, 9, fc='#DFF2E7'))
    ax.axvline(10, color='k', lw=1.5); ax.plot([0, 10], [15, 15], color='k', lw=1.5)
    ax.set_xlim(0, 24); ax.set_ylim(0, 24); ax.set_xlabel(_de(lang, 'Blattnässe (h)', 'leaf wetness (h)')); ax.set_ylabel(_de(lang, 'Temperatur (°C)', 'temperature (°C)'))
    ax.text(5, 19.5, _de(lang, 'hoch', 'high'), ha='center', color=RED, fontweight='bold'); ax.text(5, 7, _de(lang, 'mittel', 'medium'), ha='center', color=ORANGE, fontweight='bold')
    ax.text(17, 12, _de(lang, 'gering', 'low'), ha='center', color=GREEN, fontweight='bold')
    ax.set_title(_de(lang, 'achsenparallele Rechtecke', 'axis-parallel rectangles'), fontsize=12)
    ax.text(12, -5.8, _de(lang, 'fiktives Beispiel, keine Prognoseregel', 'fictitious example, not a forecasting rule'), ha='center', fontsize=9.5, color=GREY)


# ------------------------------------------------------------------ 5.8 Unreinheit: Entropie und Gini
@_show
def impurity_fig(lang='de', figsize=(12, 3.3)):
    p = np.linspace(0.001, 0.999, 300)
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1, 1.3]})
    fig.subplots_adjust(left=0.07, right=0.99, bottom=0.18, top=0.88, wspace=0.12)
    axs[0].plot(p, -p * np.log2(p) - (1 - p) * np.log2(1 - p), color=BLUE, lw=2.5, label=_de(lang, 'Entropie', 'entropy'))
    axs[0].plot(p, 2 * p * (1 - p), color=ORANGE, lw=2.5, label='Gini')
    axs[0].set_xlabel(_de(lang, 'Anteil Klasse 1 im Knoten', 'share of class 1 in node')); axs[0].legend(frameon=False)
    axs[0].set_title(_de(lang, 'am größten bei 50 : 50, null bei reinem Knoten', 'largest at 50 : 50, zero for a pure node'), fontsize=12)
    ax = axs[1]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    _box(ax, 3.2, 7.6, 3.6, 1.3, '10 : 10', '#555', fs=12)
    ax.text(5, 9.3, 'H = 1,00' if lang == 'de' else 'H = 1.00', ha='center', fontsize=11)
    for x, t, h in [(0.6, '9 : 3', '0,81'), (6.0, '1 : 7', '0,54')]:
        _box(ax, x, 3.6, 3.4, 1.3, t, '#777', fs=12); ax.text(x + 1.7, 2.9, 'H = ' + (h if lang == 'de' else h.replace(',', '.')), ha='center', fontsize=11)
    _arrow(ax, (4.3, 7.55), (2.5, 4.95)); _arrow(ax, (5.7, 7.55), (7.5, 4.95))
    ax.text(5, 6.1, _de(lang, 'Blattnässe > 10 h?', 'leaf wetness > 10 h?'), ha='center', fontsize=11, color=PURPLE, fontweight='bold')
    g = 1 - (12 / 20 * 0.811 + 8 / 20 * 0.544)
    ax.text(5, 1.3, _de(lang, f'Informationsgewinn = 1 − (12/20 · 0,81 + 8/20 · 0,54) = {g:.2f}'.replace('.', ','),
                        f'information gain = 1 − (12/20 · 0.81 + 8/20 · 0.54) = {g:.2f}'), ha='center', fontsize=11.5)
    ax.text(5, 0.2, _de(lang, 'Anzahl hohes : geringes Risiko', 'count high : low risk'), ha='center', fontsize=10, color='#444')


# ------------------------------------------------------------------ 5.9 Random Forest: Bagging
@_show
def forest_fig(lang='de', figsize=(12, 3.3)):
    fig, ax = _canvas(figsize, 24, 6.6)
    _box(ax, 0.2, 2.6, 3.0, 1.4, _de(lang, 'Trainings-\ndaten', 'training\ndata'), GREY, fs=11)
    cols = [BLUE, ORANGE, GREEN]
    for i, (y, c) in enumerate(zip([5.0, 2.7, 0.4], cols)):
        _box(ax, 4.6, y, 3.4, 1.3, _de(lang, f'Stichprobe {i + 1}\n(mit Zurücklegen)', f'sample {i + 1}\n(with replacement)'), c, fs=10)
        _arrow(ax, (3.25, 3.3), (4.55, y + 0.65), ms=10)
        # kleiner Baum
        bx = 10.0; by = y + 0.65
        for (x0, y0), (x1, y1) in [((bx, by + 0.45), (bx - 0.8, by - 0.15)), ((bx, by + 0.45), (bx + 0.8, by - 0.15)), ((bx - 0.8, by - 0.15), (bx - 1.3, by - 0.65)), ((bx - 0.8, by - 0.15), (bx - 0.3, by - 0.65))]:
            ax.plot([x0, x1], [y0, y1], color=c, lw=1.6)
        for (x0, y0) in [(bx, by + 0.45), (bx - 0.8, by - 0.15), (bx + 0.8, by - 0.15), (bx - 1.3, by - 0.65), (bx - 0.3, by - 0.65)]: _circ(ax, x0, y0, 0.15, c)
        _arrow(ax, (8.05, y + 0.65), (8.6, y + 0.65), ms=10)
        ax.text(11.5, y + 0.65, _de(lang, ['→ gesund', '→ krank', '→ gesund'][i], ['→ healthy', '→ diseased', '→ healthy'][i]), fontsize=11, va='center', color=c, fontweight='bold')
        _arrow(ax, (14.2, y + 0.65), (16.3, 3.3), ms=10)
    _box(ax, 16.4, 2.6, 3.4, 1.4, _de(lang, 'Mehrheit\n2 : 1', 'majority\n2 : 1'), PURPLE, fs=11)
    _arrow(ax, (19.85, 3.3), (20.6, 3.3)); _box(ax, 20.7, 2.6, 3.1, 1.4, _de(lang, 'gesund', 'healthy'), GREEN, fs=12)
    ax.text(10.0, 6.35, _de(lang, 'je Knoten nur zufällige Teilmenge der Merkmale', 'only a random subset of features per node'), ha='center', fontsize=10.5, color='#444')


# ------------------------------------------------------------------ 5.9 Merkmalswichtigkeit
@_show
def importance_fig(lang='de', figsize=(12, 3.2)):
    from sklearn.ensemble import RandomForestRegressor
    from sklearn.inspection import permutation_importance
    rng = np.random.default_rng(5); n = 600
    rain = rng.normal(600, 120, n); temp = rng.normal(15, 1.5, n); N = rng.uniform(40, 220, n); ph = rng.normal(6.4, 0.5, n); noise = rng.normal(0, 1, n)
    y = 3 + 0.004 * rain + 0.15 * temp + 0.03 * N - 0.00009 * N ** 2 + 0.2 * ph + rng.normal(0, 0.4, n)
    X = np.c_[rain, temp, N, ph, noise]
    names = _de(lang, ['Niederschlag', 'Temperatur', 'N-Düngung', 'pH', 'Zufallszahl'], ['precipitation', 'temperature', 'N fertiliser', 'pH', 'random number'])
    rf = RandomForestRegressor(200, random_state=0, oob_score=True).fit(X[:400], y[:400])
    pi = permutation_importance(rf, X[400:], y[400:], n_repeats=10, random_state=0).importances_mean
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    fig.subplots_adjust(left=0.13, right=0.99, bottom=0.18, top=0.86, wspace=0.55)
    o = np.argsort(rf.feature_importances_)
    axs[0].barh(np.array(names)[o], rf.feature_importances_[o], color=BLUE); axs[0].set_title(_de(lang, 'Unreinheits-Wichtigkeit (Training)', 'impurity importance (training)'), fontsize=12)
    o = np.argsort(pi)
    axs[1].barh(np.array(names)[o], pi[o], color=ORANGE); axs[1].set_title(_de(lang, 'Permutations-Wichtigkeit (Test)', 'permutation importance (test)'), fontsize=12)
    for ax in axs: ax.tick_params(labelsize=10.5)
    axs[1].text(0.98, 0.04, f'R² (OOB) = {rf.oob_score_:.2f}'.replace('.', ',' if lang == 'de' else '.'), transform=axs[1].transAxes, ha='right', fontsize=10.5)


# ------------------------------------------------------------------ 5.10 SVM: maximaler Rand
def _svm_data(seed=1):
    rng = np.random.default_rng(seed)
    A = rng.normal([-1.2, -0.8], 0.45, (20, 2)); B = rng.normal([1.2, 0.9], 0.45, (20, 2))
    return np.r_[A, B], np.r_[np.zeros(20, int), np.ones(20, int)]


@_show
def svm_margin_fig(lang='de', figsize=(12, 3.4)):
    from sklearn.svm import SVC
    X, y = _svm_data()
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.03, top=0.86, wspace=0.06)
    xs = np.linspace(-3, 3, 10)
    ax = axs[0]; ax.scatter(*X.T, c=[[RED, GREEN][v] for v in y], s=22)
    for (a, b, c) in [(1.0, -0.15, GREY), (-0.3, 0.0, GREY), (2.5, 0.3, GREY)]: ax.plot(xs, -a * xs + b, color=c, lw=1.4, ls='--')
    ax.set_title(_de(lang, 'viele Geraden trennen – welche ist die beste?', 'many lines separate – which is best?'), fontsize=12)
    m = SVC(kernel='linear', C=1000).fit(X, y); w = m.coef_[0]; b = m.intercept_[0]
    ax = axs[1]; ax.scatter(*X.T, c=[[RED, GREEN][v] for v in y], s=22)
    for off, ls in [(0, '-'), (1, '--'), (-1, '--')]: ax.plot(xs, -(w[0] * xs + b - off) / w[1], color='k', lw=1.8 if off == 0 else 1.2, ls=ls)
    xx, yy = np.meshgrid(np.linspace(-3, 3, 200), np.linspace(-3, 3, 200)); Z = m.decision_function(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)
    ax.contourf(xx, yy, Z, levels=[-1, 1], colors=['#EEEEEE'], alpha=0.8)
    sv = m.support_vectors_; ax.scatter(*sv.T, s=160, facecolors='none', edgecolors='k', lw=1.8)
    ax.text(-2.8, -2.8, _de(lang, f'{len(sv)} Stützvektoren', f'{len(sv)} support vectors'), fontsize=11.5)
    n = w / np.linalg.norm(w); t = np.array([-n[1], n[0]]); t = t if t[1] > 0 else -t; p0 = -b * w / np.linalg.norm(w) ** 2 + 1.7 * t
    ax.annotate('', xy=p0 + n / np.linalg.norm(w), xytext=p0 - n / np.linalg.norm(w), arrowprops=dict(arrowstyle='<->', color=PURPLE, lw=1.8))
    ax.text(*(p0 + np.array([0.25, 0.25])), _de(lang, 'Rand ', 'margin ') + r'$2/\|\mathbf{w}\|$', color=PURPLE, fontsize=12)
    ax.set_title(_de(lang, 'SVM: Gerade mit maximalem Rand', 'SVM: line with maximum margin'), fontsize=12)
    for a in axs: a.set_xlim(-3, 3); a.set_ylim(-3, 3); a.set_aspect('equal'); _blank(a)


# ------------------------------------------------------------------ 5.10 Weicher Rand: Parameter C
@_show
def svm_soft_fig(lang='de', figsize=(12, 3.3)):
    from sklearn.svm import SVC
    rng = np.random.default_rng(4)
    X = np.r_[rng.normal([-1, -0.7], 0.6, (40, 2)), rng.normal([1, 0.8], 0.6, (40, 2))]; y = np.r_[np.zeros(40, int), np.ones(40, int)]
    X = np.r_[X, [[1.0, 1.2]], [[-0.9, -0.6]]]; y = np.r_[y, [0, 1]]
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.03, top=0.86, wspace=0.06)
    xx, yy = np.meshgrid(np.linspace(-3, 3, 200), np.linspace(-3, 3, 200))
    for ax, C in zip(axs, [0.01, 1, 100]):
        m = SVC(kernel='linear', C=C).fit(X, y); Z = m.decision_function(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)
        ax.contourf(xx, yy, Z, levels=[-1, 1], colors=['#EEEEEE']); ax.contour(xx, yy, Z, levels=[-1, 0, 1], colors='k', linestyles=['--', '-', '--'], linewidths=[1, 1.8, 1])
        ax.scatter(*X.T, c=[[RED, GREEN][v] for v in y], s=14); ax.scatter(*m.support_vectors_.T, s=70, facecolors='none', edgecolors='k', lw=1)
        ax.set_xlim(-3, 3); ax.set_ylim(-3, 3); ax.set_aspect('equal'); _blank(ax)
        ax.set_title(f'C = {C}'.replace('.', ',' if lang == 'de' else '.') + _de(lang, [' – breiter Rand, viele Fehler erlaubt', '', ' – schmaler Rand, kaum Fehler erlaubt'][[0.01, 1, 100].index(C)],
                                                                         [' – wide margin, many errors allowed', '', ' – narrow margin, few errors allowed'][[0.01, 1, 100].index(C)]), fontsize=11)
        ax.text(0.03, 0.03, _de(lang, f'{len(m.support_vectors_)} Stützvektoren', f'{len(m.support_vectors_)} support vectors'), transform=ax.transAxes, fontsize=10.5)


# ------------------------------------------------------------------ 5.10 Kernel-Trick
@_show
def kernel_fig(lang='de', figsize=(12, 3.3)):
    from sklearn.svm import SVC
    rng = np.random.default_rng(2)
    x = np.r_[rng.uniform(-3, -1.2, 12), rng.uniform(-0.9, 0.9, 14), rng.uniform(1.2, 3, 12)]; y = (np.abs(x) < 1.05).astype(int)
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.04, right=0.99, bottom=0.18, top=0.86, wspace=0.22)
    axs[0].scatter(x, np.zeros_like(x), c=[[RED, GREEN][v] for v in y], s=40); axs[0].set_yticks([]); axs[0].set_xlabel('x')
    axs[0].set_title(_de(lang, '1 Merkmal: keine Schwelle trennt', '1 feature: no threshold separates'), fontsize=12)
    axs[1].scatter(x, x ** 2, c=[[RED, GREEN][v] for v in y], s=40); axs[1].axhline(1.2, color='k', ls='--')
    axs[1].set_xlabel('x'); axs[1].set_ylabel('$x^2$'); axs[1].set_title(_de(lang, r'abgebildet auf $(x, x^2)$: linear trennbar', r'mapped to $(x, x^2)$: linearly separable'), fontsize=12)
    Xc, yc = make_circles(200, factor=0.4, noise=0.08, random_state=1)
    m = SVC(kernel='rbf', C=1, gamma=1).fit(Xc, yc); _regions(axs[2], m, Xc, yc, h=150)
    axs[2].scatter(*m.support_vectors_.T, s=40, facecolors='none', edgecolors='k', lw=0.8)
    axs[2].set_title(_de(lang, 'RBF-Kernel: Grenze im Originalraum', 'RBF kernel: boundary in original space'), fontsize=12)


# ------------------------------------------------------------------ 5.10 Mehrere Klassen: One-vs-Rest und One-vs-One
@_show
def multiclass_fig(lang='de', figsize=(12, 3.2)):
    from sklearn.svm import SVC, LinearSVC
    from sklearn.multiclass import OneVsRestClassifier, OneVsOneClassifier
    X, y = make_blobs(150, centers=[[0, 0], [3, 0.5], [1.4, 2.8]], cluster_std=0.6, random_state=3)
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.03, top=0.84, wspace=0.06)
    lim = ((-2, 5), (-2, 4.8))
    ax = axs[0]; ax.scatter(*X.T, c=[[RED, GREEN, BLUE][v] for v in y], s=10)
    m = LinearSVC(C=1).fit(X, (y == 2).astype(int)); xs = np.linspace(-2, 5, 10)
    ax.plot(xs, -(m.coef_[0, 0] * xs + m.intercept_[0]) / m.coef_[0, 1], 'k--')
    ax.set_xlim(*lim[0]); ax.set_ylim(*lim[1]); _blank(ax); ax.set_title(_de(lang, 'One-vs-Rest: „blau“ gegen den Rest', 'one-vs-rest: “blue” vs the rest'), fontsize=11.5)
    _regions(axs[1], OneVsRestClassifier(LinearSVC(C=1)).fit(X, y), X, y, h=150, lim=lim); axs[1].set_title(_de(lang, 'One-vs-Rest: k Klassifikatoren', 'one-vs-rest: k classifiers'), fontsize=11.5)
    _regions(axs[2], OneVsOneClassifier(LinearSVC(C=1)).fit(X, y), X, y, h=150, lim=lim); axs[2].set_title(_de(lang, 'One-vs-One: k(k−1)/2 Klassifikatoren', 'one-vs-one: k(k−1)/2 classifiers'), fontsize=11.5)


# ------------------------------------------------------------------ 5.11 Satz von Bayes mit natürlichen Häufigkeiten
@_show
def bayes_tree_fig(lang='de', figsize=(12, 3.4)):
    fig, ax = _canvas(figsize, 24, 7)
    _box(ax, 9.5, 5.6, 5.0, 1.1, _de(lang, '1000 Pflanzen', '1000 plants'), GREY, fs=12)
    _box(ax, 2.5, 3.3, 5.0, 1.1, _de(lang, '20 befallen (2 %)', '20 infected (2 %)'), RED, fs=11.5)
    _box(ax, 16.5, 3.3, 5.0, 1.1, _de(lang, '980 gesund', '980 healthy'), GREEN, fs=11.5)
    _arrow(ax, (11, 5.55), (5.5, 4.45)); _arrow(ax, (13, 5.55), (18.5, 4.45))
    for x, t, c in [(0.3, _de(lang, '18 Test +\n(90 %)', '18 test +\n(90 %)'), RED), (5.0, _de(lang, '2 Test −', '2 test −'), '#c77'),
                    (14.3, _de(lang, '49 Test +\n(5 % Fehlalarm)', '49 test +\n(5 % false alarm)'), ORANGE), (19.6, _de(lang, '931 Test −', '931 test −'), '#6a6')]:
        _box(ax, x, 0.8, 4.2, 1.3, t, c, fs=10.5)
    _arrow(ax, (4.2, 3.25), (2.4, 2.15)); _arrow(ax, (5.8, 3.25), (7.0, 2.15)); _arrow(ax, (18.2, 3.25), (16.4, 2.15)); _arrow(ax, (19.8, 3.25), (21.7, 2.15))
    ax.text(12, 4.1, _de(lang, 'Test positiv: 18 + 49 = 67', 'test positive: 18 + 49 = 67'), ha='center', fontsize=12, fontweight='bold')
    ax.text(12, 3.2, r'$P(\mathrm{befallen} \mid +) = 18/67 \approx 27\,\%$' if lang == 'de' else r'$P(\mathrm{infected} \mid +) = 18/67 \approx 27\,\%$', ha='center', fontsize=13, color=PURPLE)


# ------------------------------------------------------------------ 5.11 Gaußscher Naive Bayes
@_show
def nb_fig(lang='de', figsize=(12, 3.2)):
    from scipy.stats import norm
    rng = np.random.default_rng(1)
    a = rng.normal(0.42, 0.07, 60); b = rng.normal(0.68, 0.08, 140)
    xs = np.linspace(0.15, 0.95, 300)
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1.25, 1]})
    fig.subplots_adjust(left=0.06, right=0.99, bottom=0.2, top=0.86, wspace=0.2)
    ax = axs[0]
    pa = 0.3 * norm.pdf(xs, a.mean(), a.std()); pb = 0.7 * norm.pdf(xs, b.mean(), b.std())
    ax.plot(a, np.full(60, -0.15), '|', color=RED, ms=10); ax.plot(b, np.full(140, -0.35), '|', color=GREEN, ms=10)
    ax.plot(xs, pa, color=RED, lw=2.2, label=_de(lang, r'$P(x \mid \mathrm{krank})\,P(\mathrm{krank})$', r'$P(x \mid \mathrm{diseased})\,P(\mathrm{diseased})$'))
    ax.plot(xs, pb, color=GREEN, lw=2.2, label=_de(lang, r'$P(x \mid \mathrm{gesund})\,P(\mathrm{gesund})$', r'$P(x \mid \mathrm{healthy})\,P(\mathrm{healthy})$'))
    cut = xs[np.argmin(np.abs(pa - pb) + (xs < 0.4) * 10)]; ax.axvline(cut, color='k', ls='--')
    ax.set_xlabel('NDVI'); ax.set_yticks([]); ax.legend(frameon=False, fontsize=10, loc='upper left')
    ax.set_title(_de(lang, 'je Klasse eine Normalverteilung, gewichtet mit Prior', 'one normal distribution per class, weighted by prior'), fontsize=11.5)
    ax = axs[1]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    ax.text(0.2, 8.5, r'$P(C \mid x_1, \dots, x_n) \propto P(C) \prod_{j=1}^{n} P(x_j \mid C)$', fontsize=14)
    ax.text(0.2, 6.4, _de(lang, '„naiv“: Merkmale gelten innerhalb einer\nKlasse als unabhängig', '“naive”: features are assumed to be\nindependent within a class'), fontsize=11.5, va='top')
    ax.text(0.2, 3.6, _de(lang, 'schnell, wenige Daten nötig, gut für Text\n(Spam), oft überraschend gut', 'fast, needs little data, good for text\n(spam), often surprisingly good'), fontsize=11.5, va='top')
