# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 4 (Unüberwachtes Lernen). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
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


# ------------------------------------------------------------------ 4.1 Drei Aufgaben des unüberwachten Lernens
@_show
def unsup_tasks_fig(lang='de', figsize=(12, 3.4)):
    rng = np.random.default_rng(3)
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.86, wspace=0.08)
    X, y = make_blobs(240, centers=[[0, 0], [3, 2.5], [4, -0.5]], cluster_std=0.6, random_state=2)
    axs[0].scatter(X[:, 0], X[:, 1], s=12, c=_cols(y)); axs[0].set_title(_de(lang, 'Clustering: Gruppen finden', 'clustering: find groups'), fontsize=13)
    t = rng.normal(0, 1, 200); X2 = np.c_[t, 0.75 * t + rng.normal(0, 0.25, 200)]
    axs[1].scatter(X2[:, 0], X2[:, 1], s=10, color=GREY, alpha=0.7)
    axs[1].annotate('', xy=(2.6, 1.95), xytext=(-2.6, -1.95), arrowprops=dict(arrowstyle='->', color=ORANGE, lw=2.5))
    axs[1].text(-2.4, 1.6, _de(lang, '2 Merkmale →\n1 Richtung', '2 features →\n1 direction'), fontsize=12, color=ORANGE, fontweight='bold')
    axs[1].set_title(_de(lang, 'Dimensionsreduktion', 'dimensionality reduction'), fontsize=13)
    X3 = rng.normal(0, 1, (200, 2)); out = np.array([[3.2, 2.8], [-3.0, 2.6], [2.9, -2.9]])
    axs[2].scatter(X3[:, 0], X3[:, 1], s=10, color=GREY, alpha=0.7); axs[2].scatter(out[:, 0], out[:, 1], s=60, color=RED)
    for o in out: axs[2].add_patch(Circle(o, 0.45, fill=False, ec=RED, lw=1.5))
    axs[2].set_title(_de(lang, 'Anomalieerkennung', 'anomaly detection'), fontsize=13)
    for ax in axs: _blank(ax)


# ------------------------------------------------------------------ 4.2 Clustering ist subjektiv
@_show
def subjective_fig(lang='de', figsize=(12, 3.2)):
    rng = np.random.default_rng(5)
    pos = np.array([[x, y] for x in range(4) for y in range(3)], float) + rng.normal(0, 0.08, (12, 2))
    shape = np.array([0, 1, 2] * 4); colr = np.array([0] * 6 + [1] * 6)
    rng.shuffle(colr)
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.84, wspace=0.08)
    mk = ['o', 's', '^']; cc = [GREEN, ORANGE]
    for ax in axs:
        for i in range(12): ax.scatter(*pos[i], marker=mk[shape[i]], s=260, color=cc[colr[i]], edgecolor='white')
        ax.set_xlim(-0.7, 3.7); ax.set_ylim(-0.7, 2.7); _blank(ax)
    axs[0].set_title(_de(lang, 'Objekte', 'objects'), fontsize=13)
    for s in range(3):
        axs[1].add_patch(FancyBboxPatch((-0.45, s - 0.38), 3.9, 0.76, boxstyle='round,pad=0.02,rounding_size=0.3', fill=False, ec=PURPLE, lw=2))
    axs[1].set_title(_de(lang, 'gruppiert nach Form', 'grouped by shape'), fontsize=13, color=PURPLE)
    for i in range(12): axs[2].add_patch(Circle(pos[i], 0.36, fill=False, ec=cc[colr[i]], lw=2.5))
    axs[2].set_title(_de(lang, 'gruppiert nach Farbe', 'grouped by colour'), fontsize=13, color=GREEN)


# ------------------------------------------------------------------ 4.2 Cluster haben viele Formen
@_show
def cluster_shapes_fig(lang='de', figsize=(12, 3.0)):
    rng = np.random.default_rng(1)
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.84, wspace=0.08)
    X, y = make_blobs(240, centers=[[0, 0], [4, 0], [2, 3.4]], cluster_std=0.6, random_state=1)
    axs[0].scatter(X[:, 0], X[:, 1], s=10, c=_cols(y)); axs[0].set_title(_de(lang, 'kompakt, rund', 'compact, round'), fontsize=12.5)
    X, y = make_blobs(240, centers=[[0, 0], [0, 3]], cluster_std=0.5, random_state=3); X = X @ np.array([[2.4, 0.0], [0.9, 0.35]])
    axs[1].scatter(X[:, 0], X[:, 1], s=10, c=_cols(y)); axs[1].set_title(_de(lang, 'langgestreckt', 'elongated'), fontsize=12.5)
    X, y = make_circles(300, factor=0.45, noise=0.05, random_state=0)
    axs[2].scatter(X[:, 0], X[:, 1], s=10, c=_cols(y)); axs[2].set_title(_de(lang, 'verschachtelt', 'nested'), fontsize=12.5)
    X, y = make_blobs(200, centers=[[0, 0], [3, 0]], cluster_std=[0.3, 1.0], random_state=4)
    N = rng.uniform(-3, 6, (40, 2))
    axs[3].scatter(X[:, 0], X[:, 1], s=10, c=_cols(y)); axs[3].scatter(N[:, 0], N[:, 1], s=14, color='#bbbbbb', marker='x')
    axs[3].set_title(_de(lang, 'ungleich dicht + Rauschen', 'unequal density + noise'), fontsize=12.5)
    for ax in axs: _blank(ax)


# ------------------------------------------------------------------ 4.2 Beispiel: Managementzonen aus mehreren Datenschichten
def _field_layers(h=60, w=90, seed=2):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w]
    base = ndi.gaussian_filter(rng.normal(0, 1, (h, w)), 9)
    base = (base - base.min()) / (base.max() - base.min())
    clay = 0.3 + 0.6 * base + 0.25 * np.exp(-((xx - 70) ** 2 + (yy - 15) ** 2) / 200)
    ec = 8 + 40 * clay + rng.normal(0, 1.5, (h, w))                       # Leitfähigkeit mS/m
    elev = 50 + 4 * (xx / w) - 3 * base + ndi.gaussian_filter(rng.normal(0, 0.3, (h, w)), 3)
    ndvi = 0.55 + 0.25 * np.clip(clay - 0.3, 0, 0.6) - 0.15 * np.exp(-((xx - 20) ** 2 + (yy - 45) ** 2) / 120) + rng.normal(0, 0.02, (h, w))
    return ec, elev, ndvi


