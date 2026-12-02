# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 1 (Was ist Künstliche Intelligenz?). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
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


# ------------------------------------------------------------------ 1.2 Vier Sichtweisen (nach Russell & Norvig)
@_show
def approaches_fig(lang='de', figsize=(11, 3.8)):
    fig, ax = _canvas(figsize, 22, 7.6)
    cols = [_de(lang, 'wie ein Mensch', 'like a human'), _de(lang, 'rational (optimal)', 'rationally (optimally)')]
    rows = [_de(lang, 'Denken', 'thinking'), _de(lang, 'Handeln', 'acting')]
    cells = [[(_de(lang, 'Kognitive Modellierung', 'cognitive modelling'), _de(lang, 'Wie denkt der Mensch?\nKognitionswissenschaft', 'how do humans think?\ncognitive science'), LBLUE),
              (_de(lang, 'Gesetze des Denkens', 'laws of thought'), _de(lang, 'korrekt schließen:\nLogik', 'correct reasoning:\nlogic'), LGREEN)],
             [(_de(lang, 'Turing-Test', 'Turing test'), _de(lang, 'verhält sich nicht\nunterscheidbar vom Menschen', 'behaves indistinguishably\nfrom a human'), LORANGE),
              (_de(lang, 'Rationaler Agent', 'rational agent'), _de(lang, 'handelt so, dass das Ziel\nbestmöglich erreicht wird', 'acts so as to achieve\nthe goal as well as possible'), '#e8dcf2')]]
    for j, c in enumerate(cols):
        ax.text(6.3 + j * 8.0, 7.3, c, ha='center', va='center', fontsize=13, fontweight='bold')
    for i, r in enumerate(rows):
        ax.text(1.0, 5.1 - i * 3.3, r, ha='center', va='center', fontsize=13, fontweight='bold', rotation=90)
        for j in range(2):
            t, d, c = cells[i][j]
            x, y = 2.5 + j * 8.0, 3.6 - i * 3.3
            ax.add_patch(FancyBboxPatch((x, y), 7.6, 3.0, boxstyle='round,pad=0.02,rounding_size=0.2', fc=c, ec='none'))
            ax.text(x + 3.8, y + 2.3, t, ha='center', va='center', fontsize=12.5, fontweight='bold')
            ax.text(x + 3.8, y + 1.05, d, ha='center', va='center', fontsize=11)
    ax.add_patch(FancyBboxPatch((10.4, 0.25), 7.8, 3.15, boxstyle='round,pad=0.02,rounding_size=0.2', fc='none', ec=PURPLE, lw=2.5))
    ax.text(18.6, 1.8, _de(lang, 'heute\nvorherrschend', 'dominant\ntoday'), fontsize=11, color=PURPLE, va='center')
    ax.set_xlim(0, 21.5)


