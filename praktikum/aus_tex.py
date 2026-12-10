"""Erzeugt aus den LaTeX-Quellen der Übungsblätter die Studierendenfassung für die Webseite – OHNE Musterlösung.

    python praktikum/aus_tex.py "<Pfad zum Ordner Übungen>"      (z. B. C:/Users/stefa/HSOS/GKI_WiSe2026 - General/Übungen)

Pro Blatt (Blatt_0N/b0N.tex):
  * blattNN/bNN.pdf        – PDF-Formular, mit \\solutionfalse neu gebaut (pdflatex, Pakete roboto, babel ngerman)
  * blattNN/_inhalt.de.md  – Aufgabentext als Markdown (wird von blattNN.qmd eingebunden)
  * blattNN/*.png|*.svg    – Abbildungen aus dem Aufgabenteil, TikZ-Abläufe als SVG
  * blattNN/<Vorlage>.zip  – Vorlagen für die Studierenden (nur Dateien mit „vorlage“ im Namen)

Sicherheitsregeln: Alles zwischen \\ifsolution und \\else bzw. \\fi wird entfernt, Ordner „musterlösung“ und Dateien mit
„muster“ / „loesung“ / „lösung“ im Namen werden nie kopiert. Am Ende wird geprüft, dass weder PDF noch Markdown
Lösungstexte enthalten. Die englische Fassung (_inhalt.en.md) ist von Hand übersetzt und wird hier nicht überschrieben.
"""
import re, shutil, subprocess, sys, tempfile
from pathlib import Path

HIER = Path(__file__).parent
ZIEL = HIER                 # praktikum/blattNN/ (zwei Ebenen unter der Startseite, wie die Tutorials – wegen tutor.html)
VERBOTEN = re.compile(r"muster|l(oe|ö)sung", re.I)

# ---------------------------------------------------------------- LaTeX-Hilfen
def klammer(s, i):
    """s[i] == '{' -> (Inhalt, Index nach der schließenden Klammer)."""
    assert s[i] == "{", s[i:i + 30]
    tiefe, j = 0, i
    while True:
        c = s[j]
        if c == "\\": j += 2; continue
        if c == "{": tiefe += 1
        elif c == "}":
            tiefe -= 1
            if tiefe == 0: return s[i + 1:j], j + 1
        j += 1

def optarg(s, i):
    """Optionales [..] überspringen (mit verschachtelten {})."""
    while s[i] in " \t": i += 1
    if s[i] != "[": return None, i
    tiefe, j = 0, i
    while True:
        c = s[j]
        if c in "[{": tiefe += 1
        elif c in "]}":
            tiefe -= 1
            if tiefe == 0: return s[i + 1:j], j + 1
        j += 1

def ersetze_makro(s, name, n, f, opt=False):
    """Ersetzt \\name[opt]{a1}..{an} durch f(*args)."""
    muster = re.compile(r"\\" + name + r"(?![A-Za-z])")
    while True:
        m = muster.search(s)
        if not m: return s
        i = m.end()
        if opt: _, i = optarg(s, i)
        args = []
        for _ in range(n):
            while s[i] in " \t\n": i += 1
            a, i = klammer(s, i); args.append(a)
        s = s[:m.start()] + f(*args) + s[i:]

TOK = re.compile(r"\\(if[A-Za-z@]*|else|fi)(?![A-Za-z])")
def ohne_loesung(s):
    """Entfernt \\ifsolution … (\\else …) \\fi und behält nur den \\else-Zweig (Studierendenfassung)."""
    aus, i = [], 0
    while True:
        j = s.find("\\ifsolution", i)
        if j < 0: aus.append(s[i:]); return "".join(aus)
        aus.append(s[i:j])
        k, tiefe, sonst = j + len("\\ifsolution"), 1, None
        while True:
            m = TOK.search(s, k)
            t = m.group(1)
            if t.startswith("if"): tiefe += 1
            elif t == "fi":
                tiefe -= 1
                if tiefe == 0: break
            elif t == "else" and tiefe == 1: sonst = m.end()
            k = m.end()
        if sonst: aus.append(s[sonst:m.start()])
        i = m.end()

