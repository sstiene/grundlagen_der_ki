/* Lernpfad-Module (Aufgabenblatt 6). Format: LP.modul({...}) mit striktem JSON (geprüft von tools/lernpfad_hash.py --pruefen).
 * Texte als [de, en]. Schritt-Typen: info, zahl (nachkomma), text, wahl (optionen), reflexion (pruefpunkte).
 * "ok" enthält nur Prüfsummen der richtigen Antworten – neue mit tools/lernpfad_hash.py erzeugen. Keine Lösungen im Klartext eintragen.
 */

LP.modul({
 "id": "lokale-llms",
 "blatt": 6,
 "icon": "💻",
 "titel": [
  "Lokale Sprachmodelle",
  "Local language models"
 ],
 "kurz": [
  "Ein Sprachmodell lokal bereitstellen und Tokens, Kontext und Geschwindigkeit verstehen.",
  "Serve a language model locally and understand tokens, context and speed."
 ],
 "dauer": 20,
 "kapitel": [
  10
 ],
 "lernziele": [
  [
   "Kontextlänge und Speicherbedarf zusammenbringen",
   "relate context length and memory"
  ],
  [
   "Tokenzahlen und Tokens pro Sekunde bestimmen",
   "determine token counts and tokens per second"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "LM Studio",
    "LM Studio"
   ],
   "text": [
    "LM Studio lädt ein Modell in den Grafikspeicher und stellt es über eine OpenAI-kompatible Schnittstelle bereit. Prompts und Code verlassen den Rechner nicht.",
    "LM Studio loads a model into graphics memory and serves it through an OpenAI-compatible interface. Prompts and code do not leave the computer."
   ],
   "code": "lms ls\nlms load --estimate-only MODELL --context-length 4096\nlms load MODELL --context-length 32768\nlms server start\ncurl http://127.0.0.1:1234/v1/models"
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Kontext kostet Speicher",
    "Context costs memory"
   ],
   "frage": [
    "Warum wächst der Speicherbedarf mit der Kontextlänge?",
    "Why does memory grow with the context length?"
   ],
   "optionen": [
    [
     "Weil das Modell für jedes Token im Kontext Zwischenergebnisse der Aufmerksamkeit speichert (KV-Cache).",
     "Because the model stores intermediate attention results for every token in the context (KV cache)."
    ],
    [
     "Weil die Modellgewichte mit der Kontextlänge wachsen.",
     "Because the model weights grow with the context length."
    ],
    [
     "Weil LM Studio Prompts auf der Festplatte speichert.",
     "Because LM Studio stores prompts on disk."
    ],
    [
     "Das stimmt nicht, der Bedarf ist konstant.",
     "That is not true, the demand is constant."
    ]
   ],
   "ok": [
    "1n3w9azu51d"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Tokens pro Sekunde",
    "Tokens per second"
   ],
   "frage": [
    "Der Server meldet 512 Completion-Tokens, die Antwort dauert 12,8 s. Wie viele Tokens pro Sekunde erzeugt das Modell?",
    "The server reports 512 completion tokens, the answer takes 12.8 s. How many tokens per second does the model generate?"
   ],
   "erklaerung": [
    "512 / 12,8 = 40 Tokens/s. Genau genommen enthält die Zeit auch das Einlesen des Prompts – die reine Erzeugung ist etwas schneller.",
    "512 / 12.8 = 40 tokens/s. Strictly speaking the time also includes reading the prompt – pure generation is a bit faster."
   ],
   "nachkomma": 0,
   "ok": [
    "1rxyn9pha5p",
    "n27nbk4pex",
    "oankoudw7j"
   ]
  },
  {
   "id": "s4",
   "typ": "reflexion",
   "titel": [
    "Ihre Messung",
    "Your measurement"
   ],
   "frage": [
    "Notieren Sie Ihre eigenen Werte aus Aufgabe 1: installierte Modelle, geschätzter Speicherbedarf für zwei Kontextlängen, Tokens und Dauer Ihrer ersten Anfrage.",
    "Record your own values from task 1: installed models, estimated memory for two context lengths, tokens and duration of your first request."
   ],
   "pruefpunkte": [
    [
     "Modellname, Parameterzahl, Größe",
     "model name, parameter count, size"
    ],
    [
     "Speicherbedarf bei 4096 und bei der großen Kontextlänge",
     "memory at 4096 and at the large context length"
    ],
    [
     "prompt_tokens, completion_tokens, Dauer, Tokens/s",
     "prompt_tokens, completion_tokens, duration, tokens/s"
    ]
   ]
  }
 ]
});