# ------------------------------------------------------------------ 1.2 Agent und Umgebung
@_show
def agent_fig(lang='de', figsize=(12, 3.6)):
    fig, ax = _canvas(figsize, 24, 7.2)
    ax.add_patch(FancyBboxPatch((0.3, 0.6), 7.0, 6.0, boxstyle='round,pad=0.02,rounding_size=0.3', fc=LGREEN, ec='none'))
    ax.text(3.8, 6.0, _de(lang, 'Umgebung: Feld', 'environment: field'), ha='center', fontsize=12.5, fontweight='bold', color=GREEN)
    rng = np.random.default_rng(2)
    for x in np.arange(1.0, 7.0, 0.8):
        for y in [1.6, 2.9, 4.2]:
            ax.plot(x + rng.normal(0, 0.05), y + rng.normal(0, 0.05), marker=(5, 1, 0), color=GREEN, ms=11)
    for (x, y) in [(2.2, 2.3), (5.1, 3.6), (3.4, 4.9)]:
        ax.plot(x, y, marker=(7, 1, 0), color='#9acd32', ms=9)
    ax.text(3.8, 0.95, _de(lang, 'Kultur, Unkraut, Boden, Wetter', 'crop, weeds, soil, weather'), ha='center', fontsize=10.5)
    ax.add_patch(FancyBboxPatch((12.0, 0.9), 8.0, 5.4, boxstyle='round,pad=0.02,rounding_size=0.3', fc='#F4F5F7', ec='#aaa'))
    ax.text(16.0, 5.75, _de(lang, 'Agent: Feldroboter', 'agent: field robot'), ha='center', fontsize=12.5, fontweight='bold')
    _box(ax, 12.5, 3.3, 3.3, 1.6, _de(lang, 'Wahrnehmen', 'perceive'), BLUE, fs=11.5)
    _box(ax, 16.3, 3.3, 3.3, 1.6, _de(lang, 'Entscheiden', 'decide'), PURPLE, fs=11.5)
    _arrow(ax, (15.85, 4.1), (16.25, 4.1))
    _box(ax, 14.4, 1.2, 3.3, 1.5, _de(lang, 'Handeln', 'act'), ORANGE, fs=11.5)
    _arrow(ax, (17.9, 3.25), (17.0, 2.75))
    _arrow(ax, (7.4, 4.6), (12.4, 4.1), color=BLUE, lw=2)
    ax.text(9.9, 5.0, _de(lang, 'Sensoren: Kamera,\nGNSS, Bodensensor', 'sensors: camera,\nGNSS, soil sensor'), ha='center', fontsize=10.5, color=BLUE)
    _arrow(ax, (14.3, 1.9), (7.4, 2.2), color=ORANGE, lw=2)
    ax.text(9.7, 0.95, _de(lang, 'Aktoren: Lenkung,\nSpritzdüse, Hacke', 'actuators: steering,\nnozzle, hoe'), ha='center', fontsize=10.5, color=ORANGE)
    ax.text(21.0, 4.6, _de(lang, 'Ziel:\nUnkraut\nbekämpfen,\nKultur schonen', 'goal:\ncontrol weeds,\nspare the crop'), fontsize=11, va='center', color=PURPLE)


# ------------------------------------------------------------------ 1.3 Schwach – allgemein – Superintelligenz
@_show
def types_fig(lang='de', figsize=(12, 3.0)):
    fig, ax = _canvas(figsize, 24, 6.0)
    grad = np.linspace(0, 1, 300)[None, :]
    ax.imshow(grad, extent=(0.5, 23.5, 2.6, 3.4), cmap=LinearSegmentedColormap.from_list('t', [GREEN, ORANGE, RED]), aspect='auto')
    items = [(3.5, _de(lang, 'Schwache / enge KI', 'weak / narrow AI'), _de(lang, 'eine Aufgabe, oft übermenschlich gut:\nSchach, Unkrauterkennung, Übersetzung', 'one task, often superhuman:\nchess, weed detection, translation'), GREEN, _de(lang, 'Realität', 'reality')),
             (12.0, _de(lang, 'Allgemeine KI (AGI)', 'general AI (AGI)'), _de(lang, 'kann jede geistige Aufgabe,\ndie ein Mensch kann', 'can do any intellectual task\na human can do'), ORANGE, _de(lang, 'Ziel einiger Firmen, umstritten', 'goal of some companies, disputed')),
             (20.5, _de(lang, 'Superintelligenz', 'superintelligence'), _de(lang, 'übertrifft den Menschen\nin allen Bereichen', 'surpasses humans\nin all areas'), RED, _de(lang, 'Spekulation', 'speculation'))]
    for x, t, d, c, s in items:
        ax.plot(x, 3.0, 'o', ms=16, color='white', mec=c, mew=3)
        ax.text(x, 5.5, t, ha='center', fontsize=13, fontweight='bold', color=c)
        ax.text(x, 4.3, d, ha='center', va='center', fontsize=10.5)
        ax.text(x, 1.9, s, ha='center', fontsize=11, style='italic', color='#555')
    ax.annotate('', xy=(8.6, 2.15), xytext=(5.6, 2.15), arrowprops=dict(arrowstyle='->', color=GREY, lw=1.5, ls='--'))
    ax.text(7.1, 0.9, _de(lang, 'große Sprachmodelle: breiter einsetzbar,\nob „allgemein“, ist umstritten', 'large language models: broader,\nwhether “general” is disputed'), ha='center', fontsize=10, color=GREY)