# ---------------------------------------------------------------- PDF
def baue_pdf(tex, ziel):
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        for f in tex.parent.iterdir():
            if f.is_file() and not VERBOTEN.search(f.name): shutil.copy(f, tmp)
        shutil.copy(tex.parent.parent / "structure.tex", tmp)
        quelle = (tmp / tex.name).read_text(encoding="utf-8")
        quelle = re.sub(r"^([ \t]*)\\solutiontrue", r"\1%\\solutiontrue", quelle, flags=re.M)
        quelle = quelle.replace("\\begin{document}", "\\solutionfalse\n\\begin{document}", 1)   # sicher ist sicher
        quelle = re.sub(r"\\date\{[^\n]*\\DueDate[^\n]*\}", r"\\date{}", quelle)   # kein Abgabetermin (gilt semesterübergreifend)
        (tmp / tex.name).write_text(quelle, encoding="utf-8")
        for _ in range(2):
            r = subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error", tex.name],
                               cwd=tmp, capture_output=True, text=True, errors="replace")
        if r.returncode: sys.exit(f"pdflatex-Fehler in {tex}:\n{r.stdout[-2000:]}")
        shutil.copy(tmp / tex.with_suffix(".pdf").name, ziel)

def tikz_svg(code, ziel, praeambel):
    """Rendert ein TikZ-Bild mit den Stilen des Blatts als SVG."""
    doc = ("\\documentclass[border=4pt]{standalone}\n\\usepackage[utf8]{inputenc}\\usepackage[T1]{fontenc}"
           "\\usepackage[sfdefault]{roboto}\\usepackage{xcolor}\\usepackage{tikz}\n"
           "\\definecolor{infoblau}{HTML}{2E6DA4}\\definecolor{loesunggruen}{HTML}{1E7B34}\\definecolor{hellgrau}{HTML}{F2F2F2}\n"
           + praeambel + "\n\\begin{document}\n" + code + "\n\\end{document}\n")
    with tempfile.TemporaryDirectory() as tmp:
        (Path(tmp) / "b.tex").write_text(doc, encoding="utf-8")
        r = subprocess.run(["pdflatex", "-interaction=nonstopmode", "b.tex"], cwd=tmp, capture_output=True, text=True, errors="replace")
        if r.returncode: sys.exit(f"TikZ-Fehler:\n{r.stdout[-2000:]}")
        subprocess.run(["pdftocairo", "-svg", "b.pdf", str(ziel)], cwd=tmp, check=True)

# Beschriftungen der TikZ-Abläufe für die englische Seite (Reihenfolge beachten; Dateinamen bleiben)
TIKZ_EN = [("Plan-Agent", "Plan agent"), ("Build-Agent", "Build agent"), ("Aufgabe", "Task"), ("Variante A", "Variant A"),
           ("Variante B", "Variant B"), ("Sie: Auftrag", "You: instruction"), ("Sie: Prüfung", "You: review"),
           ("Sie: Start", "You: start"), ("Tests, Ausgaben", "tests, outputs"), ("Tests, ", "tests, "), ("{Ergebnis}", "{Result}"),
           ("{Befunde}", "{findings}"), ("{fertig}", "{done}"), ("{Kopie}", "{copy}"), ("{Auftrag}", "{instruction}"),
           ("{Vergleich", "{Comparison"), ("Runde", "round"), ("{Ende}", "{End}")]

