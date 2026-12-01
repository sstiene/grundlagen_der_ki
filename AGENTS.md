# AGENTS.md – Hinweise für KI-Agenten

Diese Datei richtet sich an KI-Agenten (Claude, Codex, Copilot, Cursor …), die an den Folien der Vorlesung
**„Grundlagen der Künstlichen Intelligenz“** (Prof. Dr. Stefan Stiene, Hochschule Osnabrück) weiterarbeiten.
Lies sie vollständig, bevor du etwas änderst. Bei Widersprüchen gilt die Anweisung des Menschen im Chat.

## 1. Worum es geht

- Interaktive Vorlesungsfolien (reveal.js) und Lernskripte, erzeugt mit **Quarto** aus Markdown, jeweils **Deutsch und Englisch**.
- Veröffentlicht über GitHub Pages: https://sstiene.github.io/grundlagen_der_ki/ – alles, was im Repo liegt, ist öffentlich.
- Zielgruppe: Bachelor-Studierende mit Agrar-Bezug (Agrarsystemtechnologien u. a.). Beispiele bevorzugt aus der Landwirtschaft
  (Spot Spraying, Unkrauterkennung, Ertrag, Bodensensoren, Feldroboter).
- Lizenz: **CC BY 4.0** für Texte und eigene Abbildungen. Ausgenommen: Inhalte Dritter, Bibliotheken, **HS-Logo**.

## 2. Aufbau des Repositorys

```
index.html            Übersichtsseite mit Kapitelkacheln (Array KAP im Skript)
README.md, LICENSE, KI-FRAGEN.md (Anleitung KI-Tutor für Studierende), AGENTS.md
tools/                Download-Erzeugung (PDF/PPTX): downloads.py, pptx.lua, pptx_fix.py, make_vorlage.py, hsos-vorlage.pptx
kapitelNN/            je Kapitel ein eigenständiges Quarto-Projekt
  _quarto.yml         render-Liste (nur die 4 Wrapper unten)
  kapitelNN.qmd / kapitelNN.en.qmd                 Folien-Wrapper (YAML + include)
  kapitelNN-skript.qmd / kapitelNN.en-skript.qmd   Lernskript-Wrapper (embed-resources)
  kapitelNN-pptx.qmd / kapitelNN.en-pptx.qmd       PowerPoint-Wrapper (nur für tools/downloads.py)
  _inhalt[NN].de.qmd / _inhalt[NN].en.qmd          DER INHALT – hier wird gearbeitet
  *fig.py             Python-Code für alle Abbildungen (nnfig.py, evalfig.py, optfig.py …), Sprache über L = 'de'/'en'
  widgets.js, widgets.html, nnlab_mini.js, metriken.js, optimierung.js   interaktive Elemente
  hsos.scss, skript.css   Layout Folien / Lernskript
  literatur.bib        Quellen (Zitation mit @schluessel)
  libs/mathjax/        lokales MathJax (nicht durch CDN ersetzen)
  bilder/hs-logo.png   Logo (nicht unter CC BY)
  downloads/           erzeugte PDF/PPTX – nicht von Hand bearbeiten
  *.html, *_files/     gerenderte Ausgabe – wird mit committet (GitHub Pages baut nicht selbst)
```

**Gemeinsame Dateien sind in jedem Kapitelordner kopiert** (widgets.js, hsos.scss, skript.css, nnlab_mini.js,
libs/mathjax, bilder). Änderst du eine davon, übernimm die Änderung **identisch in alle Kapitelordner**
(`diff kapitel06/widgets.js kapitel07/widgets.js` muss leer sein). Nur `widgets.html` unterscheidet sich je Kapitel
(lädt die Skripte, die das Kapitel braucht).

## 3. Goldene Regeln

1. **Deutsch und Englisch immer gemeinsam ändern.** `_inhalt*.de.qmd` und `_inhalt*.en.qmd` haben dieselbe Folienfolge,
   dieselben Folien-IDs (`{#sec-…}`), dieselben Widgets und Abbildungsaufrufe. Keine Folie nur in einer Sprache.
2. **Nur die `_inhalt*`-Dateien, `*fig.py` und gemeinsame Dateien bearbeiten** – nie die gerenderten HTML-Dateien.
3. **Keine fremden Bilder.** Abbildungen werden als Python-Code erzeugt (matplotlib, Ausgabe SVG). Keine Screenshots,
   Filmstills, Pressefotos, Memes oder Bilder mit unklaren Rechten. Externe Inhalte nur verlinken.
