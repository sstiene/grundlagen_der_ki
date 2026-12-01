# Grundlagen der Künstlichen Intelligenz

Vorlesungsmaterial von Prof. Dr. Stefan Stiene, Hochschule Osnabrück.
Folien (reveal.js) und Lernskript werden mit [Quarto](https://quarto.org) aus Markdown erzeugt – auf Deutsch und Englisch.

## Kapitel

| Kapitel | Folien | Lernskript |
|---|---|---|
| 6 Modellbewertung | [Deutsch](kapitel06/kapitel06.html) · [English](kapitel06/kapitel06.en.html) | [Deutsch](kapitel06/kapitel06-skript.html) · [English](kapitel06/kapitel06.en-skript.html) |
| 7 Neuronale Netze | [Deutsch](kapitel07/kapitel07.html) · [English](kapitel07/kapitel07.en.html) | [Deutsch](kapitel07/kapitel07-skript.html) · [English](kapitel07/kapitel07.en-skript.html) |
| 10 LLMs, RAG und KI-Agenten | [Deutsch](kapitel10/kapitel10.html) · [English](kapitel10/kapitel10.en.html) | [Deutsch](kapitel10/kapitel10-skript.html) · [English](kapitel10/kapitel10.en-skript.html) |
| 11 Modelloptimierung und Deployment | [Deutsch](kapitel11/kapitel11.html) · [English](kapitel11/kapitel11.en.html) | [Deutsch](kapitel11/kapitel11-skript.html) · [English](kapitel11/kapitel11.en-skript.html) |

Weitere Kapitel folgen.

## Bedienung der Folien

- Pfeiltasten / Leertaste: weiter · **F**: Vollbild · **S**: Sprecheransicht · **O** / Esc: Übersicht · **M** bzw. ☰: Menü
- **I** bzw. „📖 Mehr dazu“: Hintergrundtext und weiterführende Links zur Folie
- **K** bzw. „🤖 KI fragen“: KI-Tutor mit Folienkontext – per Klick in ChatGPT, Claude, Gemini oder GWDG Chat AI oder direkt im Panel (Anleitung: [KI-FRAGEN.md](KI-FRAGEN.md))

## Lernsession speichern

Unten links in den Folien: **📝 Notizen** (Taste W) und **💾 Lernsession**. Gespeichert werden eigene Notizen je Folie,
der Verlauf des KI-Tutors, die Einstellungen der interaktiven Elemente, abgehakte Selbstkontrollfragen und Zeichnungen
(Tafel/Stift) – als **Datei auf dem eigenen Rechner** (JSON). „Laden“ (oder Datei auf die Folien ziehen) stellt alles wieder her,
auch auf einem anderen Gerät; auf der Übersichtsseite öffnet „Lernsession laden“ automatisch das passende Kapitel.
Optional merkt sich der Browser die Session (Schalter im Panel, standardmäßig aus – nicht an Pool-Rechnern).
„Lernzettel“ exportiert Notizen, KI-Antworten und Selbstkontrolle als Markdown. Es werden keine Daten an einen Server übertragen.

## Selbst bauen

```bash
pip install quarto-cli jupyter matplotlib numpy
cd kapitel07        # bzw. kapitel06
quarto render
```

Jedes Kapitel ist ein eigenes Quarto-Projekt. Inhalte stehen in `_inhalt*.de.qmd` / `_inhalt*.en.qmd`, Abbildungen werden mit Python erzeugt (`nnfig.py`, `evalfig.py`, `optfig.py`), interaktive Elemente liegen in `widgets.js`, `nnlab_mini.js`, `metriken.js` und `optimierung.js`.

### Downloads (PDF und PowerPoint)

Die Übersichtsseite verlinkt je Kapitel PDF- und PowerPoint-Fassungen der Folien (`kapitelNN/downloads/`).
Nach Änderungen an den Folien neu erzeugen:

```bash
pip install playwright python-pptx && playwright install chromium   # einmalig
cd kapitel07 && quarto render && cd ..                              # Folien bauen
python tools/downloads.py kapitel07                                 # PDF + PPTX (DE/EN)
```

Das PDF wird aus den HTML-Folien gedruckt. Die PowerPoint-Datei erzeugt Quarto aus denselben Quellen
(`kapitelNN-pptx.qmd`, Vorlage `tools/hsos-vorlage.pptx`, Filter `tools/pptx.lua`): „📖 Mehr dazu“ und
Quellen stehen in den Notizen, interaktive Elemente werden durch einen Link auf die Online-Folie ersetzt.
Formeln sind echte PowerPoint-Formeln (in LibreOffice/Keynote nur als einfacher Text).

## Fehler gefunden? Ideen?

Auf jeder Folie gibt es unten links den Knopf ✏️ (im Lernskript unten rechts). Er öffnet ein vorausgefülltes
[GitHub-Issue](https://github.com/sstiene/grundlagen_der_ki/issues/new/choose) – Kapitel, Folie und Link werden automatisch
eingetragen. Issues sind öffentlich; für das Absenden ist ein kostenloses GitHub-Konto nötig.

## Mitarbeit mit KI-Agenten

Hinweise für KI-Agenten, die an den Folien weiterarbeiten: [AGENTS.md](AGENTS.md).

## Lizenz

[![CC BY 4.0](https://img.shields.io/badge/Lizenz-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/deed.de)

Texte und eigene Abbildungen: © 2026 Prof. Dr. Stefan Stiene, Hochschule Osnabrück, lizenziert unter
[Creative Commons Namensnennung 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.de).
Ausgenommen sind zitierte Inhalte Dritter, eingebundene Bibliotheken (reveal.js, MathJax u. a., jeweils eigene Lizenzen)
und das Logo der Hochschule Osnabrück. Details: [LICENSE](LICENSE).

Vorgeschlagene Namensnennung: *„Grundlagen der Künstlichen Intelligenz“ von Prof. Dr. Stefan Stiene, Hochschule Osnabrück,
https://github.com/sstiene/grundlagen_der_ki, CC BY 4.0.*

