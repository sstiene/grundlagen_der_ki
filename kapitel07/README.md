# Chapter 7: Neural networks

View (offline, by double-click):
- Slides: `kapitel07.html` (German), `kapitel07.en.html` (English)
- Study notes for self-study: `kapitel07-skript.html`, `kapitel07.en-skript.html` – the same content as a readable page with table of contents and all explanations

Keys as in reveal.js: ← → slides, `S` speaker view, `Esc` overview,
`M` or ☰ bottom left: slide menu, pen/chalkboard icon bottom left: draw on the slides (chalkboard).

## Editing the sources
- `_inhalt.de.qmd` / `_inhalt.en.qmd` – **the actual content** (one file per language); both slides AND study notes are built from it
- `kapitel07.qmd`, `kapitel07-skript.qmd` (+ `.en`) – settings for slides and study notes only
- Explanation per slide: put `::: {.vertiefung}` … `:::` below the slide (text + list “Weiterlernen”/“Further learning” with links).
  On the slides it is hidden and appears via “📖 Learn more” or key `I`; in the study notes it is shown directly below the slide.
- `nnfig.py` – figures as Python code (perceptron, networks, activation functions …), labels per language
- `widgets.js` – interactive elements; embed in Markdown with
  `::: {.nn-widget data-widget="perceptron"}` … `:::` (chapter 7: `aktivierung`, `perceptron`, `optimierer`, `nnlab`)
- `literatur.bib` – references; cite with `@amini2024mit`, the bibliography is generated automatically
- `hsos.scss` – design (HS look, section slides)

## Embedding standalone animations (example 7.10)
`widgets/dataloader_animation.html` is the same animation as in NN_Visualisierung – it additionally understands
`?lang=de|en` and, in slide mode, forwards the presentation clicker (page up/down) to the slides.
Embedded as a full-screen slide with one line:
`## {background-iframe="widgets/dataloader_animation.html?lang=de" background-interactive="true"}`
On the slides, keyboard and clicker always control the slides; the animation is operated with the mouse (▶ Start, ⏭, ↺).
Opened on its own, space/→ work inside the animation as usual.

## 🤖 Ask AI
Button “🤖 Ask AI” or key `K`: chat panel that automatically sends the slide context
(chapter, learning objectives, section, slide text and formulas, explanation with links, widget state, neighbouring slides).

- **No setup:** the buttons ChatGPT / Claude / Gemini / GWDG Chat AI copy the prompt and open the web chat.
- **Directly in the panel:** ⚙ → choose a provider (Ollama, LM Studio, GWDG SAIA, Gemini, Claude, OpenAI, own server), guide in the panel.
  Settings and API keys are stored only in the browser (localStorage `kiCfg`).

Full guide for students: [../AI-TUTOR.md](../AI-TUTOR.md). Code: section “KI fragen” in `widgets.js` (identical in all chapters).

## Rebuilding
Requirements: Quarto (https://quarto.org) and Python with matplotlib, numpy, jupyter.
```
quarto render                  # both languages
quarto preview kapitel07.qmd   # live preview while editing
```

## 🐍 Python exercises in the browser (prepared, currently unused)

widgets.js contains a Pyodide editor for blocks `::: {.py-aufgabe}` (starter code, optional
`.hinweis`, `.loesung`, `.pruefung` with asserts). Needs internet (CDN) or a local Pyodide copy
(`window.PYODIDE_URL`).

## Status
13 sections (7.1–7.13), incl. loss function, gradient descent, backpropagation (own worked example),
training loop, optimizers & learning rate (widget `optimierer`), regularization, hyperparameter guide.
Widgets: `aktivierung`, `perceptron`, `optimierer` (in widgets.js), `nnlab` = NN Lab Mini (nnlab_mini.js; data attributes: dataset, layers, act, opt, lr, noise, batch, wd, train, speed). Figures: nnfig.py (all code, DE/EN).