# ------------------------------------------------------------------ 1.3 Turing-Test
@_show
def turing_fig(lang='de', figsize=(10, 3.2)):
    fig, ax = _canvas(figsize, 20, 6.4)
    def person(x, y, c, lab):
        ax.add_patch(Circle((x, y + 1.25), 0.45, fc=c, ec='none'))
        ax.add_patch(FancyBboxPatch((x - 0.65, y - 0.4), 1.3, 1.25, boxstyle='round,pad=0.02,rounding_size=0.4', fc=c, ec='none'))
        ax.text(x, y - 0.8, lab, ha='center', va='top', fontsize=11)
    person(2.5, 2.6, BLUE, _de(lang, 'Fragesteller:in', 'interrogator'))
    ax.plot([7.5, 7.5], [0.3, 6.2], color='#555', lw=4)
    ax.text(7.5, 6.3, _de(lang, 'nur Text', 'text only'), ha='center', fontsize=10.5, color='#555')
    person(12.5, 4.0, ORANGE, _de(lang, 'Mensch (A oder B?)', 'human (A or B?)'))
    _box(ax, 11.6, 0.6, 1.8, 1.4, '🖥' if False else 'KI' if lang == 'de' else 'AI', PURPLE, fs=14)
    ax.text(12.5, 0.25, _de(lang, 'Maschine (A oder B?)', 'machine (A or B?)'), ha='center', va='top', fontsize=11)
    for y in [4.6, 1.3]:
        ax.add_patch(FancyArrowPatch((3.4, 3.5), (11.0, y), arrowstyle='<|-|>', mutation_scale=12, color=GREY, lw=1.4))
    ax.text(16.0, 3.3, _de(lang, 'Kann die Fragestellerin\nnach einem Gespräch nicht\nsicher sagen, wer die\nMaschine ist, gilt der\nTest als bestanden.', 'If the interrogator cannot\nreliably tell which one\nis the machine after a\nconversation, the test\nis passed.'), fontsize=11, va='center')
    ax.set_ylim(-0.6, 6.6)

# ------------------------------------------------------------------ 1.3 Chinesisches Zimmer
@_show
def room_fig(lang='de', figsize=(10, 3.6)):
    from matplotlib.font_manager import FontProperties
    cjk = FontProperties(family=['Noto Sans CJK SC', 'Noto Serif CJK SC'], size=15)
    fig, ax = _canvas(figsize, 20, 7.2)
    ax.add_patch(FancyBboxPatch((6.0, 0.6), 8.0, 5.6, boxstyle='round,pad=0.02,rounding_size=0.2', fc='#F4F5F7', ec='#666', lw=2))
    ax.text(10.0, 5.7, _de(lang, 'Zimmer', 'room'), ha='center', fontsize=12, fontweight='bold', color='#555')
    ax.add_patch(Circle((9.0, 3.9), 0.45, fc=ORANGE, ec='none'))
    ax.add_patch(FancyBboxPatch((8.35, 2.0), 1.3, 1.45, boxstyle='round,pad=0.02,rounding_size=0.4', fc=ORANGE, ec='none'))
    ax.text(9.0, 1.55, _de(lang, 'versteht kein\nChinesisch', 'knows no\nChinese'), ha='center', va='top', fontsize=10)
    _box(ax, 10.2, 2.3, 3.5, 1.5, _de(lang, 'Regelbuch:\nZeichen → Zeichen', 'rule book:\nsymbols → symbols'), PURPLE, fs=10)
    ax.text(3.0, 4.6, '你会说中文吗？', ha='center', fontproperties=cjk)
    ax.text(3.0, 3.85, _de(lang, '(„Sprechen Sie Chinesisch?“)', '("Do you speak Chinese?")'), ha='center', fontsize=9.5, color=GREY)
    _arrow(ax, (4.8, 4.2), (7.9, 3.6), color=BLUE, lw=2)
    ax.text(17.0, 2.6, '会，说得很好。', ha='center', fontproperties=cjk)
    ax.text(17.0, 1.85, _de(lang, '(„Ja, sehr gut.“)', '("Yes, very well.")'), ha='center', fontsize=9.5, color=GREY)
    _arrow(ax, (13.8, 2.95), (15.2, 2.75), color=BLUE, lw=2)
    ax.text(17.0, 5.0, _de(lang, 'von außen:\nperfekte Antworten', 'from outside:\nperfect answers'), ha='center', fontsize=11, color=GREEN, fontweight='bold')
    ax.text(3.0, 5.6, _de(lang, 'Frage hinein', 'question in'), ha='center', fontsize=11, color=BLUE)
    ax.text(17.0, 3.35, _de(lang, 'Antwort heraus', 'answer out'), ha='center', fontsize=11, color=BLUE)
    ax.set_ylim(0.2, 6.6)