4. **Quellen prüfen.** Jeder Link muss erreichbar sein und das Behauptete belegen. Keine erfundenen Quellen, DOIs oder Zitate.
   Literatur in `literatur.bib` eintragen und mit `@schluessel` zitieren.
5. **Nach jeder Änderung rendern und prüfen** (siehe 7). Folien dürfen nicht überlaufen (1280 × 720).
6. **Nichts löschen, was der Mensch nicht freigegeben hat**; größere Umbauten vorher vorschlagen.
7. **Keine Geheimnisse ins Repo** (API-Schlüssel, Zugangsdaten). Das Repo ist öffentlich.

## 4. Inhaltliche Konventionen (Markdown in `_inhalt*.qmd`)

**Kapitelaufbau**
- Erste Folie `## Lernziele` (EN `## Learning objectives`) mit `::: {.lernziele .zweispaltig}` und Links auf die Unterkapitel:
  `- [<span class="nr">7.1</span>Das Perceptron](#sec-perceptron)`.
- Unterkapitel-Trennfolie: `## 7.1 Das Perceptron {#sec-perceptron .unterkapitel}` + eine kurze Zeile Untertitel.
  Die Inhaltsliste der Unterkapitelfolie und die Positionsanzeige oben links („7.1 · 2/5“) erzeugt widgets.js automatisch.
- Am Ende: Zusammenfassung („Kapitel N auf einen Blick“), ggf. Spickzettel (`.spick`-Tabelle), `## Quellen`.
- Navigation ist linear (keine vertikalen Folien).

**Jede Inhaltsfolie hat „📖 Mehr dazu“** – ein `::: {.vertiefung}`-Block am Ende der Folie (Taste **I**):
```markdown
::: {.vertiefung}
Zwei bis drei Absätze Fließtext, der die Folie für das Selbststudium erklärt (Bachelor-Niveau, anschaulich,
Agrar-Beispiel wo passend, Formeln in $…$).

**Weiterlernen**

- ▶ [Titel](https://…) – Video, Länge, wofür gut
- 📖 [Titel](https://…) – Buch/Artikel, frei zugänglich?
- 🌐 [Titel](https://…) – Webseite/Doku/Tutorial
:::
```
Englisch: `**Further learning**`. Der Text erscheint im Lernskript als Fließtext, im Folienmodus als Seitenpanel,
in PowerPoint in den Notizen und wird dem KI-Tutor als Kontext mitgegeben – er muss also für sich verständlich sein.

**Weitere Bausteine**
| Element | Syntax | Zweck |
|---|---|---|
| Sprechernotiz | `::: {.notes}` | nur Sprecheransicht (Taste S), im Lernskript ausgeblendet |
| Aufgabe | `::: {.nl-aufgabe}` mit `**Aufgabe:** …` | Arbeitsauftrag auf interaktiven Folien |
| Quellenzeile | `::: {.quelle}` | kleine Zeile unten links, z. B. „nach @amini2024“ |
| Höhenbegrenzung Abbildung | `::: {.fig-h200}` … `fig-h300` | verhindert Überlauf |
| Häkchenliste | `::: {.haken}` | Checklisten |
| Dichte Tabelle | `: {.striped .spick}` | Spickzettel |
| Schrittweise | `::: {.fragment}` | Einblenden (im PDF zusammengefasst) |
| Spalten | `:::: {.columns}` / `::: {.column width="50%"}` | Text neben Abbildung |

**Abbildungen**
~~~markdown
```{python}
#| fig-align: center
loss_example(L, figsize=(10, 3.1))
```
~~~
- Funktion in `*fig.py` anlegen, beide Sprachen über `L` unterstützen, keine Titel im Bild, wenn die Folie schon einen hat.
- Achsenbeschriftungen lesbar (≥ 11 pt bei der gewählten figsize), Farben konsistent mit vorhandenen Abbildungen.

