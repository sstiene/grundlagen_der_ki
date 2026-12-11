# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 11 (Modelloptimierung und Deployment). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
Zahlen, die als „schematisch“ oder „Beispielwerte“ markiert sind, illustrieren Zusammenhänge und sind keine Messergebnisse."""
import numpy as np
import matplotlib.pyplot as plt
import functools
from matplotlib.patches import Rectangle, FancyBboxPatch, Circle, FancyArrowPatch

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


def _box(ax, x, y, w, h, text, color, fs=12, tc='white', alpha=0.9, bold=True):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.08', fc=color, ec='none', alpha=alpha))
    ax.text(x + w / 2, y + h / 2, text, ha='center', va='center', color=tc, fontsize=fs, fontweight='bold' if bold else 'normal')


def _arrow(ax, a, b, color='#444', lw=1.6, style='-|>', ms=14):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle=style, mutation_scale=ms, color=color, lw=lw))


# ------------------------------------------------------------------ 11.1 Zeitbudget beim Spot Spraying
@_show
def budget_fig(lang='de', v_kmh=12, d=0.5, figsize=(11, 3.4)):
    v = v_kmh / 3.6
    t_ms = d / v * 1000
    fig, (a1, a2) = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1, 1.55]})
    # Skizze: Kamera vor der Düse
    a1.plot([-0.2, 1.25], [0, 0], color='#7a5c3a', lw=3)
    a1.add_patch(Rectangle((-0.05, 0.62), 1.05, 0.05, color='#555'))
    a1.add_patch(Rectangle((0.82, 0.67), 0.12, 0.12, color=BLUE)); a1.text(0.88, 0.86, _de(lang, 'Kamera', 'camera'), ha='center', fontsize=11)
    a1.plot([0.88, 0.75, 1.02, 0.88], [0.62, 0.02, 0.02, 0.62], color=BLUE, alpha=0.35)
    a1.add_patch(Rectangle((0.0, 0.55), 0.08, 0.07, color=GREEN)); a1.text(0.04, 0.86, _de(lang, 'Düse', 'nozzle'), ha='center', fontsize=11)
    a1.plot([0.04, -0.03, 0.11, 0.04], [0.55, 0.02, 0.02, 0.55], color=GREEN, alpha=0.35)
    a1.annotate('', xy=(0.04, 0.38), xytext=(0.88, 0.38), arrowprops=dict(arrowstyle='<->', color='#333'))
    a1.text(0.46, 0.42, f'd = {str(d).replace(".", ",") if lang == "de" else d} m', ha='center', fontsize=12)
    a1.annotate('', xy=(1.22, 0.95), xytext=(0.75, 0.95), arrowprops=dict(arrowstyle='-|>', color=RED, lw=2))
    a1.text(0.98, 1.0, f'v = {v_kmh} km/h', ha='center', color=RED, fontsize=12)
    a1.add_patch(Circle((0.55, 0.05), 0.04, color='#3a9d3a'))
    a1.set_xlim(-0.25, 1.3); a1.set_ylim(-0.08, 1.12); a1.set_aspect('equal'); a1.axis('off')
    # Budget
    parts = [(_de(lang, 'Belichtung +\nÜbertragung', 'exposure +\ntransfer'), 20, GREY),
             (_de(lang, 'Vorver-\narbeitung', 'pre-\nprocessing'), 10, PURPLE),
             (_de(lang, 'Inferenz', 'inference'), 60, ORANGE),
             (_de(lang, 'Nach-\nverarb.', 'post-\nproc.'), 10, CYAN),
             (_de(lang, 'Ventil\nschaltet', 'valve\nswitches'), 30, GREEN)]
    x = 0
    from matplotlib.patches import Patch
    for name, w, c in parts:
        a2.add_patch(Rectangle((x, 0), w - 0.8, 1, color=c, alpha=0.85))
        a2.text(x + w / 2, 0.5, f'{w}', ha='center', va='center', color='white', fontsize=11, fontweight='bold')
        x += w
    a2.legend(handles=[Patch(color=c, alpha=0.85, label=n.replace('\n', ' ').replace('- ', '')) for n, _, c in parts],
              loc='upper center', bbox_to_anchor=(0.5, 0.02), ncol=3, frameon=False, fontsize=10.5)
    a2.add_patch(Rectangle((x, 0), t_ms - x, 1, fill=False, ec='#999', ls='--'))
    a2.text((x + t_ms) / 2, 0.5, _de(lang, 'Reserve', 'margin'), ha='center', va='center', fontsize=10.5, color='#666')
    a2.annotate('', xy=(0, 1.35), xytext=(t_ms, 1.35), arrowprops=dict(arrowstyle='<->', color='#333'))
    t_txt = f'{t_ms:.0f} ms'
    a2.text(t_ms / 2, 1.45, _de(lang, f't = d / v = {t_txt}  (Beispielwerte in ms)', f't = d / v = {t_txt}  (example values in ms)'), ha='center', fontsize=12)
    a2.set_xlim(-2, t_ms + 2); a2.set_ylim(-0.9, 1.75); a2.axis('off')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.1 Energie je Operation (Horowitz 2014, 45 nm)
@_show
def energy_fig(lang='de', figsize=(9.6, 3.6)):
    rows = [(_de(lang, '8-Bit-Integer-Addition', '8-bit integer add'), 0.03, GREEN),
            (_de(lang, '32-Bit-Integer-Addition', '32-bit integer add'), 0.1, GREEN),
            (_de(lang, '32-Bit-Float-Addition', '32-bit float add'), 0.9, BLUE),
            (_de(lang, '32-Bit-Float-Multiplikation', '32-bit float multiply'), 3.7, BLUE),
            (_de(lang, '32 Bit aus On-Chip-SRAM lesen', 'read 32 bit from on-chip SRAM'), 5, ORANGE),
            (_de(lang, '32 Bit aus DRAM lesen', 'read 32 bit from DRAM'), 640, RED)]
    fig, ax = plt.subplots(figsize=figsize)
    for i, (n, e, c) in enumerate(rows[::-1]):
        ax.barh(i, e, color=c, alpha=0.85)
        ax.text(e * 1.15, i, (f'{e:g} pJ').replace('.', ',') if lang == 'de' else f'{e:g} pJ', va='center', fontsize=12)
    ax.set_yticks(range(len(rows))); ax.set_yticklabels([r[0] for r in rows[::-1]])
    ax.set_xscale('log'); ax.set_xlim(0.01, 5000)
    ax.set_xlabel(_de(lang, 'Energie pro Operation (Picojoule, logarithmisch) – 45-nm-Prozess, nach Horowitz (2014)',
                      'energy per operation (picojoules, log scale) – 45 nm process, after Horowitz (2014)'), fontsize=11.5)
    fig.tight_layout()


# ------------------------------------------------------------------ 11.2 Zahlenformate
@_show
def formats_fig(lang='de', figsize=(10.5, 3.3)):
    fmts = [('FP32', [(1, RED, 'V'), (8, BLUE, 'Exponent'), (23, GREEN, 'Mantisse' if lang == 'de' else 'mantissa')]),
            ('FP16', [(1, RED, 'V'), (5, BLUE, 'Exp.'), (10, GREEN, 'Mant.')]),
            ('BF16', [(1, RED, 'V'), (8, BLUE, 'Exponent'), (7, GREEN, 'Mant.')]),
            ('INT8', [(8, ORANGE, _de(lang, 'ganze Zahl −128 … 127', 'integer −128 … 127'))]),
            ('INT4', [(4, PURPLE, '−8 … 7')])]
    fig, ax = plt.subplots(figsize=figsize)
    u = 0.9
    for r, (name, segs) in enumerate(fmts):
        y = len(fmts) - 1 - r
        ax.text(-0.8, y + 0.35, name, ha='right', va='center', fontsize=13, fontweight='bold')
        x = 0
        for n, c, lab in segs:
            for k in range(n):
                ax.add_patch(Rectangle((x + k * u, y), u * 0.92, 0.7, color=c, alpha=0.75))
            ax.text(x + n * u / 2, y + 0.35, lab if n * u > 2.2 else (lab if n > 1 else ''), ha='center', va='center',
                    color='white', fontsize=10, fontweight='bold')
            x += n * u
        bits = sum(s[0] for s in segs)
        ax.text(32 * u + 0.6, y + 0.35, f'{bits} Bit' + _de(lang, '', 's') + f' = {bits // 8 if bits >= 8 else 0.5:g} Byte'.replace('.', ',' if lang == 'de' else '.'),
                va='center', fontsize=11.5)
    ax.text(0, -0.55, _de(lang, 'V = Vorzeichen · BF16 hat den Wertebereich von FP32, aber weniger Nachkommastellen',
                          'V = sign · BF16 has the range of FP32 but fewer significant digits'), fontsize=11, color='#444')
    ax.set_xlim(-3, 32 * u + 6.5); ax.set_ylim(-0.8, len(fmts)); ax.axis('off')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.2 Abbildung reeller Werte auf ein Raster
@_show
def quant_fig(lang='de', bits=3, figsize=(10.5, 3.0)):
    rng = np.random.default_rng(3)
    w = np.clip(rng.normal(0, 0.18, 14), -0.48, 0.48)
    lo, hi = -0.5, 0.5
    n = 2 ** bits - 1
    s = (hi - lo) / n
    q = np.round((w - lo) / s)
    wq = q * s + lo
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot([lo - 0.05, hi + 0.05], [1, 1], color='#333', lw=1.2)
    ax.plot([lo - 0.05, hi + 0.05], [0, 0], color='#333', lw=1.2)
    for k in range(n + 1):
        x = lo + k * s
        ax.plot([x, x], [-0.07, 0.07], color=ORANGE, lw=2)
        ax.text(x, -0.2, str(k), ha='center', va='top', fontsize=11, color=ORANGE)
    for a, b in zip(w, wq):
        ax.plot([a], [1], 'o', color=BLUE, ms=6)
        _arrow(ax, (a, 0.96), (b, 0.06), color=BLUE, lw=0.9, ms=9)
    ax.text(lo - 0.08, 1, _de(lang, 'Gewichte (FP32)', 'weights (FP32)'), ha='right', va='center', fontsize=12, color=BLUE)
    ax.text(lo - 0.08, 0, _de(lang, f'{bits}-Bit-Raster', f'{bits}-bit grid'), ha='right', va='center', fontsize=12, color=ORANGE)
    ax.annotate('', xy=(lo, -0.52), xytext=(lo + s, -0.52), arrowprops=dict(arrowstyle='<->', color='#333'))
    ax.text(lo + s / 2, -0.62, _de(lang, 'Schrittweite s', 'step size s'), ha='center', va='top', fontsize=11)
    ax.text(hi, -0.62, _de(lang, f'asymmetrisches Raster: {2 ** bits} Stufen von $x_{{\\min}}$ bis $x_{{\\max}}$',
                                 f'asymmetric grid: {2 ** bits} levels from $x_{{\\min}}$ to $x_{{\\max}}$'),
            ha='right', va='top', fontsize=11)
    ax.set_xlim(-0.95, 0.58); ax.set_ylim(-0.85, 1.2); ax.axis('off')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.2 Symmetrisch oder asymmetrisch? (3 Bit, damit man die Stufen sieht)
def _grid(ax, levels, labels, ymax, color=ORANGE, lw=1.6, fs=10):
    for x, l in zip(levels, labels):
        ax.plot([x, x], [0, ymax], color=color, lw=lw, alpha=0.9, zorder=3)
        ax.text(x, ymax * 1.03, str(l), ha='center', va='bottom', fontsize=fs, color='#C0601A')


@_show
def schema_fig(lang='de', figsize=(12.5, 3.2)):
    rng = np.random.default_rng(5)
    w = rng.normal(0, 0.05, 4000)
    a = np.maximum(0, rng.normal(0.15, 0.6, 4000))
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    bins_w = np.linspace(-0.2, 0.2, 61)
    # (a) Gewichte, symmetrisch
    ax = axs[0]; h, _, _ = ax.hist(w, bins=bins_w, color=BLUE, alpha=0.85, zorder=2); ym = h.max() * 1.05
    m = np.abs(w).max(); s = m / 3
    _grid(ax, [k * s for k in range(-3, 4)], range(-3, 4), ym)
    ax.set_title(_de(lang, 'Gewichte · symmetrisch ($z = 0$)', 'weights · symmetric ($z = 0$)'), fontsize=13, pad=16)
    ax.text(0.5, -0.24, _de(lang, 'alle 7 Stufen liegen dort, wo es Werte gibt', 'all 7 levels lie where there are values'),
            transform=ax.transAxes, ha='center', va='top', fontsize=11, color=GREEN)
    # ReLU-Aktivierungen: Balken bei 0 abschneiden, damit die Verteilung sichtbar bleibt
    bins_a = np.linspace(-2.2, 2.2, 89)
    for k, ax in enumerate(axs[1:]):
        h, _, _ = ax.hist(a, bins=bins_a, color=BLUE, alpha=0.85, zorder=2)
        ym = np.sort(h)[-2] * 1.4; ax.set_ylim(0, ym * 1.18)
        ax.text(0.05, ym * 0.97, _de(lang, '↑ viele Nullen', '↑ many zeros'), fontsize=10, color=BLUE, va='top')
    m = a.max()
    ax = axs[1]; ym = ax.get_ylim()[1] / 1.18; s = m / 3
    ax.axvspan(-m - 0.1, 0, color='#bbbbbb', alpha=0.35, zorder=1)
    _grid(ax, [k * s for k in range(-3, 4)], range(-3, 4), ym)
    ax.text(-m / 2, ym * 0.55, _de(lang, 'verschenkt:\nhier gibt es\nkeine Werte', 'wasted:\nno values\nhere'), ha='center', va='center', fontsize=11, color=RED)
    ax.set_title(_de(lang, 'ReLU · symmetrisch', 'ReLU · symmetric'), fontsize=13, pad=16)
    ax.text(0.5, -0.24, _de(lang, f'nur 4 Stufen nutzbar, $s = {s:.2f}$'.replace('.', '{,}'), f'only 4 levels usable, $s = {s:.2f}$'),
            transform=ax.transAxes, ha='center', va='top', fontsize=11, color=RED)
    ax = axs[2]; s = m / 7
    _grid(ax, [k * s for k in range(8)], range(8), ym, lw=1.3)
    ax.set_title(_de(lang, 'ReLU · asymmetrisch (Stufe 0 = reelle 0)', 'ReLU · asymmetric (level 0 = real 0)'), fontsize=13, pad=16)
    ax.text(0.5, -0.24, _de(lang, f'alle 8 Stufen genutzt, $s = {s:.2f}$: doppelt so fein'.replace('.', '{,}'),
                            f'all 8 levels used, $s = {s:.2f}$: twice as fine'), transform=ax.transAxes, ha='center', va='top', fontsize=11, color=GREEN)
    for ax in axs:
        ax.set_yticks([]); ax.spines['left'].set_visible(False); ax.tick_params(labelsize=10)
    axs[0].set_xlim(-0.2, 0.2); axs[1].set_xlim(-m - 0.1, m + 0.1); axs[2].set_xlim(-m - 0.1, m + 0.1)
    fig.tight_layout(w_pad=2.5)


# ------------------------------------------------------------------ 11.2 Granularität: pro Tensor oder pro Kanal
@_show
def kanal_fig(lang='de', figsize=(12.5, 3.0)):
    rng = np.random.default_rng(8)
    sig = [0.02, 0.30, 0.07, 0.14]
    W = [np.clip(rng.normal(0, sg, 24), -2.6 * sg, 2.6 * sg) for sg in sig]
    fig, axs = plt.subplots(1, 2, figsize=figsize, sharey=True)
    m_all = max(np.abs(w).max() for w in W)
    for p, ax in enumerate(axs):
        for r, w in enumerate(W):
            y = len(W) - 1 - r
            m = m_all if p == 0 else np.abs(w).max()
            s = m / 3
            lv = np.arange(-3, 4) * s
            for x in lv:
                ax.plot([x, x], [y - 0.32, y + 0.32], color=ORANGE, lw=1.6, zorder=2)
            ax.plot(w, np.full_like(w, y) + rng.uniform(-0.12, 0.12, w.size), 'o', ms=4, color=BLUE, alpha=0.8, zorder=3)
            used = len(set(np.round(w / s).astype(int)))
            ax.text(m_all * 1.12, y, _de(lang, f'{used} von 7 Stufen', f'{used} of 7 levels'), va='center', fontsize=11,
                    color=GREEN if used >= 5 else RED)
        ax.set_yticks(range(len(W))); ax.set_yticklabels([_de(lang, f'Filter {len(W) - i}', f'filter {len(W) - i}') for i in range(len(W))], fontsize=11)
        ax.set_xlim(-m_all * 1.08, m_all * 1.65); ax.set_ylim(-0.6, len(W) - 0.4)
        ax.spines['left'].set_visible(False); ax.tick_params(axis='y', length=0); ax.tick_params(axis='x', labelsize=10)
        ax.set_xlabel(_de(lang, 'Gewicht', 'weight'), fontsize=11)
    axs[0].set_title(_de(lang, 'pro Tensor: ein Raster für die ganze Schicht', 'per tensor: one grid for the whole layer'), fontsize=13)
    axs[1].set_title(_de(lang, 'pro Kanal: eigenes Raster für jeden Filter', 'per channel: own grid for each filter'), fontsize=13)
    fig.tight_layout(w_pad=3)


# ------------------------------------------------------------------ 11.2 Kalibrierung (schematisch)
@_show
def kalib_fig(lang='de', figsize=(6.6, 3.6)):
    rng = np.random.default_rng(4)
    sonne = np.maximum(0, rng.normal(1.0, 0.45, 6000))
    gegen = np.maximum(0, rng.normal(1.7, 0.8, 6000))
    hi = np.percentile(sonne, 99.9)
    fig, ax = plt.subplots(figsize=figsize)
    bins = np.linspace(0, 4.5, 70)
    ax.hist(sonne, bins=bins, color=BLUE, alpha=0.75, label=_de(lang, 'Kalibrierbilder: nur sonniges Testfeld', 'calibration images: sunny test field only'))
    ax.hist(gegen, bins=bins, histtype='step', lw=2.2, color=PURPLE, label=_de(lang, 'im Einsatz: Gegenlicht', 'in operation: backlight'))
    ax.axvspan(0, hi, color=ORANGE, alpha=0.12)
    ax.axvline(hi, color=ORANGE, lw=2.5)
    ax.axvspan(hi, 4.5, color=RED, alpha=0.08)
    frac = (gegen > hi).mean()
    yt = ax.get_ylim()[1] * 1.15; ax.set_ylim(0, yt)
    ax.text(hi / 2, yt * 0.95, _de(lang, 'kalibrierter Bereich', 'calibrated range'), ha='center', va='top', fontsize=11, color='#C0601A', fontweight='bold')
    txt = _de(lang, f'{frac * 100:.0f} % der Werte\nwerden abgeschnitten', f'{frac * 100:.0f} % of values\nare clipped')
    ax.text((hi + 4.5) / 2, yt * 0.62, txt, ha='center', fontsize=12, color=RED, fontweight='bold')
    ax.set_xlabel(_de(lang, 'Wert einer Aktivierung', 'value of an activation'), fontsize=11)
    ax.set_yticks([]); ax.spines['left'].set_visible(False); ax.set_xlim(0, 4.5)
    ax.legend(loc='upper center', bbox_to_anchor=(0.5, -0.22), ncol=1, fontsize=10, frameon=False)
    fig.tight_layout()


# ------------------------------------------------------------------ 11.2 PTQ: Ablauf
@_show
def ptq_fig(lang='de', figsize=(12.5, 2.9)):
    fig, ax = plt.subplots(figsize=figsize)
    D = lambda de, en: _de(lang, de, en)
    _box(ax, 0.0, 1.25, 1.9, 0.75, D('trainiertes\nModell (FP32)', 'trained\nmodel (FP32)'), BLUE, fs=11.5)
    _box(ax, 0.0, 0.15, 1.9, 0.75, D('100–1000 Bilder\nohne Labels', '100–1000 images\nwithout labels'), GREY, fs=11.5)
    steps = [(D('1 Bereiche\nmessen', '1 measure\nranges'), D('Bilder durchs Netz,\nAktivierungen notieren', 'images through the net,\nrecord activations')),
             (D('2 Bereich\nwählen', '2 choose\nrange'), D('Min/Max, Perzentil\noder kleinster Fehler', 'min/max, percentile\nor smallest error')),
             (D('3 Feinschliff\n(optional)', '3 fine-tuning\n(optional)'), D('Bias-Korrektur,\nAdaRound', 'bias correction,\nAdaRound'))]
    x = 2.55
    _arrow(ax, (1.95, 1.62), (x - 0.05, 1.2)); _arrow(ax, (1.95, 0.52), (x - 0.05, 0.95))
    for i, (t, sub) in enumerate(steps):
        _box(ax, x, 0.62, 1.75, 0.9, t, ORANGE, fs=12)
        ax.text(x + 0.875, 0.45, sub, ha='center', va='top', fontsize=10, color='#555')
        if i < len(steps) - 1: _arrow(ax, (x + 1.8, 1.07), (x + 2.15, 1.07))
        x += 2.2
    _arrow(ax, (x - 0.4, 1.07), (x - 0.05, 1.07))
    _box(ax, x, 0.62, 1.55, 0.9, D('INT8-\nModell', 'INT8\nmodel'), GREEN, fs=12)
    _arrow(ax, (x + 1.6, 1.07), (x + 1.95, 1.07))
    _box(ax, x + 2.0, 0.62, 1.75, 0.9, D('nachmessen:\nRecall je Klasse', 're-measure:\nrecall per class'), PURPLE, fs=11.5)
    ax.text(5.8, 2.18, D('kein Training · keine Labels · Minuten', 'no training · no labels · minutes'), ha='center', fontsize=12, color=GREEN, fontweight='bold')
    ax.set_xlim(-0.1, x + 3.85); ax.set_ylim(-0.35, 2.35); ax.axis('off')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.2 QAT: Fake Quantization und Straight-Through Estimator
@_show
def ste_fig(lang='de', figsize=(12.5, 3.1)):
    D = lambda de, en: _de(lang, de, en)
    x = np.linspace(-4.4, 4.4, 2000); s = 1.0; qmax = 3
    xq = np.clip(np.round(x / s), -qmax, qmax) * s
    fig, axs = plt.subplots(1, 3, figsize=figsize)
    ax = axs[0]
    ax.plot(x, x, '--', color=GREY, lw=1.2, label=D('ohne Rundung', 'without rounding'))
    ax.plot(x, xq, color=ORANGE, lw=2.4, label=D('mit Fake Quantization', 'with fake quantisation'))
    ax.set_title(D('Vorwärts: Werte werden gerundet', 'forward: values are rounded'), fontsize=12.5)
    ax.set_xlabel('x', fontsize=11); ax.set_ylabel('x̂', fontsize=11); ax.legend(fontsize=9.5, loc='upper left', frameon=False)
    ax = axs[1]
    ax.plot(x, np.zeros_like(x), color=RED, lw=2.4)
    for k in np.arange(-qmax + 0.5, qmax, 1.0):
        ax.annotate('', xy=(k, 1.05), xytext=(k, 0), arrowprops=dict(arrowstyle='-|>', color=RED, lw=1.2))
    ax.set_ylim(-0.25, 1.35)
    ax.set_title(D('echte Ableitung: fast überall 0', 'true derivative: almost everywhere 0'), fontsize=12.5)
    ax.text(0, 0.62, D('→ kein Gradient,\nnichts wird gelernt', '→ no gradient,\nnothing is learned'), ha='center', fontsize=11, color=RED,
            bbox=dict(fc='white', ec='none', alpha=0.9))
    ax.set_xlabel('x', fontsize=11); ax.set_ylabel(D('∂x̂ / ∂x', '∂x̂ / ∂x'), fontsize=11)
    ax = axs[2]
    ste = ((x >= -qmax - 0.5) & (x <= qmax + 0.5)).astype(float)
    ax.plot(x, ste, color=GREEN, lw=2.4); ax.set_ylim(-0.25, 1.35)
    ax.axvspan(-4.4, -qmax - 0.5, color='#bbb', alpha=0.3); ax.axvspan(qmax + 0.5, 4.4, color='#bbb', alpha=0.3)
    ax.set_title(D('Rückwärts mit STE: so tun, als ob x̂ = x', 'backward with STE: pretend x̂ = x'), fontsize=12.5)
    ax.text(0, 0.62, D('Gradient fließt durch;\nabgeschnittene Werte: 0', 'gradient flows through;\nclipped values: 0'), ha='center', fontsize=11, color=GREEN)
    ax.set_xlabel('x', fontsize=11); ax.set_ylabel(D('verwendete Ableitung', 'derivative used'), fontsize=11)
    for ax in axs: ax.tick_params(labelsize=9.5)
    fig.tight_layout(w_pad=2.2)


# ------------------------------------------------------------------ 11.2 PTQ oder QAT? Entscheidungsweg
@_show
def qat_weg_fig(lang='de', figsize=(12.5, 3.1)):
    D = lambda de, en: _de(lang, de, en)
    fig, ax = plt.subplots(figsize=figsize)
    y = 1.0
    _box(ax, 0.0, y - 0.45, 1.8, 0.9, D('INT8-PTQ\npro Kanal', 'INT8 PTQ\nper channel'), ORANGE, fs=12)
    _arrow(ax, (1.85, y), (2.25, y))
    _box(ax, 2.3, y - 0.45, 1.8, 0.9, D('nachmessen\nreicht es?', 're-measure\ngood enough?'), PURPLE, fs=12)
    _arrow(ax, (3.2, y + 0.5), (3.2, y + 0.95)); _box(ax, 2.55, y + 1.0, 1.3, 0.55, D('fertig', 'done'), GREEN, fs=12)
    ax.text(3.27, y + 0.68, D('ja', 'yes'), fontsize=10.5, color=GREEN)
    _arrow(ax, (4.15, y), (4.6, y)); ax.text(4.2, y + 0.1, D('nein', 'no'), fontsize=10.5, color=RED)
    _box(ax, 4.65, y - 0.45, 2.4, 0.9, D('PTQ verbessern:\nKalibrierdaten, Bereich,\nempfindl. Schichten FP16', 'improve PTQ:\ncalibration data, range,\nsensitive layers FP16'), ORANGE, fs=10.5)
    _arrow(ax, (7.1, y), (7.5, y))
    _box(ax, 7.55, y - 0.45, 1.8, 0.9, D('nachmessen\nreicht es?', 're-measure\ngood enough?'), PURPLE, fs=12)
    _arrow(ax, (8.45, y + 0.5), (8.45, y + 0.95)); _box(ax, 7.8, y + 1.0, 1.3, 0.55, D('fertig', 'done'), GREEN, fs=12)
    ax.text(8.52, y + 0.68, D('ja', 'yes'), fontsize=10.5, color=GREEN)
    _arrow(ax, (9.4, y), (9.85, y)); ax.text(9.45, y + 0.1, D('nein', 'no'), fontsize=10.5, color=RED)
    _box(ax, 9.9, y - 0.45, 2.3, 0.9, D('QAT: Nachtraining,\nwenige Epochen,\nkleine Lernrate', 'QAT: fine-tuning,\nfew epochs,\nsmall learning rate'), BLUE, fs=10.5)
    ax.annotate('', xy=(0.9, y - 0.5), xytext=(0.9, -0.2), arrowprops=dict(arrowstyle='-|>', color='#444', lw=1.6))
    ax.text(0.9, -0.32, D('FP32-Modell', 'FP32 model'), ha='center', va='top', fontsize=11)
    ax.text(6.1, -0.32, D('Aufwand steigt  →', 'effort increases  →'), ha='center', va='top', fontsize=11, color='#666')
    ax.set_xlim(-0.1, 12.3); ax.set_ylim(-0.75, 2.65); ax.axis('off')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.3 Pruning
def _net(ax, x0, mask_w=None, drop_nodes=(), title=''):
    layers = [3, 5, 2]
    pos = {}
    for li, n in enumerate(layers):
        for i in range(n):
            pos[(li, i)] = (x0 + li * 1.1, (n - 1) / 2 - i)
    rng = np.random.default_rng(1)
    k = 0
    for li in range(len(layers) - 1):
        for i in range(layers[li]):
            for j in range(layers[li + 1]):
                a, b = pos[(li, i)], pos[(li + 1, j)]
                keep = True
                if mask_w is not None:
                    keep = mask_w[k]
                if (li, i) in drop_nodes or (li + 1, j) in drop_nodes:
                    keep = False
                if keep:
                    ax.plot([a[0], b[0]], [a[1], b[1]], color='#555', lw=0.5 + 2.2 * rng.random(), alpha=0.75)
                else:
                    ax.plot([a[0], b[0]], [a[1], b[1]], color='#ccc', lw=0.6, ls=':')
                k += 1
    for key, (x, y) in pos.items():
        dead = key in drop_nodes
        ax.add_patch(Circle((x, y), 0.17, fc='white' if dead else BLUE, ec='#bbb' if dead else '#333', ls=':' if dead else '-', lw=1.3, zorder=3))
    ax.text(x0 + 1.1, -2.85, title, ha='center', fontsize=11.5, fontweight='bold')


@_show
def prune_fig(lang='de', figsize=(11, 3.4)):
    fig, ax = plt.subplots(figsize=figsize)
    n_w = 3 * 5 + 5 * 2
    _net(ax, 0, None, (), _de(lang, 'dicht (Original)', 'dense (original)'))
    rng = np.random.default_rng(7)
    mask = rng.random(n_w) > 0.55
    _net(ax, 4.3, mask, (), _de(lang, 'unstrukturiert:\neinzelne Gewichte = 0', 'unstructured:\nsingle weights = 0'))
    _net(ax, 8.6, None, ((1, 1), (1, 3)), _de(lang, 'strukturiert:\nganze Neuronen/Kanäle weg', 'structured:\nwhole neurons/channels removed'))
    ax.set_xlim(-0.6, 11.4); ax.set_ylim(-3.4, 2.6); ax.set_aspect('equal'); ax.axis('off')
    fig.tight_layout()


@_show
def sparsity_fig(lang='de', figsize=(5.6, 3.6)):
    s = np.linspace(0, 0.97, 200)
    def acc(s, k, c):
        return 0.92 - 0.6 * np.clip((s - c) / (1 - c), 0, None) ** k
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot(s * 100, acc(s, 2.2, 0.55), color=GREEN, lw=2.4, label=_de(lang, 'mit Nachtrainieren', 'with fine-tuning'))
    ax.plot(s * 100, acc(s, 1.4, 0.25), color=RED, lw=2.4, ls='--', label=_de(lang, 'ohne Nachtrainieren', 'without fine-tuning'))
    ax.set_xlabel(_de(lang, 'entfernte Gewichte (%)', 'weights removed (%)'))
    ax.set_ylabel(_de(lang, 'Genauigkeit', 'accuracy'))
    ax.set_ylim(0.3, 1.0); ax.legend(frameon=False, fontsize=11, loc='lower left')
    ax.set_title(_de(lang, 'schematisch', 'schematic'), fontsize=11, color='#777')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.3 Wissensdestillation
@_show
def distill_fig(lang='de', figsize=(12.5, 3.8)):
    """Ablauf der Destillation: Bild -> Lehrer (fest) und Schüler (lernt); Loss vergleicht Schüler mit Label und Lehrer.
    Farben wie in der Formel auf der nächsten Folie: blau = Label, lila = Lehrer, grün = Schüler."""
    D = lambda de, en: _de(lang, de, en)
    soft = lambda z, T: np.exp(np.array(z) / T) / np.exp(np.array(z) / T).sum()
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 25); ax.set_ylim(-0.4, 8.0); ax.axis('off')

    def bars(x0, y0, p, color, title, w=3.0, h=1.3):
        bw = w / len(p)
        ax.plot([x0, x0 + w], [y0, y0], color='#555', lw=0.8)
        for k, v in enumerate(p):
            ax.add_patch(Rectangle((x0 + k * bw + 0.08, y0), bw - 0.16, v * h, color=color, alpha=0.85))
        ax.text(x0 + w / 2, y0 + h + 0.2, title, ha='center', va='bottom', fontsize=11, color=color, fontweight='bold')

    _box(ax, 0.2, 3.3, 2.2, 1.4, D('Bild', 'image'), GREY, fs=13)
    _box(ax, 4.0, 5.6, 3.6, 1.5, D('Lehrer\ngroß, genau, fest', 'teacher\nlarge, accurate, frozen'), PURPLE, fs=11.5)
    _box(ax, 4.0, 1.0, 3.6, 1.5, D('Schüler\nklein, lernt', 'student\nsmall, learns'), GREEN, fs=11.5)
    _arrow(ax, (2.45, 4.3), (3.95, 6.2)); _arrow(ax, (2.45, 3.7), (3.95, 1.8))
    bars(9.0, 5.6, soft([6.0, 4.2, 1.0, -1.5], 4), PURPLE, D('weiche Ausgabe des Lehrers', "teacher's soft output"))
    bars(9.0, 3.4, [1, 0, 0, 0], BLUE, D('echtes Label', 'true label'), h=0.9)
    bars(9.0, 1.0, soft([4.5, 2.0, 1.5, 0.5], 4), GREEN, D('Ausgabe des Schülers', "student's output"))
    _arrow(ax, (7.65, 6.35), (8.9, 6.35), color=PURPLE); _arrow(ax, (7.65, 1.75), (8.9, 1.75), color=GREEN)
    # Loss
    _box(ax, 17.6, 2.3, 7.2, 3.4, '', ORANGE, alpha=0.18)
    ax.text(21.2, 5.1, 'Loss', ha='center', fontsize=14, fontweight='bold', color='#B35A10')
    ax.text(21.2, 4.25, D('Schüler ↔ Label', 'student ↔ label'), ha='center', fontsize=12, color=BLUE, fontweight='bold')
    ax.text(21.2, 3.75, D('„richtige Klasse?“', '“right class?”'), ha='center', fontsize=10.5, color=BLUE)
    ax.text(21.2, 3.1, D('+  Schüler ↔ Lehrer', '+  student ↔ teacher'), ha='center', fontsize=12, color=PURPLE, fontweight='bold')
    ax.text(21.2, 2.6, D('„ähnlich wie der Lehrer?“', '“similar to the teacher?”'), ha='center', fontsize=10.5, color=PURPLE)
    _arrow(ax, (12.3, 6.2), (17.5, 4.9), color=PURPLE); _arrow(ax, (12.3, 3.8), (17.5, 4.0), color=BLUE)
    _arrow(ax, (12.3, 1.6), (17.5, 3.0), color=GREEN)
    # Rückweg: nur der Schüler wird angepasst
    ax.annotate('', xy=(5.8, 0.95), xytext=(21.2, 2.25),
                arrowprops=dict(arrowstyle='-|>', color=GREEN, lw=1.6, ls='--', connectionstyle='arc3,rad=-0.2'))
    ax.text(23.4, 1.5, D('Gradienten ändern\nnur den Schüler', 'gradients only\nupdate the student'), ha='center', va='center', fontsize=10.5, color=GREEN)
    fig.tight_layout()


@_show
def distill_loss_fig(lang='de', figsize=(12.5, 2.9)):
    """Was der Loss vergleicht: Label y, Lehrer bei T = 1 und T = 4, Schüler bei T = 4 (Beispielwerte)."""
    D = lambda de, en: _de(lang, de, en)
    classes = D(['Unkr. A', 'Unkr. B', 'Mais', 'Boden'], ['weed A', 'weed B', 'maize', 'soil'])
    soft = lambda z, T: np.exp(np.array(z) / T) / np.exp(np.array(z) / T).sum()
    zl, zs = [6.0, 4.2, 1.0, -1.5], [4.5, 2.0, 1.5, 0.5]
    panels = [([1, 0, 0, 0], BLUE, D('Label $y$', 'label $y$')),
              (soft(zl, 1), PURPLE, D('Lehrer bei $T = 1$', 'teacher at $T = 1$')),
              (soft(zl, 4), PURPLE, D('Lehrer $p_L^{(T)}$ bei $T = 4$', 'teacher $p_\\mathrm{t}^{(T)}$ at $T = 4$')),
              (soft(zs, 4), GREEN, D('Schüler $p_S^{(T)}$ bei $T = 4$', 'student $p_\\mathrm{s}^{(T)}$ at $T = 4$'))]
    fig, axs = plt.subplots(1, 4, figsize=figsize, sharey=True)
    for ax, (p, c, t) in zip(axs, panels):
        ax.bar(range(4), p, color=c, alpha=0.85 if 'T = 1' not in t else 0.35)
        for k, v in enumerate(p):
            ax.text(k, v + 0.03, f'{v:.2f}'.replace('.', ',') if lang == 'de' else f'{v:.2f}', ha='center', fontsize=9, color='#333')
        ax.set_xticks(range(4)); ax.set_xticklabels(classes, fontsize=9.5)
        ax.set_title(t, fontsize=12, color=c); ax.set_ylim(0, 1.15); ax.tick_params(axis='y', labelsize=9)
    axs[1].text(1.5, 0.62, D('fast nur „A“ –\nwenig Information', 'almost only “A” –\nlittle information'), ha='center', fontsize=10, color='#666')
    axs[2].text(1.6, 0.75, D('T macht sichtbar:\nB ist ähnlich,\nBoden nicht', 'T reveals:\nB is similar,\nsoil is not'), ha='center', fontsize=10, color=ORANGE)
    fig.tight_layout(w_pad=1.5)


# ------------------------------------------------------------------ 11.3 Drei Wege zu kleineren Modellen
@_show
def wege_fig(lang='de', figsize=(12.5, 3.6)):
    D = lambda de, en: _de(lang, de, en)
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 25); ax.set_ylim(-0.2, 7.6); ax.axis('off')
    cols = [(0.2, RED, D('Pruning', 'pruning'), D('nachträglich ausdünnen', 'thin out afterwards'),
             [D('großes Modell\n(trainiert)', 'large model\n(trained)'), D('Unwichtiges\nentfernen', 'remove what\nis unimportant'), D('kurz\nnachtrainieren', 'briefly\nfine-tune')]),
            (8.5, PURPLE, D('Destillation', 'distillation'), D('Wissen übertragen', 'transfer knowledge'),
             [D('großes Modell\n= Lehrer', 'large model\n= teacher'), D('kleines Modell\nahmt nach', 'small model\nimitates'), D('Lehrer\nentfällt', 'teacher is\ndropped')]),
            (16.8, GREEN, D('Effiziente Architektur', 'efficient architecture'), D('von Anfang an klein', 'small from the start'),
             [D('kleine Bausteine\nwählen', 'choose small\nbuilding blocks'), D('kleine Variante\n(z. B. YOLO n)', 'small variant\n(e.g. YOLO n)'), D('normal\ntrainieren', 'train\nnormally')])]
    for x0, c, title, sub, steps in cols:
        ax.text(x0 + 3.9, 7.25, title, ha='center', va='center', fontsize=14, fontweight='bold', color=c)
        ax.text(x0 + 3.9, 6.6, sub, ha='center', va='center', fontsize=11.5, color='#444')
        for k, t in enumerate(steps):
            _box(ax, x0 + k * 2.7, 4.3, 2.3, 1.6, t, c, fs=9.8, alpha=0.85 if k != 1 else 1.0)
            if k < 2: _arrow(ax, (x0 + k * 2.7 + 2.33, 5.1), (x0 + k * 2.7 + 2.67, 5.1), color=c, ms=11)
    # Kombination
    ax.text(12.5, 3.25, D('Die Wege lassen sich kombinieren – zum Beispiel:', 'The routes can be combined – for example:'),
            ha='center', fontsize=12, color='#333')
    chain = [(D('effiziente\nArchitektur', 'efficient\narchitecture'), GREEN), (D('mit Lehrer\ntrainieren', 'train with\nteacher'), PURPLE),
             (D('Kanäle\npruning', 'prune\nchannels'), RED), (D('quantisieren\n(11.2)', 'quantise\n(11.2)'), ORANGE), (D('nachmessen', 're-measure'), BLUE)]
    x = 3.0
    for k, (t, c) in enumerate(chain):
        _box(ax, x, 0.6, 3.1, 1.5, t, c, fs=10.5)
        if k < len(chain) - 1: _arrow(ax, (x + 3.15, 1.35), (x + 3.85, 1.35))
        x += 3.9
    fig.tight_layout()


# ------------------------------------------------------------------ 11.3 Depthwise separable Convolution
def _stack(ax, x, y, n, w, h, color, label=None, dx=0.18, dy=0.14, fs=10):
    for i in range(n):
        ax.add_patch(Rectangle((x + i * dx, y + i * dy), w, h, fc=color, ec='white', lw=1.2, alpha=0.9))
    if label: ax.text(x + w / 2 + (n - 1) * dx / 2, y - 0.25, label, ha='center', va='top', fontsize=fs)


@_show
def dwsep_fig(lang='de', k=3, M=256, N=256, figsize=(12.5, 4.0)):
    D = lambda de, en: _de(lang, de, en)
    nf = lambda v: f'{v:,}'.replace(',', '.') if lang == 'de' else f'{v:,}'
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 25); ax.set_ylim(-0.6, 8.4); ax.axis('off')
    # oben: normale Faltung
    ax.text(0.1, 7.9, D('Normale Faltung', 'standard convolution'), fontsize=13, fontweight='bold', color=BLUE)
    _stack(ax, 0.4, 5.0, 6, 1.6, 1.6, '#9db8e8', D(f'Eingang: {M} Kanäle', f'input: {M} channels'))
    _arrow(ax, (2.9, 5.9), (4.3, 5.9))
    for j in range(3):
        _stack(ax, 4.6 + j * 1.6, 5.3, 6, 0.6, 0.6, BLUE)
    ax.text(5.0 + 1.6, 4.95, D(f'{N} Filter, jeder {k}×{k}×{M}\n(sieht alle Kanäle)', f'{N} filters, each {k}×{k}×{M}\n(sees all channels)'), ha='center', va='top', fontsize=10)
    ax.text(9.3, 5.75, '…', fontsize=16)
    _arrow(ax, (10.2, 5.9), (11.6, 5.9))
    _stack(ax, 11.9, 5.0, 6, 1.6, 1.6, '#9db8e8', D(f'Ausgang: {N} Kanäle', f'output: {N} channels'))
    c1 = k * k * M * N
    ax.text(15.6, 6.3, D('Multiplikationen pro Pixel:', 'multiplications per pixel:'), fontsize=11)
    ax.text(15.6, 5.55, f'$k^2 \\cdot M \\cdot N$ = {k}² · {M} · {N} = {nf(c1)}', fontsize=12, color=BLUE)
    # unten: depthwise separable
    ax.text(0.1, 3.45, D('Depthwise separable', 'depthwise separable'), fontsize=13, fontweight='bold', color=GREEN)
    _stack(ax, 0.4, 0.55, 6, 1.6, 1.6, '#9fd8bd', D(f'Eingang: {M} Kanäle', f'input: {M} channels'))
    _arrow(ax, (2.9, 1.45), (3.9, 1.45))
    for j in range(3):
        ax.add_patch(Rectangle((4.1 + j * 0.75, 1.15), 0.6, 0.6, fc=GREEN, ec='white'))
    ax.text(5.2, 0.85, D(f'① je Kanal ein\n{k}×{k}-Filter ({M} Stück)', f'① one {k}×{k} filter\nper channel ({M})').replace('①', '1.'), ha='center', va='top', fontsize=10)
    _arrow(ax, (6.6, 1.45), (7.6, 1.45))
    _stack(ax, 7.8, 0.55, 6, 1.6, 1.6, '#9fd8bd', D(f'{M} Kanäle', f'{M} channels'))
    _arrow(ax, (10.3, 1.45), (11.0, 1.45))
    for j in range(3):
        _stack(ax, 11.2 + j * 0.9, 1.15, 6, 0.25, 0.25, GREEN, dx=0.06, dy=0.06)
    ax.text(12.3, 0.85, D(f'② {N} Filter 1×1×{M}\n(mischt die Kanäle)', f'② {N} filters 1×1×{M}\n(mixes the channels)').replace('②', '2.'), ha='center', va='top', fontsize=10)
    _arrow(ax, (13.9, 1.45), (14.6, 1.45))
    _stack(ax, 14.8, 0.55, 6, 1.6, 1.6, '#9fd8bd', D(f'{N} Kanäle', f'{N} channels'))
    c2a, c2b = k * k * M, M * N
    ax.text(18.6, 2.35, D('Multiplikationen pro Pixel:', 'multiplications per pixel:'), fontsize=11)
    ax.text(18.6, 1.6, f'$k^2 \\cdot M + M \\cdot N$ = {nf(c2a)} + {nf(c2b)}', fontsize=12, color=GREEN)
    ax.text(18.6, 0.85, f'= {nf(c2a + c2b)}  →  ' + D(f'{c1 / (c2a + c2b):.1f}× weniger', f'{c1 / (c2a + c2b):.1f}× fewer').replace('.', ',' if lang == 'de' else '.'),
            fontsize=12, color=GREEN, fontweight='bold')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.3 Modellgröße: YOLO11 (Herstellerangaben, COCO, 640 px)
@_show
def yolo_size_fig(lang='de', figsize=(7.4, 3.9)):
    D = lambda de, en: _de(lang, de, en)
    names = ['n', 's', 'm', 'l', 'x']
    flops = [6.5, 21.6, 68.1, 87.2, 195.3]
    mAP = [39.5, 47.0, 51.5, 53.4, 54.7]
    params = [2.6, 9.4, 20.1, 25.3, 56.9]
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot(flops, mAP, '-', color=GREY, lw=1.5, zorder=1)
    for f, m, n, p in zip(flops, mAP, names, params):
        ax.scatter([f], [m], s=40 + p * 9, color=GREEN if n == 'n' else BLUE, alpha=0.85, zorder=2)
        ptxt = f'{p}'.replace('.', ',') if lang == 'de' else f'{p}'
        off = {'n': (10, 0, 'left'), 's': (10, 0, 'left'), 'm': (-12, 12, 'right'), 'l': (8, -14, 'left'), 'x': (-6, -16, 'right')}[n]
        ax.annotate(f'YOLO11{n}\n{ptxt} M ' + D('Param.', 'params'), (f, m), textcoords='offset points',
                    xytext=off[:2], fontsize=9.5, va='center' if off[1] == 0 else ('bottom' if off[1] > 0 else 'top'), ha=off[2])
    ax.set_xlabel(D('Rechenaufwand (Milliarden FLOPs pro Bild)', 'compute (billion FLOPs per image)'), fontsize=11)
    ax.set_ylabel('mAP (COCO)', fontsize=11)
    ax.set_xlim(0, 215); ax.set_ylim(36, 59.5)
    ax.annotate('', xy=(195.3, 57.6), xytext=(6.5, 57.6), arrowprops=dict(arrowstyle='<->', color=ORANGE))
    ax.text(100, 58.1, D('30× mehr Rechenaufwand', '30× more compute'), ha='center', fontsize=10.5, color=ORANGE)
    ax.annotate('', xy=(205, 54.7), xytext=(205, 39.5), arrowprops=dict(arrowstyle='<->', color=PURPLE))
    ax.text(202, 47, D('+15 mAP-\nPunkte', '+15 mAP\npoints'), ha='right', fontsize=10.5, color=PURPLE)
    ax.tick_params(labelsize=9.5)
    fig.tight_layout()


# ------------------------------------------------------------------ 11.4 Werkzeugkette
@_show
def toolchain_fig(lang='de', figsize=(11.5, 3.6)):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 23); ax.set_ylim(0, 7); ax.axis('off')
    _box(ax, 0.2, 2.6, 3.4, 1.8, _de(lang, 'Training\nPyTorch /\nTensorFlow', 'training\nPyTorch /\nTensorFlow'), BLUE, fs=11.5)
    _box(ax, 5.0, 2.6, 3.4, 1.8, _de(lang, 'Austausch-\nformat\nONNX', 'exchange\nformat\nONNX'), GREY, fs=11.5)
    _box(ax, 9.8, 2.6, 3.8, 1.8, _de(lang, 'Optimierer /\nCompiler\n(Quantisierung,\nFusion)', 'optimiser /\ncompiler\n(quantisation,\nfusion)'), PURPLE, fs=10.5)
    _arrow(ax, (3.6, 3.5), (5.0, 3.5)); _arrow(ax, (8.4, 3.5), (9.8, 3.5))
    targets = [('TensorRT', _de(lang, 'NVIDIA-GPU, Jetson', 'NVIDIA GPU, Jetson'), GREEN),
               ('OpenVINO', _de(lang, 'Intel-CPU/-GPU/-NPU', 'Intel CPU/GPU/NPU'), ORANGE),
               ('ONNX Runtime', _de(lang, 'viele Plattformen', 'many platforms'), BLUE),
               ('LiteRT / ExecuTorch', _de(lang, 'Smartphone, Embedded', 'smartphone, embedded'), RED),
               (_de(lang, 'Hersteller-SDK', 'vendor SDK'), _de(lang, 'z. B. Hailo-NPU', 'e.g. Hailo NPU'), CYAN)]
    for i, (n, sub, c) in enumerate(targets):
        y = 5.9 - i * 1.3
        _box(ax, 15.6, y - 0.5, 3.6, 1.0, n, c, fs=11)
        ax.text(19.4, y, sub, va='center', fontsize=10.5)
        _arrow(ax, (13.6, 3.5), (15.6, y), color='#888', lw=1.1, ms=10)
    ax.text(15.6 + 1.8, 6.65, _de(lang, 'Laufzeitumgebung (Zielgerät)', 'runtime (target device)'), ha='center', fontsize=11.5, fontweight='bold')
    ax.text(6.7, 1.9, _de(lang, 'direkt: torch.compile, Ultralytics-Export …', 'directly: torch.compile, Ultralytics export …'), ha='center', fontsize=10.5, color='#555')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.4 Layer-Fusion
@_show
def fusion_fig(lang='de', figsize=(10.5, 3.0)):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 21); ax.set_ylim(0, 6); ax.axis('off')
    ax.text(0.2, 5.5, _de(lang, 'ohne Fusion: 3 Kernels, Zwischenergebnisse gehen über den Speicher', 'without fusion: 3 kernels, intermediates go through memory'), fontsize=11.5, fontweight='bold')
    xs = [0.4, 4.2, 8.0]
    for x, t, c in zip(xs, ['Conv', 'BatchNorm', 'ReLU'], [BLUE, PURPLE, GREEN]):
        _box(ax, x, 3.3, 2.6, 1.3, t, c, fs=12)
    for x in xs[:-1]:
        ax.add_patch(Rectangle((x + 2.75, 2.2), 0.9, 0.7, color=RED, alpha=0.75))
        _arrow(ax, (x + 2.6, 3.7), (x + 3.2, 2.9), color=RED, lw=1.2, ms=9)
        _arrow(ax, (x + 3.2, 2.9), (x + 3.8, 3.7), color=RED, lw=1.2, ms=9)
    ax.text(5.5, 1.75, _de(lang, 'Speicher (DRAM)', 'memory (DRAM)'), ha='center', fontsize=10.5, color=RED)
    ax.text(12.6, 5.5, _de(lang, 'mit Fusion: 1 Kernel', 'with fusion: 1 kernel'), fontsize=11.5, fontweight='bold')
    _box(ax, 12.8, 3.3, 7.6, 1.3, 'Conv + BatchNorm + ReLU', ORANGE, fs=12.5)
    ax.text(16.6, 2.3, _de(lang, 'BatchNorm wird in die Conv-Gewichte\neingerechnet, ReLU direkt angehängt',
                           'BatchNorm folded into the conv weights,\nReLU applied directly'), ha='center', va='top', fontsize=10.5)
    fig.tight_layout()


# ------------------------------------------------------------------ 11.5 Hardware: Flexibilität vs. Effizienz
@_show
def hardware_fig(lang='de', figsize=(6.4, 4.2)):
    pts = [('CPU', 0.95, 0.12, BLUE), ('GPU', 0.72, 0.4, GREEN), ('FPGA', 0.48, 0.6, ORANGE),
           ('NPU / TPU', 0.3, 0.78, PURPLE), ('ASIC', 0.08, 0.95, RED)]
    fig, ax = plt.subplots(figsize=figsize)
    for n, f, e, c in pts:
        ax.scatter(f, e, s=420, color=c, alpha=0.85, zorder=3)
        ax.text(f + 0.05, e + 0.05, n, fontsize=13, fontweight='bold', color=c)
    ax.set_xlim(0, 1.15); ax.set_ylim(0, 1.15)
    ax.set_xticks([]); ax.set_yticks([])
    ax.set_xlabel(_de(lang, 'Flexibilität / Programmierbarkeit →', 'flexibility / programmability →'))
    ax.set_ylabel(_de(lang, 'Energieeffizienz (Operationen pro Watt) →', 'energy efficiency (operations per watt) →'))
    ax.set_title(_de(lang, 'schematisch', 'schematic'), fontsize=11, color='#777')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.5 Roofline
@_show
def roofline_fig(lang='de', figsize=(6.2, 4.0)):
    I = np.logspace(-1, 3, 300)
    bw, peak = 100, 20000   # GB/s, GOPS (Beispielwerte)
    P = np.minimum(peak, bw * I)
    fig, ax = plt.subplots(figsize=figsize)
    ax.loglog(I, P, color=BLUE, lw=2.6)
    ax.axvline(peak / bw, color='#aaa', ls=':', lw=1)
    ax.text(0.15, bw * 0.15 * 1.8, _de(lang, 'speichergebunden', 'memory-bound'), rotation=33, fontsize=11.5, color=BLUE)
    ax.text(60, peak * 1.6, _de(lang, 'rechengebunden', 'compute-bound'), ha='center', fontsize=11.5, color=BLUE)
    for name, i, c in [(_de(lang, 'kleine Batches,\nLLM-Decoding', 'small batches,\nLLM decoding'), 1.0, ORANGE), (_de(lang, 'große\nFaltungen', 'large\nconvolutions'), 500, GREEN)]:
        y = min(peak, bw * i)
        ax.plot(i, y * 0.55, 'o', color=c, ms=10)
        ax.text(i * 1.25, y * 0.28, name, fontsize=10.5, color=c)
    ax.set_xlabel(_de(lang, 'Rechenintensität (Operationen pro Byte)', 'arithmetic intensity (operations per byte)'))
    ax.set_ylabel(_de(lang, 'erreichbare Leistung (GOPS)', 'attainable performance (GOPS)'))
    ax.set_ylim(5, 60000)
    ax.set_title(_de(lang, 'Roofline-Modell (Beispielwerte)', 'roofline model (example values)'), fontsize=11, color='#777')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.6 Latenz messen
@_show
def latency_fig(lang='de', figsize=(11, 3.3), vertical=False):
    rng = np.random.default_rng(5)
    n = 300
    t = 18 + rng.gamma(2.2, 1.3, n)
    t[:6] = [210, 95, 40, 28, 24, 22]          # Aufwärmen
    spikes = rng.choice(np.arange(20, n), 6, replace=False); t[spikes] += rng.uniform(15, 35, 6)
    if vertical:
        fig, (a1, a2) = plt.subplots(2, 1, figsize=figsize)
    else:
        fig, (a1, a2) = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1.5, 1]})
    a1.plot(np.arange(n), t, color=BLUE, lw=1)
    a1.axvspan(-1, 10, color=ORANGE, alpha=0.2)
    a1.text(12, 88, _de(lang, '← Aufwärmen (bis 210 ms): nicht mitmessen', '← warm-up (up to 210 ms): do not measure'), fontsize=11, color=ORANGE)
    a1.set_ylim(0, 100); a1.set_xlabel(_de(lang, 'Durchlauf', 'run')); a1.set_ylabel('ms')
    tt = t[10:]
    p50, p99 = np.percentile(tt, 50), np.percentile(tt, 99)
    a2.hist(tt, bins=40, color=BLUE, alpha=0.75)
    for v, name, c in [(np.mean(tt), _de(lang, 'Mittel', 'mean'), GREY), (p50, 'p50', GREEN), (p99, 'p99', RED)]:
        a2.axvline(v, color=c, lw=2)
        a2.text(v + 0.6, a2.get_ylim()[1] * (0.9 if name == 'p99' else 0.75 if name == 'p50' else 0.6),
                f'{name} {v:.1f}'.replace('.', ',' if lang == 'de' else '.'), color=c, fontsize=11,
                bbox=dict(fc='white', ec='none', pad=1.5, alpha=0.9), zorder=5)
    a2.set_xlabel(_de(lang, 'Latenz (ms) – simuliert', 'latency (ms) – simulated')); a2.set_yticks([])
    fig.tight_layout()


# ------------------------------------------------------------------ 11.6 Latenz vs. Durchsatz
@_show
def batch_fig(lang='de', figsize=(6.0, 3.8)):
    b = np.array([1, 2, 4, 8, 16, 32, 64])
    lat = 6 + 1.1 * b ** 0.95          # ms pro Batch (schematisch)
    thr = b / lat * 1000
    fig, ax = plt.subplots(figsize=figsize)
    ax.plot(b, thr, 'o-', color=GREEN, lw=2.2, label=_de(lang, 'Durchsatz (Bilder/s)', 'throughput (images/s)'))
    ax.set_xscale('log', base=2); ax.set_xticks(b); ax.set_xticklabels(b)
    ax.set_xlabel(_de(lang, 'Batchgröße', 'batch size')); ax.set_ylabel(_de(lang, 'Bilder / s', 'images / s'), color=GREEN)
    a2 = ax.twinx(); a2.spines['right'].set_visible(True)
    a2.plot(b, lat, 's--', color=RED, lw=2, label=_de(lang, 'Latenz pro Batch (ms)', 'latency per batch (ms)'))
    a2.set_ylabel('ms', color=RED)
    h1, l1 = ax.get_legend_handles_labels(); h2, l2 = a2.get_legend_handles_labels()
    ax.legend(h1 + h2, l1 + l2, frameon=False, fontsize=10.5, loc='upper left')
    ax.set_title(_de(lang, 'schematisch', 'schematic'), fontsize=11, color='#777')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.6 Pareto-Front
@_show
def pareto_fig(lang='de', budget=60, figsize=(7.2, 4.2)):
    v = [(_de(lang, 'groß, FP32', 'large, FP32'), 140, 0.92, BLUE),
         (_de(lang, 'groß, FP16', 'large, FP16'), 75, 0.918, BLUE),
         (_de(lang, 'groß, INT8', 'large, INT8'), 45, 0.905, ORANGE),
         (_de(lang, 'mittel, INT8', 'medium, INT8'), 24, 0.89, ORANGE),
         (_de(lang, 'klein, destilliert, INT8', 'small, distilled, INT8'), 11, 0.87, GREEN),
         (_de(lang, 'klein, INT8', 'small, INT8'), 10, 0.83, GREEN),
         (_de(lang, 'gepruned 90 %, ohne Nachtrainieren', 'pruned 90 %, no fine-tuning'), 40, 0.71, RED)]
    fig, ax = plt.subplots(figsize=figsize)
    ax.axvspan(0, budget, color=GREEN, alpha=0.07)
    ax.axvline(budget, color=GREEN, ls='--')
    ax.text(budget + 2, 0.70, _de(lang, f'Zeitbudget {budget} ms', f'time budget {budget} ms'), color=GREEN, fontsize=11)
    front = sorted([(t, a) for _, t, a, _ in v if a > 0.8])
    pf, best = [], -1
    for t, a in front:
        if a > best: pf.append((t, a)); best = a
    ax.plot(*zip(*pf), color='#999', lw=1.2, ls=':', zorder=1)
    for n, t, a, c in v:
        ax.scatter(t, a, s=90, color=c, zorder=3)
        if a in (0.905, 0.71):               # links vom Punkt, damit die Budgetlinie frei bleibt
            ax.text(t / 1.07, a + 0.008, n, fontsize=10.5, ha='right')
        else:
            ax.text(t * 1.07, a + {0.87: -0.017, 0.89: -0.017}.get(a, 0.006), n, fontsize=10.5)
    ax.set_xscale('log'); ax.set_xlim(7, 400); ax.set_ylim(0.68, 0.95)
    ax.set_xlabel(_de(lang, 'Latenz auf dem Zielgerät (ms, logarithmisch)', 'latency on target device (ms, log scale)'))
    ax.set_ylabel(_de(lang, 'Recall Unkraut (Validierung)', 'weed recall (validation)'))
    ax.set_title(_de(lang, 'Beispielwerte, schematisch', 'example values, schematic'), fontsize=11, color='#777')
    fig.tight_layout()


# ================================================================== Teil B: Deployment
# ------------------------------------------------------------------ 11.7 Das Modell ist nur ein kleiner Teil (nach Sculley et al. 2015)
@_show
def system_fig(lang='de', figsize=(10, 3.4)):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 22); ax.set_ylim(0, 7.6); ax.axis('off')
    items = [  # x, y, w, h, Text
        (0.2, 4.1, 3.6, 3.2, _de(lang, 'Konfiguration', 'configuration')),
        (0.2, 0.3, 3.6, 3.5, _de(lang, 'Daten-\nsammlung', 'data\ncollection')),
        (4.1, 4.1, 3.4, 3.2, _de(lang, 'Daten-\nprüfung', 'data\nverification')),
        (4.1, 0.3, 3.4, 3.5, _de(lang, 'Merkmals-\nextraktion', 'feature\nextraction')),
        (7.8, 4.1, 3.4, 3.2, _de(lang, 'Ressourcen-\nverwaltung', 'resource\nmanagement')),
        (11.5, 4.1, 3.6, 3.2, _de(lang, 'Analyse-\nwerkzeuge', 'analysis\ntools')),
        (11.5, 0.3, 3.6, 3.5, _de(lang, 'Prozess- und\nMetadaten-\nverwaltung', 'process &\nmetadata\nmanagement')),
        (15.4, 4.1, 3.2, 3.2, _de(lang, 'Serving-\nInfrastruktur', 'serving\ninfrastructure')),
        (15.4, 0.3, 3.2, 3.5, _de(lang, 'Tests und\nFehlersuche', 'testing &\ndebugging')),
        (18.9, 0.3, 2.9, 7.0, 'Monitoring'),
    ]
    for x, y, w, h, t in items:
        _box(ax, x, y, w, h, t, '#e8edf3', fs=13, tc='#333', alpha=1, bold=False)
    _box(ax, 8.6, 1.3, 1.8, 1.5, _de(lang, 'ML-\nCode', 'ML\ncode'), ORANGE, fs=12.5)
    fig.text(0.5, 0.005, _de(lang, 'schematisch, Flächen nicht maßstäblich – nach Sculley et al. (2015)', 'schematic, areas not to scale – after Sculley et al. (2015)'),
             ha='center', fontsize=10, color='#777')
    fig.tight_layout(rect=(0, 0.04, 1, 1))


# ------------------------------------------------------------------ 11.8 Hybride Architektur Edge + Cloud
@_show
def backend_fig(lang='de', figsize=(12, 4.6), schritt=None):
    """Hybride Edge-Cloud-Architektur. schritt=0…4 zeichnet nur die Wege ①…④ bis zu diesem Schritt
    (für das schrittweise Einblenden auf der Folie); None = vollständiges Bild."""
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 24); ax.set_ylim(0, 9.2); ax.axis('off')
    zeig = lambda k: schritt is None or k <= schritt
    def B(k, *a, **kw):
        if zeig(k): _box(ax, *a, **kw)
    def A(k, *a, **kw):
        if zeig(k): _arrow(ax, *a, **kw)
    def T(k, *a, **kw):
        if zeig(k): ax.text(*a, **kw)
    # Rahmen: Maschine, Verbindung, Backend (immer sichtbar)
    ax.add_patch(FancyBboxPatch((0.2, 0.3), 7.0, 8.4, boxstyle='round,pad=0.02,rounding_size=0.25', fc='#f2fbfe', ec=CYAN, lw=2))
    ax.text(3.7, 8.25, _de(lang, 'Maschine (Edge)', 'machine (edge)'), ha='center', fontsize=13, fontweight='bold', color='#0d5c85')
    ax.add_patch(Rectangle((7.6, 0.3), 2.2, 8.4, fc='#fafafa', ec='none'))
    ax.text(8.7, 7.9, _de(lang, 'Mobilfunk,\nWLAN am\nHof – oft\nunter-\nbrochen', 'mobile,\nfarm Wi-Fi –\noften\ninter-\nrupted'),
            ha='center', va='top', fontsize=9.5, color='#666')
    ax.add_patch(FancyBboxPatch((10.2, 0.3), 13.6, 8.4, boxstyle='round,pad=0.02,rounding_size=0.25', fc='#fff8f0', ec=ORANGE, lw=2))
    ax.text(17.0, 8.25, _de(lang, 'Cloud / Rechenzentrum (Backend)', 'cloud / data centre (backend)'), ha='center', fontsize=13, fontweight='bold', color='#a85a12')
    # ① Echtzeit auf der Maschine
    B(1, 0.6, 6.3, 2.4, 1.2, _de(lang, 'Kamera', 'camera'), GREY, fs=11)
    B(1, 3.6, 6.3, 3.2, 1.2, _de(lang, 'Inferenz\nEngine v5', 'inference\nengine v5'), ORANGE, fs=11)
    B(1, 3.6, 4.4, 2.3, 1.1, _de(lang, 'Ventile', 'valves'), GREEN, fs=11)
    A(1, (3.0, 6.9), (3.6, 6.9)); A(1, (4.75, 6.3), (4.75, 5.5))
    # ② Daten ins Backend: puffern, hochladen, versionieren, trainieren, registrieren, überwachen
    B(2, 0.6, 2.4, 2.8, 1.4, _de(lang, 'Puffer:\nBilder, Logs', 'buffer:\nimages, logs'), BLUE, fs=10.5)
    A(2, (4.2, 6.3), (2.2, 3.8), color='#888', lw=1.2, ms=10)
    A(2, (3.4, 3.1), (10.6, 6.6), color=BLUE)
    T(2, 6.9, 5.35, _de(lang, 'Bilder, Logs', 'images, logs'), fontsize=10, color=BLUE, rotation=25)
    B(2, 10.6, 5.9, 3.4, 1.5, 'Ingest', BLUE, fs=11)
    B(2, 14.6, 5.9, 3.6, 1.5, _de(lang, 'Data Lake +\nVersionierung', 'data lake +\nversioning'), BLUE, fs=10.5)
    B(2, 18.8, 5.9, 4.6, 1.5, _de(lang, 'Trainings-Pipeline\n+ Tracking', 'training pipeline\n+ tracking'), PURPLE, fs=10.5)
    B(2, 18.8, 3.4, 4.6, 1.5, 'Model Registry', PURPLE, fs=11)
    B(2, 10.6, 3.4, 3.4, 1.5, 'Monitoring', GREEN, fs=11)
    A(2, (14.0, 6.65), (14.6, 6.65)); A(2, (18.2, 6.65), (18.8, 6.65)); A(2, (21.1, 5.9), (21.1, 4.9))
    A(2, (12.3, 5.9), (12.3, 4.9), color=GREEN, lw=1.2, ms=10)
    # ③ Modelle zurück auf die Maschine
    B(3, 14.6, 3.4, 3.6, 1.5, _de(lang, 'OTA-Server\n(Rollout)', 'OTA server\n(rollout)'), PURPLE, fs=10.5)
    B(3, 3.9, 0.7, 2.9, 1.5, _de(lang, 'Update-Agent\nSlot A | B', 'update agent\nslot A | B'), PURPLE, fs=10.5)
    A(3, (18.8, 4.15), (18.2, 4.15), color=PURPLE)
    A(3, (15.2, 3.4), (6.8, 1.9), color=PURPLE)
    T(3, 8.7, 0.8, _de(lang, 'Modell-\nupdate', 'model\nupdate'), fontsize=10, color=PURPLE, ha='center')
    A(3, (6.4, 2.2), (6.4, 6.3), color=PURPLE, lw=1.2, ms=10, style='-|>')
    # ④ Inferenzdienst im Backend für Apps ohne harte Echtzeit
    B(4, 10.6, 0.8, 3.4, 1.6, _de(lang, 'API-Gateway', 'API gateway'), GREY, fs=11)
    B(4, 14.6, 0.8, 3.6, 1.6, _de(lang, 'Inferenzdienst\n(Container, skaliert)', 'inference service\n(containers, scaled)'), ORANGE, fs=10)
    B(4, 18.8, 0.8, 4.6, 1.6, _de(lang, 'App / Farmmanagement:\nDrohnenbilder, Karten', 'app / farm management:\ndrone images, maps'), CYAN, fs=10)
    A(4, (18.8, 1.6), (18.2, 1.6), style='<|-|>'); A(4, (14.6, 1.6), (14.0, 1.6), style='<|-|>')
    A(4, (19.6, 3.4), (17.6, 2.4), color=PURPLE, lw=1.1, ms=9)
    # Nummern der Wege, siehe Folientext
    for k, (x, y), c in ((1, (3.3, 7.85), ORANGE), (2, (9.75, 6.2), BLUE), (3, (8.7, 2.85), PURPLE), (4, (14.3, 2.75), '#0a7fb0')):
        if zeig(k):
            ax.add_patch(Circle((x, y), 0.33, fc='white', ec=c, lw=1.8, zorder=6))
            ax.text(x, y - 0.02, str(k), ha='center', va='center', fontsize=10.5, fontweight='bold', color=c, zorder=7)
    fig.tight_layout()


# ------------------------------------------------------------------ 11.9 Drift: Eingaben verschieben sich, Qualität sinkt
@_show
def drift_fig(lang='de', figsize=(11.5, 3.6)):
    fig, (a1, a2) = plt.subplots(1, 2, figsize=figsize, gridspec_kw={'width_ratios': [1, 1.35]})
    x = np.linspace(0, 255, 400)
    g = lambda m, s: np.exp(-0.5 * ((x - m) / s) ** 2) / s
    a1.fill_between(x, g(120, 28), color=BLUE, alpha=0.35, label=_de(lang, 'Training (Referenz)', 'training (reference)'))
    a1.fill_between(x, g(160, 30), color=ORANGE, alpha=0.35, label=_de(lang, 'Betrieb: neue Kamera', 'operation: new camera'))
    a1.set_xlabel(_de(lang, 'mittlere Bildhelligkeit', 'mean image brightness')); a1.set_yticks([])
    a1.set_title(_de(lang, 'Datendrift: Eingaben verschieben sich', 'data drift: inputs shift'), fontsize=12.5)
    a1.legend(frameon=False, fontsize=10, loc='upper left')
    a1.set_ylim(0, 0.05)
    t = np.arange(0, 53)
    r = 0.93 - 0.0035 * np.clip(t - 10, 0, None) - 0.04 * (t >= 30) * (t < 38)
    r = np.where(t >= 38, 0.935, r)
    rng = np.random.default_rng(3)
    a2.plot(t, r + rng.normal(0, 0.004, t.size), color=BLUE, lw=2)
    a2.axhline(0.85, color=RED, ls='--', lw=1.3); a2.text(52, 0.853, _de(lang, 'Mindestanforderung', 'minimum requirement'), ha='right', fontsize=10, color=RED)
    a2.axvspan(30, 38, color=ORANGE, alpha=0.13)
    a2.annotate(_de(lang, 'langsame Drift\n(Saison, Sorten)', 'gradual drift\n(season, varieties)'), xy=(22, 0.886), xytext=(2, 0.80), fontsize=10, arrowprops=dict(arrowstyle='->', color='#555'))
    a2.text(34, 0.97, _de(lang, 'Alarm →\nNachtraining', 'alert →\nretraining'), ha='center', fontsize=10, color='#a85a12')
    a2.annotate(_de(lang, 'neues Modell', 'new model'), xy=(39, 0.935), xytext=(42, 0.885), fontsize=10, arrowprops=dict(arrowstyle='->', color='#555'))
    a2.set_ylim(0.76, 1.0); a2.set_xlabel(_de(lang, 'Wochen im Betrieb', 'weeks in operation'))
    a2.set_ylabel(_de(lang, 'Recall Unkraut', 'weed recall'))
    a2.set_title(_de(lang, 'Folge: Qualität sinkt (schematisch)', 'consequence: quality drops (schematic)'), fontsize=12.5)
    if lang == 'de':
        a2.yaxis.set_major_formatter(plt.FuncFormatter(lambda v, _: f'{v:.2f}'.replace('.', ',')))
    fig.tight_layout()


# ------------------------------------------------------------------ 11.9 Rollout-Strategien
@_show
def rollout_fig(lang='de', figsize=(12, 3.5)):
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    old, new = BLUE, ORANGE
    specs = [
        (_de(lang, 'Schattenbetrieb', 'shadow mode'), [(1.0, old, 'v5'), ], True, _de(lang, 'v6 rechnet mit,\nentscheidet aber nicht', 'v6 computes alongside\nbut does not decide')),
        ('Canary', [(0.95, old, 'v5 · 95 %'), (0.05, new, 'v6 · 5 %')], False, _de(lang, 'wenige Maschinen zuerst,\ndann schrittweise mehr', 'a few machines first,\nthen gradually more')),
        ('Blue/Green', [(1.0, new, 'v6 (green)')], False, _de(lang, 'zwei vollständige Umgebungen,\nUmschalten auf einen Schlag', 'two full environments,\nswitch in one go')),
        (_de(lang, 'A/B-Test', 'A/B test'), [(0.5, old, 'v5 · 50 %'), (0.5, new, 'v6 · 50 %')], False, _de(lang, 'zufällige Aufteilung,\nstatistischer Vergleich', 'random split,\nstatistical comparison')),
    ]
    for ax, (title, parts, shadow, note) in zip(axs, specs):
        ax.set_xlim(0, 10); ax.set_ylim(0, 10); ax.axis('off')
        ax.set_title(title, fontsize=13, fontweight='bold')
        _box(ax, 0.0, 4.2, 2.8, 1.6, _de(lang, 'Anfragen', 'requests'), GREY, fs=9.5)
        bottom = shadow or title == 'Blue/Green'
        y, sc = 8.6, (5.4 if bottom else 7.6)
        for share, c, lab in parts:
            h = max(1.2, sc * share)
            _box(ax, 5.6, y - h, 4.2, h - 0.2, lab, c, fs=10.5)
            _arrow(ax, (2.8, 5.0), (5.6, y - h / 2), lw=0.8 + 4 * share, color=c, ms=12)
            y -= h + 0.2
        if shadow:
            _box(ax, 5.6, 0.4, 4.2, 1.6, _de(lang, 'v6 (Schatten)', 'v6 (shadow)'), new, fs=10.5, alpha=0.45)
            _arrow(ax, (2.8, 4.5), (5.6, 1.2), color=new, lw=1.2, style='-|>', ms=10)
        if title == 'Blue/Green':
            _box(ax, 5.6, 0.1, 4.2, 2.1, _de(lang, 'v5 (blue)\nbereit für\nRückfall', 'v5 (blue)\nready for\nfallback'), old, fs=9, alpha=0.45)
        ax.text(5, -0.9, note, ha='center', va='top', fontsize=10, color='#444')
    fig.tight_layout(rect=(0, 0.12, 1, 1))


# ------------------------------------------------------------------ 11.9 OTA-Update mit A/B-Partitionen
@_show
def ota_fig(lang='de', figsize=(12, 3.0)):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 25); ax.set_ylim(0, 6); ax.axis('off')
    steps = [
        (_de(lang, '1  Herunterladen', '1  download'), _de(lang, 'A: v5 aktiv', 'A: v5 active'), _de(lang, 'B: v6 lädt …', 'B: v6 loading …')),
        (_de(lang, '2  Prüfen', '2  verify'), _de(lang, 'A: v5 aktiv', 'A: v5 active'), _de(lang, 'B: v6 Signatur ok', 'B: v6 signature ok')),
        (_de(lang, '3  Umschalten', '3  switch'), 'A: v5', _de(lang, 'B: v6 aktiv', 'B: v6 active')),
        (_de(lang, '4  Selbsttest', '4  self-test'), 'A: v5', _de(lang, 'B: v6 läuft?', 'B: v6 healthy?')),
    ]
    for i, (t, a, b) in enumerate(steps):
        x = 0.3 + i * 5.0
        ax.text(x + 2.0, 5.5, t, ha='center', fontsize=12, fontweight='bold')
        _box(ax, x, 3.3, 4.0, 1.4, a, BLUE, fs=10.5, alpha=0.9 if i < 2 else 0.45)
        _box(ax, x, 1.6, 4.0, 1.4, b, ORANGE, fs=10.5, alpha=0.45 if i < 2 else 0.9)
        if i < 3:
            _arrow(ax, (x + 4.1, 3.15), (x + 4.9, 3.15))
    _box(ax, 20.6, 3.6, 4.2, 1.5, _de(lang, 'ja → v6 bestätigen', 'yes → commit v6'), GREEN, fs=10.5)
    _box(ax, 20.6, 1.3, 4.2, 1.5, _de(lang, 'nein → zurück auf v5', 'no → roll back to v5'), RED, fs=10.5)
    _arrow(ax, (19.4, 3.2), (20.6, 4.3), color=GREEN); _arrow(ax, (19.4, 3.0), (20.6, 2.0), color=RED)
    ax.text(12.5, 0.55, _de(lang, 'Die laufende Version wird nie überschrieben: Bei Stromausfall oder Fehler bleibt immer eine startfähige Version.',
                            'The running version is never overwritten: after a power loss or error a bootable version always remains.'),
            ha='center', fontsize=10.5, color='#444')
    fig.tight_layout()