# ---------------------------------------------------------------- Markdown
def zu_markdown(tex, ordner):
    s = tex.read_text(encoding="utf-8")
    s = re.sub(r"(?<!\\)%.*", "", s)                                   # Kommentare
    praeambel, koerper = s.split("\\begin{document}", 1)
    werte = {}
    for name in ["Assignment", "AssignmentTopic", "OpenCodeVersion", "LokalesModell", "Kontextlaenge"]:
        m = re.search(r"\\newcommand\{\\" + name + r"\}\{", praeambel)
        if m:
            v, _ = klammer(praeambel, m.end() - 1)
            werte[name] = re.sub(r"\\detokenize\{(.*)\}", r"\1", v).strip()
    tikzstile = ""
    m = re.search(r"\\usetikzlibrary\{[^}]*\}\s*\\tikzset\{", praeambel)
    if m:
        inhalt, _ = klammer(praeambel, m.end() - 1)
        tikzstile = "\\usetikzlibrary{arrows.meta}\n\\tikzset{" + inhalt + "}"

    koerper = ohne_loesung(koerper)
    koerper = koerper[koerper.find("\\section*"):koerper.find("\\end{Form}")]
    koerper = re.sub(r"\\section\*\{[^}]*\}", "", koerper, count=1)       # Titel steht im Seitenkopf

    # Code-Blöcke (eingabe, lstlisting) unverändert aufheben
    bloecke = []
    def code(m):
        text = m.group(2).strip("\n")
        text = re.sub(r"\(\*\\([A-Za-z]+)\*\)", lambda x: werte[x.group(1)], text)
        sprache = "" if "language={}" in (m.group(1) or "") else "bash"
        if m.group(0).startswith("\\begin{lstlisting}"): sprache = "" if "language={}" in (m.group(1) or "") else "python"
        bloecke.append(f"```{sprache}\n{text}\n```")
        return f"\n\nQQCODE{len(bloecke) - 1}QQ\n\n"
    koerper = re.sub(r"\\begin\{(?:eingabe|lstlisting)\}(\[[^\n]*\])?\n(.*?)\\end\{(?:eingabe|lstlisting)\}", code, koerper, flags=re.S)

    # Abbildungen: TikZ-Abläufe als SVG
    bilder, labels = [], {}
    def ablauf(bild, text, label):
        nr = len(bilder) + 1
        datei = f"ablauf{nr}.svg"
        tikz_svg(bild.strip(), ordner / datei, tikzstile)
        en = bild
        for alt, neu in TIKZ_EN: en = en.replace(alt, neu)
        tikz_svg(en.strip(), ordner / datei.replace(".svg", ".en.svg"), tikzstile)
        bilder.append((datei, text)); labels[label] = nr
        return f"\n\nQQBILD{nr - 1}QQ\n\n"
    koerper = ersetze_makro(koerper, "Ablaufbild", 3, ablauf)
    koerper = re.sub(r"\\ref\{([^}]*)\}", lambda m: str(labels.get(m.group(1), "?")), koerper)
    for f in re.findall(r"\\includegraphics(?:\[[^\]]*\])?\{([^}]*)\}", koerper):
        assert not VERBOTEN.search(f), f"Lösungsbild im Aufgabenteil? {f}"
        shutil.copy(tex.parent / f, ordner / Path(f).name)

    # Antwortfelder und Messtabelle
    koerper = ersetze_makro(koerper, "Messzeile", 2, lambda a, b: f"{a} & ✍ & ✍ \\\\")
    koerper = ersetze_makro(koerper, "AntwortfeldKurz", 1, lambda a: "QQANTWORTQQ", opt=True)
    koerper = ersetze_makro(koerper, "Antwortfeld", 1, lambda a: "\n\nQQANTWORTQQ\n\n", opt=True)
    koerper = ersetze_makro(koerper, "aufgabe", 2, lambda n, t: f"\n\nQQAUFGABE{n}QQ {t}\n\n")

    # Boxen
    def box(art):
        def f(m):
            titel = (m.group(1) or "").strip().rstrip(":")
            return f"\n\nQQBOX{art}ZZ{titel}QQ\n\n"
        return f
    for art in ["info", "warn"]:
        koerper = re.sub(r"\\begin\{" + art + r"\}(?:\[([^\]]*)\])?", box(art), koerper)
        koerper = koerper.replace("\\end{" + art + "}", "\n\nQQBOXENDEQQ\n\n")
    koerper = koerper.replace("\\begin{links}", "\n\nQQLINKSQQ\n\\begin{itemize}").replace("\\end{links}", "\\end{itemize}\n\nQQBOXENDEQQ\n\n")

    # Abschnitte nummerieren wie im PDF („Aufgabe N: …“)
    zaehler = iter(range(1, 100))
    koerper = re.sub(r"\\section\{", lambda m: f"\\section*{{Aufgabe {next(zaehler)}: ", koerper)

    # Kleinkram, den pandoc nicht kennt
    koerper = re.sub(r"\\glqq\s*", "„", koerper)
    for alt, neu in [("\\grqq{}", "“"), ("\\grqq", "“"), ("$\\rightarrow$", "→"), ("\\noindent", ""),
                     ("\\begin{minipage}{\\linewidth}", ""), ("\\end{minipage}", ""), ("\\renewcommand{\\arraystretch}{1.6}", "")]:
        koerper = koerper.replace(alt, neu)
    koerper = re.sub(r"\\allowbreak\s*", "", koerper)
    for k, v in werte.items():
        koerper = re.sub(r"\\" + k + r"(?![A-Za-z])(\{\s*\})?", lambda m: v.replace("_", "\\_") + (" " if m.group(1) else ""), koerper)

    md = subprocess.run(["pandoc", "-f", "latex", "-t", "markdown-smart-raw_html-raw_tex-header_attributes-simple_tables-multiline_tables-grid_tables+pipe_tables",
                         "--wrap=none"], input=koerper, capture_output=True, text=True, check=True).stdout

    # Marker in Quarto-Markdown übersetzen
    md = re.sub(r"^#+ (Aufgabe \d+: .*?)\s*(\{[^}]*\})?$", r"## \1\n", md, flags=re.M)
    md = re.sub(r"QQAUFGABE([\d.]+)QQ\s*", r"[Aufgabe \1]{.aufgabe-nr} ", md)
    md = md.replace("QQANTWORTQQ", "[✍ Antwort im PDF-Formular]{.antwort}")
    md = re.sub(r"QQBOX(info|warn)ZZ(.*?)QQ",
                lambda m: f'::: {{.callout-{"note" if m.group(1) == "info" else "important"}'
                          + (f' title="{m.group(2)}"' if m.group(2) else "") + "}", md)
    md = md.replace("QQLINKSQQ", '::: {.callout-tip title="Hilfreiche Links" collapse="false"}').replace("QQBOXENDEQQ", ":::")
    md = re.sub(r"QQCODE(\d+)QQ", lambda m: bloecke[int(m.group(1))], md)
    md = re.sub(r"QQBILD(\d+)QQ", lambda m: f"![Abbildung {int(m.group(1)) + 1}: {pandoc_inline(bilder[int(m.group(1))][1])}]({bilder[int(m.group(1))][0]}){{.ablauf width=\"100%\"}}", md)
    md = re.sub(r"\{(width|height)=\"[^\"]*\"\}", "", md)
    md = re.sub(r"( *)::: center\n\s*!\[image\]\((.*?)\)\n\s*:::", r'\1![](\2){fig-align="center"}', md)
    md = re.sub(r"::: center\n((?:\|[^\n]*\n)+):::\n", r"\1", md)
    md = re.sub(r"\$([^$\n]+)\$", lambda m: formel(m.group(1)), md)     # keine MathJax-Abhängigkeit (CDN)
    alt = None
    while alt != md:                                                         # Listen kompakt
        alt, md = md, re.sub(r"(\n *-   [^\n]+)\n\n(?= *-   )", r"\1\n", md)
    md = re.sub(r"\n{3,}", "\n\n", md).strip() + "\n"
    return md, werte