**Stil**
- Deutsch: Sie-Form, kurze Sätze, Fachbegriffe beim ersten Auftreten erklären (engl. Begriff in Klammern, wenn üblich).
- Folien knapp (Stichpunkte, Formeln, Abbildung); Erklärungen gehören in „Mehr dazu“.
- Dezimalkomma im Deutschen (`0{,}5` in LaTeX), Dezimalpunkt im Englischen.
- Laufende Beispiele beibehalten (Kap. 6: Spot Spraying mit 1000 Ausschnitten, 10 % Unkraut, TP 80 / FN 20 / FP 45 / TN 855).

## 5. Interaktive Elemente

- Einbinden mit `::: {.nn-widget data-widget="NAME" …}` + `:::`. Registrierte Widgets (`REG` in widgets.js):
  `aktivierung`, `perceptron`, `optimierer`, `nnlab` (NN Lab Mini, nnlab_mini.js; data-Attribute dataset, layers, act, opt,
  lr, noise, batch, wd, train, speed), `schwellwert` (metriken.js, Kap. 6), `quantisierung` (optimierung.js, Kap. 11;
  data-bits, data-outlier, data-tensor, data-scheme, data-clip), `mlops` (deployment.js, Kap. 11: MLOps-Datenfluss mit
  Szenarien; data-szenario = frei | neu | drift | lineage, data-ansicht = fn | os | aws | az), `sampling`, `rag`, `agent`
  (llm.js, Kap. 10: Temperatur/Top-p; RAG-Labor mit data-frage, data-methode = vec | bm25 | hyb, data-k; ReAct-Agent mit
  data-szenario = normal | fehler | inject, data-schutz = 1 | 0).
- Widget-CSS gehört in `hsos.scss` (Folien) **und** ohne `.reveal`-Präfix in `skript.css` (Lernskript).
- Lernsession: Widget-Zustand wird über die `input`/`select`/`textarea`-Elemente im Widget gesichert und mit
  `input`/`change`-Events wiederhergestellt – Zustand also in Formularelementen halten (ggf. `type=hidden`).
- `entwuerfe/`: vorbereitete Inhalte für noch nicht gebaute Kapitel (z. B. `kapitel09-multimodal/` für Kapitel 9) –
  nicht Teil von `quarto render`, beim Aufbau des Kapitels einbinden.
- Neues Widget: reines Vanilla-JS ohne externe Bibliotheken/CDN, zweisprachig über `document.documentElement.lang`,
  in `REG` registrieren, Zustand als Text in `data-ki-state` ablegen (geht an den KI-Tutor), Tastatureingaben mit
  `stopPropagation()` von reveal.js abschirmen. Muss offline und auf GitHub Pages (statisch) funktionieren.
- Eigenständige Animationen als HTML in `widgets/`, eingebunden als Hintergrund-iframe (siehe DataLoader-Animation 7.10).
- Eine interaktive Folie hat immer eine `.nl-aufgabe`.

## 6. Feste Funktionen in widgets.js (nicht entfernen)

- **📖 Mehr dazu** (Taste I), **🤖 KI fragen** (Taste K): Tutor-Panel mit Folienkontext. Weg A: Prompt kopieren und
  ChatGPT/Claude/Gemini/GWDG Chat AI öffnen. Weg B: Direktverbindung (Ollama, LM Studio, GWDG SAIA, Gemini, Claude, OpenAI,
  eigener Server); Einstellungen und Schlüssel nur im localStorage (`kiCfg`). Anleitung: KI-FRAGEN.md.
- **Navigation unten links**: 🏠 Kursübersicht (`../index.html`), ▦ Kapitelübersicht (Lernziele-Folie);
  im Lernskript „← Alle Kapitel“.
- **💾 Lernsession / 📝 Notizen** (Fußleiste unten links, Notizen auch Taste **W**): Notizen je Folie, KI-Verlauf, Zustand der
  Widgets (alle `input`/`select` im Widget, generisch), abgehakte Selbstkontrollfragen (Liste „Zur Selbstkontrolle“/„Self-check“
  in „Mehr dazu“) und Zeichnungen des Tafel-Plugins werden als JSON-Datei gespeichert/geladen (Format `grundlagen-ki-lernsession`,
  Version 1). Optional Zwischenspeicher im Browser (`localStorage`, Schlüssel `lernsession:kapitelNN`, standardmäßig aus).
  Lernzettel-Export als Markdown. Folien werden über ID, sonst Index zugeordnet – beim Einfügen/Löschen von Folien
  verschieben sich ggf. Zeichnungen (Tafel-Plugin speichert nach Folienindex). Neue Widgets brauchen dafür nichts extra,
  solange ihr Zustand in Formularelementen steckt. Selbstkontroll-Listen immer mit „**Zur Selbstkontrolle**“ einleiten.
