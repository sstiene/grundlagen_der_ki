# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 6 (Modellbewertung). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang)."""
import numpy as np
import matplotlib.pyplot as plt
import functools
from matplotlib.patches import Rectangle, FancyBboxPatch
from math import erf, sqrt

plt.rcParams.update({
    'font.family': 'sans-serif', 'font.sans-serif': ['Arial', 'Liberation Sans', 'DejaVu Sans'],
    'font.size': 13, 'svg.fonttype': 'path', 'mathtext.fontset': 'cm',
    'axes.spines.top': False, 'axes.spines.right': False,
})
BLUE, ORANGE, GREEN, RED, GREY, PURPLE = '#2F6FDF', '#E67E22', '#1f9d6b', '#D62728', '#888888', '#8E44AD'
C_TP, C_FP, C_FN, C_TN = '#1f9d6b', '#E67E22', '#D62728', '#2F6FDF'


def _show(f):
    @functools.wraps(f)
    def w(*a, **k):
        f(*a, **k); plt.show()
    return w


def _de(lang, de, en):
    return de if lang == 'de' else en


def _num(v, lang, d=2):
    s = f'{v:.{d}f}'
    return s.replace('.', ',') if lang == 'de' else s


Phi = np.vectorize(lambda x: 0.5 * (1 + erf(x / sqrt(2))))


# ------------------------------------------------------------------ Aufteilung der Daten
@_show
def split_fig(lang='de', figsize=(10, 1.9)):
    fig, ax = plt.subplots(figsize=figsize)
    parts = [(0, 60, BLUE, _de(lang, 'Training (60–80 %)', 'Training (60–80 %)'), _de(lang, 'Gewichte lernen', 'learn weights')),
             (60, 20, ORANGE, _de(lang, 'Validierung', 'Validation'), _de(lang, 'Hyperparameter, Schwellwert,\nEarly Stopping', 'hyperparameters, threshold,\nearly stopping')),
             (80, 20, GREEN, 'Test', _de(lang, 'einmal ganz am Ende\nberichten', 'report once\nat the very end'))]
    for x, w, c, t, sub in parts:
        ax.add_patch(Rectangle((x, 0), w - 0.6, 1, color=c, alpha=0.85))
        ax.text(x + w / 2, 0.5, t, ha='center', va='center', color='white', fontsize=13, fontweight='bold')
        ax.text(x + w / 2, -0.25, sub, ha='center', va='top', fontsize=11, color='#333')
    ax.set_xlim(0, 100); ax.set_ylim(-1.1, 1.05); ax.axis('off')
    fig.tight_layout()


@_show
def kfold_fig(lang='de', k=5, figsize=(8.4, 3.0)):
    fig, ax = plt.subplots(figsize=figsize)
    for i in range(k):
        for j in range(k):
            ax.add_patch(Rectangle((j, k - 1 - i), 0.95, 0.8, color=GREEN if i == j else BLUE, alpha=0.85 if i == j else 0.35))
        ax.text(-0.15, k - 1 - i + 0.4, f"{_de(lang, 'Durchlauf', 'Run')} {i + 1}", ha='right', va='center', fontsize=11)
        ax.text(k + 0.15, k - 1 - i + 0.4, f"$m_{i + 1}$", ha='left', va='center', fontsize=13)
    ax.text(k / 2, -0.55, _de(lang, 'blau: Training · grün: Validierung · Ergebnis: Mittelwert ± Streuung von $m_1 \\ldots m_5$',
                              'blue: training · green: validation · result: mean ± spread of $m_1 \\ldots m_5$'), ha='center', fontsize=11)
    ax.set_xlim(-1.6, k + 0.8); ax.set_ylim(-0.9, k); ax.axis('off')
    fig.tight_layout()


