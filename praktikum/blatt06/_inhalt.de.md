Coding Agents lesen Code, bearbeiten Dateien und führen Befehle aus. In diesem Praktikum läuft das Sprachmodell dahinter lokal: LM Studio stellt es auf den Ubuntu-Rechnern im PC-Pool bereit (Aufgabe 1). Mit dem Coding Agent OpenCode lösen Sie anschließend dieselbe Programmieraufgabe auf zwei Arten und vergleichen Ergebnis, Aufwand und Tokenverbrauch: In Variante A prüfen Sie jedes Zwischenergebnis selbst, in Variante B übernimmt ein Reviewer-Agent diese Rolle (Abbildung 1).

![Abbildung 1: Ablauf des Praktikums. Beide Varianten starten mit demselben Plan in einer eigenen Kopie des Projektordners. Grün: Sie, blau: Agenten, grau: Dateien.](ablauf1.svg){.ablauf width="100%"}

**Lernziele:**

-   ein lokales Sprachmodell mit LM Studio bereitstellen und an einen Coding Agent anbinden
-   eine größere Programmieraufgabe von einem Coding Agent planen lassen und den Plan bewerten
-   eigene Agenten mit eingeschränkten Rechten definieren und zu einer Agent Loop verbinden
-   Ergebnis, Aufwand und Tokenverbrauch von Agent Prompting und Agent Loop vergleichen

**Vorbereitung:** Laden Sie sich das Aufgabenblatt 06 herunter. Legen Sie in Ihrem lokalen Arbeitsverzeichnis einen Ordner mit dem Namen *06_HSbenutzername1_HSbenutzername2* an. Dort legen Sie eine Kopie des Aufgabenblattes ab. Laden Sie außerdem die Vorlage *b06_vorlage.zip* herunter. Arbeiten Sie an einem Ubuntu-Rechner im PC-Pool; dort sind LM Studio und die Sprachmodelle bereits installiert.

::: {.callout-note title="Vorwort"}

Die Aufgaben sind für zwei Wochen konzipiert. Nutzen Sie die Zeit im Praktikum, um Fragen zu stellen, so dass Sie in der Lage sind, die Aufgaben selbstständig umzusetzen. Den Programmcode schreibt hier der Agent; bewertet wird, wie gut Sie ihn anleiten, seine Ergebnisse prüfen und die Varianten vergleichen.

:::

## Aufgabe 1: Lokale Sprachmodelle mit LM Studio

Auf den Ubuntu-Rechnern im PC-Pool ist LM Studio mit mehreren Sprachmodellen installiert. LM Studio lädt ein Modell in den Grafikspeicher und stellt es unter `http://127.0.0.1:1234/v1` über eine OpenAI-kompatible Schnittstelle bereit, die auch OpenCode nutzt. Prompts und Code verlassen den Rechner dabei nicht, und es fallen weder Kosten noch Kontingente an. Dafür bestimmt die Hardware, wie groß das Modell und seine Kontextlänge sein können und wie schnell es antwortet. Die Kontextlänge ist die Zahl der Tokens, die das Modell auf einmal verarbeiten kann, Eingabe und Antwort zusammen.

[Aufgabe 1.1]{.aufgabe-nr} Starten Sie LM Studio einmal über das Anwendungsmenü und öffnen Sie ein Terminal. Lassen Sie sich die installierten Modelle anzeigen und schätzen Sie den Speicherbedarf des Modells `qwen/qwen3-coder-30b` für zwei Kontextlängen ab. Laden Sie es dann mit der größeren und starten Sie den Server. Welche Modelle sind installiert (Name, Parameterzahl, Größe)? Um wie viel wächst der geschätzte Speicherbedarf mit der Kontextlänge, und was muss das Modell für jedes Token im Kontext speichern?

```bash
lms ls
lms load --estimate-only qwen/qwen3-coder-30b --context-length 4096
lms load --estimate-only qwen/qwen3-coder-30b --context-length 32768
lms load qwen/qwen3-coder-30b --context-length 32768
lms server start
curl http://127.0.0.1:1234/v1/models
```

