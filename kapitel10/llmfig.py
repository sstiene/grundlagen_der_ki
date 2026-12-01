# -*- coding: utf-8 -*-
"""Abbildungen für Kapitel 10 (LLMs, RAG & KI-Agenten). Alle Abbildungen sind Code -> eigene Werke, DE/EN (Parameter lang).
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


# ------------------------------------------------------------------ 10.1 Chatverlauf: das LLM ist zustandslos
@_show
def chat_fig(lang='de', figsize=(11.5, 3.6)):
    fig, ax = _canvas(figsize, 23, 7)
    msgs = [('system', _de(lang, 'Du bist Studi-Bot …', 'You are Study-Bot …'), PURPLE),
            ('user', _de(lang, 'Wann ist die Klausur?', 'When is the exam?'), BLUE),
            ('assistant', _de(lang, 'Am 14. Juli um 10 Uhr.', 'On 14 July at 10 am.'), GREEN),
            ('user', _de(lang, 'Und in welchem Raum?', 'And in which room?'), BLUE)]
    ax.text(3.9, 6.6, _de(lang, 'Anfrage Nr. 2 – alles wird neu geschickt', 'request no. 2 – everything is sent again'), ha='center', fontsize=12, fontweight='bold')
    for i, (r, t, c) in enumerate(msgs):
        y = 5.0 - i * 1.25
        _box(ax, 0.2, y, 1.9, 1.0, r, c, fs=10.5)
        _box(ax, 2.2, y, 5.6, 1.0, t, c, fs=11, alpha=0.18, tc='#222', bold=False, ha='left')
    ax.add_patch(Rectangle((0.05, 1.1), 7.9, 5.1, fill=False, ec='#999', ls='--'))
    _arrow(ax, (8.1, 3.6), (10.0, 3.6))
    _box(ax, 10.1, 2.4, 4.4, 2.4, _de(lang, 'LLM\n(zustandslos)', 'LLM\n(stateless)'), ORANGE, fs=14)
    _arrow(ax, (14.6, 3.6), (16.4, 3.6))
    _box(ax, 16.5, 3.0, 1.9, 1.0, 'assistant', GREEN, fs=10.5)
    _box(ax, 18.5, 3.0, 4.3, 1.0, _de(lang, 'In Raum SI 0001.', 'In room SI 0001.'), GREEN, fs=11, alpha=0.18, tc='#222', bold=False, ha='left')
    ax.text(19.6, 2.2, _de(lang, '→ wird an den Verlauf angehängt', '→ appended to the history'), ha='center', fontsize=11, color='#555')
    ax.text(12.3, 1.5, _de(lang, 'Das Modell „erinnert“ sich nur,\nweil der Verlauf im Prompt steht.', 'The model only “remembers”\nbecause the history is in the prompt.'),
            ha='center', va='top', fontsize=11, color='#555')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.1 Trainingsstufen
@_show
def training_fig(lang='de', figsize=(12, 3.7)):
    fig, ax = _canvas(figsize, 24, 7.4)
    st = [(_de(lang, 'Vortraining', 'pretraining'), _de(lang, 'Billionen Token\nTexte aus Web,\nBüchern, Code', 'trillions of tokens\nweb text, books,\ncode'),
           _de(lang, 'Basismodell:\nsetzt Text fort', 'base model:\ncontinues text'), BLUE),
          (_de(lang, 'Instruktions-\ntuning (SFT)', 'instruction\ntuning (SFT)'), _de(lang, 'Zehntausende\nFrage–Antwort-\nBeispiele mit Rollen', 'tens of thousands\nof Q&A examples\nwith roles'),
           _de(lang, 'folgt Anweisungen,\nführt Dialoge', 'follows instructions,\nholds dialogues'), PURPLE),
          (_de(lang, 'Präferenz-\ntraining', 'preference\ntraining'), _de(lang, 'Paare: „Antwort A\nist besser als B“\n(RLHF, DPO)', 'pairs: “answer A\nis better than B”\n(RLHF, DPO)'),
           _de(lang, 'hilfreich, ehrlich,\nlehnt Schädliches ab', 'helpful, honest,\nrefuses harm'), GREEN),
          (_de(lang, 'Reasoning-\nTraining (RL)', 'reasoning\ntraining (RL)'), _de(lang, 'Aufgaben mit prüf-\nbarer Lösung\n(Mathe, Code)', 'tasks with\nverifiable answers\n(maths, code)'),
           _de(lang, '„denkt“ in Zwischen-\nschritten vor\nder Antwort', '“thinks” in\nintermediate steps\nbefore answering'), ORANGE)]
    for i, (n, d, r, c) in enumerate(st):
        x = 0.3 + i * 6.0
        _box(ax, x, 4.6, 5.0, 2.2, n, c, fs=12.5)
        ax.text(x + 2.5, 3.55, d, ha='center', va='center', fontsize=10.5, color='#333')
        _box(ax, x, 0.3, 5.0, 2.0, r, c, fs=10.5, alpha=0.18, tc='#222', bold=False)
        if i < 3:
            _arrow(ax, (x + 5.05, 5.7), (x + 5.95, 5.7))
    ax.text(0.35, 2.45, _de(lang, 'Ergebnis:', 'result:'), fontsize=10, color='#777')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.3 Was füllt das Kontextfenster?
@_show
def context_fig(lang='de', figsize=(12, 3.3)):
    fig, ax = _canvas(figsize, 100, 9)
    parts = [(_de(lang, 'System-\nprompt', 'system\nprompt'), 10, PURPLE), (_de(lang, 'Werkzeug-\nbeschreib.', 'tool\ndefinitions'), 9, GREY),
             (_de(lang, 'Gedächtnis /\nNotizen', 'memory /\nnotes'), 9, CYAN), (_de(lang, 'Chatverlauf', 'chat history'), 26, BLUE),
             (_de(lang, 'RAG-Auszüge,\nWerkzeug-Ergebnisse', 'RAG excerpts,\ntool results'), 25, GREEN), (_de(lang, 'Platz für\nAntwort', 'room for\nanswer'), 11, ORANGE)]
    x = 2
    for n, w, c in parts:
        ax.add_patch(Rectangle((x, 4.6), w - 0.4, 2.6, color=c, alpha=0.85))
        ax.text(x + w / 2 - 0.2, 5.9, n, ha='center', va='center', color='white', fontsize=10.5, fontweight='bold')
        x += w
    ax.add_patch(Rectangle((1.8, 4.4), 90.2, 3.0, fill=False, ec='#333', lw=1.6))
    ax.text(47, 8.1, _de(lang, 'Kontextfenster (z. B. 128 000 Token) – alles, was das Modell in einem Durchlauf „sieht“',
                         'context window (e.g. 128,000 tokens) – everything the model “sees” in one pass'), ha='center', fontsize=12)
    ax.text(2, 3.2, _de(lang, 'Wird es voll:', 'when it is full:'), fontsize=11.5, fontweight='bold')
    opts = [_de(lang, '1 Abschneiden: älteste Nachrichten fallen weg', '1 trimming: oldest messages are dropped'),
            _de(lang, '2 Zusammenfassen (Kompaktieren): Verlauf verdichten', '2 summarising (compaction): condense the history'),
            _de(lang, '3 Auslagern: Notizen / Gedächtnis außerhalb, bei Bedarf zurückholen', '3 offloading: notes / memory outside, retrieve when needed')]
    for i, o in enumerate(opts):
        ax.text(16 + (i % 2) * 42, 3.2 - (i // 2) * 1.5, o, fontsize=11, va='center')
    ax.text(97, 0.2, _de(lang, 'Anteile schematisch', 'proportions schematic'), ha='right', fontsize=9.5, color='#888')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.3 Lost in the Middle (schematisch nach Liu et al.)
@_show
def middle_fig(lang='de', figsize=(6.2, 3.8)):
    fig, ax = plt.subplots(figsize=figsize)
    x = np.linspace(0, 1, 50)
    y = 0.55 + 0.22 * (2 * x - 1) ** 2 + 0.06 * x
    ax.plot(x * 100, y * 100, color=BLUE, lw=3)
    ax.set_xlabel(_de(lang, 'Position der relevanten Information im Kontext (%)', 'position of the relevant information in the context (%)'), fontsize=11)
    ax.set_ylabel(_de(lang, 'Antwortgenauigkeit (%)', 'answer accuracy (%)'), fontsize=11)
    ax.set_ylim(45, 90); ax.set_xticks([0, 50, 100]); ax.set_xticklabels([_de(lang, 'Anfang', 'start'), _de(lang, 'Mitte', 'middle'), _de(lang, 'Ende', 'end')])
    ax.annotate(_de(lang, 'in der Mitte\nwird es übersehen', 'overlooked\nin the middle'), xy=(50, 58), xytext=(32, 76), fontsize=11, ha='center',
                arrowprops=dict(arrowstyle='->', color='#555'))
    ax.set_title(_de(lang, 'schematisch, nach Liu et al. (2024)', 'schematic, after Liu et al. (2024)'), fontsize=10.5, color='#666')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.5 RAG-Pipeline
@_show
def rag_fig(lang='de', figsize=(12, 4.2)):
    fig, ax = _canvas(figsize, 24, 8.4)
    ax.text(0.2, 7.9, _de(lang, '1  Indexieren (einmalig, offline)', '1 indexing (once, offline)'), fontsize=12.5, fontweight='bold', color='#0d5c85')
    row1 = [(_de(lang, 'Dokumente\n(PDF, Wiki …)', 'documents\n(PDF, wiki …)'), GREY), (_de(lang, 'Chunking:\nin Abschnitte\nzerlegen', 'chunking:\nsplit into\npassages'), BLUE),
            (_de(lang, 'Embedding-\nModell', 'embedding\nmodel'), PURPLE), (_de(lang, 'Vektor-\ndatenbank', 'vector\ndatabase'), GREEN)]
    for i, (t, c) in enumerate(row1):
        x = 0.3 + i * 5.2
        _box(ax, x, 5.0, 4.2, 2.3, t, c, fs=11)
        if i < 3:
            _arrow(ax, (x + 4.25, 6.15), (x + 5.15, 6.15))
    ax.text(16.4 + 2.1, 4.55, _de(lang, 'Text + Vektor\n(z. B. 768 Zahlen)', 'text + vector\n(e.g. 768 numbers)'), ha='center', va='top', fontsize=10, color='#555')
    ax.text(0.2, 3.65, _de(lang, '2 Fragen (bei jeder Anfrage)', '2 querying (on every request)'), fontsize=12.5, fontweight='bold', color='#a85a12')
    row2 = [(_de(lang, 'Frage', 'question'), GREY, 0.3, 2.6), (_de(lang, 'Embedding-\nModell', 'embedding\nmodel'), PURPLE, 3.6, 3.4),
            (_de(lang, 'Ähnlichkeits-\nsuche: Top-k', 'similarity\nsearch: top-k'), GREEN, 7.9, 3.8), (_de(lang, 'Prompt:\nAuszüge + Frage', 'prompt:\nexcerpts + question'), BLUE, 12.6, 3.9),
            ('LLM', ORANGE, 17.4, 2.2), (_de(lang, 'Antwort\nmit Quellen', 'answer\nwith sources'), GREY, 20.5, 3.2)]
    for i, (t, c, x, w) in enumerate(row2):
        _box(ax, x, 0.4, w, 2.4, t, c, fs=11)
        if i < len(row2) - 1:
            _arrow(ax, (x + w + 0.05, 1.6), (row2[i + 1][2] - 0.05, 1.6))
    _arrow(ax, (18.5, 5.0), (9.8, 2.85), color=GREEN, lw=1.3, rad=0.0)
    fig.tight_layout()


# ------------------------------------------------------------------ 10.5 Embedding-Raum und Kosinus-Ähnlichkeit
@_show
def embed_fig(lang='de', figsize=(6.0, 4.4)):
    fig, ax = plt.subplots(figsize=figsize)
    rng = np.random.default_rng(4)
    groups = [(_de(lang, 'Befestigung / Drehmoment', 'fastening / torque'), (0.25, 0.85), BLUE),
              (_de(lang, 'Reinigung', 'cleaning'), (0.85, 0.3), GREEN), (_de(lang, 'Fehlercodes', 'error codes'), (-0.5, 0.75), RED)]
    for n, (cx, cy), c in groups:
        p = rng.normal([cx, cy], 0.07, (6, 2))
        ax.scatter(p[:, 0], p[:, 1], color=c, s=40, alpha=0.8, label=n, zorder=3)
    q = np.array([0.32, 0.8])
    ax.annotate('', xy=q, xytext=(0, 0), arrowprops=dict(arrowstyle='-|>', color=ORANGE, lw=2.5))
    ax.annotate('', xy=(0.85, 0.3), xytext=(0, 0), arrowprops=dict(arrowstyle='-|>', color=GREEN, lw=1.3, alpha=0.7))
    ax.text(0.45, 1.13, _de(lang, 'Frage: „Wie fest\nRadschrauben anziehen?“', 'question: “how tight\nshould the wheel bolts be?”'), fontsize=10, color=ORANGE, fontweight='bold')
    ax.text(0.33, 0.26, r'$\theta$ ' + _de(lang, 'groß → cos klein', 'large → cos small'), fontsize=10, color='#555')
    ax.scatter([0], [0], color='k', s=10)
    ax.set_xlim(-0.85, 1.15); ax.set_ylim(-0.1, 1.38); ax.set_xticks([]); ax.set_yticks([])
    ax.legend(loc='lower left', fontsize=9.5, frameon=False)
    ax.set_title(_de(lang, 'Embedding-Raum, auf 2 Dimensionen projiziert (schematisch)', 'embedding space projected to 2 dimensions (schematic)'), fontsize=10.5, color='#666')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.6 Hybride Suche + Reranking
@_show
def hybrid_fig(lang='de', figsize=(12, 3.2)):
    fig, ax = _canvas(figsize, 24, 6.4)
    _box(ax, 0.2, 2.2, 2.6, 2.0, _de(lang, 'Frage', 'question'), GREY, fs=11.5)
    _box(ax, 4.0, 3.9, 4.6, 1.9, _de(lang, 'Schlüsselwörter\n(BM25)', 'keywords\n(BM25)'), ORANGE, fs=11)
    _box(ax, 4.0, 0.6, 4.6, 1.9, _de(lang, 'Vektorsuche\n(Embedding)', 'vector search\n(embedding)'), PURPLE, fs=11)
    _arrow(ax, (2.85, 3.5), (3.95, 4.8)); _arrow(ax, (2.85, 2.9), (3.95, 1.6))
    _box(ax, 9.9, 2.2, 3.8, 2.0, _de(lang, 'Fusion\n(z. B. RRF)', 'fusion\n(e.g. RRF)'), BLUE, fs=11)
    _arrow(ax, (8.65, 4.8), (9.85, 3.6)); _arrow(ax, (8.65, 1.6), (9.85, 2.8))
    ax.text(11.8, 5.1, _de(lang, 'je 50 Kandidaten', '50 candidates each'), ha='center', fontsize=10, color='#555')
    _box(ax, 14.9, 2.2, 4.0, 2.0, _de(lang, 'Reranker\n(Cross-Encoder)', 'reranker\n(cross-encoder)'), GREEN, fs=11)
    _arrow(ax, (13.75, 3.2), (14.85, 3.2))
    _box(ax, 20.1, 2.2, 3.6, 2.0, _de(lang, 'Top-5\n→ LLM', 'top 5\n→ LLM'), GREY, fs=11.5)
    _arrow(ax, (18.95, 3.2), (20.05, 3.2))
    ax.text(16.9, 1.4, _de(lang, 'liest Frage und Abschnitt\ngemeinsam: genauer, langsamer', 'reads question and passage\ntogether: more precise, slower'), ha='center', va='top', fontsize=10, color='#555')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.7 RAG-Triade
@_show
def triad_fig(lang='de', figsize=(6.4, 4.2)):
    fig, ax = _canvas(figsize, 10, 7.2)
    P = {'q': (5, 6.2), 'c': (1.3, 1.0), 'a': (8.7, 1.0)}
    names = {'q': _de(lang, 'Frage', 'question'), 'c': _de(lang, 'Kontext\n(gefundene Auszüge)', 'context\n(retrieved passages)'), 'a': _de(lang, 'Antwort', 'answer')}
    cols = {'q': GREY, 'c': GREEN, 'a': ORANGE}
    for k, (x, y) in P.items():
        _box(ax, x - 1.25, y - 0.6, 2.5, 1.2, names[k], cols[k], fs=10.5)
    edges = [('q', 'c', _de(lang, 'Kontext-\nrelevanz', 'context\nrelevance'), (1.7, 3.9)), ('c', 'a', _de(lang, 'Faithfulness: Ist die Antwort\ndurch den Kontext belegt?', 'faithfulness: is the answer\nsupported by the context?'), (5, 0.25)),
             ('q', 'a', _de(lang, 'Antwort-\nrelevanz', 'answer\nrelevance'), (8.3, 3.9))]
    for a, b, t, (tx, ty) in edges:
        ax.plot([P[a][0], P[b][0]], [P[a][1], P[b][1]], color='#999', lw=2, zorder=0)
        ax.text(tx, ty, t, ha='center', va='center', fontsize=10, color='#333')
    ax.text(5, 3.3, _de(lang, 'Retrieval: Recall@k, MRR\n(braucht Testfragen mit\nbekannten Fundstellen)', 'retrieval: recall@k, MRR\n(needs test questions with\nknown sources)'), ha='center', va='center', fontsize=9.5, color='#0d5c85')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.8 Tool Calling als Ablauf
@_show
def toolcall_fig(lang='de', figsize=(12, 4.0)):
    fig, ax = _canvas(figsize, 24, 8.0)
    lanes = [(_de(lang, 'Anwendung\n(Ihr Code)', 'application\n(your code)'), 4, GREY), ('LLM', 12, ORANGE), (_de(lang, 'Werkzeug\n(z. B. Wetter-API)', 'tool\n(e.g. weather API)'), 20, BLUE)]
    for n, x, c in lanes:
        _box(ax, x - 2.0, 6.6, 4.0, 1.25, n, c, fs=10.5)
        ax.plot([x, x], [0.2, 6.55], color=c, lw=1.5, ls=':')
    msgs = [(4, 12, 5.9, _de(lang, '1 Frage + Liste der Werkzeuge (Name, Beschreibung, JSON-Schema)', '1 question + list of tools (name, description, JSON schema)')),
            (12, 4, 4.8, _de(lang, '2 tool_call: wetter({"ort": "Schlag 7", "datum": "morgen"})', '2 tool_call: wetter({"ort": "field 7", "datum": "tomorrow"})')),
            (4, 20, 3.7, _de(lang, '3 Anwendung prüft und führt aus', '3 application validates and executes')),
            (20, 4, 2.6, '4 {"wind_kmh": 9, "regen_mm": 0}'),
            (4, 12, 1.5, _de(lang, '5 Ergebnis zurück in den Kontext', '5 result back into the context')),
            (12, 4, 0.45, _de(lang, '6 Antwort in natürlicher Sprache', '6 answer in natural language'))]
    for a, b, y, t in msgs:
        _arrow(ax, (a, y), (b, y), color='#444', lw=1.3, ms=11)
        ax.text((a + b) / 2, y + 0.18, t, ha='center', va='bottom', fontsize=10)
    ax.set_title(_de(lang, 'Das LLM führt nichts aus – es schreibt nur strukturierten Text. Ausführen muss die Anwendung.', 'The LLM executes nothing – it only writes structured text. The application executes.'), fontsize=11, color=RED)
    fig.tight_layout()


# ------------------------------------------------------------------ 10.8 MCP-Architektur
@_show
def mcp_fig(lang='de', figsize=(12, 4.0)):
    fig, ax = _canvas(figsize, 24, 8.0)
    ax.add_patch(FancyBboxPatch((0.3, 0.4), 8.4, 7.2, boxstyle='round,pad=0.02,rounding_size=0.3', fc='#f2fbfe', ec=CYAN, lw=2))
    ax.text(4.5, 7.05, _de(lang, 'MCP-Host (Chat-App, IDE, Agent)', 'MCP host (chat app, IDE, agent)'), ha='center', fontsize=11.5, fontweight='bold', color='#0d5c85')
    _box(ax, 0.8, 4.6, 3.0, 1.6, 'LLM', ORANGE, fs=12)
    for i in range(3):
        _box(ax, 4.6, 5.2 - i * 2.0, 3.6, 1.4, _de(lang, f'MCP-Client {i + 1}', f'MCP client {i + 1}'), GREY, fs=10.5)
    _arrow(ax, (3.85, 5.4), (4.55, 5.9), lw=1.1, ms=10); _arrow(ax, (3.85, 5.2), (4.55, 3.9), lw=1.1, ms=10); _arrow(ax, (3.85, 5.0), (4.55, 1.9), lw=1.1, ms=10)
    srv = [(_de(lang, 'MCP-Server Schlagkartei', 'MCP server field records'), _de(lang, 'lokal · stdio', 'local · stdio'), GREEN),
           (_de(lang, 'MCP-Server Wetterdienst', 'MCP server weather'), _de(lang, 'entfernt · Streamable HTTP', 'remote · Streamable HTTP'), BLUE),
           (_de(lang, 'MCP-Server Dateien', 'MCP server files'), _de(lang, 'lokal · stdio', 'local · stdio'), PURPLE)]
    for i, (n, tr, c) in enumerate(srv):
        y = 5.2 - i * 2.0
        _box(ax, 13.4, y, 6.0, 1.4, n, c, fs=10.5)
        _arrow(ax, (8.25, y + 0.7), (13.35, y + 0.7), style='<|-|>', lw=1.2, ms=10)
        ax.text(10.8, y + 0.85, tr, ha='center', va='bottom', fontsize=9.5, color='#555')
    ax.text(10.8, 0.6, 'JSON-RPC 2.0', ha='center', fontsize=10.5, color='#555', fontweight='bold')
    ax.text(19.8, 6.5, _de(lang, 'Server bieten an:', 'servers offer:'), fontsize=11, fontweight='bold')
    ax.text(19.8, 5.9, _de(lang, '• Tools – Funktionen\n   (Modell entscheidet)\n• Resources – Daten\n   (Anwendung wählt)\n• Prompts – Vorlagen\n   (Nutzer wählt)',
                         '• tools – functions\n   (model decides)\n• resources – data\n   (application selects)\n• prompts – templates\n   (user selects)'), fontsize=10.2, va='top')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.9 Workflow-Muster (nach Anthropic 2024)
@_show
def workflow_fig(lang='de', figsize=(12.5, 3.4)):
    fig, axs = plt.subplots(1, 5, figsize=figsize)
    L = lambda d, e: _de(lang, d, e)
    for ax in axs:
        ax.set_xlim(0, 10); ax.set_ylim(0, 10); ax.axis('off')
    a = axs[0]; a.set_title(L('Verkettung', 'prompt chaining'), fontsize=11.5, fontweight='bold')
    for i, y in enumerate([8.2, 5.4, 2.6]):
        _box(a, 3.2, y - 0.8, 3.6, 1.6, f'LLM {i + 1}', ORANGE, fs=10)
        if i < 2: _arrow(a, (5, y - 0.85), (5, y - 1.95), ms=10)
    a.text(8.4, 5.4, L('Prüfung\n(Gate)', 'check\n(gate)'), fontsize=8.5, ha='center', color='#555')
    a = axs[1]; a.set_title(L('Weiterleitung', 'routing'), fontsize=11.5, fontweight='bold')
    _box(a, 0.3, 4.2, 3.0, 1.6, 'Router', BLUE, fs=10)
    for i, y in enumerate([8.0, 5.0, 2.0]):
        _box(a, 6.2, y - 0.7, 3.4, 1.4, ['FAQ', L('Technik', 'tech'), L('Mensch', 'human')][i], ORANGE if i < 2 else GREEN, fs=9.5)
        _arrow(a, (3.35, 5.0), (6.15, y), ms=9, lw=1.1)
    a = axs[2]; a.set_title(L('Parallelisierung', 'parallelisation'), fontsize=11.5, fontweight='bold')
    for i, y in enumerate([8.0, 5.0, 2.0]):
        _box(a, 0.5, y - 0.7, 3.2, 1.4, f'LLM {i + 1}', ORANGE, fs=9.5)
        _arrow(a, (3.75, y), (6.0, 5.0), ms=9, lw=1.1)
    _box(a, 6.1, 4.2, 3.4, 1.6, L('zusammen-\nführen', 'aggregate'), GREY, fs=9)
    a = axs[3]; a.set_title(L('Orchestrator–Worker', 'orchestrator–workers'), fontsize=11.5, fontweight='bold')
    _box(a, 2.8, 7.4, 4.4, 1.8, L('Orchestrator', 'orchestrator'), PURPLE, fs=10)
    for i, x in enumerate([0.3, 3.6, 6.9]):
        _box(a, x, 2.0, 2.8, 1.6, 'Worker', ORANGE, fs=9)
        _arrow(a, (5, 7.35), (x + 1.4, 3.65), ms=9, lw=1.1)
    a.text(5, 0.6, L('Teilaufgaben werden\nerst zur Laufzeit festgelegt', 'subtasks decided\nat run time'), fontsize=8.5, ha='center', color='#555')
    a = axs[4]; a.set_title(L('Bewerter–Optimierer', 'evaluator–optimizer'), fontsize=11.5, fontweight='bold')
    _box(a, 0.5, 4.2, 3.6, 1.6, L('Erzeuger', 'generator'), ORANGE, fs=9.5)
    _box(a, 5.9, 4.2, 3.6, 1.6, L('Bewerter', 'evaluator'), GREEN, fs=9.5)
    _arrow(a, (4.1, 5.6), (5.9, 5.6), ms=9, rad=-0.4); _arrow(a, (5.9, 4.4), (4.1, 4.4), ms=9, rad=-0.4)
    a.text(5, 7.6, L('Lösung', 'solution'), fontsize=8.5, ha='center', color='#555'); a.text(5, 2.6, 'Feedback', fontsize=8.5, ha='center', color='#555')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.9 ReAct-Schleife
@_show
def react_fig(lang='de', figsize=(6.4, 4.4)):
    fig, ax = _canvas(figsize, 10, 7.4)
    C = (5, 3.9); R = 2.55
    nodes = [(_de(lang, 'Gedanke', 'thought'), 90, PURPLE, _de(lang, 'Was weiß ich?\nWas fehlt?', 'what do I know?\nwhat is missing?')),
             (_de(lang, 'Aktion', 'action'), -30, BLUE, _de(lang, 'Werkzeug\naufrufen', 'call a\ntool')),
             (_de(lang, 'Beobachtung', 'observation'), 210, GREY, _de(lang, 'Ergebnis in\nden Kontext', 'result into\nthe context'))]
    pts = []
    for n, ang, c, d in nodes:
        x, y = C[0] + R * np.cos(np.radians(ang)), C[1] + R * np.sin(np.radians(ang)); pts.append((x, y))
        _box(ax, x - 1.35, y - 0.5, 2.7, 1.0, n, c, fs=11)
        dy = 0.95 if ang == 90 else -0.95
        ax.text(x, y + dy, d, ha='center', va='center', fontsize=9, color='#555')
    for i in range(3):
        a, b = pts[i], pts[(i + 1) % 3]
        _arrow(ax, (a[0] + (b[0] - a[0]) * 0.28, a[1] + (b[1] - a[1]) * 0.28), (a[0] + (b[0] - a[0]) * 0.72, a[1] + (b[1] - a[1]) * 0.72), rad=-0.25, lw=1.8)
    _box(ax, 7.4, 6.3, 2.4, 0.9, _de(lang, 'Antwort', 'answer'), GREEN, fs=10.5)
    _arrow(ax, (6.4, 6.45), (7.35, 6.7), color=GREEN, lw=1.3, ms=10)
    ax.text(5, 0.2, _de(lang, 'Abbruch: Ziel erreicht · max. Schritte · Budget', 'stop: goal reached · max. steps · budget'), ha='center', fontsize=9.5, color=RED)
    fig.tight_layout()


# ------------------------------------------------------------------ 10.10 Multi-Agent-Topologien
@_show
def multi_fig(lang='de', figsize=(12.5, 3.3)):
    fig, axs = plt.subplots(1, 4, figsize=figsize)
    L = lambda d, e: _de(lang, d, e)
    for ax in axs:
        ax.set_xlim(0, 10); ax.set_ylim(0, 10); ax.axis('off')
    a = axs[0]; a.set_title(L('Übergabe (Hand-off)', 'hand-off'), fontsize=11.5, fontweight='bold')
    for i, x in enumerate([0.3, 3.6, 6.9]):
        _box(a, x, 4.2, 2.8, 1.6, 'ABC'[i], ORANGE, fs=11)
        if i < 2: _arrow(a, (x + 2.85, 5.0), (x + 3.25, 5.0), ms=9)
    a.text(5, 2.4, L('feste Reihenfolge', 'fixed sequence'), fontsize=9, ha='center', color='#555')
    a = axs[1]; a.set_title('Supervisor', fontsize=11.5, fontweight='bold')
    _box(a, 3.4, 4.2, 3.2, 1.6, 'Supervisor', PURPLE, fs=9.5)
    for ang in [90, 210, 330, 30, 150]:
        x, y = 5 + 3.6 * np.cos(np.radians(ang)), 5 + 3.6 * np.sin(np.radians(ang))
        a.add_patch(Circle((x, y), 0.85, color=ORANGE, alpha=0.9))
        _arrow(a, (5 + 1.6 * np.cos(np.radians(ang)), 5 + 1.3 * np.sin(np.radians(ang))), (x - 0.8 * np.cos(np.radians(ang)), y - 0.8 * np.sin(np.radians(ang))), style='<|-|>', ms=8, lw=1)
    a = axs[2]; a.set_title(L('Choreografie (Event-Bus)', 'choreography (event bus)'), fontsize=11.5, fontweight='bold')
    a.add_patch(Rectangle((0.5, 4.5), 9, 1.0, color=GREY, alpha=0.6)); a.text(5, 5.0, 'Event-Bus', ha='center', va='center', fontsize=9.5, color='white', fontweight='bold')
    for x, y in [(1.8, 8.0), (5, 8.0), (8.2, 8.0), (3.2, 2.0), (6.8, 2.0)]:
        a.add_patch(Circle((x, y), 0.85, color=ORANGE, alpha=0.9))
        _arrow(a, (x, y - 0.9 if y > 5 else y + 0.9), (x, 5.55 if y > 5 else 4.45), style='<|-|>', ms=8, lw=1)
    a = axs[3]; a.set_title(L('Bewerter–Optimierer', 'evaluator–optimizer'), fontsize=11.5, fontweight='bold')
    _box(a, 0.4, 4.2, 3.6, 1.6, L('Erzeuger', 'generator'), ORANGE, fs=9.5)
    _box(a, 6.0, 4.2, 3.6, 1.6, L('Prüfer', 'critic'), GREEN, fs=9.5)
    _arrow(a, (4.0, 5.6), (6.0, 5.6), ms=9, rad=-0.4); _arrow(a, (6.0, 4.4), (4.0, 4.4), ms=9, rad=-0.4)
    a.text(5, 2.3, L('mit harter\nAbbruchbedingung', 'with a hard\nstop condition'), fontsize=9, ha='center', color='#555')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.11 Tödliches Trio
@_show
def trifecta_fig(lang='de', figsize=(6.0, 4.6)):
    fig, ax = _canvas(figsize, 10, 8.6)
    cs = [((3.6, 5.4), RED, _de(lang, 'Zugriff auf\nprivate Daten', 'access to\nprivate data'), (2.2, 6.5)),
          ((6.4, 5.4), ORANGE, _de(lang, 'Kontakt mit\nfremden Inhalten', 'exposure to\nuntrusted content'), (7.8, 6.5)),
          ((5.0, 3.0), PURPLE, _de(lang, 'Kommunikation\nnach außen', 'external\ncommunication'), (5.0, 1.4))]
    for (x, y), c, t, (tx, ty) in cs:
        ax.add_patch(Circle((x, y), 2.3, color=c, alpha=0.28, lw=0))
        ax.text(tx, ty, t, ha='center', va='center', fontsize=11, fontweight='bold', color=c)
    ax.text(5.0, 4.6, _de(lang, 'Daten-\nabfluss\nmöglich', 'data\nexfil-\ntration'), ha='center', va='center', fontsize=10, fontweight='bold', color='#222')
    ax.set_title(_de(lang, 'nach Willison (2025): mindestens einen Kreis entfernen', 'after Willison (2025): remove at least one circle'), fontsize=10, color='#666')
    fig.tight_layout()


# ------------------------------------------------------------------ 10.12 Speicherbedarf lokaler Modelle
@_show
def vram_fig(lang='de', figsize=(6.4, 3.8)):
    fig, ax = plt.subplots(figsize=figsize)
    models = [('8 B', 8), ('32 B', 32), ('70 B', 70)]
    fmts = [('FP16', 16, BLUE), ('INT8', 8, GREEN), ('INT4', 4, ORANGE)]
    w = 0.26
    for j, (f, b, c) in enumerate(fmts):
        vals = [p * b / 8 for _, p in models]
        bars = ax.bar(np.arange(3) + (j - 1) * w, vals, w, color=c, label=f)
        for r, v in zip(bars, vals):
            ax.text(r.get_x() + w / 2, v + 2, f'{v:.0f}', ha='center', fontsize=9)
    ax.axhline(24, color=RED, ls='--', lw=1.2); ax.text(-0.42, 26, '24 GB', ha='left', fontsize=9, color=RED)
    ax.set_xticks(range(3)); ax.set_xticklabels([_de(lang, f'{m} Parameter', f'{m} parameters') for m, _ in models])
    ax.set_ylabel(_de(lang, 'GB nur für die Gewichte', 'GB for the weights only')); ax.legend(frameon=False, fontsize=10)
    ax.set_title(_de(lang, 'Parameter × Bit / 8 – dazu kommt der KV-Cache · rot: große Gaming-GPU', 'parameters × bits / 8 – plus the KV cache · red: large gaming GPU'), fontsize=10.5, color='#666')
    fig.tight_layout()