# ------------------------------------------------------------------ 1.4 Zeitleiste
@_show
def timeline_fig(lang='de', figsize=(12, 3.9)):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(1940, 2029); ax.set_ylim(-4.2, 4.6); ax.axis('off')
    for a, b in [(1974, 1980), (1987, 1993)]:
        ax.axvspan(a, b, ymin=0.08, ymax=0.92, color='#dfe9f5', zorder=0)
        ax.text((a + b) / 2, -4.0, _de(lang, 'KI-Winter', 'AI winter'), ha='center', fontsize=10, color='#4a6fa5')
    ax.axvspan(2016, 2029, ymin=0.08, ymax=0.92, color='#efe3f6', zorder=0)
    ax.text(2022.5, -4.0, _de(lang, 'Stränge wachsen zusammen', 'strands converge'), ha='center', fontsize=10, color=PURPLE)
    ax.plot([1940, 2029], [0, 0], color='#333', lw=2)
    for y in range(1940, 2030, 10):
        ax.plot([y, y], [-0.15, 0.15], color='#333'); ax.text(y, -0.55, str(y), ha='center', fontsize=10)
    ev = [(1943, 'McCulloch & Pitts:\n' + _de(lang, 'künstliches Neuron', 'artificial neuron'), 1.2, GREY),
          (1950, _de(lang, 'Turing: „Computing\nMachinery and Intelligence“', 'Turing: “Computing\nMachinery and Intelligence”'), 2.9, GREY),
          (1956, _de(lang, 'Dartmouth-Workshop:\nBegriff „KI“', 'Dartmouth workshop:\nterm “AI”'), -1.6, BLUE),
          (1958, _de(lang, 'Perceptron', 'perceptron'), 1.2, ORANGE),
          (1966, 'ELIZA', 2.6, BLUE),
          (1969, _de(lang, 'Minsky & Papert:\n„Perceptrons“', 'Minsky & Papert:\n“Perceptrons”'), -2.8, ORANGE),
          (1980, _de(lang, 'Expertensysteme', 'expert systems'), 1.2, BLUE),
          (1986, 'Backpropagation', 2.8, ORANGE),
          (1997, 'Deep Blue', 1.2, BLUE),
          (2011, 'Watson\n(Jeopardy!)', -1.6, BLUE),
          (2012, 'AlexNet', 2.7, ORANGE),
          (2016, _de(lang, 'AlphaGo\n(Netz + Suche)', 'AlphaGo\n(net + search)'), 1.2, PURPLE),
          (2017, 'Transformer', -3.0, ORANGE),
          (2020, 'AlphaFold 2', 3.6, ORANGE),
          (2022, 'ChatGPT', -1.6, ORANGE),
          (2024, _de(lang, 'AlphaProof\n(LLM + Beweiser)', 'AlphaProof\n(LLM + prover)'), 1.2, PURPLE)]
    tx = {2012: 2008.0, 2016: 2014.5, 2024: 2025.0}
    for x, t, y, c in ev:
        ax.plot([x, tx.get(x, x)], [0, y * 0.8], color=c, lw=1.2)
        ax.plot(x, 0, 'o', color=c, ms=6)
        ax.text(tx.get(x, x), y, t, ha='center', va='bottom' if y > 0 else 'top', fontsize=9.8, color='#222',
                bbox=dict(fc='white', ec=c, lw=1, boxstyle='round,pad=0.25'))
    ax.text(1941, 4.3, _de(lang, '■ symbolisch / regelbasiert', '■ symbolic / rule-based'), color=BLUE, fontsize=10.5)
    ax.text(1962, 4.3, _de(lang, '■ lernend / neuronale Netze', '■ learning / neural networks'), color=ORANGE, fontsize=10.5)
    ax.text(1984, 4.3, _de(lang, '■ neuro-symbolisch (beides kombiniert)', '■ neuro-symbolic (both combined)'), color=PURPLE, fontsize=10.5)
    fig.tight_layout()


