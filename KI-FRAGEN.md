# 🤖 KI fragen – Anleitung für Studierende

*English version below.*

Auf jeder Folie öffnet der Knopf **„🤖 KI fragen“** (oder die Taste **K**) einen KI-Tutor. Er schickt automatisch den Kontext der aktuellen Folie mit: Kapitel, Lernziele, Text und Formeln der Folie, den Erklärtext aus „📖 Mehr dazu“ mit Quellen und den Zustand interaktiver Elemente. Die KI kennt also die Folie, ohne dass Sie etwas abtippen müssen.

Es gibt zwei Wege:

| | Weg A: ohne Einrichtung | Weg B: direkt im Panel |
|---|---|---|
| Was passiert | Prompt mit Folienkontext wird kopiert, der Web-Chat öffnet sich, Sie fügen mit Strg+V ein | Antwort erscheint direkt neben der Folie |
| Was Sie brauchen | ein Konto bei ChatGPT, Claude, Gemini oder den Hochschul-Login für GWDG Chat AI (kostenlose Konten und Abos funktionieren) | lokales Modell (Ollama, LM Studio) oder einen **API-Schlüssel** |
| Aufwand | keiner | einmalig 5–15 Minuten |

> **Wichtig:** Ein Abo wie ChatGPT Plus, Claude Pro oder Google AI Pro enthält **keinen** API-Schlüssel. Wer ein Abo hat, nutzt Weg A.

## Weg A – Prompt kopieren & Web-Chat öffnen

1. Panel öffnen (🤖 oder **K**), optional die Frage ins Textfeld schreiben.
2. Unten auf **ChatGPT**, **Claude**, **Gemini** oder **GWDG Chat AI** klicken.
3. Im neuen Tab mit **Strg+V** (Mac: **⌘+V**) einfügen, ggf. die Frage ergänzen, absenden.