@_show
def leakage_fig(lang='de', figsize=(10, 3.2)):
    rng = np.random.default_rng(4)
    cols = {'A': '#8ecae6', 'B': '#ffb703', 'C': '#90be6d', 'D': '#f4a6d7'}
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    fields = np.repeat(list('ABCD'), 6)
    for ax, mode in zip(axs, ('random', 'group')):
        test = rng.random(24) < 0.25 if mode == 'random' else np.isin(fields, ['D'])
        for i, (f, t) in enumerate(zip(fields, test)):
            x, y = i % 6, 3 - i // 6
            ax.add_patch(Rectangle((x, y), 0.85, 0.85, color=cols[f]))
            ax.text(x + 0.42, y + 0.42, f, ha='center', va='center', fontsize=12)
            if t:
                ax.add_patch(Rectangle((x - 0.04, y - 0.04), 0.93, 0.93, fill=False, lw=3, ec=RED))
        ax.set_xlim(-0.2, 6); ax.set_ylim(-0.2, 4); ax.set_aspect('equal'); ax.axis('off')
        ax.set_title(_de(lang, 'Zufällige Aufteilung: Test-Bilder von bekannten Feldern', 'Random split: test images from known fields') if mode == 'random'
                     else _de(lang, 'Gruppierte Aufteilung: ganzes Feld D nur im Test', 'Grouped split: whole field D only in test'), fontsize=12)
    fig.text(0.5, 0.01, _de(lang, 'Buchstabe = Feld, auf dem das Bild aufgenommen wurde · roter Rahmen = Testbild',
                            'letter = field where the image was taken · red frame = test image'), ha='center', fontsize=11)
    fig.tight_layout(rect=(0, 0.06, 1, 1))


# ------------------------------------------------------------------ Wahrheitsmatrix
@_show
def confusion_fig(lang='de', tp=None, fn=None, fp=None, tn=None, figsize=(6.2, 4.4), pos=None, neg=None):
    pos = pos or _de(lang, 'Unkraut', 'weed'); neg = neg or _de(lang, 'kein Unkraut', 'no weed')
    fig, ax = plt.subplots(figsize=figsize)
    cells = [((0, 1), 'TP', _de(lang, 'richtig positiv', 'true positive'), tp, C_TP),
             ((1, 1), 'FN', _de(lang, 'falsch negativ', 'false negative'), fn, C_FN),
             ((0, 0), 'FP', _de(lang, 'falsch positiv', 'false positive'), fp, C_FP),
             ((1, 0), 'TN', _de(lang, 'richtig negativ', 'true negative'), tn, C_TN)]
    for (cx, cy), ab, name, val, col in cells:
        ax.add_patch(Rectangle((cx, cy), 0.97, 0.97, color=col, alpha=0.22))
        ax.add_patch(Rectangle((cx, cy), 0.97, 0.97, fill=False, ec=col, lw=2))
        if val is None:
            ax.text(cx + 0.48, cy + 0.6, ab, ha='center', va='center', fontsize=26, fontweight='bold', color=col)
            ax.text(cx + 0.48, cy + 0.3, name, ha='center', va='center', fontsize=12)
        else:
            ax.text(cx + 0.48, cy + 0.58, str(val), ha='center', va='center', fontsize=28, fontweight='bold', color=col)
            ax.text(cx + 0.48, cy + 0.25, f'{ab} · {name}', ha='center', va='center', fontsize=11)
    ax.text(1, 2.25, _de(lang, 'Vorhersage', 'Prediction'), ha='center', fontsize=13, fontweight='bold')
    ax.text(0.48, 2.03, pos, ha='center', fontsize=12); ax.text(1.48, 2.03, neg, ha='center', fontsize=12)
    ax.text(-0.42, 1, _de(lang, 'Wahrheit', 'Truth'), ha='center', va='center', rotation=90, fontsize=13, fontweight='bold')
    ax.text(-0.08, 1.48, pos, ha='right', va='center', fontsize=12); ax.text(-0.08, 0.48, neg, ha='right', va='center', fontsize=12)
    ax.set_xlim(-0.55, 2.05); ax.set_ylim(-0.05, 2.4); ax.set_aspect('equal'); ax.axis('off')
    fig.tight_layout()