# ------------------------------------------------------------------ 1.5 Teilgebiete: KI ⊃ ML ⊃ DL
@_show
def venn_fig(lang='de', figsize=(12, 3.9)):
    fig, ax = _canvas(figsize, 24, 7.8)
    def rbox(x0, y0, x1, y1, fc, ec):
        ax.add_patch(FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle='round,pad=0.02,rounding_size=0.35', fc=fc, ec=ec, lw=2))
    rbox(0.2, 0.9, 23.8, 7.6, LBLUE, BLUE)
    rbox(8.0, 1.2, 23.5, 6.7, LORANGE, ORANGE)
    rbox(13.9, 1.5, 23.2, 5.8, '#f6d2b8', RED)
    rbox(18.7, 1.8, 22.9, 4.9, '#e8dcf2', PURPLE)
    ax.text(0.6, 6.95, _de(lang, 'Künstliche Intelligenz', 'artificial intelligence'), fontsize=13, fontweight='bold', color=BLUE)
    ax.text(8.4, 6.05, _de(lang, 'Maschinelles Lernen · Kap. 2–6', 'machine learning · ch. 2–6'), fontsize=12, fontweight='bold', color=ORANGE)
    ax.text(14.3, 5.15, _de(lang, 'Deep Learning · Kap. 7–9', 'deep learning · ch. 7–9'), fontsize=11.5, fontweight='bold', color=RED)
    ax.text(20.8, 4.35, _de(lang, 'Generative KI', 'generative AI'), ha='center', fontsize=11, fontweight='bold', color=PURPLE)
    ax.text(20.8, 3.95, _de(lang, 'Kap. 10', 'ch. 10'), ha='center', fontsize=10.5, fontweight='bold', color=PURPLE, va='top')
    ax.text(20.8, 2.9, _de(lang, 'LLMs,\nBildgeneratoren', 'LLMs,\nimage generators'), ha='center', fontsize=10.5, va='center')
    ax.text(0.6, 6.2, _de(lang, 'Symbolische KI · Kap. 1', 'symbolic AI · ch. 1'), fontsize=11.5, fontweight='bold', color='#333')
    ax.text(0.6, 5.5, _de(lang, '• Logik, Regeln,\n  Expertensysteme\n• Wissensgraphen\n• Suche, Planung', '• logic, rules,\n  expert systems\n• knowledge graphs\n• search, planning'), fontsize=11, va='top', linespacing=1.5)
    ax.text(8.4, 5.3, _de(lang, '• Regression\n• Entscheidungsbäume\n• k-Means, SVM …', '• regression\n• decision trees\n• k-means, SVM …'), fontsize=11, va='top', linespacing=1.5)
    ax.text(14.3, 4.4, '• MLP\n• CNN\n• RNN, LSTM\n• Transformer', fontsize=11, va='top', linespacing=1.5)
    ax.text(12.0, 0.3, _de(lang, 'Anwendungsfelder liegen quer dazu: Bildverarbeitung, Sprache, Robotik …', 'application fields cut across all of these: vision, language, robotics …'),
            ha='center', fontsize=10.5, color='#444', style='italic')
    ax.set_ylim(0, 7.8)