Findet das Terminal den Befehl `lms` nicht, rufen Sie ihn als `~/.lmstudio/bin/lms` auf. Alle Schritte gelingen auch in der Oberfläche von LM Studio; die Befehle machen die Einstellungen aber nachvollziehbar und wiederholbar.

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 1.2]{.aufgabe-nr} Schicken Sie dem Modell eine erste Anfrage direkt über die Schnittstelle. Wie viele Prompt- und Completion-Tokens meldet der Server im Feld `usage`, wie lange dauert die Antwort, und wie viele Tokens pro Sekunde erzeugt das Modell damit ungefähr?

```
time curl -s http://127.0.0.1:1234/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model": "qwen/qwen3-coder-30b",
       "messages": [{"role": "user", "content":
         "Schreibe eine Python-Funktion, die Fahrenheit in Celsius umrechnet."}]}' \
  | python3 -m json.tool
```

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-note title="Vor jedem Start von OpenCode"}

LM Studio muss laufen und das Modell mit der vollen Kontextlänge geladen sein. Laden Sie es deshalb zu Beginn jeder Sitzung, etwa nach einer neuen Anmeldung, ausdrücklich mit den folgenden Befehlen. Lädt LM Studio ein Modell erst auf eine Anfrage hin selbst, wählt es eine voreingestellte Kontextlänge, die für OpenCode oft zu klein ist.

```bash
lms unload --all
lms load qwen/qwen3-coder-30b --context-length 32768
lms server start
```

:::

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   LM Studio im Terminal (`lms`): <https://lmstudio.ai/docs/cli>
-   OpenAI-kompatible Schnittstelle: <https://lmstudio.ai/docs/developer/openai-compat>

:::

## Aufgabe 2: Einrichten von OpenCode

OpenCode ist ein quelloffener Coding Agent für das Terminal. OpenCode führt Befehle mit Ihren Rechten aus: Starten Sie es nur im Projektordner und prüfen Sie jede Freigabeanfrage.

[Aufgabe 2.1]{.aufgabe-nr} Installieren Sie OpenCode, legen Sie die Python-Umgebung außerhalb des Projektordners an und binden Sie das lokale Modell aus Aufgabe 1 an. Starten Sie OpenCode dann im Ordner *b06_vorlage*. Welche Version und welches Modell (Befehl `/models`) nutzen Sie?

```bash
wget https://github.com/anomalyco/opencode/releases/download/v1.18.33/opencode-linux-x64.tar.gz
tar -xzf opencode-linux-x64.tar.gz -C .
chmod +x opencode

python3 -m venv blatt06_venv && source blatt06_venv/bin/activate
pip install -r requirements.txt
```

Die Anbindung an LM Studio steht in der globalen Konfiguration von OpenCode. Der folgende Befehl legt sie an; eine vorhandene Datei wird dabei überschrieben.

```
mkdir -p ~/.config/opencode
cat > ~/.config/opencode/opencode.json << 'EOF'
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "lmstudio": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "LM Studio (PC-Pool)",
      "options": { "baseURL": "http://127.0.0.1:1234/v1", "includeUsage": true },
      "models": {
        "qwen/qwen3-coder-30b": {
          "limit": { "context": 32768, "output": 8192 }
        }
      }
    }
  },
  "model": "lmstudio/qwen/qwen3-coder-30b",
  "small_model": "lmstudio/qwen/qwen3-coder-30b"
}
EOF
```

Die Modellkennung muss genau der Kennung entsprechen, die `/v1/models` in Aufgabe 1.1 meldet. Mit `limit.context` kennt OpenCode die geladene Kontextlänge und fasst lange Sitzungen rechtzeitig zusammen. Durch `small_model` entstehen auch die Sitzungstitel lokal statt über den Clouddienst OpenCode Zen, und `includeUsage` lässt LM Studio die Tokenzahlen melden, die `opencode stats` auswertet. Außerhalb des PC-Pools können Sie OpenCode stattdessen über die SAIA-API mit den GWDG-Modellen verbinden (siehe Links).

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 2.2]{.aufgabe-nr} Messen Sie in einem zweiten Terminal, was eine erste Nachricht wie „Hallo“ in OpenCode kostet, und beobachten Sie dabei, was beim Modell ankommt. Beginnen Sie danach mit `/new` eine neue Sitzung. Wie viele Input-Tokens verbraucht diese eine Nachricht, woraus besteht die Eingabe an das Modell, und warum ist sie so viel länger als in Aufgabe 1.2?