@_show
def zones_fig(lang='de', figsize=(12, 3.0)):
    from matplotlib.colors import ListedColormap
    ec, elev, ndvi = _field_layers()
    F = np.c_[ec.ravel(), elev.ravel(), ndvi.ravel()]
    Fz = (F - F.mean(0)) / F.std(0)
    km = KMeans(3, n_init=10, random_state=0).fit(Fz)
    order = np.argsort(km.cluster_centers_[:, 0]); lab = np.argsort(order)[km.labels_].reshape(ec.shape)
    lab = ndi.median_filter(lab, 5)
    fig, axs = plt.subplots(1, 5, figsize=figsize, gridspec_kw={'width_ratios': [1, 1, 1, 0.35, 1]})
    fig.subplots_adjust(left=0.005, right=0.995, bottom=0.03, top=0.82, wspace=0.06)
    for ax, im, t, cm in [(axs[0], ec, _de(lang, 'Leitfähigkeit (Grubber)', 'conductivity (cultivator)'), 'YlOrBr'),
                          (axs[1], elev, _de(lang, 'Höhe (Drohne)', 'elevation (drone)'), 'terrain'),
                          (axs[2], ndvi, _de(lang, 'NDVI (Satellit)', 'NDVI (satellite)'), 'RdYlGn')]:
        ax.imshow(im, cmap=cm); ax.set_title(t, fontsize=11.5); _blank(ax)
    axs[3].axis('off'); axs[3].set_xlim(0, 1); axs[3].set_ylim(0, 1)
    _arrow(axs[3], (0.05, 0.5), (0.95, 0.5), ms=22, lw=2.5)
    axs[3].text(0.5, 0.62, 'k-Means', ha='center', fontsize=11, fontweight='bold')
    axs[4].imshow(lab, cmap=ListedColormap(['#e9c46a', '#a7c957', '#2a9d8f'])); _blank(axs[4])
    axs[4].set_title(_de(lang, '3 Zonen', '3 zones'), fontsize=11.5)


# ------------------------------------------------------------------ 4.3 Silhouette
@_show
def silhouette_fig(lang='de', figsize=(12, 3.3)):
    X, y = make_blobs(150, centers=[[0, 0], [3.2, 0.5], [1.4, 2.8]], cluster_std=0.65, random_state=7)
    lab = KMeans(3, n_init=10, random_state=0).fit_predict(X)
    s = silhouette_samples(X, lab)
    fig, axs = plt.subplots(1, 3, figsize=figsize, gridspec_kw={'width_ratios': [1, 1.2, 1.3]})
    fig.subplots_adjust(left=0.01, right=0.98, bottom=0.17, top=0.86, wspace=0.3)
    ax = axs[0]; ax.scatter(X[:, 0], X[:, 1], s=10, c=_cols(lab)); _blank(ax)
    i = np.argmin(np.abs(s - 0.35)); p = X[i]
    same = X[lab == lab[i]]; other = [X[lab == k] for k in range(3) if k != lab[i]]
    for q in same[::6]: ax.plot([p[0], q[0]], [p[1], q[1]], color=GREEN, lw=0.8)
    nb = min(other, key=lambda o: np.linalg.norm(o - p, axis=1).mean())
    for q in nb[::6]: ax.plot([p[0], q[0]], [p[1], q[1]], color=RED, lw=0.8, ls='--')
    ax.plot(*p, marker='*', ms=16, color='k')
    ax.set_title(_de(lang, 'Stern: a = eigener Cluster,\nb = nächster Cluster', 'star: a = own cluster,\nb = nearest cluster'), fontsize=11)
    ax = axs[1]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    ax.text(5, 7.2, r'$s = \dfrac{b - a}{\max(a,\, b)}$', ha='center', fontsize=20)
    ax.text(5, 4.6, _de(lang, 'a: mittlerer Abstand im eigenen Cluster', 'a: mean distance within own cluster'), ha='center', fontsize=11, color=GREEN)
    ax.text(5, 3.5, _de(lang, 'b: mittlerer Abstand zum nächsten Cluster', 'b: mean distance to nearest cluster'), ha='center', fontsize=11, color=RED)
    ax.text(5, 1.6, _de(lang, 's ≈ 1: gut zugeordnet · s ≈ 0: auf der Grenze\ns < 0: wohl falscher Cluster', 's ≈ 1: well assigned · s ≈ 0: on the border\ns < 0: probably wrong cluster'), ha='center', fontsize=11)
    ax = axs[2]; y0 = 0
    for k in range(3):
        v = np.sort(s[lab == k]); ax.barh(np.arange(y0, y0 + len(v)), v, height=1.0, color=PAL[k]); y0 += len(v) + 6
    ax.axvline(s.mean(), color='k', ls='--', lw=1.2)
    ax.text(s.mean() + 0.02, 2, (_de(lang, 'Mittel ', 'mean ') + f'{s.mean():.2f}').replace('.', ',' if lang == 'de' else '.'), fontsize=11)
    ax.set_yticks([]); ax.set_xlim(-0.2, 1); ax.set_xlabel(_de(lang, 'Silhouettenwert s', 'silhouette value s'))
    ax.set_title(_de(lang, 'Silhouetten aller Punkte', 'silhouettes of all points'), fontsize=11.5)


# ------------------------------------------------------------------ 4.3 Verfahrensklassen
@_show
def families_fig(lang='de', figsize=(12, 3.2)):
    X, _ = make_blobs(160, centers=[[0, 0], [3, 0.4], [1.5, 2.6]], cluster_std=0.55, random_state=4)
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.82, wspace=0.08)
    km = KMeans(3, n_init=10, random_state=0).fit(X)
    axs[0].scatter(X[:, 0], X[:, 1], s=9, c=_cols(km.labels_))
    axs[0].scatter(*km.cluster_centers_.T, marker='^', s=180, c=PAL[:3], edgecolor='k')
    axs[0].set_title(_de(lang, 'zentroidbasiert\n(k-Means)', 'centroid-based\n(k-means)'), fontsize=12)
    from scipy.cluster.hierarchy import linkage, dendrogram
    Z = linkage(X[::8], 'ward')
    dendrogram(Z, ax=axs[1], no_labels=True, color_threshold=Z[-3, 2] + 0.01, above_threshold_color='#999', link_color_func=None)
    axs[1].set_title(_de(lang, 'hierarchisch\n(Dendrogramm)', 'hierarchical\n(dendrogram)'), fontsize=12)
    db = DBSCAN(eps=0.45, min_samples=5).fit(X)
    axs[2].scatter(X[:, 0], X[:, 1], s=9, c=_cols(db.labels_))
    for p in X[db.core_sample_indices_][::7]: axs[2].add_patch(Circle(p, 0.45, fill=False, ec='#999', lw=0.6))
    axs[2].set_title(_de(lang, 'dichtebasiert\n(DBSCAN)', 'density-based\n(DBSCAN)'), fontsize=12); axs[2].set_aspect('equal', adjustable='datalim')
    gm = GaussianMixture(3, random_state=0).fit(X)
    axs[3].scatter(X[:, 0], X[:, 1], s=9, c=_cols(gm.predict(X)))
    _ellipses(axs[3], gm)
    axs[3].set_title(_de(lang, 'verteilungsbasiert\n(Gauß-Mischung)', 'distribution-based\n(Gaussian mixture)'), fontsize=12)
    for ax in axs: _blank(ax)


