/* Lernpfad-Module (Ergänzungen). Format: LP.modul({...}) mit striktem JSON (geprüft von tools/lernpfad_hash.py --pruefen).
 * Texte als [de, en]. Schritt-Typen: info, zahl (nachkomma), text, wahl (optionen), reflexion (pruefpunkte).
 * "ok" enthält nur Prüfsummen der richtigen Antworten – neue mit tools/lernpfad_hash.py erzeugen. Keine Lösungen im Klartext eintragen.
 */

LP.modul({
 "id": "python-basics",
 "blatt": 0,
 "icon": "🐍",
 "titel": [
  "Python in zehn Minuten",
  "Python in ten minutes"
 ],
 "kurz": [
  "Listen, Schleifen, Funktionen und Wörterbücher – das Handwerkszeug für alle weiteren Module.",
  "Lists, loops, functions and dictionaries – the tools for all further modules."
 ],
 "dauer": 10,
 "kapitel": [],
 "lernziele": [
  [
   "Ausdrücke mit Listen und Schleifen im Kopf auswerten",
   "evaluate expressions with lists and loops in your head"
  ],
  [
   "Datentypen von Python erkennen",
   "recognise Python data types"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "So funktionieren die Module",
    "How the modules work"
   ],
   "text": [
    "Jeder Schritt endet mit einer Frage. Tragen Sie Ihr Ergebnis ein und klicken Sie auf <b>Prüfen</b> – erst ein richtiges Ergebnis schaltet den nächsten Schritt frei. Bei Bedarf helfen 💡 Hinweise und der 🤖 KI-Hinweis, der die Lösung nicht verrät. Nach drei Fehlversuchen können Sie einen Schritt überspringen. Führen Sie den Code am besten selbst aus, etwa in Jupyter oder in einer Python-Konsole.",
    "Each step ends with a question. Enter your result and click <b>Check</b> – only a correct result unlocks the next step. 💡 hints and the 🤖 AI hint, which does not give away the solution, help if needed. After three wrong attempts you may skip a step. Best run the code yourself, e.g. in Jupyter or a Python console."
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Listen und Indizes",
    "Lists and indices"
   ],
   "code": "ertraege = [6.2, 7.1, 8.4, 7.9, 5.3]\nprint(ertraege[-2])",
   "frage": [
    "Was gibt <code>print(ertraege[-2])</code> aus?",
    "What does <code>print(ertraege[-2])</code> print?"
   ],
   "hinweise": [
    [
     "Negative Indizes zählen vom Ende: <code>-1</code> ist das letzte Element.",
     "Negative indices count from the end: <code>-1</code> is the last element."
    ]
   ],
   "erklaerung": [
    "<code>-1</code> ist 5.3, <code>-2</code> das vorletzte Element, also 7.9.",
    "<code>-1</code> is 5.3, <code>-2</code> the second to last element, i.e. 7.9."
   ],
   "nachkomma": 1,
   "ok": [
    "1r23cxj6v25"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Schleifen und Summen",
    "Loops and sums"
   ],
   "code": "summe = 0\nfor x in range(1, 5):\n    summe += x * x\nprint(summe)",
   "frage": [
    "Welche Zahl gibt das Programm aus?",
    "Which number does the program print?"
   ],
   "hinweise": [
    [
     "<code>range(1, 5)</code> liefert 1, 2, 3, 4 – die 5 gehört nicht dazu.",
     "<code>range(1, 5)</code> yields 1, 2, 3, 4 – 5 is not included."
    ]
   ],
   "erklaerung": [
    "1 + 4 + 9 + 16 = 30.",
    "1 + 4 + 9 + 16 = 30."
   ],
   "nachkomma": 0,
   "ok": [
    "2aa08zavz6p"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Zeichenketten zerlegen",
    "Splitting strings"
   ],
   "frage": [
    "Was gibt <code>len(\"Ackerbohne\".split(\"e\"))</code> aus?",
    "What does <code>len(\"Ackerbohne\".split(\"e\"))</code> print?"
   ],
   "hinweise": [
    [
     "Probieren Sie <code>\"Ackerbohne\".split(\"e\")</code> aus. Was passiert, wenn die Zeichenkette mit dem Trennzeichen endet?",
     "Try <code>\"Ackerbohne\".split(\"e\")</code>. What happens if the string ends with the separator?"
    ]
   ],
   "erklaerung": [
    "Ergebnis ist <code>[\"Ack\", \"rbohn\", \"\"]</code>: Nach dem letzten „e“ bleibt eine leere Zeichenkette übrig.",
    "The result is <code>[\"Ack\", \"rbohn\", \"\"]</code>: after the last “e” an empty string remains."
   ],
   "nachkomma": 0,
   "ok": [
    "8zxal95g37"
   ]
  },
  {
   "id": "s5",
   "typ": "text",
   "titel": [
    "Wörterbücher",
    "Dictionaries"
   ],
   "code": "schlag = {\"name\": \"Schlag 12\", \"hektar\": 20, \"kultur\": \"Weizen\"}\nprint(type(schlag).__name__)",
   "frage": [
    "Was gibt <code>print(type(schlag).__name__)</code> aus?",
    "What does <code>print(type(schlag).__name__)</code> print?"
   ],
   "erklaerung": [
    "Geschweifte Klammern mit Schlüssel-Wert-Paaren erzeugen ein <code>dict</code>; <code>schlag[\"hektar\"]</code> liefert 20.",
    "Curly braces with key-value pairs create a <code>dict</code>; <code>schlag[\"hektar\"]</code> returns 20."
   ],
   "ok": [
    "3wwc9vyzki"
   ]
  },
  {
   "id": "s6",
   "typ": "zahl",
   "titel": [
    "Funktionen",
    "Functions"
   ],
   "code": "def ertrag(hektar, t_pro_ha, verlust=0.1):\n    return hektar * t_pro_ha * (1 - verlust)\n\nprint(ertrag(20, 8))",
   "frage": [
    "Welche Zahl gibt das Programm aus?",
    "Which number does the program print?"
   ],
   "hinweise": [
    [
     "Der Parameter <code>verlust</code> hat einen Standardwert, der hier verwendet wird.",
     "The parameter <code>verlust</code> has a default value that is used here."
    ]
   ],
   "erklaerung": [
    "20 · 8 · 0,9 = 144,0.",
    "20 · 8 · 0.9 = 144.0."
   ],
   "nachkomma": 1,
   "ok": [
    "12227lenx0i"
   ]
  }
 ]
});