LP.modul({
 "id": "agent-kontext",
 "blatt": 6,
 "icon": "🧾",
 "titel": [
  "Was ein Agent dem Modell schickt",
  "What an agent sends to the model"
 ],
 "kurz": [
  "Warum schon ein „Hallo“ an einen Coding Agent Tausende Tokens kostet.",
  "Why even a “hello” to a coding agent costs thousands of tokens."
 ],
 "dauer": 15,
 "kapitel": [
  10
 ],
 "lernziele": [
  [
   "die Bestandteile des Kontexts eines Agenten benennen",
   "name the parts of an agent’s context"
  ],
  [
   "Tokenverbrauch aus Statistiken ablesen",
   "read token usage from statistics"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Verbrauch messen",
    "Measuring usage"
   ],
   "frage": [
    "<code>opencode stats</code> zeigt vorher 12 400 und nachher 23 950 Input-Tokens. Wie viele Input-Tokens hat die Nachricht „Hallo“ gekostet?",
    "<code>opencode stats</code> shows 12,400 input tokens before and 23,950 after. How many input tokens did the message “hello” cost?"
   ],
   "nachkomma": 0,
   "ok": [
    "16f9ej4gixz"
   ]
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Woher kommen die Tokens?",
    "Where do the tokens come from?"
   ],
   "frage": [
    "Woraus besteht der Großteil dieser Eingabe?",
    "What makes up most of this input?"
   ],
   "erklaerung": [
    "Jede Anfrage schickt diesen festen Teil erneut mit. Deshalb lohnt es sich, Kontext knapp zu halten, und deshalb füllt sich ein kleiner Kontext schnell.",
    "Every request sends this fixed part again. That is why it pays to keep the context lean, and why a small context fills up quickly."
   ],
   "optionen": [
    [
     "aus dem Wort „Hallo“",
     "the word “hello”"
    ],
    [
     "aus Systemprompt, Beschreibungen aller Werkzeuge und Projektanweisungen wie AGENTS.md",
     "the system prompt, descriptions of all tools and project instructions such as AGENTS.md"
    ],
    [
     "aus der Antwort des Modells",
     "the model’s answer"
    ],
    [
     "aus dem Quellcode aller Dateien im Ordner",
     "the source code of all files in the folder"
    ]
   ],
   "ok": [
    "2c3j6uvn92t"
   ]
  },
  {
   "id": "s3",
   "typ": "wahl",
   "titel": [
    "Neue Sitzung",
    "New session"
   ],
   "frage": [
    "Wozu beginnt man mit <code>/new</code> eine neue Sitzung?",
    "Why start a new session with <code>/new</code>?"
   ],
   "optionen": [
    [
     "Damit der bisherige Verlauf nicht mehr bei jeder Anfrage mitgeschickt wird.",
     "So that the previous history is no longer sent with every request."
    ],
    [
     "Damit das Modell neu trainiert wird.",
     "So that the model is retrained."
    ],
    [
     "Weil OpenCode sonst abstürzt.",
     "Because OpenCode crashes otherwise."
    ],
    [
     "Um die Datei AGENTS.md zu löschen.",
     "To delete the file AGENTS.md."
    ]
   ],
   "ok": [
    "p0bmh0vhik"
   ]
  }
 ]
});