```bash
opencode stats                  # Stand vorher
lms log stream --filter input   # laufen lassen, in OpenCode "Hallo" senden, dann Strg+C
opencode stats                  # Stand nachher
```

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   OpenCode-Dokumentation (1.x): <https://opencode.ai/docs/>
-   OpenCode mit LM Studio: <https://opencode.ai/docs/providers/#lm-studio>
-   OpenCode-Agenten und ihre Rechte (Aufgabe 5): <https://opencode.ai/docs/agents/>
-   SAIA-API und Kontingente: <https://docs.hpc.gwdg.de/services/ai-services/saia/index.html>
-   API-Schlüssel beantragen: <https://kisski.gwdg.de/en/leistungen/2-02-llm-service>
-   OpenCode mit GWDG-Modellen: <https://docs.hpc.gwdg.de/services/ai-services/coco-ai/agentic_coding/index.html>

:::

## Aufgabe 3: Eine größere Programmieraufgabe planen lassen

*TASK.md* beschreibt das Paket `wetterpipeline`: Rohdaten von vier Wetterstationen einlesen, bereinigen, Ausreißer mit einem Isolation Forest markieren und einen Bericht erzeugen. Die sichtbaren Tests in *tests/* prüfen nur einen Teil davon. Mit der Tab-Taste wechseln Sie zwischen den Agenten *Plan* (analysiert, ändert nichts ungefragt) und *Build* (setzt um).

[Aufgabe 3.1]{.aufgabe-nr} Lassen Sie den Plan-Agenten einen Umsetzungsplan für *TASK.md* erstellen (Arbeitspakete, Abhängigkeiten, Reihenfolge, Teststrategie) und speichern Sie ihn als *PLAN.md*, falls nötig nach einem Wechsel zum Build-Agenten. Bewerten Sie den Plan: Passt die Reihenfolge zu den Abhängigkeiten, und welche Anforderungen fehlen? Ergänzen Sie *PLAN.md* bei Bedarf von Hand.

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 3.2]{.aufgabe-nr} Beenden Sie OpenCode und legen Sie zwei Kopien des Projektordners an, damit beide Varianten mit demselben Plan starten (Abbildung 1).

```bash
cd .. && cp -r b06_vorlage variante_a && cp -r b06_vorlage variante_b
```

::: {.callout-note title="Messprotokoll für Aufgabe 4 und 5"}

Führen Sie wie in Aufgabe 2.2 direkt vor dem ersten und nach dem letzten Prompt `opencode stats` aus; die Differenz der Input- und Output-Tokens ist der Verbrauch einschließlich aller Subagents. Nutzen Sie OpenCode dazwischen für nichts anderes. Notieren Sie außerdem Ihre Prompts einschließlich Freigaben, Ihre aktive Zeit, die Laufzeit und das Ergebnis von `python -m pytest -q`. Verwenden Sie in beiden Varianten dasselbe Modell mit derselben Kontextlänge.

:::

## Aufgabe 4: Variante A: Agent Prompting

In der klassischen Arbeitsweise sind Sie selbst der Reviewer: Sie geben einen Auftrag, der Build-Agent setzt um, Sie prüfen das Ergebnis und formulieren den nächsten Auftrag (Abbildung 2, links).

![Abbildung 2: Links: In Variante A prüfen Sie jedes Ergebnis selbst. Rechts: In Variante B startet der Orchestrator in jeder Runde Coder und Reviewer; der Reviewer schreibt sein Urteil nach *reviews/runde-n.md*. Die Loop endet bei `APPROVED` oder nach Runde 4.](ablauf2.svg){.ablauf width="100%"}

[Aufgabe 4.1]{.aufgabe-nr} Starten Sie OpenCode im Ordner *variante_a* und lassen Sie den Build-Agenten *TASK.md* gemäß *PLAN.md* umsetzen. Prüfen Sie nach jeder Antwort selbst, etwa mit `python -m pytest -q`, einem Programmlauf und einem Blick in die Ausgaben, und formulieren Sie konkrete Folgeaufträge, bis Sie mit dem Ergebnis zufrieden sind, höchstens jedoch 60 Minuten aktive Zeit. Wo mussten Sie eingreifen, und welche Fehler hätten Sie ohne eigene Prüfung übersehen?

[✍ Antwort im PDF-Formular]{.antwort}

## Aufgabe 5: Variante B: Agent Loop mit Coder und Reviewer

In der Agent Loop übernimmt ein Reviewer-Agent Ihre Prüferrolle (Muster *Evaluator-Optimizer*): Der Orchestrator startet abwechselnd *coder* und *reviewer* (Abbildung 2, rechts). Subagents beginnen mit frischem Kontext; alles Nötige muss im Auftrag oder in Dateien stehen, etwa in *PLAN.md* und den Review-Dateien. Jeder Agent ist eine Markdown-Datei in *.opencode/agents/* mit einem Kopfteil (Beschreibung, Modus, Rechte; die letzte passende Regel gewinnt) und dem Systemprompt.

[Aufgabe 5.1]{.aufgabe-nr} Vervollständigen Sie im Ordner *variante_b* die mit `TODO` markierten Stellen in *orchestrator.md*, *coder.md* und *reviewer.md*. Der Orchestrator darf nur die beiden Subagents starten, der Reviewer nur in *reviews/* schreiben, und der Coder darf weder Tests noch Daten noch *TASK.md* ändern.

[Aufgabe 5.2]{.aufgabe-nr} Starten Sie OpenCode in *variante_b*, wechseln Sie mit der Tab-Taste zum Orchestrator und starten Sie die Loop mit dem folgenden Auftrag. Greifen Sie nur ein, wenn OpenCode eine Freigabe verlangt; die Kind-Sitzungen der Subagents erreichen Sie mit `<Leader>+Pfeil nach unten`. Wie viele Runden wurden benötigt, was hat der Reviewer bemängelt, und stimmen Sie seinem Urteil zu?

```
Setze TASK.md gemäß PLAN.md um. Arbeite in Runden aus coder und reviewer,
bis der Reviewer APPROVED meldet, höchstens 4 Runden.
```

[✍ Antwort im PDF-Formular]{.antwort}

## Aufgabe 6: Vergleich der Varianten

Sprachmodelle antworten nicht deterministisch, ein Durchlauf ist also nur eine Stichprobe. Die Lehrenden prüfen nach der Abgabe beide Ordner mit verdeckten Abnahmetests und werten die Messwerte aller Tandems gemeinsam aus.

[Aufgabe 6.1]{.aufgabe-nr} Tragen Sie Ihre Messwerte ein, bitte nur Zahlen (Tokens ohne Tausenderpunkte, Tests als „bestanden/gesamt“).

| **Messgröße**                      | **Variante A** | **Variante B** |
|:-----------------------------------|:--------------:|:--------------:|
| Input-Tokens                       |       ✍        |       ✍        |
| Output-Tokens                      |       ✍        |       ✍        |
| Prompts (inkl. Freigaben)          |       ✍        |       ✍        |
| Aktive Zeit (Minuten)              |       ✍        |       ✍        |
| Laufzeit (Minuten)                 |       ✍        |       ✍        |
| Sichtbare Tests (bestanden/gesamt) |       ✍        |       ✍        |
| Eigene Note (1 bis 5)              |       ✍        |       ✍        |

[Aufgabe 6.2]{.aufgabe-nr} Vergleichen Sie die Varianten: Wo unterscheiden sie sich deutlich, und warum? Ab wie vielen ähnlichen Aufgaben würde sich der Aufwand für die Agentendateien lohnen? Was prüfen Sie, bevor Sie von einem Agenten erzeugten Code übernehmen?

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-important title="Abgabe"}

Für die Abgabe komprimieren Sie die Ordner *variante_a* und *variante_b* (jeweils ohne den Ordner *ausgabe*) sowie das ausgefüllte Übungsblatt 06 in ein **.zip**-Archiv (nur ZIP, keine anderen Archiv-Formate!) mit dem Namen *06_HSbenutzername1_HSbenutzername2.zip*. Dieses Archiv laden Sie dann im Abgabebereich der Veranstaltung *Grundlagen der Künstlichen Intelligenz* im Learning Management System ILIAS hoch.

:::