# ------------------------------------------------------------------ 1.7 Wissensgraph
@_show
def kg_fig(lang='de', figsize=(12, 3.9)):
    fig, ax = _canvas(figsize, 24, 8.0)
    ax.add_patch(FancyBboxPatch((0.1, 4.95), 23.8, 2.95, boxstyle='round,pad=0.02,rounding_size=0.25', fc='#F4F5F7', ec='none'))
    ax.add_patch(FancyBboxPatch((0.1, 0.05), 23.8, 4.6, boxstyle='round,pad=0.02,rounding_size=0.25', fc='#FAFAFA', ec='#ddd'))
    ax.text(0.4, 7.45, _de(lang, 'Ontologie: Begriffe und ihre Beziehungen', 'ontology: concepts and their relations'), fontsize=10.5, fontweight='bold', color='#555')
    ax.text(0.4, 4.15, _de(lang, 'Wissensgraph: konkrete Fakten', 'knowledge graph: concrete facts'), fontsize=10.5, fontweight='bold', color='#555')
    N = {'kp': (2.6, 6.3, _de(lang, 'Kulturpflanze', 'crop plant'), GREEN), 'ge': (7.6, 6.3, _de(lang, 'Getreide', 'cereal'), GREEN),
         'uk': (12.0, 6.3, _de(lang, 'Unkraut', 'weed'), RED), 'sg': (16.6, 6.3, _de(lang, 'Schadgras', 'grass weed'), RED),
         'hb': (21.4, 6.3, _de(lang, 'Herbizid', 'herbicide'), PURPLE),
         'wz': (7.6, 2.9, _de(lang, 'Weizen', 'wheat'), GREEN), 'af': (16.6, 2.9, _de(lang, 'Ackerfuchsschwanz', 'black-grass'), RED),
         'ha': (21.4, 2.9, _de(lang, 'Herbizid A', 'herbicide A'), PURPLE), 's': (12.0, 0.9, _de(lang, 'Schlag 12', 'field 12'), BLUE)}
    W = lambda k: 4.2 if k == 'af' else 3.6
    def clip(k, tx, ty):
        x, y = N[k][:2]; dx, dy = tx - x, ty - y; hw, hh = W(k) / 2 + 0.08, 0.5
        f = min(hw / abs(dx) if dx else 1e9, hh / abs(dy) if dy else 1e9)
        return x + dx * f, y + dy * f
    def edge(a, b, t, c='#555', ls='-', tx=None, ty=None, ha='center', lw=1.6):
        xa, ya = N[a][:2]; xb, yb = N[b][:2]
        ax.add_patch(FancyArrowPatch(clip(a, xb, yb), clip(b, xa, ya), arrowstyle='-|>', mutation_scale=14, color=c, lw=lw, ls=ls, shrinkA=0, shrinkB=0))
        ax.text((xa + xb) / 2 if tx is None else tx, (ya + yb) / 2 + 0.25 if ty is None else ty, t, fontsize=10, color=c, ha=ha)
    isa = _de(lang, 'ist ein', 'is a'); inst = _de(lang, 'Instanz von', 'instance of')
    edge('ge', 'kp', isa); edge('sg', 'uk', isa)
    for a, b in [('wz', 'ge'), ('af', 'sg'), ('ha', 'hb')]:
        edge(a, b, inst, c=GREY, ls='--', tx=N[a][0] + 0.2, ty=4.5, ha='left', lw=1.3)
    edge('ha', 'sg', _de(lang, 'wirkt gegen', 'acts against'), tx=19.8, ty=5.0, ha='center')
    edge('s', 'wz', _de(lang, 'Anbau', 'grows'), tx=8.9, ty=1.3, ha='center')
    edge('s', 'af', _de(lang, 'Befund', 'finding'), tx=14.3, ty=2.0, ha='right')
    xa, ya = N['ha'][:2]; xb, yb = N['s'][:2]
    ax.add_patch(FancyArrowPatch(clip('ha', xb, yb), clip('s', xa, ya), arrowstyle='-|>', mutation_scale=16, color=ORANGE, lw=2.2, ls='--', shrinkA=0, shrinkB=0))
    ax.text(18.6, 0.35, _de(lang, 'abgeleitet: Herbizid A kommt\nfür Schlag 12 in Frage', 'inferred: herbicide A is\na candidate for field 12'), fontsize=10.5, color=ORANGE, ha='center', fontweight='bold')
    for k, (x, y, t, c) in N.items():
        w = 4.2 if k == 'af' else 3.6
        ax.add_patch(FancyBboxPatch((x - w / 2, y - 0.42), w, 0.84, boxstyle='round,pad=0.02,rounding_size=0.3', fc=c, ec='none', alpha=0.9, zorder=3))
        ax.text(x, y, t, ha='center', va='center', color='white', fontsize=11, fontweight='bold', zorder=4)
    ax.set_ylim(0, 8.0)