LP.modul({
 "id": "numpy-basics",
 "blatt": 0,
 "icon": "🔢",
 "titel": [
  "NumPy: Arrays und Formen",
  "NumPy: arrays and shapes"
 ],
 "kurz": [
  "Bilder, Messreihen und Netzgewichte sind in Python fast immer NumPy-Arrays. Hier üben Sie Form, Größe und Broadcasting.",
  "Images, measurement series and network weights are almost always NumPy arrays in Python. Practise shape, size and broadcasting here."
 ],
 "dauer": 10,
 "kapitel": [
  3
 ],
 "lernziele": [
  [
   "Form (<code>shape</code>) und Größe (<code>size</code>) eines Arrays bestimmen",
   "determine the shape and size of an array"
  ],
  [
   "Broadcasting bei Rechenoperationen verstehen",
   "understand broadcasting in arithmetic"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Größe eines Arrays",
    "Size of an array"
   ],
   "code": "import numpy as np\na = np.zeros((4, 3))\nprint(a.shape, a.size)",
   "frage": [
    "Wie viele Elemente hat <code>np.zeros((4, 3))</code>, also was liefert <code>.size</code>?",
    "How many elements does <code>np.zeros((4, 3))</code> have, i.e. what does <code>.size</code> return?"
   ],
   "erklaerung": [
    "4 Zeilen · 3 Spalten = 12 Elemente.",
    "4 rows · 3 columns = 12 elements."
   ],
   "nachkomma": 0,
   "ok": [
    "koyvmarn6d"
   ]
  },
  {
   "id": "s2",
   "typ": "text",
   "titel": [
    "Transponieren",
    "Transposing"
   ],
   "frage": [
    "Ein Array hat die Form <code>(2, 5)</code>. Welche Form hat <code>a.T</code>? (Schreibweise wie in Python, z. B. <code>(3, 4)</code>)",
    "An array has shape <code>(2, 5)</code>. What is the shape of <code>a.T</code>? (Python notation, e.g. <code>(3, 4)</code>)"
   ],
   "erklaerung": [
    "Transponieren vertauscht Zeilen und Spalten.",
    "Transposing swaps rows and columns."
   ],
   "ok": [
    "1ok9s1znvz6",
    "10b1t8tsw5w",
    "2ft0a8599un",
    "1ugcvrr2gl"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Broadcasting",
    "Broadcasting"
   ],
   "code": "import numpy as np\na = np.arange(3)            # [0, 1, 2]\nb = np.array([[10], [20]])  # Form (2, 1)\nc = a + b\nprint(c.shape, c.sum())",
   "frage": [
    "Welche Summe gibt das Programm aus?",
    "Which sum does the program print?"
   ],
   "hinweise": [
    [
     "<code>a</code> hat die Form (3,), <code>b</code> die Form (2, 1). NumPy erweitert beide auf (2, 3).",
     "<code>a</code> has shape (3,), <code>b</code> shape (2, 1). NumPy expands both to (2, 3)."
    ],
    [
     "Die Zeilen von <code>c</code> sind [10, 11, 12] und [20, 21, 22].",
     "The rows of <code>c</code> are [10, 11, 12] and [20, 21, 22]."
    ]
   ],
   "erklaerung": [
    "33 + 63 = 96. Broadcasting spart Schleifen – etwa beim Normieren aller Spalten einer Tabelle auf einmal.",
    "33 + 63 = 96. Broadcasting saves loops – e.g. when normalising all columns of a table at once."
   ],
   "nachkomma": 0,
   "ok": [
    "ky70q5w8si"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Mittelwert und Achsen",
    "Mean and axes"
   ],
   "code": "import numpy as np\nm = np.array([[2, 4], [6, 6], [1, 5]])\nprint(m.mean(axis=0))",
   "frage": [
    "Was gibt <code>m.mean(axis=0)[1]</code> aus?",
    "What does <code>m.mean(axis=0)[1]</code> print?"
   ],
   "hinweise": [
    [
     "<code>axis=0</code> mittelt über die Zeilen, also je Spalte.",
     "<code>axis=0</code> averages over the rows, i.e. per column."
    ]
   ],
   "erklaerung": [
    "Spaltenmittel: (2+6+1)/3 = 3 und (4+6+5)/3 = 5.",
    "Column means: (2+6+1)/3 = 3 and (4+6+5)/3 = 5."
   ],
   "nachkomma": 1,
   "ok": [
    "1qs4gjaxaq0"
   ]
  }
 ]
});