def _ellipses(ax, gm, k_cols=None, nsig=(1, 2)):
    from matplotlib.patches import Ellipse
    for k in range(gm.n_components):
        C = gm.covariances_[k] if gm.covariance_type == 'full' else np.diag(gm.covariances_[k])
        v, w = np.linalg.eigh(C); ang = np.degrees(np.arctan2(w[1, 1], w[0, 1]))
        for n in nsig:
            ax.add_patch(Ellipse(gm.means_[k], 2 * n * np.sqrt(v[1]), 2 * n * np.sqrt(v[0]), angle=ang, fill=False,
                                 ec=(k_cols or PAL)[k], lw=1.6 if n == 1 else 0.9, alpha=0.9))


# ------------------------------------------------------------------ 4.4 k-Means in Schritten
@_show
def kmeans_steps_fig(lang='de', figsize=(12, 3.0)):
    X, _ = make_blobs(150, centers=[[0, 0], [3.4, 0.3], [1.5, 2.9]], cluster_std=0.6, random_state=11)
    C = np.array([[0.3, 2.9], [0.8, 2.5], [1.2, 2.9]])
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.84, wspace=0.08)
    titles = [_de(lang, '1. Zentren zufällig', '1. random centres'), _de(lang, '2. zuordnen', '2. assign'),
              _de(lang, '3. Zentren verschieben', '3. move centres'), _de(lang, 'nach 6 Runden', 'after 6 rounds')]
    hist = [C.copy()]
    for _ in range(8):
        a = np.argmin(((X[:, None] - C[None]) ** 2).sum(2), 1); C = np.array([X[a == k].mean(0) for k in range(3)]); hist.append(C.copy())
    C0 = hist[0]; a0 = np.argmin(((X[:, None] - C0[None]) ** 2).sum(2), 1)
    states = [(None, C0, None), (a0, C0, None), (a0, hist[1], C0), (np.argmin(((X[:, None] - hist[6][None]) ** 2).sum(2), 1), hist[6], None)]
    for ax, t, (a, Cc, old) in zip(axs, titles, states):
        ax.scatter(X[:, 0], X[:, 1], s=9, c='#bbbbbb' if a is None else _cols(a))
        if old is not None:
            for k in range(3): _arrow(ax, old[k], Cc[k], color='k', lw=1.4, ms=12)
        ax.scatter(Cc[:, 0], Cc[:, 1], marker='^', s=200, c=PAL[:3], edgecolor='k', zorder=5)
        ax.set_title(t, fontsize=12.5); _blank(ax)


# ------------------------------------------------------------------ 4.4 Voronoi-Zerlegung
@_show
def voronoi_fig(lang='de', figsize=(10, 3.2)):
    X, _ = make_blobs(200, centers=[[0, 0], [3.4, 0.3], [1.5, 2.9], [4, 3.2]], cluster_std=0.55, random_state=11)
    km = KMeans(4, n_init=10, random_state=0).fit(X)
    fig, ax = plt.subplots(figsize=figsize); fig.subplots_adjust(left=0.01, right=0.99, bottom=0.02, top=0.98)
    xx, yy = np.meshgrid(np.linspace(-2, 6, 400), np.linspace(-2, 5, 300))
    Z = km.predict(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)
    from matplotlib.colors import ListedColormap
    ax.contourf(xx, yy, Z, levels=np.arange(-0.5, 4), cmap=ListedColormap(['#DCE8FB', '#FCE6CF', '#DFF2E7', '#EADCF2']))
    ax.contour(xx, yy, Z, levels=np.arange(0.5, 3.6), colors='#666', linewidths=1)
    ax.scatter(X[:, 0], X[:, 1], s=9, c=_cols(km.labels_))
    ax.scatter(*km.cluster_centers_.T, marker='^', s=220, c=PAL[:4], edgecolor='k')
    ax.set_aspect('equal'); _blank(ax)


# ------------------------------------------------------------------ 4.4 Wahl von k
@_show
def elbow_fig(lang='de', figsize=(12, 3.2)):
    X, _ = make_blobs(300, centers=4, cluster_std=0.8, random_state=21)
    ks = range(1, 10); w = []; s = []
    for k in ks:
        km = KMeans(k, n_init=10, random_state=0).fit(X); w.append(km.inertia_)
        s.append(silhouette_score(X, km.labels_) if k > 1 else np.nan)
    fig, axs = plt.subplots(1, 3, figsize=figsize, gridspec_kw={'width_ratios': [0.9, 1.2, 1.2]})
    fig.subplots_adjust(left=0.02, right=0.98, bottom=0.2, top=0.86, wspace=0.35)
    axs[0].scatter(X[:, 0], X[:, 1], s=8, color=GREY); _blank(axs[0]); axs[0].set_title(_de(lang, 'Daten', 'data'), fontsize=12.5)
    axs[1].plot(ks, w, 'o-', color=BLUE, lw=2); axs[1].set_xlabel('k'); axs[1].set_ylabel('WCSS')
    axs[1].set_title(_de(lang, 'Ellbogen-Methode', 'elbow method'), fontsize=12.5)
    axs[1].annotate(_de(lang, 'Knick bei k = 4', 'kink at k = 4'), xy=(4, w[3]), xytext=(5.2, w[0] * 0.45), fontsize=11.5, arrowprops=dict(arrowstyle='->'))
    axs[2].plot(ks, s, 'o-', color=GREEN, lw=2); axs[2].set_xlabel('k'); axs[2].set_ylabel(_de(lang, 'mittlere Silhouette', 'mean silhouette'))
    axs[2].set_title(_de(lang, 'Silhouette: Maximum suchen', 'silhouette: look for maximum'), fontsize=12.5)
    axs[2].plot(4, s[3], 'o', ms=14, mfc='none', mec=RED, mew=2)


