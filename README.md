# Grundlagen der Künstlichen Intelligenz

Vorlesungsmaterial von Prof. Dr. Stefan Stiene, Hochschule Osnabrück.
Folien (reveal.js) und Lernskript werden mit [Quarto](https://quarto.org) aus Markdown erzeugt – auf Deutsch und Englisch.

## Kapitel

| Kapitel | Folien | Lernskript |
|---|---|---|
| 7 Neuronale Netze | [Deutsch](kapitel07/kapitel07.html) · [English](kapitel07/kapitel07.en.html) | [Deutsch](kapitel07/kapitel07-skript.html) · [English](kapitel07/kapitel07.en-skript.html) |

Weitere Kapitel folgen.

## Bedienung der Folien

- Pfeiltasten / Leertaste: weiter · **F**: Vollbild · **S**: Sprecheransicht · **O** / Esc: Übersicht · **M** bzw. ☰: Menü
- **I** bzw. „📖 Mehr dazu“: Hintergrundtext und weiterführende Links zur Folie
- **K** bzw. „🤖 KI fragen“: Fragen zur Folie an ein lokales Sprachmodell (siehe `kapitel07/README.md`)

## Selbst bauen

```bash
pip install quarto-cli jupyter matplotlib numpy
cd kapitel07
quarto render
```

Inhalte stehen in `kapitel07/_inhalt.de.qmd` und `kapitel07/_inhalt.en.qmd`, Abbildungen werden mit `nnfig.py` erzeugt, interaktive Elemente liegen in `widgets.js`.
