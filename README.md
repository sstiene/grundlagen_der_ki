# Grundlagen der Künstlichen Intelligenz

Vorlesungsmaterial von Prof. Dr. Stefan Stiene, Hochschule Osnabrück.
Folien (reveal.js) und Lernskript werden mit [Quarto](https://quarto.org) aus Markdown erzeugt – auf Deutsch und Englisch.

## Kapitel

| Kapitel | Folien | Lernskript |
|---|---|---|
| 6 Modellbewertung | [Deutsch](kapitel06/kapitel06.html) · [English](kapitel06/kapitel06.en.html) | [Deutsch](kapitel06/kapitel06-skript.html) · [English](kapitel06/kapitel06.en-skript.html) |
| 7 Neuronale Netze | [Deutsch](kapitel07/kapitel07.html) · [English](kapitel07/kapitel07.en.html) | [Deutsch](kapitel07/kapitel07-skript.html) · [English](kapitel07/kapitel07.en-skript.html) |

Weitere Kapitel folgen.

## Bedienung der Folien

- Pfeiltasten / Leertaste: weiter · **F**: Vollbild · **S**: Sprecheransicht · **O** / Esc: Übersicht · **M** bzw. ☰: Menü
- **I** bzw. „📖 Mehr dazu“: Hintergrundtext und weiterführende Links zur Folie
- **K** bzw. „🤖 KI fragen“: KI-Tutor mit Folienkontext – per Klick in ChatGPT, Claude, Gemini oder GWDG Chat AI oder direkt im Panel (Anleitung: [KI-FRAGEN.md](KI-FRAGEN.md))

## Selbst bauen

```bash
pip install quarto-cli jupyter matplotlib numpy
cd kapitel07        # bzw. kapitel06
quarto render
```

Jedes Kapitel ist ein eigenes Quarto-Projekt. Inhalte stehen in `_inhalt*.de.qmd` / `_inhalt*.en.qmd`, Abbildungen werden mit Python erzeugt (`nnfig.py`, `evalfig.py`), interaktive Elemente liegen in `widgets.js`, `nnlab_mini.js` und `metriken.js`.

## Lizenz

[![CC BY 4.0](https://img.shields.io/badge/Lizenz-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/deed.de)

Texte und eigene Abbildungen: © 2026 Prof. Dr. Stefan Stiene, Hochschule Osnabrück, lizenziert unter
[Creative Commons Namensnennung 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.de).
Ausgenommen sind zitierte Inhalte Dritter, eingebundene Bibliotheken (reveal.js, MathJax u. a., jeweils eigene Lizenzen)
und das Logo der Hochschule Osnabrück. Details: [LICENSE](LICENSE).

Vorgeschlagene Namensnennung: *„Grundlagen der Künstlichen Intelligenz“ von Prof. Dr. Stefan Stiene, Hochschule Osnabrück,
https://github.com/sstiene/grundlagen_der_ki, CC BY 4.0.*