LP.modul({
 "id": "plan-agent",
 "blatt": 6,
 "icon": "🗒️",
 "titel": [
  "Einen Plan bewerten",
  "Evaluating a plan"
 ],
 "kurz": [
  "Eine größere Aufgabe vom Plan-Agenten zerlegen lassen und den Plan prüfen.",
  "Let the plan agent break down a larger task and check the plan."
 ],
 "dauer": 20,
 "kapitel": [
  10
 ],
 "lernziele": [
  [
   "Abhängigkeiten zwischen Arbeitspaketen erkennen",
   "recognise dependencies between work packages"
  ],
  [
   "einen Plan gegen die Spezifikation prüfen",
   "check a plan against the specification"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "wahl",
   "titel": [
    "Reihenfolge",
    "Order"
   ],
   "frage": [
    "Das Paket <code>wetterpipeline</code> soll einlesen, bereinigen, Ausreißer markieren und einen Bericht schreiben. Welche Reihenfolge der Arbeitspakete ist sinnvoll?",
    "The package <code>wetterpipeline</code> is to read, clean, flag outliers and write a report. Which order of work packages makes sense?"
   ],
   "optionen": [
    [
     "Bericht → Ausreißer → Bereinigen → Einlesen",
     "report → outliers → cleaning → reading"
    ],
    [
     "Einlesen → Bereinigen → Ausreißer → Bericht, dazu früh die Kommandozeile und Tests je Paket",
     "reading → cleaning → outliers → report, plus the command line early and tests per package"
    ],
    [
     "alles gleichzeitig in einer Datei",
     "everything at once in one file"
    ],
    [
     "zuerst die verdeckten Tests",
     "the hidden tests first"
    ]
   ],
   "ok": [
    "27r3bdlt1j2"
   ]
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Spezifikation",
    "Specification"
   ],
   "frage": [
    "Die sichtbaren Tests laufen alle durch. Was bedeutet das?",
    "All visible tests pass. What does that mean?"
   ],
   "optionen": [
    [
     "Die Aufgabe ist vollständig gelöst.",
     "The task is completely solved."
    ],
    [
     "Nur der geprüfte Teil stimmt; TASK.md enthält weitere Anforderungen, die verdeckt geprüft werden.",
     "Only the tested part is right; TASK.md contains further requirements that are checked in hidden tests."
    ],
    [
     "Man kann TASK.md jetzt ignorieren.",
     "TASK.md can now be ignored."
    ],
    [
     "Die Tests sind fehlerhaft.",
     "The tests are faulty."
    ]
   ],
   "ok": [
    "11tdg08iz7e"
   ]
  },
  {
   "id": "s3",
   "typ": "reflexion",
   "titel": [
    "Ihr Plan",
    "Your plan"
   ],
   "frage": [
    "Bewerten Sie den Plan Ihres Plan-Agenten: Passt die Reihenfolge zu den Abhängigkeiten, und welche Anforderungen aus TASK.md fehlen?",
    "Evaluate your plan agent’s plan: does the order match the dependencies, and which requirements from TASK.md are missing?"
   ],
   "pruefpunkte": [
    [
     "jede Anforderung aus TASK.md einem Arbeitspaket zuordnen",
     "map every requirement from TASK.md to a work package"
    ],
    [
     "Bereinigungsschritte in der vorgeschriebenen Reihenfolge?",
     "cleaning steps in the prescribed order?"
    ],
    [
     "Teststrategie über die sichtbaren Tests hinaus",
     "test strategy beyond the visible tests"
    ],
    [
     "Was haben Sie von Hand ergänzt – und warum?",
     "what did you add by hand – and why?"
    ]
   ]
  }
 ]
});

