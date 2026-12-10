# Foundations of Artificial Intelligence (Grundlagen der Künstlichen Intelligenz)

Lecture material by Prof. Dr. Stefan Stiene, Osnabrück University of Applied Sciences (Hochschule Osnabrück).
Slides (reveal.js) and study notes are generated from Markdown with [Quarto](https://quarto.org) – in German and English.

**Online:** https://sstiene.github.io/grundlagen_der_ki/

## Chapters

| Chapter | Slides | Study notes |
|---|---|---|
| 1 What is AI? | [German](kapitel01/kapitel01.html) · [English](kapitel01/kapitel01.en.html) | [German](kapitel01/kapitel01-skript.html) · [English](kapitel01/kapitel01.en-skript.html) |
| 2 Modelling and machine learning | [German](kapitel02/kapitel02.html) · [English](kapitel02/kapitel02.en.html) | [German](kapitel02/kapitel02-skript.html) · [English](kapitel02/kapitel02.en-skript.html) |
| 3 Data and training | [German](kapitel03/kapitel03.html) · [English](kapitel03/kapitel03.en.html) | [German](kapitel03/kapitel03-skript.html) · [English](kapitel03/kapitel03.en-skript.html) |
| 4 Unsupervised learning | [German](kapitel04/kapitel04.html) · [English](kapitel04/kapitel04.en.html) | [German](kapitel04/kapitel04-skript.html) · [English](kapitel04/kapitel04.en-skript.html) |
| 5 Supervised learning | [German](kapitel05/kapitel05.html) · [English](kapitel05/kapitel05.en.html) | [German](kapitel05/kapitel05-skript.html) · [English](kapitel05/kapitel05.en-skript.html) |
| 6 Model evaluation | [German](kapitel06/kapitel06.html) · [English](kapitel06/kapitel06.en.html) | [German](kapitel06/kapitel06-skript.html) · [English](kapitel06/kapitel06.en-skript.html) |
| 7 Neural networks | [German](kapitel07/kapitel07.html) · [English](kapitel07/kapitel07.en.html) | [German](kapitel07/kapitel07-skript.html) · [English](kapitel07/kapitel07.en-skript.html) |
| 8 Convolutional neural networks | [German](kapitel08/kapitel08.html) · [English](kapitel08/kapitel08.en.html) | [German](kapitel08/kapitel08-skript.html) · [English](kapitel08/kapitel08.en-skript.html) |
| 9 Sequences and transformers | [German](kapitel09/kapitel09.html) · [English](kapitel09/kapitel09.en.html) | [German](kapitel09/kapitel09-skript.html) · [English](kapitel09/kapitel09.en-skript.html) |
| 10 LLMs, RAG and AI agents | [German](kapitel10/kapitel10.html) · [English](kapitel10/kapitel10.en.html) | [German](kapitel10/kapitel10-skript.html) · [English](kapitel10/kapitel10.en-skript.html) |
| 11 Model optimization and deployment | [German](kapitel11/kapitel11.html) · [English](kapitel11/kapitel11.en.html) | [German](kapitel11/kapitel11-skript.html) · [English](kapitel11/kapitel11.en-skript.html) |
| 12 AI and society | [German](kapitel12/kapitel12.html) · [English](kapitel12/kapitel12.en.html) | [German](kapitel12/kapitel12-skript.html) · [English](kapitel12/kapitel12.en-skript.html) |


## Learning paths

[lernpfade/](lernpfade/index.html) breaks the lab course exercise sheets into small modules with result checks, hints, AI tutor, XP and badges
(German and English). Details for authors: section 11 of [AGENTS.md](AGENTS.md).

## Widget gallery

[galerie/](galerie/index.html) shows all interactive widgets of the slides as tiles with a preview and a link to the slide
(German and English). Previews and the list `galerie/widgets.js` are generated with `python tools/galerie.py` after rendering.

## Lab (Praktikum)

[praktikum/](praktikum/index.html) holds the official exercise sheets 1–6 – compulsory, with a hand-in – as PDF forms
and web pages (German and English), generated from the LaTeX sources without sample solutions and without semester-specific dates (`praktikum/aus_tex.py`).
Learning paths and tutorials are optional extras; the pages mark this clearly (orange = compulsory). Details: section 13 of [AGENTS.md](AGENTS.md).

## Tutorials

[tutorials/](tutorials/index.html) (optional, no hand-in) holds hands-on guides to specific libraries – the slides explain the principle, the tutorials show
how it is done with one library, step by step, with downloadable code and data, checkpoints and typical mistakes (German and English).
So far: [onnxruntime](tutorials/onnxruntime/onnxruntime.en.html), [PyTorch quantisation](tutorials/pytorch/pytorch.en.html) and [FastAPI](tutorials/fastapi/fastapi.en.html) for chapter 11.
Details for authors: section 12 of [AGENTS.md](AGENTS.md).

## Using the slides

- Arrow keys / space: next · **F**: full screen · **S**: speaker view · **O** / Esc: overview · **M** or ☰: menu
- **I** or “📖 Learn more”: background text and further links for the slide
- **K** or “🤖 Ask AI”: AI tutor that knows the current slide – one click opens ChatGPT, Claude, Gemini or GWDG Chat AI, or answers directly in the panel (guide: [AI-TUTOR.md](AI-TUTOR.md))

## Saving a learning session

Bottom left on the slides: **📝 Notes** (key W) and **💾 Learning session**. Saved are your own notes per slide,
the AI tutor history, the settings of interactive elements, ticked self-check questions and drawings
(chalkboard/pen) – as a **file on your own computer** (JSON). “Load” (or dropping the file onto the slides) restores everything,
also on another device; on the overview page, “Load learning session” opens the matching chapter automatically.
Optionally the browser remembers the session (switch in the panel, off by default – do not use on shared computers).
“Study sheet” exports notes, AI answers and self-check as Markdown. No data is sent to any server.

## Building it yourself

```bash
pip install quarto-cli jupyter matplotlib numpy scipy scikit-learn
cd kapitel07        # or any other kapitelNN folder (01–12)
quarto render
```

Each chapter is a separate Quarto project. Content lives in `_inhalt*.de.qmd` / `_inhalt*.en.qmd`, figures are
generated with Python (`kifig.py`, `mlfig.py`, `datfig.py`, `unsfig.py`, `supfig.py`, `nnfig.py`, `evalfig.py`, `cnnfig.py`, `seqfig.py`, `llmfig.py`, `optfig.py`, `gesfig.py`), interactive elements are in `widgets.js`,
`nnlab_mini.js`, `metriken.js`, `ki.js`, `ml.js`, `daten.js`, `unsup.js`, `sup.js`, `cnn.js`, `seq.js`, `llm.js`, `optimierung.js`, `deployment.js` and `ges.js`.

### Downloads (PDF and PowerPoint)

The overview page links PDF and PowerPoint versions of the slides for each chapter (`kapitelNN/downloads/`).
Regenerate them after changing the slides:

```bash
pip install playwright python-pptx && playwright install chromium   # once
cd kapitel07 && quarto render && cd ..                              # build slides
python tools/downloads.py kapitel07                                 # PDF + PPTX (DE/EN)
python tools/folienindex.py                                         # slide search index for the AI tutor
```

The PDF is printed from the HTML slides. Quarto generates the PowerPoint file from the same sources
(`kapitelNN-pptx.qmd`, template `tools/hsos-vorlage.pptx`, filter `tools/pptx.lua`): “📖 Learn more” and
sources go into the speaker notes, interactive elements are replaced by a link to the online slide.
Formulas are native PowerPoint equations (plain text in LibreOffice/Keynote).

## Found an error? Have an idea?

Every slide has a ✏️ button at the bottom left (bottom right in the study notes). It opens a pre-filled
[GitHub issue](https://github.com/sstiene/grundlagen_der_ki/issues/new/choose) – chapter, slide and link are filled in
automatically. You can write in German or English. Issues are public; you need a free GitHub account to submit one.
All feedback so far: [issues labelled `slide-feedback`](https://github.com/sstiene/grundlagen_der_ki/issues?q=is%3Aissue+label%3Aslide-feedback).

## Working with AI agents

Instructions for AI agents that continue working on the slides: [AGENTS.md](AGENTS.md).

## License

[![CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)

Texts and own figures: © 2026 Prof. Dr. Stefan Stiene, Hochschule Osnabrück, licensed under
[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
Excluded are quoted third-party content, bundled libraries (reveal.js, MathJax etc., each under its own license)
and the logo of Hochschule Osnabrück. Details: [LICENSE](LICENSE).

Suggested attribution: *“Grundlagen der Künstlichen Intelligenz” (Foundations of Artificial Intelligence) by
Prof. Dr. Stefan Stiene, Hochschule Osnabrück, https://github.com/sstiene/grundlagen_der_ki, CC BY 4.0.*
