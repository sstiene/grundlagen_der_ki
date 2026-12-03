# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 12 (KI & Gesellschaft). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
Zahlen mit Quellenangabe stammen aus den zitierten Quellen; als „schematisch“ oder „Beispielwerte“ markierte Zahlen
illustrieren Zusammenhänge und sind keine Messergebnisse."""
import numpy as np
import matplotlib.pyplot as plt
import functools
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Circle, Polygon, Rectangle, Wedge

plt.rcParams.update({
    'font.family': 'sans-serif', 'font.sans-serif': ['Arial', 'Liberation Sans', 'DejaVu Sans'],
    'font.size': 13, 'svg.fonttype': 'path', 'mathtext.fontset': 'cm',
    'axes.spines.top': False, 'axes.spines.right': False,
})
BLUE, ORANGE, GREEN, RED, GREY, PURPLE, CYAN = '#2F6FDF', '#E67E22', '#1f9d6b', '#D62728', '#888888', '#8E44AD', '#00B0F0'
LBLUE, LORANGE, LGREY, LGREEN, LRED = '#DCE8FB', '#FCE6CF', '#EEEEEE', '#DFF2E7', '#F9DADA'


def _show(f):
    @functools.wraps(f)
    def w(*a, **k):
        f(*a, **k); plt.show()
    return w


def _de(lang, de, en):
    return de if lang == 'de' else en


def _box(ax, x, y, w, h, text, color, fs=12, tc='white', alpha=0.95, bold=True, ha='center'):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.12', fc=color, ec='none', alpha=alpha))
    tx = x + w / 2 if ha == 'center' else x + 0.2
    ax.text(tx, y + h / 2, text, ha=ha, va='center', color=tc, fontsize=fs, fontweight='bold' if bold else 'normal')


def _arrow(ax, a, b, color='#444', lw=1.6, style='-|>', ms=14, rad=0.0):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle=style, mutation_scale=ms, color=color, lw=lw, connectionstyle=f'arc3,rad={rad}'))


def _canvas(figsize, xmax, ymax):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, xmax); ax.set_ylim(0, ymax); ax.axis('off')
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.01, top=0.99)
    return fig, ax


def _de_num(v, nd=1):
    return f'{v:.{nd}f}'


# ------------------------------------------------------------------ 12.1 Vertrauenswürdige KI
@_show
def trust_fig(lang='de', figsize=(12, 3.8)):
    """Die sieben Anforderungen der HLEG-Leitlinien (2019) als Kreis um „vertrauenswürdige KI“."""
    fig, ax = _canvas(figsize, 12, 3.95)
    items = _de(lang,
                ['Menschliches Handeln\nund Aufsicht', 'Technische Robustheit\nund Sicherheit', 'Datenschutz und\nDatenqualität',
                 'Transparenz', 'Vielfalt, Nicht-\ndiskriminierung, Fairness', 'Gesellschaftliches und\nökologisches Wohl', 'Rechenschafts-\npflicht'],
                ['Human agency\nand oversight', 'Technical robustness\nand safety', 'Privacy and\ndata governance',
                 'Transparency', 'Diversity, non-\ndiscrimination, fairness', 'Societal and environ-\nmental well-being', 'Accountability'])
    cols = [BLUE, ORANGE, GREEN, PURPLE, RED, CYAN, '#555555']
    cx, cy = 6, 1.75
    pos = [(1.15, 2.75), (3.7, 3.05), (8.3, 3.05), (10.85, 2.75), (1.15, 0.75), (6.0, 0.3), (10.85, 0.75)]
    for (x, y), t, c in zip(pos, items, cols):
        ax.plot([x, cx], [y, cy], color=c, lw=1.5, zorder=1)
        ax.add_patch(FancyBboxPatch((x - 1.05, y - 0.32), 2.1, 0.64, boxstyle='round,pad=0.02,rounding_size=0.12', fc=c, ec='none', zorder=2))
        ax.text(x, y, t, ha='center', va='center', color='white', fontsize=9.5, fontweight='bold', zorder=3)
    ax.add_patch(Circle((cx, cy), 0.78, fc=LBLUE, ec=BLUE, lw=2, zorder=4))
    ax.text(cx, cy, _de(lang, 'vertrauens-\nwürdige KI', 'trustworthy\nAI'), ha='center', va='center', fontsize=13, fontweight='bold', color=BLUE, zorder=5)
    ax.text(6, 3.75, _de(lang, 'Grundlage: Achtung der menschlichen Autonomie · Schadensvermeidung · Fairness · Erklärbarkeit',
                        'Basis: respect for human autonomy · prevention of harm · fairness · explicability'),
            ha='center', va='center', fontsize=10.5, color='#444')
    return fig


# ------------------------------------------------------------------ 12.2 Bias
@_show
def bias_sources_fig(lang='de', figsize=(12, 3.4)):
    """Lebenszyklus mit Quellen von Verzerrungen (nach Suresh & Guttag 2021), Agrarbeispiele."""
    fig, ax = _canvas(figsize, 12, 3.4)
    steps = _de(lang, ['Welt', 'Datensammlung', 'Labeling', 'Training und\nBewertung', 'Einsatz'],
                ['world', 'data collection', 'labelling', 'training and\nevaluation', 'deployment'])
    xs = [0.2, 2.6, 5.0, 7.4, 9.8]
    for x, t in zip(xs, steps):
        _box(ax, x, 2.35, 2.0, 0.75, t, '#555555', fs=11.5)
    for a, b in zip(xs[:-1], xs[1:]):
        _arrow(ax, (a + 2.02, 2.72), (b - 0.02, 2.72))
    bias = _de(lang,
               [('historisch', 'Kredite gingen früher\nvor allem an große Betriebe'),
                ('Repräsentation', 'Bilder nur aus einer Region,\nnur bei Sonnenschein'),
                ('Messung', 'Label „krank“ nur, wenn\njemand nachgeschaut hat'),
                ('Aggregation / Bewertung', 'ein Modell für alle Sorten;\nTest nur auf Labordaten'),
                ('Einsatz', 'Modell wird für Zwecke\ngenutzt, für die es nicht gebaut ist')],
               [('historical', 'loans used to go mainly\nto large farms'),
                ('representation', 'images from one region only,\nonly in sunshine'),
                ('measurement', 'label "diseased" only if\nsomeone checked'),
                ('aggregation / evaluation', 'one model for all varieties;\ntested on lab data only'),
                ('deployment', 'model used for purposes\nit was not built for')])
    for x, (h, t) in zip(xs, bias):
        ax.add_patch(FancyBboxPatch((x, 0.15), 2.0, 1.75, boxstyle='round,pad=0.02,rounding_size=0.1', fc=LORANGE, ec=ORANGE, lw=1.2))
        ax.text(x + 1.0, 1.62, h, ha='center', va='center', fontsize=10.5, fontweight='bold', color='#A04000')
        ax.text(x + 1.0, 0.85, t, ha='center', va='center', fontsize=9.2, color='#333')
        _arrow(ax, (x + 1.0, 1.93), (x + 1.0, 2.33), color=ORANGE, lw=1.2, ms=10)
    return fig


@_show
def evidence_fig(lang='de', figsize=(12, 3.3)):
    """Zwei belegte Beispiele: Gender Shades (Extremwerte) und PlantVillage (Labor vs. andere Bedingungen)."""
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    ax = axs[0]
    labs = _de(lang, ['hellhäutige\nMänner', 'dunkelhäutige\nFrauen'], ['lighter-skinned\nmen', 'darker-skinned\nwomen'])
    v = [0.8, 34.7]
    ax.barh(labs, v, color=[GREEN, RED], height=0.55)
    for i, x in enumerate(v):
        ax.text(x + 0.8, i, (_de_num(x).replace('.', ',') if lang == 'de' else _de_num(x)) + ' %', va='center', fontsize=12, fontweight='bold')
    ax.set_xlim(0, 42); ax.set_xlabel(_de(lang, 'Fehlerrate (%)', 'error rate (%)'))
    ax.set_title(_de(lang, 'Gesichtsanalyse: höchste Fehlerraten je Gruppe', 'face analysis: highest error rates per group'), fontsize=12)
    ax.text(42, -0.62, 'Buolamwini & Gebru 2018', ha='right', fontsize=9, color='#666')
    ax = axs[1]
    labs = _de(lang, ['Testbilder aus\nderselben Quelle', 'Bilder unter\nanderen Bedingungen'], ['test images from\nthe same source', 'images taken under\nother conditions'])
    v = [99.35, 31.4]
    ax.barh(labs, v, color=[GREEN, ORANGE], height=0.55)
    for i, x in enumerate(v):
        s = f'{x:.2f}' if i == 0 else f'{x:.1f}'
        ax.text(x + 1.2, i, (s.replace('.', ',') if lang == 'de' else s) + ' %', va='center', fontsize=12, fontweight='bold')
    ax.set_xlim(0, 118); ax.set_xlabel(_de(lang, 'Genauigkeit (%)', 'accuracy (%)'))
    ax.set_title(_de(lang, 'Pflanzenkrankheiten: Labor- vs. andere Bilder', 'plant diseases: lab vs. other images'), fontsize=12)
    ax.text(118, -0.62, 'Mohanty et al. 2016', ha='right', fontsize=9, color='#666')
    fig.tight_layout(w_pad=3)
    return fig


@_show
def fairness_criteria_fig(lang='de', figsize=(12, 3.2)):
    """Zwei Gruppen mit unterschiedlicher Grundrate; kalibrierter Score; dieselbe Schwelle -> unterschiedliche Quoten (schematisch)."""
    rng = np.random.default_rng(3)
    fig, axs = plt.subplots(1, 2, figsize=figsize, sharey=True)
    for ax, (a, b), name, col in zip(axs, [(3, 2), (2, 3)], ['A', 'B'], [BLUE, ORANGE]):
        s = rng.beta(a, b, 3000); y = rng.random(3000) < s
        bins = np.linspace(0, 1, 26)
        ax.hist(s[y], bins, color=GREEN, alpha=0.75, label=_de(lang, 'zahlt zurück', 'repays'))
        ax.hist(s[~y], bins, color=RED, alpha=0.55, label=_de(lang, 'fällt aus', 'defaults'))
        ax.axvline(0.5, color='#222', lw=2, ls='--')
        acc = (s >= 0.5).mean(); tpr = (s[y] >= 0.5).mean(); fpr = (s[~y] >= 0.5).mean()
        f = (lambda v: f'{100 * v:.0f} %')
        ax.set_title(_de(lang, f'Gruppe {name}: Grundrate {100 * y.mean():.0f} %', f'group {name}: base rate {100 * y.mean():.0f} %'), fontsize=12, color=col, fontweight='bold')
        ax.text(0.02, 0.97, _de(lang, f'Zusagen: {f(acc)}\nTrefferquote: {f(tpr)}\nFehlzusagen: {f(fpr)}',
                                f'approved: {f(acc)}\ntrue positive rate: {f(tpr)}\nfalse positive rate: {f(fpr)}'),
                transform=ax.transAxes, va='top', fontsize=10.5, bbox=dict(fc='white', ec='#ccc'))
        ax.set_xlabel(_de(lang, 'Score des Modells', 'model score'))
        ax.set_yticks([])
    axs[1].legend(loc='upper right', fontsize=10, frameon=False)
    axs[0].text(0.51, axs[0].get_ylim()[1] * 0.92, _de(lang, 'Schwelle 0,5', 'threshold 0.5'), fontsize=10)
    fig.tight_layout(w_pad=2)
    return fig


# ------------------------------------------------------------------ 12.3 XAI
def _leaf(ax, x0, y0, s, col='#3c9a4f'):
    yy = np.linspace(-1, 1, 200); w = 0.5 * s * (1 - yy ** 2) ** 0.75
    ax.fill(np.r_[x0 + w, (x0 - w)[::-1]], np.r_[y0 + 0.95 * s * yy, (y0 + 0.95 * s * yy)[::-1]], color=col, alpha=0.95)
    ax.plot([x0, x0], [y0 - 0.95 * s, y0 + 0.95 * s], color='#2a6b38', lw=1.4)


@_show
def clever_hans_fig(lang='de', figsize=(12, 3.4)):
    """Schematisch: Bilder mit Wasserzeichen/Zeitstempel in der Ecke; Relevanzkarte zeigt, dass das Modell die Ecke nutzt."""
    rng = np.random.default_rng(5)
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    for k, ax in enumerate(axs):
        ax.set_xlim(0, 10); ax.set_ylim(0, 10); ax.set_xticks([]); ax.set_yticks([])
        for sp in ax.spines.values():
            sp.set_visible(True); sp.set_color('#999')
        ax.add_patch(Rectangle((0, 0), 10, 10, fc='#b48a60', alpha=0.55))
        for _ in range(25):
            ax.plot(rng.uniform(0, 10), rng.uniform(0, 10), '.', color='#7a5a3a', ms=3)
    _leaf(axs[0], 5, 5.3, 3.2)
    axs[0].text(9.6, 0.5, '2024-06-03', ha='right', fontsize=10, color='white', fontweight='bold', bbox=dict(fc='#333', ec='none', alpha=0.8))
    axs[0].set_title(_de(lang, 'Trainingsbild „krank“ (Kamera B)', 'training image "diseased" (camera B)'), fontsize=11.5)
    _leaf(axs[1], 5, 5.3, 3.2)
    for a_ in axs[:2]:
        for (px, py, r) in [(4.6, 6.4, 0.32), (5.5, 4.6, 0.26), (4.8, 3.9, 0.2), (5.3, 7.2, 0.18)]:
            a_.add_patch(Circle((px, py), r, fc='#7a4a1a', ec='#5a3510', alpha=0.9))
    axs[1].text(9.6, 0.5, '2024-06-03', ha='right', fontsize=10, color='white', fontweight='bold', bbox=dict(fc='#333', ec='none', alpha=0.8))
    yy, xx = np.mgrid[0:10:100j, 0:10:100j]
    heat = np.exp(-(((xx - 8.3) / 1.8) ** 2 + ((yy - 0.7) / 1.1) ** 2)) + 0.12 * np.exp(-(((xx - 5) / 1.5) ** 2 + ((yy - 5.3) / 2.5) ** 2))
    rgba = np.zeros(heat.shape + (4,)); rgba[..., 0] = 0.85; rgba[..., 1] = 0.1; rgba[..., 2] = 0.1; rgba[..., 3] = 0.75 * np.clip(heat, 0, 1)
    axs[1].imshow(rgba, extent=(0, 10, 0, 10), origin='lower', zorder=5)
    axs[1].set_title(_de(lang, 'Relevanzkarte: Modell schaut auf den Zeitstempel', 'relevance map: model looks at the timestamp'), fontsize=11.5)
    _leaf(axs[2], 5, 5.3, 3.2, col='#5fb36f')
    axs[2].set_title(_de(lang, 'gesundes Blatt ohne Stempel → „gesund“', 'healthy leaf without stamp → "healthy"'), fontsize=11.5)
    axs[2].text(5, 1.0, _de(lang, 'Kamera C, krankes Blatt → ebenfalls „gesund“', 'camera C, diseased leaf → also "healthy"'),
                ha='center', fontsize=9.5, color='#8B0000', bbox=dict(fc='white', ec='#ccc'))
    fig.text(0.99, 0.01, _de(lang, 'schematisch', 'schematic'), ha='right', fontsize=9, color='#666')
    fig.tight_layout()
    return fig


@_show
def xai_fig(lang='de', figsize=(12, 3.3)):
    """Global (Permutations-Wichtigkeit) vs. lokal (additive Beiträge à la SHAP) für ein Ertragsmodell. Beispielwerte."""
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw=dict(width_ratios=[1, 1.25]))
    feats = _de(lang, ['Niederschlag Juni', 'N-Düngung', 'Bodenzahl', 'Saattermin', 'Sorte'], ['rain in June', 'N fertiliser', 'soil quality index', 'sowing date', 'variety'])
    imp = [0.42, 0.28, 0.17, 0.07, 0.04]
    ax = axs[0]
    ax.barh(feats[::-1], imp[::-1], color=BLUE)
    ax.set_title(_de(lang, 'global: was ist im Mittel wichtig?', 'global: what matters on average?'), fontsize=12)
    ax.set_xlabel(_de(lang, 'Permutations-Wichtigkeit', 'permutation importance'))
    ax = axs[1]
    base, contrib = 8.0, [-1.1, +0.5, +0.3, -0.2, +0.1]
    cum = base
    for i, (f, c) in enumerate(zip(feats, contrib)):
        yv = len(feats) - i
        ax.barh(yv, c, left=cum, color=GREEN if c > 0 else RED, height=0.6)
        ax.text(cum + c + (0.05 if c > 0 else -0.05), yv, (f'+{c:.1f}' if c > 0 else f'{c:.1f}').replace('.', ',' if lang == 'de' else '.'),
                va='center', ha='left' if c > 0 else 'right', fontsize=10.5)
        cum += c
    ax.set_yticks(range(len(feats), 0, -1)); ax.set_yticklabels(feats)
    ax.axvline(base, color=GREY, ls=':', lw=1.3); ax.axvline(cum, color='#222', lw=1.6)
    ax.set_xlim(6.3, 9.0)
    ax.text(base + 0.05, len(feats) + 0.45, _de(lang, 'Mittel 8,0', 'mean 8.0'), ha='left', fontsize=9.5, color='#555')
    ax.text(cum - 0.05, len(feats) + 0.45, _de(lang, f'Schlag 17: {cum:.1f}'.replace('.', ','), f'field 17: {cum:.1f}'), ha='right', fontsize=9.5, fontweight='bold')
    ax.set_ylim(0.4, len(feats) + 0.8)
    ax.set_title(_de(lang, 'lokal: warum diese Prognose (t/ha)?', 'local: why this prediction (t/ha)?'), fontsize=12)
    fig.text(0.99, 0.01, _de(lang, 'Beispielwerte', 'example values'), ha='right', fontsize=9, color='#666')
    fig.tight_layout(w_pad=2.5)
    return fig


# ------------------------------------------------------------------ 12.4 Daten
@_show
def data_flow_fig(lang='de', figsize=(12, 3.4)):
    """Wer hat Zugriff auf Maschinendaten? Schematischer Datenfluss mit Rechten nach dem Data Act."""
    fig, ax = _canvas(figsize, 12, 3.4)
    _box(ax, 0.2, 1.3, 2.3, 0.9, _de(lang, 'Mähdrescher,\nTraktor, Sensor', 'combine, tractor,\nsensor'), '#555555', fs=11)
    _box(ax, 4.0, 1.3, 2.5, 0.9, _de(lang, 'Cloud des\nHerstellers', "manufacturer's\ncloud"), BLUE, fs=11)
    _box(ax, 8.4, 2.35, 3.3, 0.8, _de(lang, 'Landwirtin / Lohnunternehmer\n(Nutzer)', 'farmer / contractor\n(user)'), GREEN, fs=10.5)
    _box(ax, 8.4, 1.3, 3.3, 0.8, _de(lang, 'Dritte nach Wahl des Nutzers\n(Berater, Werkstatt, App)', "third parties chosen by user\n(adviser, workshop, app)"), ORANGE, fs=10.5)
    _box(ax, 8.4, 0.25, 3.3, 0.8, _de(lang, 'Hersteller selbst\n(Produktverbesserung, Handel?)', 'manufacturer itself\n(product improvement, trade?)'), PURPLE, fs=10.5)
    _arrow(ax, (2.55, 1.75), (3.95, 1.75), lw=2.2)
    ax.text(3.25, 2.0, _de(lang, 'Ertrag, Position,\nVerbrauch …', 'yield, position,\nconsumption …'), ha='center', va='bottom', fontsize=9.5)
    for y, c in [(2.75, GREEN), (1.7, ORANGE), (0.65, PURPLE)]:
        _arrow(ax, (6.55, 1.75), (8.35, y), color=c, lw=1.8)
    ax.text(7.45, 3.15, _de(lang, 'Recht auf Zugang', 'right of access'), ha='center', fontsize=9.5, color=GREEN, fontweight='bold')
    ax.text(7.45, 1.38, _de(lang, 'Weitergabe auf\nWunsch des Nutzers', 'sharing at the\nuser\'s request'), ha='center', fontsize=9, color='#A04000')
    ax.text(7.2, 0.15, _de(lang, 'nur per Vertrag', 'only by contract'), ha='center', fontsize=9.5, color=PURPLE, fontweight='bold')
    ax.text(0.2, 3.2, _de(lang, 'EU Data Act, anwendbar seit 12.09.2025', 'EU Data Act, applicable since 12 Sept 2025'), fontsize=10.5, color='#333', fontweight='bold')
    return fig


# ------------------------------------------------------------------ 12.5 AI Act
@_show
def pyramid_fig(lang='de', figsize=(12, 3.7)):
    """Risikopyramide des AI Act mit Beispielen."""
    fig, ax = _canvas(figsize, 12, 3.7)
    levels = [
        (_de(lang, 'verboten', 'prohibited'), RED, _de(lang, 'unannehmbares Risiko', 'unacceptable risk'),
         _de(lang, 'Social Scoring, Emotionserkennung am Arbeitsplatz, manipulative Techniken', 'social scoring, emotion recognition at work, manipulative techniques')),
        (_de(lang, 'hoch', 'high'), ORANGE, _de(lang, 'hohes Risiko → strenge Pflichten', 'high risk → strict obligations'),
         _de(lang, 'Bewerberauswahl, Kreditwürdigkeit, Bildung; Sicherheitsbauteile von Produkten', 'recruitment, creditworthiness, education; safety components of products')),
        (_de(lang, 'Transparenz', 'transparency'), '#E1B400', _de(lang, 'Transparenzpflichten', 'transparency obligations'),
         _de(lang, 'Chatbots offenlegen, Deepfakes und KI-generierte Inhalte kennzeichnen', 'disclose chatbots, label deepfakes and AI-generated content')),
        (_de(lang, 'minimal', 'minimal'), GREEN, _de(lang, 'minimales Risiko → keine neuen Pflichten', 'minimal risk → no new obligations'),
         _de(lang, 'Spamfilter, Ertragsprognose, Unkrauterkennung, Spiele', 'spam filters, yield forecasts, weed detection, games')),
    ]
    top, h, W, cx = 3.6, 0.8, 4.6, 2.75
    for i, (lab, c, head, ex) in enumerate(levels):
        y1 = top - i * h; y0 = y1 - h
        w1 = W * i / 4 + 0.6; w0 = W * (i + 1) / 4 + 0.6
        ax.add_patch(Polygon([(cx - w0 / 2, y0 + 0.03), (cx + w0 / 2, y0 + 0.03), (cx + w1 / 2, y1 - 0.03), (cx - w1 / 2, y1 - 0.03)], fc=c, ec='white'))
        ax.text(cx, (y0 + y1) / 2 - 0.05, lab, ha='center', va='center', fontsize=10.5, fontweight='bold', color='white')
        ax.plot([cx + (w0 + w1) / 4 + 0.1, 5.4], [(y0 + y1) / 2] * 2, color=c, lw=1.2)
        ax.text(5.5, (y0 + y1) / 2 + 0.16, head, ha='left', va='center', fontsize=11, color=c if c != '#E1B400' else '#9A7B00', fontweight='bold')
        ax.text(5.5, (y0 + y1) / 2 - 0.17, ex, ha='left', va='center', fontsize=10.5, color='#222')
    ax.text(11.9, 0.05, _de(lang, 'Allzweck-KI-Modelle (GPAI) haben eigene Pflichten', 'general-purpose AI models (GPAI) have their own obligations'),
            ha='right', fontsize=9.5, color='#555')
    return fig


@_show
def timeline_fig(lang='de', figsize=(12, 3.0)):
    """Zeitplan des AI Act nach dem Digital-Omnibus (VO 2026/1744)."""
    import datetime as dt
    ev = [
        (dt.date(2024, 8, 1), _de(lang, 'in Kraft', 'entry into force'), '#555555', 1),
        (dt.date(2025, 2, 2), _de(lang, 'Verbote,\nKI-Kompetenz', 'prohibitions,\nAI literacy'), RED, -1),
        (dt.date(2025, 8, 2), _de(lang, 'Allzweck-KI,\nSanktionen', 'general-purpose\nAI, penalties'), PURPLE, 1),
        (dt.date(2026, 7, 27), _de(lang, 'Digital-Omnibus\nin Kraft', 'digital omnibus\nin force'), BLUE, -1),
        (dt.date(2026, 8, 2), _de(lang, 'Transparenz\n(Art. 50)', 'transparency\n(Art. 50)'), '#E1B400', 1),
        (dt.date(2027, 12, 2), _de(lang, 'Hochrisiko\n(Anhang III)', 'high risk\n(Annex III)'), ORANGE, -1),
        (dt.date(2028, 8, 2), _de(lang, 'Hochrisiko in\nProdukten (Anhang I)', 'high risk in\nproducts (Annex I)'), ORANGE, 1),
    ]
    fig, ax = plt.subplots(figsize=figsize)
    d0 = dt.date(2024, 5, 1)
    x = lambda d: (d - d0).days / 365.25
    ax.plot([0, x(dt.date(2029, 1, 1))], [0, 0], color='#999', lw=2)
    for yr in range(2025, 2029):
        ax.plot([x(dt.date(yr, 1, 1))] * 2, [-0.08, 0.08], color='#999'); ax.text(x(dt.date(yr, 1, 1)), -0.25 if yr != 2027 else -0.25, str(yr), ha='center', fontsize=11, color='#777')
    for d, t, c, s in ev:
        ax.plot(x(d), 0, 'o', color=c, ms=10)
        ax.plot([x(d)] * 2, [0, 0.55 * s], color=c, lw=1.3)
        ax.text(x(d), 0.62 * s, (d.strftime('%d.%m.%Y') if lang == 'de' else d.strftime('%d %b %Y')) + '\n' + t if s > 0 else t + '\n' + (d.strftime('%d.%m.%Y') if lang == 'de' else d.strftime('%d %b %Y')),
                ha='center', va='bottom' if s > 0 else 'top', fontsize=11.5, color='#222')
    ax.text(x(dt.date(2027, 12, 2)), -1.62, _de(lang, 'ursprünglich 02.08.2026', 'originally 2 Aug 2026'), ha='center', fontsize=10.5, color='#A04000')
    ax.set_ylim(-1.85, 1.75); ax.set_xlim(-0.2, x(dt.date(2029, 1, 1))); ax.axis('off')
    fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01)
    return fig


# ------------------------------------------------------------------ 12.7 Arbeit
@_show
def jobs_fig(lang='de', figsize=(12, 3.2)):
    """WEF Future of Jobs 2025 (2025–2030) und Eloundou et al. 2023 (Exposition gegenüber LLMs, USA)."""
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    ax = axs[0]
    labs = _de(lang, ['neu', 'wegfallend', 'netto'], ['created', 'displaced', 'net'])
    v = [170, -92, 78]
    ax.bar(labs, v, color=[GREEN, RED, BLUE], width=0.6)
    for i, val in enumerate(v):
        ax.text(i, val + (6 if val > 0 else -6), f'{val:+d}' if i else f'+{val}', ha='center', va='bottom' if val > 0 else 'top', fontsize=12, fontweight='bold')
    ax.axhline(0, color='#555', lw=1)
    ax.set_ylim(-125, 210); ax.set_ylabel(_de(lang, 'Mio. Arbeitsplätze', 'million jobs'))
    ax.set_title(_de(lang, 'Erwartete Veränderung bis 2030 (weltweit)', 'expected change by 2030 (worldwide)'), fontsize=12)
    ax.text(2.45, 200, _de(lang, 'WEF Future of Jobs 2025;\nalle Treiber, nicht nur KI', 'WEF Future of Jobs 2025;\nall drivers, not only AI'), ha='right', va='top', fontsize=8.5, color='#666')
    ax = axs[1]
    labs = _de(lang, ['≥ 10 % der Aufgaben\nbetroffen', '≥ 50 % der Aufgaben\nbetroffen'], ['≥ 10 % of tasks\nexposed', '≥ 50 % of tasks\nexposed'])
    v = [80, 19]
    ax.barh(labs[::-1], v[::-1], color=[ORANGE, CYAN], height=0.55)
    for i, val in enumerate(v[::-1]):
        ax.text(val + 1.5, i, f'≈ {val} %', va='center', fontsize=12, fontweight='bold')
    ax.set_xlim(0, 100); ax.set_xlabel(_de(lang, 'Anteil der Beschäftigten (USA)', 'share of workers (USA)'))
    ax.set_title(_de(lang, 'Exposition gegenüber Sprachmodellen', 'exposure to language models'), fontsize=12)
    ax.text(100, 0.5, 'Eloundou et al. 2023', ha='right', fontsize=8.5, color='#666')
    fig.tight_layout(w_pad=3)
    return fig


# ------------------------------------------------------------------ 12.8 Energie
@_show
def energy_fig(lang='de', figsize=(12, 3.2)):
    """Stromverbrauch von Rechenzentren (IEA, Base Case)."""
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw=dict(width_ratios=[1.2, 1]))
    ax = axs[0]
    yrs, twh = ['2024', '2030', '2035'], [415, 945, 1200]
    ax.bar(yrs, twh, color=[BLUE, ORANGE, '#F0B27A'], width=0.55)
    for i, v in enumerate(twh):
        ax.text(i, v + 25, (f'≈ {v:,}'.replace(',', '.') if lang == 'de' else f'≈ {v:,}') + ' TWh', ha='center', fontsize=11.5, fontweight='bold')
    ax.text(0, 200, _de(lang, '≈ 1,5 %\ndes Stroms', '≈ 1.5 %\nof electricity'), ha='center', color='white', fontsize=10, fontweight='bold')
    ax.text(1, 420, _de(lang, 'knapp\n3 %', 'just\nunder 3 %'), ha='center', color='white', fontsize=10, fontweight='bold')
    ax.set_ylim(0, 1480); ax.set_ylabel('TWh')
    ax.set_title(_de(lang, 'Rechenzentren weltweit (Prognose)', 'data centres worldwide (projection)'), fontsize=12)
    ax.text(2.35, 1420, 'IEA, Energy and AI (2025)', ha='right', fontsize=8.5, color='#666')
    ax = axs[1]
    ax.axis('off')
    rows = _de(lang,
               [('Training', 'einmalig, aber sehr groß'), ('Nutzung (Inferenz)', 'klein pro Anfrage, aber milliardenfach'),
                ('Effizienz je Aufgabe', 'steigt sehr schnell'), ('Gesamtverbrauch', 'steigt trotzdem (Rebound)'),
                ('lokal', 'Netz, Wasser, Fläche am Standort')],
               [('training', 'one-off, but very large'), ('use (inference)', 'small per request, but billions'),
                ('efficiency per task', 'improving very fast'), ('total demand', 'rising anyway (rebound)'),
                ('local', 'grid, water, land at the site')])
    for i, (a, b) in enumerate(rows):
        y = 0.88 - i * 0.19
        ax.text(0.0, y, a, fontsize=11.5, fontweight='bold', va='center', transform=ax.transAxes)
        ax.text(0.48, y, b, fontsize=11, va='center', transform=ax.transAxes)
    fig.tight_layout(w_pad=2)
    return fig


# ------------------------------------------------------------------ 12.10 Verantwortung
@_show
def responsible_fig(lang='de', figsize=(12, 3.4)):
    """Lebenszyklus mit Prüfpunkten für verantwortungsvolle Entwicklung."""
    fig, ax = _canvas(figsize, 12, 3.65)
    steps = _de(lang, ['Zweck und\nBetroffene klären', 'Daten', 'Modell', 'Einsatz', 'Betrieb'],
                ['clarify purpose\nand stakeholders', 'data', 'model', 'deployment', 'operation'])
    checks = _de(lang,
                 ['Wer profitiert, wer\nträgt das Risiko?\nRisikoklasse?', 'Datasheet:\nHerkunft, Lücken,\nEinwilligung', 'Model Card:\nGüte je Gruppe\nund Bedingung',
                  'Mensch behält\nAufsicht; Nutzer\ninformieren', 'Drift, Beschwerden,\nVorfälle überwachen\n(Kapitel 11)'],
                 ['Who benefits, who\nbears the risk?\nRisk class?', 'datasheet:\norigin, gaps,\nconsent', 'model card:\nperformance per\ngroup and condition',
                  'human keeps\noversight; inform\nusers', 'monitor drift,\ncomplaints, incidents\n(chapter 11)'])
    cols = [PURPLE, GREEN, BLUE, ORANGE, '#555555']
    xs = [0.2, 2.6, 5.0, 7.4, 9.8]
    for x, s, c, ch in zip(xs, steps, cols, checks):
        _box(ax, x, 2.3, 2.0, 0.8, s, c, fs=11)
        ax.add_patch(FancyBboxPatch((x, 0.2), 2.0, 1.75, boxstyle='round,pad=0.02,rounding_size=0.1', fc='white', ec=c, lw=1.4))
        ax.text(x + 1.0, 1.07, ch, ha='center', va='center', fontsize=9.8, color='#222')
        _arrow(ax, (x + 1.0, 2.28), (x + 1.0, 1.98), color=c, lw=1.2, ms=10)
    for a, b in zip(xs[:-1], xs[1:]):
        _arrow(ax, (a + 2.02, 2.7), (b - 0.02, 2.7))
    _arrow(ax, (10.8, 3.25), (1.2, 3.25), color=GREY, lw=1.2, rad=0.0, ms=10)
    ax.text(6.0, 3.33, _de(lang, 'Erkenntnisse aus dem Betrieb fließen zurück', 'lessons from operation feed back'), ha='center', va='bottom', fontsize=9.5, color='#555')
    return fig