LP.modul({
 "id": "agent-rechte",
 "blatt": 6,
 "icon": "🔐",
 "titel": [
  "Rechte von Agenten",
  "Permissions of agents"
 ],
 "kurz": [
  "Regeln für Agenten lesen: Was darf der Coder, was nicht?",
  "Read rules for agents: what may the coder do, what not?"
 ],
 "dauer": 15,
 "kapitel": [
  10
 ],
 "lernziele": [
  [
   "Berechtigungsregeln auswerten („die letzte passende Regel gewinnt“)",
   "evaluate permission rules (“the last matching rule wins”)"
  ],
  [
   "Rechte nach dem Prinzip der geringsten Rechte vergeben",
   "grant permissions following the principle of least privilege"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Die Regeln",
    "The rules"
   ],
   "text": [
    "Ausschnitt aus <code>coder.md</code>. Bei mehreren passenden Regeln gewinnt die <b>letzte</b>.",
    "Excerpt from <code>coder.md</code>. If several rules match, the <b>last</b> one wins."
   ],
   "code": "permission:\n  edit:\n    \"*\": allow\n    \"tests/*\": deny\n    \"data/*\": deny\n    \"TASK.md\": deny\n  bash:\n    \"*\": ask\n    \"python -m pytest*\": allow\n    \"rm *\": deny"
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Code ändern",
    "Editing code"
   ],
   "frage": [
    "Darf der Coder <code>wetterpipeline/bereinigung.py</code> ändern?",
    "May the coder edit <code>wetterpipeline/bereinigung.py</code>?"
   ],
   "optionen": [
    [
     "allow",
     "allow"
    ],
    [
     "ask",
     "ask"
    ],
    [
     "deny",
     "deny"
    ]
   ],
   "ok": [
    "1sg4u1zjdtw"
   ]
  },
  {
   "id": "s3",
   "typ": "wahl",
   "titel": [
    "Tests ändern",
    "Editing tests"
   ],
   "frage": [
    "Darf er <code>tests/test_sichtbar.py</code> ändern?",
    "May he edit <code>tests/test_sichtbar.py</code>?"
   ],
   "erklaerung": [
    "Beide Regeln passen; <code>\"tests/*\": deny</code> steht später und gewinnt. Ein Coder, der Tests ändern darf, „repariert“ sonst gern die Tests statt den Code.",
    "Both rules match; <code>\"tests/*\": deny</code> comes later and wins. A coder allowed to change tests likes to “fix” the tests instead of the code."
   ],
   "optionen": [
    [
     "allow",
     "allow"
    ],
    [
     "ask",
     "ask"
    ],
    [
     "deny",
     "deny"
    ]
   ],
   "ok": [
    "1gfh1ebpzfg"
   ]
  },
  {
   "id": "s4",
   "typ": "wahl",
   "titel": [
    "Tests ausführen",
    "Running tests"
   ],
   "frage": [
    "Was passiert bei <code>python -m pytest -q</code>?",
    "What happens with <code>python -m pytest -q</code>?"
   ],
   "optionen": [
    [
     "allow",
     "allow"
    ],
    [
     "ask",
     "ask"
    ],
    [
     "deny",
     "deny"
    ]
   ],
   "ok": [
    "1y7ykt8qdy"
   ]
  },
  {
   "id": "s5",
   "typ": "wahl",
   "titel": [
    "Pakete installieren",
    "Installing packages"
   ],
   "frage": [
    "Was passiert bei <code>pip install requests</code>?",
    "What happens with <code>pip install requests</code>?"
   ],
   "erklaerung": [
    "Nur <code>\"*\": ask</code> passt: OpenCode fragt Sie. So behalten Sie die Kontrolle über alles, was nicht ausdrücklich erlaubt ist.",
    "Only <code>\"*\": ask</code> matches: OpenCode asks you. That keeps you in control of everything not explicitly allowed."
   ],
   "optionen": [
    [
     "allow",
     "allow"
    ],
    [
     "ask",
     "ask"
    ],
    [
     "deny",
     "deny"
    ]
   ],
   "ok": [
    "t75b8tueg9"
   ]
  },
  {
   "id": "s6",
   "typ": "wahl",
   "titel": [
    "Reihenfolge zählt",
    "Order matters"
   ],
   "frage": [
    "Was passiert, wenn <code>\"*\": allow</code> als <b>letzte</b> Regel unter <code>edit</code> steht?",
    "What happens if <code>\"*\": allow</code> is the <b>last</b> rule under <code>edit</code>?"
   ],
   "optionen": [
    [
     "Nichts ändert sich.",
     "Nothing changes."
    ],
    [
     "Der Coder darf dann alles ändern, auch Tests und Daten.",
     "The coder may then edit everything, including tests and data."
    ],
    [
     "Der Coder darf nichts mehr ändern.",
     "The coder may no longer edit anything."
    ],
    [
     "OpenCode meldet einen Fehler.",
     "OpenCode reports an error."
    ]
   ],
   "ok": [
    "2067z0sog6r"
   ]
  }
 ]
});