# ------------------------------------------------------------------ 4.4 Wo k-Means scheitert
@_show
def kmeans_fail_fig(lang='de', figsize=(12, 3.0)):
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.84, wspace=0.08)
    X, _ = make_moons(300, noise=0.06, random_state=0)
    axs[0].scatter(X[:, 0], X[:, 1], s=8, c=_cols(KMeans(2, n_init=10, random_state=0).fit_predict(X))); axs[0].set_title(_de(lang, 'nicht konvex', 'non-convex'), fontsize=12.5)
    X, _ = make_circles(300, factor=0.45, noise=0.05, random_state=0)
    axs[1].scatter(X[:, 0], X[:, 1], s=8, c=_cols(KMeans(2, n_init=10, random_state=0).fit_predict(X))); axs[1].set_title(_de(lang, 'verschachtelt', 'nested'), fontsize=12.5)
    X, _ = make_blobs([400, 30], centers=[[0, 0], [2.6, 0]], cluster_std=[1.0, 0.25], random_state=2)
    axs[2].scatter(X[:, 0], X[:, 1], s=8, c=_cols(KMeans(2, n_init=10, random_state=0).fit_predict(X))); axs[2].set_title(_de(lang, 'ungleich groß', 'unequal size'), fontsize=12.5)
    X, _ = make_blobs(200, centers=[[0, 0], [3, 0]], cluster_std=0.5, random_state=3); X = np.r_[X, [[12, 6]]]
    lab = KMeans(2, n_init=10, random_state=0).fit_predict(X)
    axs[3].scatter(X[:, 0], X[:, 1], s=8, c=_cols(lab)); axs[3].set_title(_de(lang, 'Ausreißer', 'outlier'), fontsize=12.5)
    axs[3].annotate(_de(lang, 'eigener\nCluster', 'own\ncluster'), xy=(12, 6), xytext=(8.5, 3.5), fontsize=11, arrowprops=dict(arrowstyle='->'))
    for ax in axs: _blank(ax)


# ------------------------------------------------------------------ 4.5 Hierarchisches Clustering: Dendrogramm
def _hac_points():
    P = np.array([[1, 1], [1.5, 1.4], [1.2, 2.0], [4, 4.2], [4.6, 3.8], [4.3, 4.8], [5.2, 4.6], [7.5, 1.4], [8.1, 1.0], [7.8, 2.0]])
    return P


@_show
def dendrogram_fig(lang='de', figsize=(12, 3.4)):
    from scipy.cluster.hierarchy import linkage, dendrogram, fcluster
    P = _hac_points(); names = 'ABCDEFGHIJ'
    Z = linkage(P, 'average')
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1, 1.4]})
    fig.subplots_adjust(left=0.02, right=0.98, bottom=0.12, top=0.88, wspace=0.12)
    from scipy.cluster.hierarchy import set_link_color_palette, to_tree
    set_link_color_palette([BLUE, ORANGE, GREEN])
    dd = dendrogram(Z, no_plot=True, labels=list(names), color_threshold=Z[-2, 2] - 0.01, above_threshold_color='#888')
    colr = {l: c for l, c in zip(dd['ivl'], dd['leaves_color_list'])}
    ax = axs[0]
    for i, p in enumerate(P):
        ax.scatter(*p, s=120, color=colr[names[i]]); ax.text(p[0] + 0.18, p[1] + 0.12, names[i], fontsize=12)
    root = to_tree(Z); nodes = []
    def walk(n):
        if not n.is_leaf(): nodes.append(n); walk(n.left); walk(n.right)
    walk(root)
    for n in nodes:
        Q = P[n.pre_order()]
        if len(Q) <= 4:
            c = Q.mean(0); r = np.max(np.linalg.norm(Q - c, axis=1)) + 0.35
            ax.add_patch(Circle(c, r, fill=False, ec='#999', lw=0.9, ls='--'))
    ax.set_xlim(0, 9.2); ax.set_ylim(0, 5.8); ax.set_aspect('equal'); _blank(ax)
    ax.set_title(_de(lang, 'Punkte und Zusammenführungen', 'points and merges'), fontsize=12.5)
    ax = axs[1]
    dendrogram(Z, ax=ax, labels=list(names), color_threshold=Z[-2, 2] - 0.01, above_threshold_color='#888')
    ax.axhline((Z[-2, 2] + Z[-3, 2]) / 2, color=RED, ls='--', lw=1.6)
    ax.text(ax.get_xlim()[1] * 0.98, (Z[-2, 2] + Z[-3, 2]) / 2 + 0.12, _de(lang, 'Schnitt → 3 Cluster', 'cut → 3 clusters'), ha='right', color=RED, fontsize=11.5)
    ax.set_ylabel(_de(lang, 'Abstand beim Zusammenführen', 'distance at merge'))
    ax.set_title(_de(lang, 'Dendrogramm (Average Linkage)', 'dendrogram (average linkage)'), fontsize=12.5)
    for s in ('top', 'right'): ax.spines[s].set_visible(False)


# ------------------------------------------------------------------ 4.5 Linkage-Varianten
@_show
def linkage_fig(lang='de', figsize=(12, 3.0)):
    A = np.array([[0, 0], [0.5, 0.9], [1.0, 0.2], [0.4, -0.6]]); B = np.array([[3.2, 0.4], [3.8, 1.1], [4.2, 0.0], [3.6, -0.5]])
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.82, wspace=0.08)
    D = np.linalg.norm(A[:, None] - B[None], axis=2)
    i, j = np.unravel_index(D.argmin(), D.shape); k, l = np.unravel_index(D.argmax(), D.shape)
    tt = [('Single', _de(lang, 'nächste Punkte', 'closest points')), ('Complete', _de(lang, 'fernste Punkte', 'farthest points')),
          ('Average', _de(lang, 'Mittel aller Paare', 'mean of all pairs')), ('Ward', _de(lang, 'Zuwachs der Streuung', 'increase in variance'))]
    for n, ax in enumerate(axs):
        ax.scatter(*A.T, s=70, color=BLUE, zorder=3); ax.scatter(*B.T, s=70, color=ORANGE, zorder=3)
        if n == 0: ax.plot(*np.c_[A[i], B[j]], color='k', lw=2)
        if n == 1: ax.plot(*np.c_[A[k], B[l]], color='k', lw=2)
        if n == 2:
            for p in A:
                for q in B: ax.plot(*np.c_[p, q], color='k', lw=0.6, alpha=0.5)
        if n == 3:
            ca, cb = A.mean(0), B.mean(0); cab = np.r_[A, B].mean(0)
            for p in np.r_[A, B]: ax.plot(*np.c_[p, cab], color=PURPLE, lw=0.8)
            ax.plot(*cab, marker='^', ms=12, color=PURPLE, mec='k')
        ax.set_title(f'{tt[n][0]} Linkage\n{tt[n][1]}', fontsize=12); ax.set_xlim(-0.7, 4.9); ax.set_ylim(-1.2, 1.7); _blank(ax)


