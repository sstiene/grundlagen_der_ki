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

## 🤖 KI fragen (Demo mit lokalem offenen Modell)
Knopf „🤖 KI fragen“ bzw. Taste `K`: Chat-Panel, das automatisch den Kontext mitschickt
(Kapitel, Lernziele, Unterkapitel, Text und Formeln der aktuellen Folie, Erklärtext mit Links, Nachbarfolien).
Spricht jede OpenAI-kompatible Schnittstelle an – Einstellung über ⚙ im Panel (wird im Browser gespeichert).

**Mit Ollama (Windows):**
1. Einmalig: `setx OLLAMA_ORIGINS "*"` in einer Eingabeaufforderung, dann Ollama beenden (Tray-Symbol) und neu starten
   (nötig, weil die Folien als Datei geöffnet werden und Ollama sonst die Anfrage blockiert).
2. Modell laden, z. B. `ollama pull gpt-oss:20b` (≈ 14 GB, braucht ≥ 16 GB RAM) – kleiner: ein 4–8B-Modell aus der Qwen- oder Gemma-Familie.
3. Folien öffnen → 🤖 → ⚙: Server `http://localhost:11434/v1`, Modell wie bei `ollama list` angezeigt.

**Mit LM Studio:** Modell laden → Developer/Server starten, „Enable CORS“ einschalten →
⚙: Server `http://localhost:1234/v1`, Modellname wie in LM Studio angezeigt.

Ohne Server: „📋 Prompt kopieren“ kopiert Frage + Folienkontext für ein beliebiges KI-Werkzeug.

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