# ------------------------------------------------------------------ 1.8 Suchproblem: Graph und Suchbaum
@_show
def searchtree_fig(lang='de', figsize=(12, 3.8)):
    fig, axs = plt.subplots(1, 2, figsize=figsize, gridspec_kw=dict(width_ratios=[1, 1.35]))
    ax = axs[0]; ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 8)
    P = {'H': (1.2, 4.0), 'A': (4.0, 6.8), 'B': (4.5, 2.2), 'C': (7.2, 5.0), 'Z': (9.0, 1.6)}
    E = [('H', 'A', 3), ('H', 'B', 2), ('A', 'C', 2), ('B', 'C', 4), ('B', 'Z', 5), ('C', 'Z', 2)]
    for a, b, w in E:
        ax.plot([P[a][0], P[b][0]], [P[a][1], P[b][1]], color='#999', lw=2, zorder=1)
        ax.text((P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2 + 0.2, f'{w} km', fontsize=10, color='#555', ha='center')
    names = {'H': _de(lang, 'Hof', 'farm'), 'A': _de(lang, 'Schlag A', 'field A'), 'B': _de(lang, 'Schlag B', 'field B'), 'C': _de(lang, 'Schlag C', 'field C'), 'Z': _de(lang, 'Ziel', 'goal')}
    for k, (x, y) in P.items():
        c = GREEN if k == 'H' else (RED if k == 'Z' else BLUE)
        _circ(ax, x, y, 0.55, c, k, fs=12)
        ax.text(x, y - 0.95, names[k], ha='center', va='top', fontsize=10)
    ax.set_title(_de(lang, 'Zustandsraum: Wege zwischen Schlägen', 'state space: tracks between fields'), fontsize=12)
    ax = axs[1]; ax.axis('off'); ax.set_xlim(0, 14); ax.set_ylim(0, 8)
    T = [('H', 7.0, 7.2, None, '0'), ('A', 3.5, 5.2, 0, '3'), ('B', 10.5, 5.2, 0, '2'), ('C', 3.5, 3.2, 1, '5'),
         ('C', 8.6, 3.2, 2, '6'), ('Z', 12.4, 3.2, 2, '7'), ('Z', 3.5, 1.2, 3, '7'), ('Z', 8.6, 1.2, 4, '8')]
    for i, (k, x, y, p, g) in enumerate(T):
        if p is not None:
            ax.plot([T[p][1], x], [T[p][2], y], color='#999', lw=1.5, zorder=1)
        best = i in (0, 1, 3, 6) or (i in (2, 5))
        c = GREEN if k == 'H' else (RED if k == 'Z' else BLUE)
        _circ(ax, x, y, 0.5, c, k, fs=11)
        ax.text(x + 0.65, y, f'g={g}', fontsize=10, va='center', color='#444')
    ax.text(7.0, 0.2, _de(lang, 'g = bisherige Wegkosten (km) · zwei Wege mit 7 km sind optimal', 'g = path cost so far (km) · two paths with 7 km are optimal'), ha='center', fontsize=10.5, color='#444')
    ax.set_title(_de(lang, 'Suchbaum: alle Wege vom Hof aus', 'search tree: all paths from the farm'), fontsize=12)
    fig.tight_layout(w_pad=2)


# ------------------------------------------------------------------ 1.9 Planung: Zustände und Aktionen
@_show
def plan_fig(lang='de', figsize=(12, 3.3)):
    fig, ax = _canvas(figsize, 24, 6.6)
    states = [_de(lang, 'Roboter am Hof\nTank leer\nSchlag 12 unbehandelt', 'robot at farm\ntank empty\nfield 12 untreated'),
              _de(lang, 'Roboter am Hof\nTank voll\nSchlag 12 unbehandelt', 'robot at farm\ntank full\nfield 12 untreated'),
              _de(lang, 'Roboter auf Schlag 12\nTank voll\nSchlag 12 unbehandelt', 'robot on field 12\ntank full\nfield 12 untreated'),
              _de(lang, 'Roboter auf Schlag 12\nTank leer\nSchlag 12 behandelt ✓', 'robot on field 12\ntank empty\nfield 12 treated ✓')]
    acts = [_de(lang, 'befüllen', 'fill'), _de(lang, 'fahren(Hof, S12)', 'drive(farm, F12)'), _de(lang, 'spritzen(S12)', 'spray(F12)')]
    for i, s in enumerate(states):
        x = 0.2 + i * 6.3
        c = LGREEN if i == 3 else (LBLUE if i else LGREY)
        ax.add_patch(FancyBboxPatch((x, 2.3), 4.0, 2.6, boxstyle='round,pad=0.02,rounding_size=0.2', fc=c, ec='#999'))
        ax.text(x + 2.0, 3.6, s.replace(' ✓', ''), ha='center', va='center', fontsize=10)
        if i < 3:
            _arrow(ax, (x + 4.1, 3.4), (x + 6.2, 3.4), color=ORANGE, lw=2)
            ax.text(x + 5.15, 3.65, acts[i].replace('(', '\n('), ha='center', va='bottom', fontsize=9.8, color=ORANGE, fontweight='bold')
    ax.text(0.3, 5.7, _de(lang, 'Startzustand', 'initial state'), fontsize=11, fontweight='bold')
    ax.text(19.1, 5.7, _de(lang, 'Zielzustand', 'goal state'), fontsize=11, fontweight='bold', color=GREEN)
    ax.text(12.0, 1.2, _de(lang, 'Aktion spritzen(S): Voraussetzung „Roboter auf S“ und „Tank voll“ · Wirkung „S behandelt“, „Tank leer“',
                         'action spray(F): precondition “robot on F” and “tank full” · effect “F treated”, “tank empty”'), ha='center', fontsize=10.5, color='#444')


# ------------------------------------------------------------------ 1.10 Rechenaufwand für das Training (schematisch)
@_show
def drivers_fig(lang='de', figsize=(12, 3.6)):
    fig, ax = _canvas(figsize, 24, 7.2)
    cols = [(BLUE, LBLUE, _de(lang, 'Daten', 'data'),
             _de(lang, '• Internet, Smartphones,\n  Sensoren\n• ImageNet (2009):\n  > 14 Mio. beschriftete Bilder', '• internet, smartphones,\n  sensors\n• ImageNet (2009):\n  > 14 million labelled images')),
            (ORANGE, LORANGE, _de(lang, 'Rechenleistung', 'compute'),
             _de(lang, '• Grafikprozessoren (GPUs)\n  rechnen massiv parallel\n• Trainingsaufwand seit 2010:\n  Verdopplung ≈ alle 6 Monate', '• graphics processors (GPUs)\n  compute massively in parallel\n• training compute since 2010:\n  doubles ≈ every 6 months')),
            (PURPLE, '#EFE3F6', _de(lang, 'Algorithmen & Software', 'algorithms & software'),
             _de(lang, '• ReLU, Dropout\n• danach: ResNet, Transformer\n• offene Software:\n  PyTorch, TensorFlow', '• ReLU, dropout\n• later: ResNet, transformer\n• open software:\n  PyTorch, TensorFlow'))]
    for i, (c, lc, head, body) in enumerate(cols):
        x = 0.3 + i * 8.0
        ax.add_patch(FancyBboxPatch((x, 2.2), 7.4, 4.8, boxstyle='round,pad=0.02,rounding_size=0.3', fc=lc, ec=c, lw=2))
        ax.text(x + 3.7, 6.35, head, ha='center', fontsize=14, fontweight='bold', color=c)
        ax.text(x + 0.4, 5.75, body, fontsize=12.5, va='top', linespacing=1.45)
        _arrow(ax, (x + 3.7, 2.15), (12.0 + (i - 1) * 2.2, 1.25), color=c, lw=2)
    _box(ax, 4.0, 0.1, 16.0, 1.1, _de(lang, 'zusammen: Durchbruch 2012 (AlexNet) und rasanter Fortschritt seitdem', 'together: breakthrough in 2012 (AlexNet) and rapid progress since'), GREEN, fs=12)