# ------------------------------------------------------------------ 4.6 DBSCAN: Kern-, Rand- und Rauschpunkte
@_show
def dbscan_concept_fig(lang='de', figsize=(12, 3.4)):
    P = np.array([[1, 1], [1.6, 1.2], [1.3, 1.7], [0.8, 1.6], [2.2, 1.5], [2.0, 2.1], [2.8, 1.9], [3.45, 2.3], [4.8, 0.7], [1.6, 0.5]])
    eps, mp = 0.75, 4
    D = np.linalg.norm(P[:, None] - P[None], axis=2); nb = (D <= eps).sum(1)
    core = nb >= mp; border = ~core & ((D <= eps) & core[None]).any(1); noise = ~core & ~border
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1.25, 1]})
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.03, top=0.9, wspace=0.05)
    ax = axs[0]
    for i, p in enumerate(P):
        if core[i]: ax.add_patch(Circle(p, eps, fc=LBLUE, ec=BLUE, lw=0.8, alpha=0.5))
    for i, p in enumerate(P):
        if border[i]: ax.add_patch(Circle(p, eps, fill=False, ec=ORANGE, lw=1, ls='--'))
        if noise[i]: ax.add_patch(Circle(p, eps, fill=False, ec='#aaa', lw=1, ls=':'))
    ax.scatter(*P[core].T, s=110, color=BLUE, zorder=4, label=_de(lang, 'Kernpunkt: ≥ minPts Punkte im Kreis', 'core point: ≥ minPts points in circle'))
    ax.scatter(*P[border].T, s=110, color=ORANGE, zorder=4, label=_de(lang, 'Randpunkt: im Kreis eines Kernpunkts', 'border point: in a core point’s circle'))
    ax.scatter(*P[noise].T, s=110, color='#999', marker='X', zorder=4, label=_de(lang, 'Rauschen', 'noise'))
    c0 = np.where(core)[0][0]
    ax.annotate('', xy=P[c0] + [eps, 0], xytext=P[c0], arrowprops=dict(arrowstyle='<->', color='k'))
    ax.text(P[c0][0] + eps / 2, P[c0][1] - 0.15, 'ε', ha='center', fontsize=14)
    ax.set_aspect('equal'); ax.set_xlim(-0.2, 5.7); ax.set_ylim(-0.2, 3.2); _blank(ax)
    ax.legend(loc='lower right', fontsize=10, frameon=True, bbox_to_anchor=(1.0, -0.02))
    ax.set_title(_de(lang, 'ε = 0,75 · minPts = 4', 'ε = 0.75 · minPts = 4'), fontsize=12.5)
    ax = axs[1]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    steps = [_de(lang, '1. Für jeden Punkt: Punkte im Radius ε zählen\n    (der Punkt selbst zählt mit)', '1. for every point: count points within ε\n    (the point itself counts)'),
             _de(lang, '2. ≥ minPts Punkte → Kernpunkt', '2. ≥ minPts points → core point'),
             _de(lang, '3. Kernpunkte, die sich erreichen,\n    bilden einen Cluster', '3. core points that reach each other\n    form a cluster'),
             _de(lang, '4. Randpunkte kommen zum Cluster\n    ihres Kernpunkts', '4. border points join the cluster\n    of their core point'),
             _de(lang, '5. Der Rest ist Rauschen', '5. the rest is noise')]
    for i, t in enumerate(steps): ax.text(0.2, 9.0 - i * 1.9, t, fontsize=11.5, va='top')


# ------------------------------------------------------------------ 4.6 k-Distanz-Diagramm zur Wahl von ε
@_show
def kdist_fig(lang='de', figsize=(12, 3.2)):
    from sklearn.neighbors import NearestNeighbors
    X, _ = make_moons(300, noise=0.07, random_state=1); rng = np.random.default_rng(2)
    X = np.r_[X, rng.uniform([-1.4, -0.9], [2.4, 1.4], (25, 2))]
    k = 5
    d = np.sort(NearestNeighbors(n_neighbors=k + 1).fit(X).kneighbors(X)[0][:, k])
    eps = 0.16
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1.2, 1]})
    fig.subplots_adjust(left=0.07, right=0.99, bottom=0.18, top=0.88, wspace=0.12)
    axs[0].plot(d, color=BLUE, lw=2); axs[0].axhline(eps, color=RED, ls='--')
    axs[0].text(10, eps + 0.02, _de(lang, 'Knick → ε ≈ 0,16', 'kink → ε ≈ 0.16'), color=RED, fontsize=11.5)
    axs[0].set_xlabel(_de(lang, 'Punkte, sortiert', 'points, sorted')); axs[0].set_ylabel(_de(lang, 'Abstand zum 5. Nachbarn', 'distance to 5th neighbour'))
    axs[0].set_title(_de(lang, 'k-Distanz-Diagramm (k = minPts)', 'k-distance plot (k = minPts)'), fontsize=12.5)
    lab = DBSCAN(eps=eps, min_samples=k).fit_predict(X)
    axs[1].scatter(X[:, 0], X[:, 1], s=9, c=_cols(lab)); _blank(axs[1])
    axs[1].set_title(_de(lang, f'DBSCAN: {lab.max() + 1} Cluster, {np.sum(lab < 0)} Rauschpunkte', f'DBSCAN: {lab.max() + 1} clusters, {np.sum(lab < 0)} noise points'), fontsize=12.5)


