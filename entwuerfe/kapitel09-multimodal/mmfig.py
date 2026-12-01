# -*- coding: utf-8 -*-
"""Abbildungen für den Entwurf „Multimodale Modelle“ (später Kapitel 9). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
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


# ------------------------------------------------------------------ 9.x Vision-Language-Modell und VLA
@_show
def vlm_fig(lang='de', figsize=(12, 3.8)):
    fig, ax = _canvas(figsize, 24, 7.6)
    # Bild mit Patches
    for i in range(4):
        for j in range(4):
            ax.add_patch(Rectangle((0.3 + i * 0.75, 3.4 + j * 0.75), 0.7, 0.7, color=GREEN if (i + j) % 3 else '#7cb342', alpha=0.85))
    ax.text(1.8, 2.8, _de(lang, 'Bild → Patches\n(z. B. 16×16 Pixel)', 'image → patches\n(e.g. 16×16 pixels)'), ha='center', va='top', fontsize=10)
    _arrow(ax, (3.5, 4.9), (4.4, 4.9))
    _box(ax, 4.5, 3.8, 3.6, 2.2, _de(lang, 'Bild-Encoder\n(ViT)', 'image encoder\n(ViT)'), PURPLE, fs=11)
    _arrow(ax, (8.15, 4.9), (8.95, 4.9))
    _box(ax, 9.0, 3.8, 3.0, 2.2, _de(lang, 'Projektion', 'projection'), GREY, fs=10.5)
    _arrow(ax, (12.05, 4.9), (12.95, 4.9))
    for k in range(4):
        ax.add_patch(Rectangle((13.0 + k * 0.6, 4.4), 0.5, 1.0, color=PURPLE, alpha=0.8))
    for k in range(4):
        ax.add_patch(Rectangle((15.6 + k * 0.6, 4.4), 0.5, 1.0, color=BLUE, alpha=0.8))
    ax.text(14.1, 5.7, _de(lang, 'Bild-Token', 'image tokens'), ha='center', fontsize=9.5, color=PURPLE)
    ax.text(16.7, 5.7, _de(lang, 'Text-Token', 'text tokens'), ha='center', fontsize=9.5, color=BLUE)
    ax.text(16.7, 3.9, _de(lang, '„Ist das Unkraut?“', '“is this a weed?”'), ha='center', fontsize=9.5, color=BLUE)
    _arrow(ax, (18.1, 4.9), (18.85, 4.9))
    _box(ax, 18.9, 3.8, 2.4, 2.2, 'LLM', ORANGE, fs=12)
    _arrow(ax, (21.35, 5.4), (22.0, 6.2)); ax.text(22.1, 6.4, _de(lang, 'Text: „Ja, Melde“', 'text: “yes, goosefoot”'), fontsize=10, va='center')
    _arrow(ax, (21.35, 4.4), (22.0, 3.0), color=RED); ax.text(22.1, 2.6, _de(lang, 'VLA: Aktions-\nToken → Roboter', 'VLA: action\ntokens → robot'), fontsize=10, va='center', color=RED)
    ax.text(12, 0.8, _de(lang, 'VLM: Bild + Text rein, Text raus · VLA (Vision-Language-Action): zusätzlich Steuerbefehle raus',
                         'VLM: image + text in, text out · VLA (vision-language-action): additionally control commands out'), ha='center', fontsize=10.5, color='#444')
    fig.tight_layout()