@_show
def paradox_fig(lang='de', figsize=(6.4, 3.2)):
    names = [_de(lang, 'Unser Modell', 'Our model'), _de(lang, 'Immer „kein Unkraut“', 'Always "no weed"')]
    acc = [0.935, 0.90]; rec = [0.80, 0.0]
    x = np.arange(2)
    fig, ax = plt.subplots(figsize=figsize)
    b1 = ax.bar(x - 0.18, acc, 0.34, color=BLUE, label='Accuracy')
    b2 = ax.bar(x + 0.18, rec, 0.34, color=RED, label='Recall')
    for b, v in list(zip(b1, acc)) + list(zip(b2, rec)):
        ax.text(b.get_x() + b.get_width() / 2, v + 0.02, _num(v, lang, 3).rstrip('0').rstrip(',.') if v else '0', ha='center', fontsize=12)
    ax.set_xticks(x); ax.set_xticklabels(names); ax.set_ylim(0, 1.12); ax.set_yticks([0, 0.5, 1])
    ax.legend(frameon=False, loc='upper right', ncol=2)
    fig.tight_layout()


# ------------------------------------------------------------------ Schwellwert, ROC, PR
@_show
def dist_fig(lang='de', d=2.0, prev=0.3, t=0.5, figsize=(9, 3.0)):
    z = np.linspace(-5, 5, 500); zt = np.log(t / (1 - t))
    g = lambda m: np.exp(-0.5 * (z - m) ** 2) / np.sqrt(2 * np.pi)
    n, p = (1 - prev) * g(-d / 2), prev * g(d / 2)
    fig, ax = plt.subplots(figsize=figsize)
    ax.fill_between(z, 0, n, where=z < zt, color=C_TN, alpha=0.25); ax.fill_between(z, 0, n, where=z >= zt, color=C_FP, alpha=0.45)
    ax.fill_between(z, 0, p, where=z >= zt, color=C_TP, alpha=0.45); ax.fill_between(z, 0, p, where=z < zt, color=C_FN, alpha=0.45)
    ax.plot(z, n, color=C_TN, lw=2, label=_de(lang, 'kein Unkraut (negativ)', 'no weed (negative)'))
    ax.plot(z, p, color=C_TP, lw=2, label=_de(lang, 'Unkraut (positiv)', 'weed (positive)'))
    top = n.max()
    ax.axvline(zt, color='k', lw=2, ls='--'); ax.text(zt + 0.1, top * 1.08, _de(lang, 'Schwellwert', 'threshold'), fontsize=12)
    lab = dict(fontsize=14, fontweight='bold', ha='center')
    ax.text(-d / 2 - 0.4, top * 0.45, 'TN', color=C_TN, **lab)
    ax.text(d / 2 + 0.9, prev * 0.4 * 0.55, 'TP', color=C_TP, **lab)
    ax.annotate('FP', (zt + 0.35, (1 - prev) * 0.4 * np.exp(-0.5 * (zt + 0.35 + d / 2) ** 2) * 0.5), (zt + 1.6, top * 0.55),
                color=C_FP, arrowprops=dict(arrowstyle='->', color=C_FP), **lab)
    ax.annotate('FN', (zt - 0.35, prev * 0.4 * np.exp(-0.5 * (zt - 0.35 - d / 2) ** 2) * 0.5), (zt - 1.6, top * 0.75),
                color=C_FN, arrowprops=dict(arrowstyle='->', color=C_FN), **lab)
    ax.set_ylim(0, top * 1.25)
    ax.set_xlabel(_de(lang, 'Score des Modells (niedrig → hoch: „eher Unkraut“)', 'model score (low → high: "rather weed")'))
    ax.set_yticks([]); ax.set_xticks([]); ax.legend(frameon=False, loc='upper left', fontsize=11)
    fig.tight_layout()


