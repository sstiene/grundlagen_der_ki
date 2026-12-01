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
             (_de(lang, 'Nach-\nverarb.', 'post-\nproc.'), 10, PURPLE),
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
    ax.text(hi, -0.62, _de(lang, f'{2 ** bits} Stufen zwischen min und max', f'{2 ** bits} levels between min and max'),
            ha='right', va='top', fontsize=11)
    ax.set_xlim(-0.95, 0.58); ax.set_ylim(-0.85, 1.2); ax.axis('off')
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
    ax.set_ylabel('Accuracy')
    ax.set_ylim(0.3, 1.0); ax.legend(frameon=False, fontsize=11, loc='lower left')
    ax.set_title(_de(lang, 'schematisch', 'schematic'), fontsize=11, color='#777')
    fig.tight_layout()


# ------------------------------------------------------------------ 11.3 Wissensdestillation
@_show
def distill_fig(lang='de', figsize=(11, 3.6)):
    classes = _de(lang, ['Unkraut A', 'Unkraut B', 'Mais', 'Boden'], ['weed A', 'weed B', 'maize', 'soil'])
    z = np.array([6.0, 4.2, 1.0, -1.5])
    soft = lambda z, T: np.exp(z / T) / np.exp(z / T).sum()
    fig = plt.figure(figsize=figsize)
    ax = fig.add_axes([0, 0, 0.5, 1]); ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 6)
    _box(ax, 0.2, 2.4, 1.6, 1.2, _de(lang, 'Bild', 'image'), GREY)
    _box(ax, 3.0, 3.6, 2.6, 1.6, _de(lang, 'Lehrer\n(groß, genau)', 'teacher\n(large, accurate)'), PURPLE)
    _box(ax, 3.0, 0.7, 2.6, 1.3, _de(lang, 'Schüler\n(klein, schnell)', 'student\n(small, fast)'), GREEN)
    _arrow(ax, (1.8, 3.2), (3.0, 4.3)); _arrow(ax, (1.8, 2.8), (3.0, 1.4))
    _box(ax, 6.6, 3.7, 3.3, 1.4, _de(lang, 'weiche Labels\n(Wahrschein-\nlichkeiten)', 'soft labels\n(probabilities)'), PURPLE, fs=10.5, alpha=0.55)
    _box(ax, 6.8, 0.75, 3.0, 1.2, _de(lang, 'Loss: Label +\nLehrer nachahmen', 'loss: label +\nimitate teacher'), GREEN, fs=11, alpha=0.55)
    _arrow(ax, (5.6, 4.4), (6.8, 4.4)); _arrow(ax, (8.3, 3.7), (8.3, 1.95), color=PURPLE)
    _arrow(ax, (5.6, 1.35), (6.8, 1.35))
    for i, (T, col) in enumerate([(1, BLUE), (4, ORANGE)]):
        b = fig.add_axes([0.56 + i * 0.23, 0.22, 0.19, 0.6])
        p = soft(z, T)
        b.bar(range(4), p, color=col, alpha=0.85)
        b.set_xticks(range(4)); b.set_xticklabels(classes, rotation=40, ha='right', fontsize=10)
        b.set_ylim(0, 1); b.set_title(f'T = {T}', fontsize=12)
        if i == 0: b.set_ylabel(_de(lang, 'Lehrer-Ausgabe', 'teacher output'), fontsize=11)
        else: b.set_yticklabels([])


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
                f'{name} {v:.1f}'.replace('.', ',' if lang == 'de' else '.'), color=c, fontsize=11)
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
        dy = {0.905: -0.016}.get(a, 0.006)
        ax.text(t * 1.07, a + dy, n, fontsize=10.5)
    ax.set_xscale('log'); ax.set_xlim(7, 400); ax.set_ylim(0.68, 0.95)
    ax.set_xlabel(_de(lang, 'Latenz auf dem Zielgerät (ms, logarithmisch)', 'latency on target device (ms, log scale)'))
    ax.set_ylabel(_de(lang, 'Recall Unkraut (Validierung)', 'weed recall (validation)'))
    ax.set_title(_de(lang, 'Beispielwerte, schematisch', 'example values, schematic'), fontsize=11, color='#777')
    fig.tight_layout()