def formel(f):
    """Einfache Inline-Formeln als Text: $k = 1, 5$ -> *k* = 1, 5; $> 0{,}8$ -> > 0,8."""
    f = f.replace("{,}", ",").replace("\\rightarrow", "→").replace("\\cdot", "·").replace("\\times", "×")
    assert "\\" not in f, f"Formel bitte ergänzen: {f}"
    return re.sub(r"(?<![A-Za-z])([A-Za-z])(?![A-Za-z])", r"*\1*", f)

def pandoc_inline(tex):
    tex = re.sub(r"\$([A-Za-z])\$", r"\1", tex)
    return subprocess.run(["pandoc", "-f", "latex", "-t", "markdown", "--wrap=none"], input=tex,
                          capture_output=True, text=True, check=True).stdout.strip()

# ---------------------------------------------------------------- Seiten (DE/EN) um den Inhalt herum
# Englische Titel und Kurztexte der Blätter; die Übersicht (../index.html) nutzt dieselben Angaben.
EN = {"01": "Working with data", "02": "From raw data to ML-ready data", "03": "Unsupervised learning",
      "04": "Supervised learning", "05": "Introduction to neural networks with PyTorch", "06": "Coding agents with OpenCode"}

def lernmodule():
    """Lernpfad-Module je Blatt aus ../../lernpfade/module/blatt*.js (striktes JSON in LP.modul({...}))."""
    import json
    mod = {}
    for f in sorted((HIER / "../lernpfade/module").glob("blatt*.js")):
        for m in re.finditer(r"^LP\.modul\((\{.*?\n\})\);", f.read_text(encoding="utf-8"), re.S | re.M):
            d = json.loads(m.group(1)); mod.setdefault(f"{d['blatt']:02d}", []).append(d)
    return mod