# ------------------------------------------------------------------ 4.7 Gauß-Mischmodell: weiche Zuordnung
@_show
def gmm_fig(lang='de', figsize=(12, 3.3)):
    rng = np.random.default_rng(3)
    X = np.r_[rng.multivariate_normal([0, 0], [[1.6, 0.9], [0.9, 0.8]], 200), rng.multivariate_normal([3.2, 0.2], [[0.3, 0], [0, 0.6]], 120)]
    gm = GaussianMixture(2, random_state=1).fit(X); P = gm.predict_proba(X)
    fig, axs = plt.subplots(1, 3, figsize=figsize, gridspec_kw={'width_ratios': [1, 1, 1]})
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.16, top=0.86, wspace=0.15)
    km = KMeans(2, n_init=10, random_state=0).fit(X)
    axs[0].scatter(X[:, 0], X[:, 1], s=9, c=_cols(km.labels_)); _blank(axs[0]); axs[0].set_aspect('equal', adjustable='datalim')
    axs[0].set_title(_de(lang, 'k-Means: harte Grenze', 'k-means: hard boundary'), fontsize=12.5)
    k0 = np.argmin(gm.means_[:, 0])
    cols = np.c_[np.array([0.18, 0.44, 0.87])[None] * P[:, [k0]] + np.array([0.9, 0.49, 0.13])[None] * P[:, [1 - k0]], np.ones(len(X))]
    axs[1].scatter(X[:, 0], X[:, 1], s=9, c=np.clip(cols, 0, 1)); _ellipses(axs[1], gm, k_cols=[BLUE, ORANGE] if k0 == 0 else [ORANGE, BLUE])
    _blank(axs[1]); axs[1].set_aspect('equal', adjustable='datalim')
    axs[1].set_title(_de(lang, 'GMM: Ellipsen, Mischfarben = unsicher', 'GMM: ellipses, mixed colours = uncertain'), fontsize=12)
    xs = np.linspace(-3.5, 5, 400)
    from scipy.stats import norm
    for k, c in [(k0, BLUE), (1 - k0, ORANGE)]:
        axs[2].plot(xs, gm.weights_[k] * norm.pdf(xs, gm.means_[k, 0], np.sqrt(gm.covariances_[k][0, 0])), color=c, lw=2)
    tot = sum(gm.weights_[k] * norm.pdf(xs, gm.means_[k, 0], np.sqrt(gm.covariances_[k][0, 0])) for k in range(2))
    axs[2].plot(xs, tot, color='k', lw=1.2, ls='--', label=_de(lang, 'Summe', 'sum'))
    axs[2].set_yticks([]); axs[2].set_xlabel(_de(lang, 'Merkmal 1', 'feature 1')); axs[2].legend(frameon=False, fontsize=10.5)
    axs[2].set_title(_de(lang, 'Mischung zweier Normalverteilungen', 'mixture of two normal distributions'), fontsize=12)


# ------------------------------------------------------------------ 4.7 EM-Algorithmus in Schritten
@_show
def em_steps_fig(lang='de', figsize=(12, 3.0)):
    rng = np.random.default_rng(3)
    X = np.r_[rng.multivariate_normal([0, 0], [[1.2, 0.7], [0.7, 0.8]], 160), rng.multivariate_normal([3.0, 1.4], [[0.4, -0.1], [-0.1, 0.5]], 120)]
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.84, wspace=0.08)
    from scipy.stats import multivariate_normal as mvn
    from matplotlib.patches import Ellipse
    mu = np.array([[0.5, 3.0], [1.5, 3.2]]); S = np.array([np.eye(2), np.eye(2)]); w = np.array([0.5, 0.5]); snaps = {}
    for it in range(41):
        R = np.c_[[w[k] * mvn.pdf(X, mu[k], S[k]) for k in range(2)]].T; R /= R.sum(1, keepdims=True)
        if it in (0, 1, 4, 40): snaps[it] = (mu.copy(), S.copy(), R.copy())
        Nk = R.sum(0); w = Nk / len(X); mu = (R.T @ X) / Nk[:, None]
        S = np.array([((R[:, k, None] * (X - mu[k])).T @ (X - mu[k])) / Nk[k] + 1e-6 * np.eye(2) for k in range(2)])
    for ax, it in zip(axs, [0, 1, 4, 40]):
        m, Sg, P = snaps[it]
        cols = np.c_[np.array([0.18, 0.44, 0.87])[None] * P[:, [0]] + np.array([0.9, 0.49, 0.13])[None] * P[:, [1]], np.ones(len(X))]
        ax.scatter(X[:, 0], X[:, 1], s=8, c=np.clip(cols, 0, 1))
        for k, c in enumerate([BLUE, ORANGE]):
            v, U = np.linalg.eigh(Sg[k]); ang = np.degrees(np.arctan2(U[1, 1], U[0, 1]))
            for n in (1, 2): ax.add_patch(Ellipse(m[k], 2 * n * np.sqrt(v[1]), 2 * n * np.sqrt(v[0]), angle=ang, fill=False, ec=c, lw=1.6 if n == 1 else 0.9))
            ax.plot(*m[k], marker='^', ms=11, color=c, mec='k')
        ax.set_title(_de(lang, 'Start' if it == 0 else f'nach {it} Runde' + ('n' if it > 1 else ''), 'start' if it == 0 else f'after {it} round' + ('s' if it > 1 else '')), fontsize=12.5)
        ax.set_xlim(-3.5, 5); ax.set_ylim(-2.8, 5.2); _blank(ax)


# ------------------------------------------------------------------ 4.8 Vergleich der Verfahren
@_show
def comparison_fig(lang='de', figsize=(12, 4.6)):
    import warnings; warnings.filterwarnings('ignore')
    rng = np.random.default_rng(0)
    D = [make_blobs(300, centers=[[0, 0], [3, 0.5], [1.4, 2.6]], cluster_std=0.55, random_state=8)[0],
         make_moons(300, noise=0.06, random_state=0)[0], make_circles(300, factor=0.45, noise=0.05, random_state=0)[0],
         np.r_[make_blobs([250, 60], centers=[[0, 0], [2.5, 0.2]], cluster_std=[0.9, 0.2], random_state=2)[0], rng.uniform([-3, -3], [4, 3], (30, 2))]]
    from sklearn.preprocessing import StandardScaler
    algos = [('k-Means', lambda X, k: KMeans(k, n_init=10, random_state=0).fit_predict(X)),
             ('HAC (Ward)', lambda X, k: AgglomerativeClustering(k, linkage='ward').fit_predict(X)),
             ('HAC (Single)', lambda X, k: AgglomerativeClustering(k, linkage='single').fit_predict(X)),
             ('DBSCAN', lambda X, k: DBSCAN(eps=0.3, min_samples=6).fit_predict(X)),
             ('GMM', lambda X, k: GaussianMixture(k, random_state=0).fit_predict(X))]
    ks = [3, 2, 2, 2]
    fig, axs = plt.subplots(len(D), len(algos), figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.01, top=0.93, wspace=0.05, hspace=0.06)
    for i, X in enumerate(D):
        X = StandardScaler().fit_transform(X)
        for j, (n, f) in enumerate(algos):
            ax = axs[i, j]; lab = f(X, ks[i]); ax.scatter(X[:, 0], X[:, 1], s=3, c=_cols(lab)); _blank(ax)
            if i == 0: ax.set_title(n, fontsize=12)