def _roc(d):
    zt = np.linspace(-8, 8, 600)
    tpr = 1 - Phi(zt - d / 2); fpr = 1 - Phi(zt + d / 2)
    return fpr, tpr


@_show
def roc_fig(lang='de', figsize=(4.8, 4.4)):
    fig, ax = plt.subplots(figsize=figsize)
    for d, c, name in ((3.0, GREEN, 'A'), (1.5, BLUE, 'B'), (0.5, ORANGE, 'C')):
        fpr, tpr = _roc(d); auc = float(Phi(d / np.sqrt(2)))
        ax.plot(fpr, tpr, color=c, lw=2.5, label=f"{_de(lang, 'Modell', 'Model')} {name}: AUC = {_num(auc, lang)}")
    ax.plot([0, 1], [0, 1], '--', color=GREY, label=_de(lang, 'Raten: AUC = 0,5', 'guessing: AUC = 0.5'))
    ax.plot(0, 1, '*', ms=14, color='k'); ax.text(0.03, 0.95, _de(lang, 'perfekt', 'perfect'), fontsize=11)
    ax.set_xlabel(_de(lang, 'Falsch-Positiv-Rate (1 − Spezifität)', 'false positive rate (1 − specificity)'))
    ax.set_ylabel(_de(lang, 'Recall (Richtig-Positiv-Rate)', 'recall (true positive rate)'))
    ax.set_xlim(0, 1); ax.set_ylim(0, 1.02); ax.set_aspect('equal'); ax.legend(frameon=False, fontsize=10, loc='lower right')
    fig.tight_layout()


@_show
def roc_vs_pr_fig(lang='de', d=2.0, figsize=(9.6, 3.8)):
    fpr, tpr = _roc(d)
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    axs[0].plot(fpr, tpr, color=BLUE, lw=2.5); axs[0].plot([0, 1], [0, 1], '--', color=GREY)
    axs[0].set_title(_de(lang, f'ROC: gleich für 50 % und 5 % Unkraut (AUC = {_num(float(Phi(d / np.sqrt(2))), lang)})',
                         f'ROC: identical for 50 % and 5 % weed (AUC = {_num(float(Phi(d / np.sqrt(2))), lang)})'), fontsize=11)
    axs[0].set_xlabel(_de(lang, 'Falsch-Positiv-Rate', 'false positive rate')); axs[0].set_ylabel('Recall')
    for prev, c in ((0.5, BLUE), (0.05, RED)):
        P, N = prev, 1 - prev
        prec = P * tpr / np.maximum(P * tpr + N * fpr, 1e-12)
        r = tpr[::-1]; pr = prec[::-1]
        ap = float(np.sum(np.diff(np.r_[0, r]) * pr))
        axs[1].plot(tpr, prec, color=c, lw=2.5, label=f"{int(prev * 100)} % {_de(lang, 'Unkraut', 'weed')}: AP = {_num(ap, lang)}")
        axs[1].axhline(prev, color=c, ls=':', lw=1.5)
    axs[1].set_title(_de(lang, 'Precision-Recall: hängt stark vom Anteil ab', 'precision-recall: depends strongly on the share'), fontsize=11)
    axs[1].set_xlabel('Recall'); axs[1].set_ylabel('Precision'); axs[1].legend(frameon=False, fontsize=10, loc='lower left')
    for ax in axs: ax.set_xlim(0, 1); ax.set_ylim(0, 1.03)
    fig.tight_layout()