# Material zu den Blättern (vom Autor freigegeben). Dateien liegen von Hand gepflegt in blattNN/ – das Skript kopiert sie nicht,
# weil sie beim Autor im Ordner „musterlösung“ liegen. Einträge: (Datei oder URL, Beschreibung DE, Beschreibung EN)
MATERIAL = {
    "01": [("example.jpg", "Bild für Aufgabe 4", "image for task 4"),
           ("test_yolo.py", "Skript für Aufgabe 5", "script for task 5"),
           ("example.txt", "YOLO-Labels zu example.jpg (Aufgabe 6.4)", "YOLO labels for example.jpg (task 6.4)")],
    "02": [("https://www.kaggle.com/datasets/abdirahimabdilahi/animal-dirty", "animal_data_dirty.csv auf Kaggle (Aufgabe 1)",
            "animal_data_dirty.csv on Kaggle (task 1)")],
}

# Freiwillige Tutorials (tutorials/index.html, Array TUT) mit Kapitel – werden bei Blättern mit passendem Kapitel verlinkt
TUTORIALS = [("onnxruntime", 11, "onnxruntime: Modelle ausführen, messen und quantisieren", "onnxruntime: running, measuring and quantising models"),
             ("pytorch", 11, "PyTorch: Modelle quantisieren", "PyTorch: quantising models"),
             ("fastapi", 11, "FastAPI: ein Modell als Web-Dienst anbieten", "FastAPI: serving a model as a web service")]