- Pyodide-Python-Editor (`::: {.py-aufgabe}`) ist vorbereitet, derzeit ohne Folie.
- Beim PDF-Druck (`html.reveal-print`) werden Knöpfe und Panels per CSS ausgeblendet.

## 7. Bauen und prüfen

```bash
cd kapitel07
quarto render                       # Folien + Lernskript, DE + EN
quarto preview kapitel07.qmd        # Live-Vorschau
cd .. && python tools/downloads.py kapitel07   # PDF + PPTX (DE/EN) nach kapitel07/downloads/
```
Voraussetzungen: Quarto ≥ 1.5, Python mit matplotlib, numpy, jupyter; für Downloads zusätzlich
`pip install playwright python-pptx && playwright install chromium`.

Vor der Übergabe prüfen:
- Render ohne Fehler und Warnungen zu fehlenden Referenzen/Zitaten.
- Jede neue/geänderte Folie im Browser ansehen (1280 × 720): kein Überlauf, Abbildung nicht abgeschnitten, Beschriftungen nicht
  über Abbildungen. Am besten automatisch mit Playwright Screenshots aller Folien erzeugen und durchsehen.
- Keine JavaScript-Fehler in der Konsole (die bekannte Meldung „Cannot read properties of undefined (reading 'Config')“
  aus dem reveal-Math-Plugin ist harmlos).
- DE und EN haben gleich viele Folien.
- Links in „Mehr dazu“ erreichbar.
- Downloads neu erzeugt, wenn sich Folien geändert haben; Titelfolie enthält den Hinweis mit Link zur Online-Fassung.

## 8. Neues Kapitel anlegen

1. Vorhandenes Kapitel als Vorlage kopieren (`kapitel06/` → `kapitelNN/`), Dateien umbenennen, Titel/Links in allen
   Wrappern, `_quarto.yml` und Footer anpassen.
2. Inhalt in `_inhaltNN.de.qmd` / `.en.qmd`, Abbildungen in einem eigenen `*fig.py`.
3. Rendern, prüfen, `python tools/downloads.py kapitelNN`.
4. In `index.html` im Array `KAP` beim Kapitel `fertig: true`, `dir: 'kapitelNN'` und `chips` setzen;
   README-Tabelle ergänzen.

## 9. Arbeitsweise mit dem Autor

- Stefan committet und pusht selbst (GitHub Desktop). Agenten ändern Dateien in der Arbeitskopie und erklären kurz, was sich
  geändert hat und was er committen muss – nicht selbst pushen, außer er bittet ausdrücklich darum.
- Rückfragen knapp halten; inhaltliche Entscheidungen (Folien streichen, Übungen, Schwerpunkte) trifft der Autor.
- Commit-Nachrichten auf Deutsch, kurz und beschreibend („Kapitel 6: ROC-Folie ergänzt“).

## Hinweise von Studierenden (GitHub Issues)

- Studierende melden Fehler, Ergänzungen und Fragen über den Knopf ✏️ in den Folien (Fußleiste) bzw. im Lernskript (unten rechts).
  Daraus entsteht ein Issue mit den Vorlagen in `.github/ISSUE_TEMPLATE/` (`fehler.yml`, `ergaenzung.yml`, `frage.yml`);
  Labels: `folienhinweis` + `fehler` | `ergaenzung` | `frage`. Felder `kapitel`, `folie` (Nummer/Gesamt · Titel), `link`, `beschreibung`, `vorschlag`.
- Beim Bearbeiten eines Issues: die Folie über `kapitel`/`folie` in `_inhaltNN.de.qmd` **und** `_inhaltNN.en.qmd` finden, Aussage
  prüfen (Quellen!), beide Sprachen korrigieren, rendern und prüfen, Downloads neu bauen. Commit-Nachricht mit `fixes #<nr>`.
- Foliennummern verschieben sich, wenn Folien hinzukommen – im Zweifel über den Folientitel oder den Link (Folien-ID) suchen.
- Der Knopf-Code steht am Ende von `widgets.js` (Konstante `REPO`).