# ------------------------------------------------------------------ Mehrklassen, Kalibrierung
@_show
def multiclass_fig(lang='de', figsize=(5.4, 4.4)):
    cls = [_de(lang, 'Mais', 'maize'), _de(lang, 'Gras-Unkraut', 'grass weed'), _de(lang, 'Breitblatt-\nUnkraut', 'broadleaf\nweed')]
    M = np.array([[880, 15, 5], [20, 50, 10], [6, 4, 10]])
    fig, ax = plt.subplots(figsize=figsize)
    ax.imshow(M / M.sum(1, keepdims=True), cmap='Blues', vmin=0, vmax=1)
    for i in range(3):
        for j in range(3):
            v = M[i, j] / M[i].sum()
            ax.text(j, i, str(M[i, j]), ha='center', va='center', fontsize=15, color='white' if v > 0.5 else 'black', fontweight='bold' if i == j else None)
    ax.set_xticks(range(3)); ax.set_yticks(range(3)); ax.set_xticklabels(cls, fontsize=11); ax.set_yticklabels(cls, fontsize=11)
    ax.set_xlabel(_de(lang, 'Vorhersage', 'Prediction')); ax.set_ylabel(_de(lang, 'Wahrheit', 'Truth'))
    for s in ax.spines.values(): s.set_visible(False)
    fig.tight_layout()


@_show
def calibration_fig(lang='de', figsize=(4.6, 4.3)):
    p = np.linspace(0.05, 0.95, 10)
    over = 0.5 + (p - 0.5) * 0.55          # überkonfident: sagt 0,95 voraus, tatsächlich ~0,75
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot([0, 1], [0, 1], '--', color=GREY, label=_de(lang, 'perfekt kalibriert', 'perfectly calibrated'))
    ax.plot(p, over, 'o-', color=RED, lw=2, label=_de(lang, 'überkonfident', 'overconfident'))
    ax.plot(p, p + 0.03 * np.sin(6 * p), 's-', color=GREEN, lw=2, ms=5, label=_de(lang, 'gut kalibriert', 'well calibrated'))
    ax.set_xlabel(_de(lang, 'vorhergesagte Wahrscheinlichkeit', 'predicted probability'))
    ax.set_ylabel(_de(lang, 'tatsächlicher Anteil Positiver', 'actual share of positives'))
    ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.set_aspect('equal'); ax.legend(frameon=False, fontsize=10, loc='upper left')
    fig.tight_layout()


# ------------------------------------------------------------------ Regression
REG_Y = np.array([8.2, 9.1, 7.4, 10.3, 8.8, 9.6, 7.9, 10.8])          # Ertrag in t/ha (8 Schläge)
REG_P = np.array([8.6, 8.7, 7.9, 9.9, 9.1, 9.2, 8.3, 10.2])


def reg_metrics(y, p):
    e = p - y
    mae = np.mean(np.abs(e)); mse = np.mean(e ** 2); rmse = np.sqrt(mse)
    mape = np.mean(np.abs(e / y)) * 100; r2 = 1 - np.sum(e ** 2) / np.sum((y - y.mean()) ** 2)
    return dict(MAE=mae, MSE=mse, RMSE=rmse, MAPE=mape, R2=r2)


@_show
def regression_fig(lang='de', figsize=(10, 3.9)):
    p2 = REG_P.copy(); p2[3] = 13.3                                   # ein grober Ausreißer
    fig, axs = plt.subplots(1, 2, figsize=figsize)
    for ax, p, title in zip(axs, (REG_P, p2), (_de(lang, 'ohne Ausreißer', 'without outlier'), _de(lang, 'ein Schlag um 3 t/ha falsch', 'one field off by 3 t/ha'))):
        m = reg_metrics(REG_Y, p)
        ax.plot([6.5, 13.5], [6.5, 13.5], '--', color=GREY)
        ax.scatter(REG_Y, p, s=60, color=BLUE, zorder=3)
        for y, q in zip(REG_Y, p): ax.plot([y, y], [y, q], color=RED, lw=1.2)
        ax.set_xlabel(_de(lang, 'tatsächlicher Ertrag [t/ha]', 'actual yield [t/ha]')); ax.set_ylabel(_de(lang, 'Vorhersage [t/ha]', 'prediction [t/ha]'))
        ax.set_xlim(6.5, 13.5); ax.set_ylim(6.5, 13.5); ax.set_aspect('equal')
        txt = (f"MAE = {_num(m['MAE'], lang)}\nRMSE = {_num(m['RMSE'], lang)}\n$R^2$ = {_num(m['R2'], lang)}")
        ax.text(10.6, 7.0, txt, fontsize=12, bbox=dict(fc='white', ec='#ccc'))
        ax.set_title(title, fontsize=12)
    fig.tight_layout()