def seiten(nr, werte, alle):
    ordner = ZIEL / f"blatt{nr}"
    module = lernmodule().get(nr, [])
    kapitel = sorted({k for m in module for k in m["kapitel"]})
    vorlage = sorted(p.name for p in ordner.glob("*vorlage*.zip"))
    naechstes = f"blatt{int(nr) + 1:02d}" if f"{int(nr) + 1:02d}" in alle else None
    for sprache in ["de", "en"]:
        de = sprache == "de"
        thema = werte["AssignmentTopic"] if de else EN[nr]
        suffix = "" if de else ".en"
        nav = [f"[← {'Alle Übungsblätter' if de else 'All exercise sheets'}](../index.html{'' if de else '?lang=en'})"]
        if naechstes: nav.append(f"[➡ {'Nächstes Blatt' if de else 'Next sheet'}](../{naechstes}/{naechstes}{suffix}.html)")
        nav.append(f"[English version](blatt{nr}.en.html)" if de else f"[Deutsche Fassung](blatt{nr}.html)")
        dl = [f"[📄 {'Aufgabenblatt' if de else 'Exercise sheet'} {nr} (PDF{'-Formular' if de else ' form, German'})](b{nr}.pdf){{.haupt download=\"b{nr}.pdf\"}}"]
        dl += [f"[📦 {z}]({z}){{download=\"{z}\"}}" for z in vorlage]
        material = []
        for datei, tde, ten in MATERIAL.get(nr, []):
            if datei.startswith("http"): material.append(f"[🔗 {tde if de else ten}]({datei})")
            else:
                assert (ordner / datei).exists() and not VERBOTEN.search(datei), datei
                material.append(f"[⬇ {datei}]({datei}){{download=\"{datei}\"}} – {tde if de else ten}")
        material_md = ("" if not material else chr(10) + "**Material**" + chr(10) + chr(10)
                       + "::: {.material}" + chr(10) + chr(10).join(f"-   {m}" for m in material) + chr(10) + ":::" + chr(10))
        # Zur Vertiefung (freiwillig): Lernpfad-Module, passende Tutorials, Folien
        vertiefung = []
        if module:
            vertiefung.append(("**🧭 Lernpfad-Module** – " + ("dieselben Schritte mit sofortiger Rückmeldung:" if de else "the same steps with instant feedback:")
                               + chr(10) + chr(10) + chr(10).join(f"-   [{m['icon']} {m['titel'][0 if de else 1]}](../../lernpfade/modul.html?m={m['id']}&p=alle&lang={sprache})" for m in module)))
        tut = [t for t in TUTORIALS if t[1] in kapitel]
        if tut:
            vertiefung.append(("**🛠 Tutorials** – " + ("über das Blatt hinaus, mit einer konkreten Bibliothek:" if de else "going beyond the sheet with a specific library:")
                               + chr(10) + chr(10) + chr(10).join(f"-   [{t[2] if de else t[3]}](../../tutorials/{t[0]}/{t[0]}{suffix}.html)" for t in tut)))
        if kapitel:
            vertiefung.append(("**🎞 " + ("Folien und Lernskripte**" if de else "Slides and study notes**") + chr(10) + chr(10)
                               + chr(10).join(f"-   {'Kapitel' if de else 'Chapter'} {k}: [{'Folien' if de else 'slides'}](../../kapitel{k:02d}/kapitel{k:02d}{suffix}.html) · [{'Lernskript' if de else 'study notes'}](../../kapitel{k:02d}/kapitel{k:02d}{suffix}-skript.html)" for k in kapitel)))
        vertiefung_md = ""
        if vertiefung:
            vertiefung_md = (f"## {'Zur Vertiefung (freiwillig)' if de else 'Going further (optional)'}" + chr(10) + chr(10)
                             + ("::: {.vertiefung-frei}" + chr(10) + ("Keine Abgabe, keine Bewertung – zum Üben und Weiterlernen." if de else "No hand-in, no assessment – for practice and further learning.")
                                + chr(10) + chr(10) + (chr(10) + chr(10)).join(vertiefung) + chr(10) + ":::" + chr(10)))
        kopf = f"""---
title: "{'Aufgabenblatt' if de else 'Exercise sheet'} {nr}: {thema}"
subtitle: "{'Praktikum · Grundlagen der Künstlichen Intelligenz' if de else 'Lab · Foundations of Artificial Intelligence'}"
lang: {sprache}
toc-title: "{'Inhalt' if de else 'Contents'}"
---

<!-- Erzeugt von aus_tex.py – nicht von Hand ändern. Der Aufgabentext steht in _inhalt.{sprache}.md. -->

::: {{.pflicht-band}}
📝 **{'Pflichtabgabe' if de else 'Compulsory hand-in'}** · {'den Abgabetermin gibt die Veranstaltung bekannt' if de else 'the deadline is announced in the course'}
:::

::: {{.tut-nav}}
{chr(10).join(nav)}
:::

::: {{.steckbrief}}
**{'Abgabe' if de else 'Hand-in'}**

{'Als ZIP (Details am Ende der Aufgaben); den Termin gibt die Veranstaltung bekannt' if de else 'As a ZIP (details at the end of the tasks); the deadline is announced in the course'}

**{'Bearbeitung' if de else 'Format'}**

{'Im Tandem. Antworten tragen Sie in das PDF-Formular ein; der Code kommt als Python-Dateien dazu.' if de else 'In pairs. You enter your answers in the PDF form (in German); your code goes into Python files.'}

**Download**

::: {{.downloads}}
{' '.join(dl)}
:::
{material_md}:::

{'' if de else '::: {.callout-note title="About this English version"}' + chr(10) + 'The official sheet and the PDF form are in German. This page is a translation for reading; please hand in the German form.' + chr(10) + ':::' + chr(10)}
{{{{< include _inhalt.{sprache}.md >}}}}

{vertiefung_md}
::: {{.lizenz}}
{'Aufgabenblatt' if de else 'Exercise sheet'}: Prof. Dr. Stefan Stiene, Prof. Dr. Julius Schöning, Hochschule Osnabrück. {'Layout des PDFs nach dem' if de else 'PDF layout based on the'} Lachaise Assignment Template ([LaTeXTemplates.com](http://www.LaTeXTemplates.com), CC BY-NC-SA 3.0).
:::
"""
        (ordner / f"blatt{nr}{suffix}.qmd").write_text(kopf, encoding="utf-8")
        if not de and not (ordner / "_inhalt.en.md").exists():
            print(f"  Achtung: blatt{nr}/_inhalt.en.md fehlt (Übersetzung von Hand anlegen)")