LP.modul({
 "id": "agent-vergleich",
 "blatt": 6,
 "icon": "⚖️",
 "titel": [
  "Agent Prompting oder Agent Loop?",
  "Agent prompting or agent loop?"
 ],
 "kurz": [
  "Zwei Arbeitsweisen mit Coding Agents nach Ergebnis, Aufwand und Tokens vergleichen.",
  "Compare two ways of working with coding agents by result, effort and tokens."
 ],
 "dauer": 20,
 "kapitel": [
  10
 ],
 "lernziele": [
  [
   "Messwerte zweier Varianten vergleichen",
   "compare measurements of two variants"
  ],
  [
   "abwägen, wann sich eine Agent Loop lohnt",
   "weigh when an agent loop pays off"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Verhältnis",
    "Ratio"
   ],
   "frage": [
    "Variante A verbraucht 180 000 Input-Tokens, Variante B 420 000. Wie viel Mal so viele Tokens braucht B? (2 Nachkommastellen)",
    "Variant A uses 180,000 input tokens, variant B 420,000. How many times as many tokens does B need? (2 decimals)"
   ],
   "nachkomma": 2,
   "ok": [
    "851iif44ep",
    "1vbhgu4sbe3",
    "ut4a56u47r"
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Lohnt es sich?",
    "Does it pay off?"
   ],
   "frage": [
    "Das Schreiben der Agentendateien kostet Sie einmalig 90 Minuten. Die Loop spart Ihnen danach pro Aufgabe 25 Minuten aktive Zeit. Ab der wievielten ähnlichen Aufgabe haben Sie Zeit gespart?",
    "Writing the agent files costs you 90 minutes once. Afterwards the loop saves you 25 minutes of active time per task. From which similar task on have you saved time?"
   ],
   "erklaerung": [
    "Nach 3 Aufgaben sind 75 Minuten gespart, nach 4 Aufgaben 100 – ab der vierten lohnt es sich. Mehr Tokens heißt dabei oft: weniger eigene Zeit.",
    "After 3 tasks 75 minutes are saved, after 4 tasks 100 – from the fourth on it pays off. More tokens often means: less of your own time."
   ],
   "nachkomma": 0,
   "ok": [
    "qptwad9f95"
   ]
  },
  {
   "id": "s3",
   "typ": "reflexion",
   "titel": [
    "Bevor Sie übernehmen",
    "Before you adopt it"
   ],
   "frage": [
    "Was prüfen Sie, bevor Sie von einem Agenten erzeugten Code übernehmen?",
    "What do you check before adopting code produced by an agent?"
   ],
   "pruefpunkte": [
    [
     "Tests laufen – und decken die Anforderungen ab, nicht nur die sichtbaren Fälle",
     "tests pass – and cover the requirements, not only the visible cases"
    ],
    [
     "Code gegen die Spezifikation lesen, nicht nur ausführen",
     "read the code against the specification, do not just run it"
    ],
    [
     "keine geänderten Tests oder Daten, keine unerwarteten Dateien",
     "no changed tests or data, no unexpected files"
    ],
    [
     "Sicherheit: Befehle, Abhängigkeiten, Zugriffe",
     "security: commands, dependencies, access"
    ],
    [
     "Sie können den Code erklären",
     "you can explain the code"
    ]
   ]
  }
 ]
});