**GWDG Chat AI** (https://chat-ai.academiccloud.de) ist für Hochschulangehörige kostenlos: Login mit dem Hochschul-Account über Academic Cloud bzw. den föderierten Login Ihrer Hochschule. Die offenen Modelle laufen bei der GWDG in Göttingen.

## Weg B – Direktverbindung einrichten

Im Panel auf **⚙ Verbindung einrichten** klicken, Anbieter wählen und der Anleitung im Panel folgen. Danach **🔌 Verbindung testen & Modelle laden**, Modell wählen, **Speichern**.

| Anbieter | Kosten | Was Sie brauchen | Server-Adresse |
|---|---|---|---|
| **Ollama** (lokal) | kostenlos | Ollama + Modell, `OLLAMA_ORIGINS=*` | `http://localhost:11434/v1` |
| **LM Studio** (lokal) | kostenlos | LM Studio, Server mit „Enable CORS“ | `http://localhost:1234/v1` |
| **GWDG SAIA** | kostenlos (Hochschule) | API-Schlüssel nach [KISSKI-Anleitung](https://kisski.gwdg.de/services/infrastructure/software/apikeys/) | `https://chat-ai.academiccloud.de/v1` |
| **Google Gemini** | kostenloser Tarif | API-Schlüssel aus Google AI Studio | `https://generativelanguage.googleapis.com/v1beta/openai` |
| **Anthropic Claude** | Prepaid | API-Schlüssel aus der Claude Console | `https://api.anthropic.com/v1` |
| **OpenAI** | Prepaid | API-Schlüssel von platform.openai.com | `https://api.openai.com/v1` |

### Ollama (lokal, kostenlos, offline)
1. Installieren: https://ollama.com/download
2. Modell laden: `ollama pull gpt-oss:20b` (ab ca. 16 GB RAM); kleinere Laptops: `ollama pull qwen3:4b` oder `ollama pull llama3.2:3b`.
3. Browser-Zugriff erlauben (Ollama vorher beenden, danach neu starten):
   - **Windows:** Umgebungsvariable `OLLAMA_ORIGINS` = `*` anlegen (Startmenü → „Umgebungsvariablen für dieses Konto bearbeiten“, oder `setx OLLAMA_ORIGINS "*"`).
   - **macOS:** `launchctl setenv OLLAMA_ORIGINS "*"`
   - **Linux:** `OLLAMA_ORIGINS=* ollama serve`
4. Im Panel „Ollama“ wählen, testen, speichern. Fragt der Browser nach Zugriff auf das lokale Netzwerk: zulassen.

### LM Studio (lokal, kostenlos)
https://lmstudio.ai installieren, Modell herunterladen, unter *Developer* den Server starten und *Enable CORS* einschalten. Im Panel „LM Studio“ wählen, testen, speichern.

### GWDG SAIA (kostenlos für Hochschulen)
1. Schlüssel beantragen nach der Anleitung der GWDG: https://kisski.gwdg.de/services/infrastructure/software/apikeys/ (English: https://kisski.gwdg.de/en/services/infrastructure/software/apikeys/) – mit Ihrem Hochschul-Account (Academic ID / Academic Cloud).
2. Den Schlüssel nicht weitergeben. Die internen, offenen Modelle sind im Rahmen der Basis-Kontingente kostenlos.
3. Im Panel „GWDG“ wählen, Schlüssel eintragen, testen. Modelle z. B. `meta-llama-3.1-8b-instruct` (schnell), `openai-gpt-oss-120b` (gründlich).

Doku: https://docs.hpc.gwdg.de/services/ai-services/saia/index.html. Falls der Dienst keine Aufrufe direkt aus dem Browser zulässt, meldet der Test „Server nicht erreichbar“. Dann Weg A mit „GWDG Chat AI“ nutzen.

### Google Gemini (kostenloser Tarif)
1. https://aistudio.google.com/apikey → *API-Schlüssel erstellen*.
2. Im Panel „Google Gemini“ wählen, Schlüssel eintragen, testen, ein *flash*-Modell wählen.

Im kostenlosen Tarif darf Google Eingaben zur Produktverbesserung nutzen. Geben Sie keine persönlichen Daten ein.

### Anthropic Claude (kostenpflichtig)
1. https://console.anthropic.com → Konto anlegen, unter *Billing* Guthaben aufladen (ab 5 USD), Ausgabelimit setzen.
2. *API Keys* → *Create Key*.
3. Im Panel „Anthropic Claude“ wählen, Schlüssel eintragen, testen, *Haiku* (günstig) oder *Sonnet* wählen.

### OpenAI (kostenpflichtig)
1. https://platform.openai.com → *Billing*: Guthaben aufladen, Limit setzen → *API keys* → *Create new secret key*.
2. Im Panel „OpenAI“ wählen, Schlüssel eintragen, testen, ein *mini*-Modell wählen.

Lehnt der Server Aufrufe direkt aus dem Browser ab, Weg A mit „ChatGPT“ nutzen.

### Sicherheit & Datenschutz
- API-Schlüssel werden **nur im eigenen Browser** gespeichert (localStorage) und direkt an den gewählten Anbieter gesendet, nie an die Hochschule oder an GitHub. Auf gemeinsam genutzten Rechnern nicht speichern; „Schlüssel löschen“ entfernt ihn wieder.
- Mitgeschickt werden nur der Folieninhalt und Ihre Frage. Geben Sie keine persönlichen Daten ein.
- KI kann Fehler machen. Prüfen Sie Antworten mit der Folie und den Quellen.

### Fehlerhilfe
| Meldung | Ursache / Lösung |
|---|---|
| Server nicht erreichbar | Lokaler Server läuft nicht, `OLLAMA_ORIGINS` bzw. „Enable CORS“ fehlt, oder der Anbieter erlaubt keine Browser-Aufrufe (dann Weg A) |
| HTTP 401 / 403 | Schlüssel falsch, abgelaufen oder ohne Guthaben |
| HTTP 400 / 404 | Modellname oder Adresse falsch. „Verbindung testen“ zeigt die verfügbaren Modelle |
| HTTP 429 | Anfragelimit oder Kontingent erreicht, kurz warten |

---

# 🤖 Ask AI – guide for students

On every slide, the **“🤖 Ask AI”** button (or key **K**) opens an AI tutor. It automatically sends the context of the current slide: chapter, learning objectives, slide text and formulas, the “📖 More” explanation with sources, and the state of interactive elements.

**Route A – no setup:** click **ChatGPT**, **Claude**, **Gemini** or **GWDG Chat AI** at the bottom of the panel. The prompt is copied and the web chat opens. Paste with Ctrl+V (Mac: ⌘+V) and send. This works with free accounts and subscriptions. Subscriptions such as ChatGPT Plus, Claude Pro or Google AI Pro do **not** include an API key. GWDG Chat AI is free for members of German universities (Academic Cloud login).

**Route B – direct connection:** click **⚙ Set up connection** in the panel, choose a provider and follow the step-by-step guide shown there. Then **🔌 Test connection & load models**, choose a model and **Save**. The providers are the same as in the German table above:

- Ollama or LM Studio: local and free.
- GWDG SAIA: free API key, see the [KISSKI guide](https://kisski.gwdg.de/en/services/infrastructure/software/apikeys/).
- Google Gemini: free-tier key from AI Studio.
- Anthropic Claude and OpenAI: prepaid API keys.

Keys are stored only in your browser and sent directly to the provider. Only the slide content and your question are sent. AI can make mistakes, so check the answers against the slide and the sources.