# ------------------------------------------------------------------ 4.9 PCA: Idee
def _pca_cloud(seed=1, n=150):
    rng = np.random.default_rng(seed)
    t = rng.normal(0, 1, n); X = np.c_[t * 1.4 + rng.normal(0, 0.35, n), t * 0.9 + rng.normal(0, 0.45, n)]
    return X - X.mean(0)


@_show
def pca_idea_fig(lang='de', figsize=(12, 3.4)):
    X = _pca_cloud()
    ev, U = np.linalg.eigh(np.cov(X.T)); u1, u2 = U[:, 1], U[:, 0]
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.12, top=0.84, wspace=0.08)
    tot = X.var(0).sum()
    for ax, (d, t, c) in zip(axs[:2], [(np.array([0.2, 1.0]) / np.hypot(0.2, 1.0), _de(lang, 'schlechte Richtung', 'poor direction'), RED),
                                        (u1, _de(lang, 'beste Richtung = PC1', 'best direction = PC1'), ORANGE)]):
        z = X @ d; P = np.outer(z, d)
        ax.scatter(X[:, 0], X[:, 1], s=8, color=GREY, alpha=0.6)
        for k in range(0, len(X), 4): ax.plot([X[k, 0], P[k, 0]], [X[k, 1], P[k, 1]], color=c, lw=0.6, alpha=0.6)
        ax.plot([-4 * d[0], 4 * d[0]], [-4 * d[1], 4 * d[1]], color=c, lw=2); ax.scatter(P[:, 0], P[:, 1], s=8, color=c)
        ax.set_title(t, fontsize=12.5, color=c); ax.set_aspect('equal'); ax.set_xlim(-4.2, 4.2); ax.set_ylim(-3.2, 3.2); _blank(ax)
        ax.text(0.03, 0.03, _de(lang, f'erhaltene Varianz {z.var() / tot:.0%}', f'variance kept {z.var() / tot:.0%}').replace('%', ' %'),
                transform=ax.transAxes, fontsize=11.5, color=c, fontweight='bold')
    ax = axs[2]; Z = X @ U[:, ::-1]
    ax.scatter(Z[:, 0], Z[:, 1], s=8, color=PURPLE, alpha=0.7); ax.axhline(0, color='#999', lw=0.8); ax.axvline(0, color='#999', lw=0.8)
    ax.set_aspect('equal'); ax.set_xlim(-4.2, 4.2); ax.set_ylim(-3.2, 3.2); _blank(ax)
    ax.set_xlabel('PC1'); ax.set_ylabel('PC2'); ax.set_title(_de(lang, 'gedreht: neue Achsen, unkorreliert', 'rotated: new axes, uncorrelated'), fontsize=12.5)


# ------------------------------------------------------------------ 4.9 Spektren: PCA auf 60 Kanälen
def _spectra(n=120, seed=4):
    rng = np.random.default_rng(seed)
    wl = np.linspace(450, 950, 60)
    soil = 0.08 + 0.25 * (wl - 450) / 500
    veg = 0.05 + 0.05 * np.exp(-((wl - 550) / 30) ** 2) + 0.45 / (1 + np.exp(-(wl - 715) / 12))
    cover = rng.uniform(0.1, 0.95, n); chl = rng.normal(0, 1, n); bright = rng.normal(1, 0.06, n)
    S = (np.outer(cover, veg) + np.outer(1 - cover, soil) - 0.02 * np.outer(chl, np.exp(-((wl - 680) / 25) ** 2))) * bright[:, None]
    S += rng.normal(0, 0.004, S.shape)
    return wl, S, cover


@_show
def scree_fig(lang='de', figsize=(12, 3.3)):
    wl, S, cover = _spectra()
    Xc = S - S.mean(0); U, sv, Vt = np.linalg.svd(Xc, full_matrices=False); var = sv ** 2 / (sv ** 2).sum()
    fig, axs = plt.subplots(1, 3, figsize=figsize, gridspec_kw={'width_ratios': [1.2, 1, 1]})
    fig.subplots_adjust(left=0.06, right=0.99, bottom=0.2, top=0.86, wspace=0.32)
    cm = plt.cm.YlGn
    for i in range(0, len(S), 6): axs[0].plot(wl, S[i], color=cm(0.25 + 0.7 * cover[i]), lw=1)
    axs[0].set_xlabel(_de(lang, 'Wellenlänge (nm)', 'wavelength (nm)')); axs[0].set_ylabel(_de(lang, 'Reflexion', 'reflectance'))
    axs[0].set_title(_de(lang, '120 Spektren × 60 Kanäle', '120 spectra × 60 bands'), fontsize=12.5)
    k = np.arange(1, 11)
    axs[1].bar(k, 100 * var[:10], color=BLUE); axs[1].plot(k, 100 * np.cumsum(var[:10]), 'o-', color=ORANGE)
    axs[1].set_xlabel(_de(lang, 'Hauptkomponente', 'principal component')); axs[1].set_ylabel('%'); axs[1].set_xticks(k)
    axs[1].set_title(_de(lang, 'erklärte Varianz (Scree-Plot)', 'explained variance (scree plot)'), fontsize=12.5)
    axs[1].text(3.2, 100 * np.cumsum(var)[1] - 14, _de(lang, f'PC1 + PC2: {100 * np.cumsum(var)[1]:.1f} %', f'PC1 + PC2: {100 * np.cumsum(var)[1]:.1f} %').replace('.', ',' if lang == 'de' else '.'), color=ORANGE, fontsize=11)
    Z = Xc @ Vt[:2].T
    sc = axs[2].scatter(Z[:, 0], Z[:, 1], s=12, c=cover, cmap=cm, vmin=-0.2, vmax=1.1, edgecolor='#555', linewidth=0.3)
    axs[2].set_xlabel('PC1'); axs[2].set_ylabel('PC2'); axs[2].set_xticks([]); axs[2].set_yticks([])
    axs[2].set_title(_de(lang, 'Farbe: Bedeckungsgrad', 'colour: canopy cover'), fontsize=12.5)


