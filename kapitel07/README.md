# Quarto-Pilot: Kapitel 7.1–7.6 (Neuronale Netze)

Ansehen (offline, per Doppelklick):
- Folien: `kapitel07.html` (Deutsch), `kapitel07.en.html` (English)
- Lernskript zum Selbststudium: `kapitel07-skript.html`, `kapitel07.en-skript.html` – dieselben Inhalte als lesbare Seite mit Inhaltsverzeichnis und allen Erklärtexten

Tasten wie bei reveal.js: ← → Unterkapitel, ↓ ↑ Folien darin, `S` Referentenansicht, `Esc` Übersicht,
`M` bzw. ☰ unten links: Folienmenü, Stift/Tafel-Symbol unten links: auf Folien zeichnen (Chalkboard).

## Quellen bearbeiten
- `_inhalt.de.qmd` / `_inhalt.en.qmd` – **der eigentliche Inhalt** (eine Datei je Sprache); daraus entstehen Folien UND Lernskript
- `kapitel07.qmd`, `kapitel07-skript.qmd` (+ `.en`) – nur Einstellungen für Folien bzw. Skript
- Erklärtext pro Folie: `::: {.vertiefung}` … `:::` unter die Folie schreiben (Fließtext + Liste „Weiterlernen“ mit Links).
  In den Folien ist er ausgeblendet und erscheint über „📖 Mehr dazu“ bzw. Taste `I`; im Lernskript steht er direkt unter der Folie.
- `nnfig.py` – Abbildungen als Python-Code (Perceptron, Netze, Aktivierungsfunktionen …), Beschriftung je Sprache
- `widgets.js` – interaktive Bausteine; im Markdown einbinden mit
  `::: {.nn-widget data-widget="perceptron"}` … `:::` (verfügbar: `aktivierung`, `perceptron`)
- `literatur.bib` – Quellen; zitieren mit `@amini2024mit`, Literaturliste entsteht automatisch
- `hsos.scss` – Design (HS-Look, Unterkapitel-Folien, Hinweis „nach unten blättern“)

## Eigenständige Animationen einbetten (Beispiel 7.6)
`widgets/dataloader_animation.html` ist dieselbe Animation wie in NN_Visualisierung – zusätzlich versteht sie
`?lang=de|en` und leitet im Folienmodus den Präsentations-Klicker (Bild auf/ab) an die Folien weiter.
Eingebunden als Vollbild-Folie mit einer Zeile:
`## {background-iframe="widgets/dataloader_animation.html?lang=de" background-interactive="true"}`
In den Folien steuern Tastatur und Klicker immer die Folien; die Animation bedient man mit der Maus (▶ Start, ⏭, ↺).
Allein geöffnet funktionieren Leertaste/→ in der Animation wie gewohnt.

## 🤖 KI fragen
Knopf „🤖 KI fragen“ bzw. Taste `K`: Chat-Panel, das automatisch den Folienkontext mitschickt
(Kapitel, Lernziele, Unterkapitel, Text und Formeln der Folie, Erklärtext mit Links, Widget-Zustand, Nachbarfolien).

- **Ohne Einrichtung:** Buttons ChatGPT / Claude / Gemini / GWDG Chat AI kopieren den Prompt und öffnen den Web-Chat.
- **Direkt im Panel:** ⚙ → Anbieter wählen (Ollama, LM Studio, GWDG SAIA, Gemini, Claude, OpenAI, eigener Server), Anleitung im Panel.
  Einstellungen und API-Schlüssel liegen nur im Browser (localStorage `kiCfg`).

Ausführliche Anleitung für Studierende: [../KI-FRAGEN.md](../KI-FRAGEN.md). Code: Abschnitt „KI fragen“ in `widgets.js` (in allen Kapiteln identisch).

## Neu bauen
Voraussetzung: Quarto (https://quarto.org) und Python mit matplotlib, numpy, jupyter.
```
quarto render              # beide Sprachen
quarto preview kapitel07.qmd   # Live-Vorschau beim Bearbeiten
```

## 🐍 Python-Übungen im Browser (vorbereitet, derzeit nicht verwendet)

widgets.js enthält einen Pyodide-Editor für Blöcke `::: {.py-aufgabe}` (Startcode, optional
`.hinweis`, `.loesung`, `.pruefung` mit asserts). Braucht Internet (CDN) oder eine lokale Pyodide-Kopie
(`window.PYODIDE_URL`).

## Kapitel 7 – Stand
13 Unterkapitel (7.1–7.13), inkl. Verlustfunktion, Gradientenabstieg, Backpropagation (eigenes Rechenbeispiel),
Trainingsschleife, Optimierer & Lernrate (Widget `optimierer`), Regularisierung, Hyperparameter-Leitfaden.
Widgets: `aktivierung`, `perceptron`, `optimierer` (in widgets.js), `nnlab` = NN Lab Mini (nnlab_mini.js; data-Attribute: dataset, layers, act, opt, lr, noise, batch, wd, train, speed). Abbildungen: nnfig.py (alle Code, DE/EN).