# ---------------------------------------------------------------- Hauptprogramm
def main(quelle):
    quelle = Path(quelle)
    alle = sorted(re.search(r"(\d+)", t.stem).group(1) for t in quelle.glob("Blatt_*/b*.tex"))
    for tex in sorted(quelle.glob("Blatt_*/b*.tex")):
        nr = re.search(r"(\d+)", tex.stem).group(1)
        ordner = ZIEL / f"blatt{nr}"; ordner.mkdir(exist_ok=True)
        baue_pdf(tex, ordner / f"b{nr}.pdf")
        md, werte = zu_markdown(tex, ordner)
        (ordner / "_inhalt.de.md").write_text(md, encoding="utf-8")
        for z in tex.parent.glob("*vorlage*.zip"):
            if not VERBOTEN.search(z.name): shutil.copy(z, ordner / z.name)
        # Kontrolle: keine Lösungstexte
        pdftext = subprocess.run(["pdftotext", str(ordner / f"b{nr}.pdf"), "-"], capture_output=True, text=True).stdout
        for text, wo in [(pdftext, "PDF"), (md, "Markdown")]:
            treffer = re.findall(r"Antwort:|Musterl|Vertiefende Fragen|loesungbox|Pluspunkt", text)
            if treffer: sys.exit(f"Blatt {nr}: Lösungsspuren im {wo}: {treffer}")
        seiten(nr, werte, alle)
        print(f"Blatt {nr}: {werte.get('AssignmentTopic')} · {len(md)} Zeichen")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "../../../Übungen")