# ------------------------------------------------------------------ 4.9 t-SNE und PCA im Vergleich
@_show
def tsne_fig(lang='de', figsize=(12, 3.3)):
    from sklearn.manifold import TSNE
    rng = np.random.default_rng(0)
    centers = rng.normal(0, 4, (5, 30)); lab = np.repeat(np.arange(5), 60)
    X = centers[lab] + rng.normal(0, 1.6, (300, 30))
    X[lab == 4] = centers[4] + rng.normal(0, 4.0, (60, 30))
    Xc = X - X.mean(0); _, _, Vt = np.linalg.svd(Xc, full_matrices=False); P = Xc @ Vt[:2].T
    T = TSNE(2, perplexity=30, random_state=1, init='pca').fit_transform(X)
    fig, axs = plt.subplots(1, 3, figsize=figsize, gridspec_kw={'width_ratios': [1, 1, 1.05]})
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.86, wspace=0.1)
    axs[0].scatter(*P.T, s=9, c=_cols(lab)); axs[0].set_title(_de(lang, 'PCA (linear)', 'PCA (linear)'), fontsize=12.5)
    axs[1].scatter(*T.T, s=9, c=_cols(lab)); axs[1].set_title(_de(lang, 't-SNE (nichtlinear)', 't-SNE (non-linear)'), fontsize=12.5)
    for ax in axs[:2]: _blank(ax)
    ax = axs[2]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    ax.text(0.3, 9.4, _de(lang, '30 Merkmale → 2 Dimensionen', '30 features → 2 dimensions'), fontsize=12, fontweight='bold', va='top')
    tips = _de(lang, ['t-SNE trennt Gruppen oft deutlicher', 'Clustergrößen und Abstände zwischen\nClustern sind nicht interpretierbar', 'Ergebnis hängt von Perplexity und\nZufall ab → mehrere Läufe ansehen',
                      'nur zur Visualisierung, nicht als\nMerkmale für ein Modell'],
              ['t-SNE often separates groups more clearly', 'cluster sizes and distances between\nclusters cannot be interpreted', 'result depends on perplexity and\nrandomness → look at several runs',
               'for visualisation only, not as\nfeatures for a model'])
    for i, t in enumerate(tips): ax.text(0.3, 7.9 - i * 2.0, '• ' + t, fontsize=11, va='top')


# ------------------------------------------------------------------ 4.10 Anomalien in Sensordaten
@_show
def anomaly_ts_fig(lang='de', figsize=(12, 3.2)):
    rng = np.random.default_rng(6)
    h = np.arange(24 * 10)
    act = 40 + 25 * np.clip(np.sin((h % 24 - 6) / 24 * 2 * np.pi), 0, None) + rng.normal(0, 4, h.size)
    act[150:162] += np.linspace(0, 55, 12) * np.r_[np.ones(8), np.linspace(1, 0.3, 4)]
    act[60] = 160
    fig, ax = plt.subplots(figsize=figsize); fig.subplots_adjust(left=0.07, right=0.99, bottom=0.2, top=0.95)
    ax.plot(h / 24, act, color=BLUE, lw=1.3)
    ax.plot(60 / 24, 160, 'o', ms=12, mfc='none', mec=RED, mew=2)
    ax.text(60 / 24 + 0.12, 152, _de(lang, 'Punktanomalie:\nSensorfehler?', 'point anomaly:\nsensor error?'), color=RED, fontsize=11, va='top')
    ax.axvspan(150 / 24, 162 / 24, color=ORANGE, alpha=0.2)
    ax.text(156 / 24, 150, _de(lang, 'ungewöhnliches Muster:\nBrunst? Krankheit?', 'unusual pattern:\nheat? illness?'), color=ORANGE, fontsize=11, ha='center', va='top', fontweight='bold')
    ax.set_xlabel(_de(lang, 'Tag', 'day')); ax.set_ylabel(_de(lang, 'Aktivität (Schritte/h)', 'activity (steps/h)'))
    ax.set_ylim(0, 175); ax.text(0.01, 0.92, _de(lang, 'Beispielwerte, Pedometer einer Kuh', 'example values, cow pedometer'), transform=ax.transAxes, fontsize=10, color=GREY)


# ------------------------------------------------------------------ 4.10 Verfahren zur Anomalieerkennung
@_show
def anomaly_methods_fig(lang='de', figsize=(12, 3.2)):
    from sklearn.ensemble import IsolationForest
    rng = np.random.default_rng(2)
    X = np.r_[rng.normal([0, 0], [1, 0.6], (200, 2)), rng.normal([4, 2.5], 0.4, (60, 2)), [[3.5, -2.5], [-3.2, 2.4], [1.8, 3.6], [6.3, 0.2]]]
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.04, top=0.84, wspace=0.08)
    xx, yy = np.meshgrid(np.linspace(-4.5, 7.5, 200), np.linspace(-4, 5, 150))
    # z-Score je Merkmal
    z = np.abs((X - X.mean(0)) / X.std(0)).max(1)
    axs[0].scatter(*X.T, s=10, c=[RED if v > 2.5 else GREY for v in z])
    mu, sd = X.mean(0), X.std(0)
    axs[0].add_patch(Rectangle(mu - 2.5 * sd, 5 * sd[0], 5 * sd[1], fill=False, ec=RED, ls='--'))
    axs[0].set_title(_de(lang, 'z-Score je Merkmal (|z| > 2,5)', 'z-score per feature (|z| > 2.5)'), fontsize=12)
    # DBSCAN-Rauschen
    lab = DBSCAN(eps=0.6, min_samples=5).fit_predict(X)
    axs[1].scatter(*X.T, s=10, c=[RED if l < 0 else GREY for l in lab]); axs[1].set_title(_de(lang, 'Dichte: DBSCAN-Rauschpunkte', 'density: DBSCAN noise points'), fontsize=12)
    # Isolation Forest
    iso = IsolationForest(n_estimators=200, contamination=0.03, random_state=0).fit(X)
    S = iso.decision_function(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)
    axs[2].contourf(xx, yy, S, levels=12, cmap='Blues', alpha=0.6)
    pr = iso.predict(X); axs[2].scatter(*X.T, s=10, c=[RED if p < 0 else '#555' for p in pr])
    axs[2].set_title(_de(lang, 'Isolation Forest (3 % Anteil)', 'isolation forest (3 % share)'), fontsize=12)
    for ax in axs: ax.set_xlim(-4.5, 7.5); ax.set_ylim(-4, 5); _blank(ax)