# ------------------------------------------------------------------ Objekterkennung
@_show
def iou_fig(lang='de', figsize=(10, 2.9)):
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    for ax, dx in zip(axs, (1.25, 0.6, 0.15)):
        g = (0, 0, 2, 2); p = (dx, dx * 0.6, 2, 2)
        ix = max(0, min(g[0] + 2, p[0] + 2) - max(g[0], p[0])); iy = max(0, min(g[1] + 2, p[1] + 2) - max(g[1], p[1]))
        inter = ix * iy; iou = inter / (8 - inter)
        ax.add_patch(Rectangle(g[:2], 2, 2, fill=False, ec=GREEN, lw=3))
        ax.add_patch(Rectangle(p[:2], 2, 2, fill=False, ec=ORANGE, lw=3, ls='--'))
        ax.add_patch(Rectangle((max(g[0], p[0]), max(g[1], p[1])), ix, iy, color=BLUE, alpha=0.35))
        ax.set_xlim(-0.4, 3.8); ax.set_ylim(-0.4, 3.1); ax.set_aspect('equal'); ax.axis('off')
        ok = iou >= 0.5
        ax.set_title(f"IoU = {_num(iou, lang)} → " + (_de(lang, 'Treffer (TP)', 'hit (TP)') if ok else _de(lang, 'kein Treffer (FP)', 'no hit (FP)')),
                     fontsize=12, color=GREEN if ok else RED)
    fig.text(0.5, 0.02, _de(lang, 'grün: Label (Ground Truth) · orange gestrichelt: Vorhersage · blau: Schnittmenge · Schwelle IoU ≥ 0,5',
                            'green: label (ground truth) · orange dashed: prediction · blue: intersection · threshold IoU ≥ 0.5'), ha='center', fontsize=11)
    fig.tight_layout(rect=(0, 0.07, 1, 1))


# ------------------------------------------------------------------ Drift
@_show
def drift_fig(lang='de', figsize=(8.4, 3.2)):
    m = np.arange(0, 24)
    rng = np.random.default_rng(2)
    acc = 0.93 + rng.normal(0, 0.006, len(m))
    acc[10:] -= np.linspace(0, 0.12, 14)
    acc[19:] = 0.92 + rng.normal(0, 0.006, 5)
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot(m, acc, 'o-', color=BLUE, lw=2)
    ax.axvspan(-0.5, 2.5, color=GREEN, alpha=0.12); ax.text(1, 0.73, _de(lang, 'Test vor\nAuslieferung', 'test before\nrelease'), ha='center', fontsize=10)
    ax.axvspan(9.5, 18.5, color=ORANGE, alpha=0.12); ax.text(14, 0.73, _de(lang, 'neue Sorte, andere Kamera,\nTrockenheit …', 'new variety, other camera,\ndrought …'), ha='center', fontsize=10)
    ax.axvline(18.5, color=GREEN, ls='--'); ax.text(18.7, 0.95, _de(lang, 'nachtrainiert', 'retrained'), fontsize=10, color=GREEN)
    ax.set_xlabel(_de(lang, 'Monate im Einsatz', 'months in use')); ax.set_ylabel(_de(lang, 'Recall im Feld', 'recall in the field'))
    ax.set_ylim(0.7, 1.0)
    fig.tight_layout()
