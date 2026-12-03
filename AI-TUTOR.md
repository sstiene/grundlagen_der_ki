# 🤖 Ask AI – guide for students

On every slide, the **“🤖 Ask AI”** button (German slides: „🤖 KI fragen“) or the key **K** opens an AI tutor.
It automatically sends the context of the current slide: chapter, learning objectives, slide text and formulas,
the “📖 Learn more” explanation with its sources, and the state of interactive elements. The AI therefore knows the slide
without you having to type anything.

There are two routes:

| | Route A: no setup | Route B: directly in the panel |
|---|---|---|
| What happens | The prompt with the slide context is copied, the web chat opens, you paste it with Ctrl+V | The answer appears right next to the slide |
| What you need | An account with ChatGPT, Claude or Gemini, or your university login for GWDG Chat AI (free accounts and subscriptions both work) | A local model (Ollama, LM Studio) or an **API key** |
| Effort | none | 5–15 minutes, once |

> **Important:** A subscription such as ChatGPT Plus, Claude Pro or Google AI Pro does **not** include an API key. If you have a subscription, use Route A.

## Navigating and voice

On the **home page** of the course, **🤖 Start AI tutor** opens the tutor for the whole lecture: it knows all chapters and
sections, answers overview questions and takes you to the matching slide. Learning sessions are loaded there as well
(**📂 Load learning session**).

The tutor can also move through the course for you:

- **“Show me the slide on …”** (German: „Zeig mir die Folie zu …“) searches all chapters. Without a direct connection
  (Route B) a keyword search over the slide titles and texts is used: a clear hit in the current chapter is shown
  directly, otherwise a list of matching slides appears. With a direct connection the AI receives the best search hits and
  chooses the slide; the page jumps there, and a **↩ back** button returns you to where you were. Slides in other chapters
  appear as a button – one click opens the chapter at that slide.
- **“next slide”** / **“previous slide”** (German: „nächste Folie“ / „vorige Folie“) work without any AI.
- **🎤 Voice input:** click the microphone, speak your question, it is sent automatically when you stop speaking.
  Speech recognition is done by your browser (Chrome, Edge, Safari; not Firefox). Chrome and Edge send the recording to
  Google or Microsoft servers for this, Safari possibly to Apple – not to the university. The panel shows this note before
  the first use. Alternatively, use your operating system's dictation in the input field.
- **🔊 Read aloud:** reads the answers aloud with your system's voices (runs locally in the browser). Click again to switch off.

Route A (copy the prompt) cannot control the slides, because the answer is given in another tab.

## Route A – copy the prompt and open the web chat

1. Open the panel (🤖 or **K**) and optionally type your question.
2. Click **ChatGPT**, **Claude**, **Gemini** or **GWDG Chat AI** at the bottom.
3. In the new tab, paste with **Ctrl+V** (Mac: **⌘+V**), add your question if needed, and send.

**GWDG Chat AI** (https://chat-ai.academiccloud.de) is free for members of German universities: log in with your
university account via Academic Cloud or your university's federated login. The open models run at GWDG in Göttingen.

## Route B – set up a direct connection

In the panel, click **⚙ Set up connection**, choose a provider and follow the guide shown in the panel. Then click
**🔌 Test connection & load models**, choose a model and **Save**.

| Provider | Cost | What you need | Server address |
|---|---|---|---|
| **Ollama** (local) | free | Ollama + a model, `OLLAMA_ORIGINS=*` | `http://localhost:11434/v1` |
| **LM Studio** (local) | free | LM Studio, server with “Enable CORS” | `http://localhost:1234/v1` |
| **GWDG SAIA** | free (universities) | API key following the [KISSKI guide](https://kisski.gwdg.de/en/services/infrastructure/software/apikeys/) | `https://chat-ai.academiccloud.de/v1` |
| **Google Gemini** | free tier | API key from Google AI Studio | `https://generativelanguage.googleapis.com/v1beta/openai` |
| **Anthropic Claude** | prepaid | API key from the Claude Console | `https://api.anthropic.com/v1` |
| **OpenAI** | prepaid | API key from platform.openai.com | `https://api.openai.com/v1` |

### Ollama (local, free, offline)
1. Install: https://ollama.com/download
2. Download a model: `ollama pull gpt-oss:20b` (about 16 GB RAM or more); on smaller laptops `ollama pull qwen3:4b` or `ollama pull llama3.2:3b`.
3. Allow browser access (quit Ollama first, then restart it):
   - **Windows:** create the environment variable `OLLAMA_ORIGINS` = `*` (Start menu → “Edit environment variables for your account”, or `setx OLLAMA_ORIGINS "*"`).
   - **macOS:** `launchctl setenv OLLAMA_ORIGINS "*"`
   - **Linux:** `OLLAMA_ORIGINS=* ollama serve`
4. Choose “Ollama” in the panel, test, save. If the browser asks for access to the local network, allow it.

### LM Studio (local, free)
Install https://lmstudio.ai, download a model, start the server under *Developer* and switch on *Enable CORS*.
Choose “LM Studio” in the panel, test, save.

### GWDG SAIA (free for universities)
1. Request a key following the GWDG guide: https://kisski.gwdg.de/en/services/infrastructure/software/apikeys/ – with your university account (Academic ID / Academic Cloud).
2. Do not share the key. The internal open models are free within the basic quotas.
3. Choose “GWDG” in the panel, enter the key, test. Models e.g. `meta-llama-3.1-8b-instruct` (fast), `openai-gpt-oss-120b` (thorough).

Documentation: https://docs.hpc.gwdg.de/services/ai-services/saia/index.html. If the service does not accept calls
directly from the browser, the test reports “server cannot be reached”. Then use Route A with “GWDG Chat AI”.

### Google Gemini (free tier)
1. https://aistudio.google.com/apikey → *Create API key*.
2. Choose “Google Gemini” in the panel, enter the key, test, choose a *flash* model.

On the free tier, Google may use your input to improve its products. Do not enter personal data.

### Anthropic Claude (paid)
1. https://console.anthropic.com → create an account, add credit under *Billing* (from USD 5), set a spending limit.
2. *API Keys* → *Create Key*.
3. Choose “Anthropic Claude” in the panel, enter the key, test, choose *Haiku* (cheap) or *Sonnet*.

### OpenAI (paid)
1. https://platform.openai.com → *Billing*: add credit, set a limit → *API keys* → *Create new secret key*.
2. Choose “OpenAI” in the panel, enter the key, test, choose a *mini* model.

If the server refuses calls directly from the browser, use Route A with “ChatGPT”.

### Security and privacy
- API keys are stored **only in your own browser** (localStorage) and sent directly to the chosen provider – never to the university or to GitHub. Do not save keys on shared computers; “Delete key” removes it again.
- Only the slide content and your question are sent. Do not enter personal data.
- AI can make mistakes. Check answers against the slide and the sources.

### Troubleshooting
| Message | Cause / solution |
|---|---|
| Server cannot be reached | The local server is not running, `OLLAMA_ORIGINS` or “Enable CORS” is missing, or the provider does not allow browser calls (then use Route A) |
| HTTP 401 / 403 | Key wrong, expired or without credit |
| HTTP 400 / 404 | Model name or address wrong. “Test connection” shows the available models |
| HTTP 429 | Rate limit or quota reached – wait a moment |
