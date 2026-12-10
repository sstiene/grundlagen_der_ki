/* Lernpfad-Module (Aufgabenblatt 5). Format: LP.modul({...}) mit striktem JSON (geprüft von tools/lernpfad_hash.py --pruefen).
 * Texte als [de, en]. Schritt-Typen: info, zahl (nachkomma), text, wahl (optionen), reflexion (pruefpunkte).
 * "ok" enthält nur Prüfsummen der richtigen Antworten – neue mit tools/lernpfad_hash.py erzeugen. Keine Lösungen im Klartext eintragen.
 */

LP.modul({
 "id": "oop-python",
 "blatt": 5,
 "icon": "🧱",
 "titel": [
  "Klassen und Objekte in Python",
  "Classes and objects in Python"
 ],
 "kurz": [
  "Die Grundbegriffe der objektorientierten Programmierung, die PyTorch voraussetzt.",
  "The basics of object-oriented programming that PyTorch builds on."
 ],
 "dauer": 15,
 "kapitel": [
  7
 ],
 "lernziele": [
  [
   "Klasse, Objekt, Konstruktor, Methode und Vererbung unterscheiden",
   "distinguish class, object, constructor, method and inheritance"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "text",
   "titel": [
    "Konstruktor",
    "Constructor"
   ],
   "frage": [
    "Wie heißt die Methode, die Python beim Erzeugen eines Objekts automatisch aufruft?",
    "What is the name of the method Python calls automatically when an object is created?"
   ],
   "ok": [
    "4zkdyxen3w",
    "1fzfeefubxl",
    "upxg42icsi"
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Vererbung",
    "Inheritance"
   ],
   "code": "class Feld:\n    def __init__(self, name, hektar):\n        self.name = name\n        self.hektar = hektar\n\n    def ertrag(self, t_pro_ha):\n        return self.hektar * t_pro_ha\n\nclass Acker(Feld):\n    def ertrag(self, t_pro_ha):\n        return super().ertrag(t_pro_ha) * 0.9\n\na = Acker(\"Schlag 12\", 20)\nprint(a.ertrag(8))",
   "frage": [
    "Welche Zahl gibt das Programm aus?",
    "Which number does the program print?"
   ],
   "hinweise": [
    [
     "<code>Acker</code> überschreibt <code>ertrag</code> und ruft mit <code>super()</code> die Version von <code>Feld</code> auf.",
     "<code>Acker</code> overrides <code>ertrag</code> and calls the <code>Feld</code> version via <code>super()</code>."
    ]
   ],
   "erklaerung": [
    "20 · 8 = 160 aus <code>Feld</code>, davon 90 % = 144,0. Genauso erbt Ihr Netz von <code>nn.Module</code> und überschreibt <code>forward</code>.",
    "20 · 8 = 160 from <code>Feld</code>, 90 % of it = 144.0. In the same way your network inherits from <code>nn.Module</code> and overrides <code>forward</code>."
   ],
   "nachkomma": 1,
   "ok": [
    "mx2t90eax7"
   ]
  },
  {
   "id": "s3",
   "typ": "wahl",
   "titel": [
    "self",
    "self"
   ],
   "frage": [
    "Wofür steht <code>self</code>?",
    "What does <code>self</code> stand for?"
   ],
   "optionen": [
    [
     "für die Klasse",
     "for the class"
    ],
    [
     "für das konkrete Objekt, auf dem die Methode aufgerufen wird",
     "for the concrete object on which the method is called"
    ],
    [
     "für die Basisklasse",
     "for the base class"
    ],
    [
     "für das Modul",
     "for the module"
    ]
   ],
   "ok": [
    "1rbf2azplkx"
   ]
  },
  {
   "id": "s4",
   "typ": "reflexion",
   "titel": [
    "In eigenen Worten",
    "In your own words"
   ],
   "frage": [
    "Erklären Sie Klasse, Objekt, Konstruktor, Methode und Vererbung jeweils in einem Satz.",
    "Explain class, object, constructor, method and inheritance in one sentence each."
   ],
   "pruefpunkte": [
    [
     "Klasse = Bauplan mit Daten und Verhalten",
     "class = blueprint with data and behaviour"
    ],
    [
     "Objekt = konkretes Exemplar mit eigenen Werten",
     "object = concrete instance with its own values"
    ],
    [
     "Konstruktor <code>__init__</code> legt die Attribute an",
     "constructor <code>__init__</code> creates the attributes"
    ],
    [
     "Methode = Funktion der Klasse",
     "method = function of the class"
    ],
    [
     "Vererbung = übernehmen, erweitern, überschreiben",
     "inheritance = take over, extend, override"
    ]
   ]
  }
 ]
});

LP.modul({
 "id": "nn-module",
 "blatt": 5,
 "icon": "🧠",
 "titel": [
  "Ein eigenes Netz definieren",
  "Defining your own network"
 ],
 "kurz": [
  "Die Klasse <code>SimpleClassifier</code> aufbauen und ihre Parameter zählen.",
  "Build the class <code>SimpleClassifier</code> and count its parameters."
 ],
 "dauer": 20,
 "kapitel": [
  7
 ],
 "lernziele": [
  [
   "ein Netz als Unterklasse von <code>nn.Module</code> definieren",
   "define a network as a subclass of <code>nn.Module</code>"
  ],
  [
   "die Zahl der Parameter eines Netzes berechnen",
   "compute the number of parameters of a network"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Wie viele Layer?",
    "How many layers?"
   ],
   "frage": [
    "Ein Netz hat 4 Eingänge, 16 Hidden-Neuronen und 3 Ausgänge. Wie viele <code>nn.Linear</code>-Layer brauchen Sie?",
    "A network has 4 inputs, 16 hidden neurons and 3 outputs. How many <code>nn.Linear</code> layers do you need?"
   ],
   "erklaerung": [
    "Ein <code>nn.Linear</code> verbindet zwei Schichten: 4 → 16 und 16 → 3. Die Eingabe selbst ist kein Layer mit Parametern.",
    "An <code>nn.Linear</code> connects two layers: 4 → 16 and 16 → 3. The input itself is not a layer with parameters."
   ],
   "nachkomma": 0,
   "ok": [
    "ozrngkmncg"
   ]
  },
  {
   "id": "s2",
   "typ": "text",
   "titel": [
    "Der erste Aufruf",
    "The first call"
   ],
   "code": "import torch.nn as nn\n\nclass SimpleClassifier(nn.Module):\n    def __init__(self, n_in, n_hidden, n_out):\n        ???\n        self.fc1 = nn.Linear(n_in, n_hidden)\n        self.fc2 = nn.Linear(n_hidden, n_out)",
   "frage": [
    "Welcher Aufruf muss als erstes im Konstruktor stehen, damit PyTorch die Layer registriert?",
    "Which call must come first in the constructor so that PyTorch registers the layers?"
   ],
   "erklaerung": [
    "Erst danach findet <code>model.parameters()</code> alle Gewichte – Voraussetzung für Optimierer, <code>.to(device)</code>, Speichern und ONNX-Export.",
    "Only then does <code>model.parameters()</code> find all weights – required for optimisers, <code>.to(device)</code>, saving and ONNX export."
   ],
   "ok": [
    "e2hr9wj45h",
    "270tn51gbte",
    "n95nat7t72"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Parameter zählen",
    "Counting parameters"
   ],
   "frage": [
    "Wie viele trainierbare Parameter hat das Netz 4–16–3?",
    "How many trainable parameters does the 4–16–3 network have?"
   ],
   "hinweise": [
    [
     "Jeder Layer: Eingänge · Ausgänge Gewichte plus ein Bias je Ausgang.",
     "Each layer: inputs · outputs weights plus one bias per output."
    ]
   ],
   "erklaerung": [
    "4 · 16 + 16 = 80 und 16 · 3 + 3 = 51. Prüfen: <code>sum(p.numel() for p in model.parameters())</code>.",
    "4 · 16 + 16 = 80 and 16 · 3 + 3 = 51. Check: <code>sum(p.numel() for p in model.parameters())</code>."
   ],
   "nachkomma": 0,
   "ok": [
    "28129zmeraa"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Breiter",
    "Wider"
   ],
   "frage": [
    "Und wie viele Parameter hat ein Netz 4–32–3?",
    "And how many parameters does a 4–32–3 network have?"
   ],
   "erklaerung": [
    "128 + 32 + 96 + 3 = 259 – die Parameterzahl wächst mit dem Produkt der Schichtbreiten.",
    "128 + 32 + 96 + 3 = 259 – the number of parameters grows with the product of the layer widths."
   ],
   "nachkomma": 0,
   "ok": [
    "1i6xq3itkg4"
   ]
  }
 ]
});

LP.modul({
 "id": "forward-relu",
 "blatt": 5,
 "icon": "➡️",
 "titel": [
  "Forward Pass und ReLU",
  "Forward pass and ReLU"
 ],
 "kurz": [
  "Den Datenfluss festlegen und verstehen, warum die Ausgabe keine Aktivierung bekommt.",
  "Define the data flow and understand why the output gets no activation."
 ],
 "dauer": 15,
 "kapitel": [
  7
 ],
 "lernziele": [
  [
   "die <code>forward</code>-Methode schreiben",
   "write the <code>forward</code> method"
  ],
  [
   "ReLU und Logits einordnen",
   "classify ReLU and logits"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "forward",
    "forward"
   ],
   "text": [
    "Die Methode legt fest, wie Daten durch das Netz fließen. Aufgerufen wird sie über <code>model(x)</code>.",
    "The method defines how data flow through the network. It is called via <code>model(x)</code>."
   ],
   "code": "    def forward(self, x):\n        x = torch.relu(self.fc1(x))\n        return self.fc2(x)          # Logits, keine Aktivierung"
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "ReLU rechnen",
    "Computing ReLU"
   ],
   "frage": [
    "Was ergibt <code>torch.relu(torch.tensor([-2.0, 0.5, 3.0])).sum()</code>?",
    "What does <code>torch.relu(torch.tensor([-2.0, 0.5, 3.0])).sum()</code> give?"
   ],
   "erklaerung": [
    "ReLU setzt negative Werte auf 0: 0 + 0,5 + 3 = 3,5.",
    "ReLU sets negative values to 0: 0 + 0.5 + 3 = 3.5."
   ],
   "nachkomma": 1,
   "ok": [
    "vbugqnokqw"
   ]
  },
  {
   "id": "s3",
   "typ": "text",
   "titel": [
    "Form der Ausgabe",
    "Output shape"
   ],
   "code": "x = torch.randn(8, 4)\nprint(model(x).shape)",
   "frage": [
    "Sie schicken einen Batch von 8 Beispielen mit je 4 Merkmalen durch das Netz 4–16–3. Welche Form hat die Ausgabe? (z. B. <code>(2, 5)</code>)",
    "You pass a batch of 8 examples with 4 features each through the 4–16–3 network. What is the output shape? (e.g. <code>(2, 5)</code>)"
   ],
   "ok": [
    "xhqj6uwvv2",
    "14zbdh526xn",
    "1c60sk2m32r",
    "1ojr5w9e0q4",
    "1oel4mh7pb5"
   ]
  },
  {
   "id": "s4",
   "typ": "wahl",
   "titel": [
    "Keine ReLU am Ausgang",
    "No ReLU at the output"
   ],
   "frage": [
    "Warum folgt auf den Output-Layer keine ReLU?",
    "Why is there no ReLU after the output layer?"
   ],
   "erklaerung": [
    "Die ReLU im Hidden-Layer macht das Netz nichtlinear; ohne sie wären zwei lineare Layer nur eine lineare Abbildung.",
    "The ReLU in the hidden layer makes the network nonlinear; without it two linear layers would just be one linear map."
   ],
   "optionen": [
    [
     "Weil ReLU zu langsam ist.",
     "Because ReLU is too slow."
    ],
    [
     "Weil negative Logits sonst auf 0 gesetzt würden; Klassen wären nicht mehr unterscheidbar und es flösse kein Gradient.",
     "Because negative logits would be set to 0; classes would no longer be distinguishable and no gradient would flow."
    ],
    [
     "Weil PyTorch das verbietet.",
     "Because PyTorch forbids it."
    ],
    [
     "Weil der Output-Layer keine Gewichte hat.",
     "Because the output layer has no weights."
    ]
   ],
   "ok": [
    "1xyx8l75h93"
   ]
  }
 ]
});

LP.modul({
 "id": "dataloader",
 "blatt": 5,
 "icon": "📦",
 "titel": [
  "Dataset und DataLoader",
  "Dataset and DataLoader"
 ],
 "kurz": [
  "Wie Daten in Batches durch das Training laufen.",
  "How data flow through training in batches."
 ],
 "dauer": 15,
 "kapitel": [
  3,
  7
 ],
 "lernziele": [
  [
   "Batches, Epochen und Optimierungsschritte zählen",
   "count batches, epochs and optimisation steps"
  ],
  [
   "<code>shuffle</code> und <code>drop_last</code> einordnen",
   "classify <code>shuffle</code> and <code>drop_last</code>"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "DataLoader",
    "DataLoader"
   ],
   "text": [
    "Ein <code>DataLoader</code> liefert die Trainingsdaten in Portionen (Batches). Eine <b>Epoche</b> ist ein Durchlauf durch alle Daten. Mehr dazu in der <a href=\"../kapitel03/kapitel03.html\">Vorlesung, Kapitel 3</a>.",
    "A <code>DataLoader</code> delivers the training data in portions (batches). An <b>epoch</b> is one pass through all data. More in the <a href=\"../kapitel03/kapitel03.en.html\">lecture, chapter 3</a>."
   ],
   "code": "from torch.utils.data import TensorDataset, DataLoader\nds = TensorDataset(torch.tensor(X_train, dtype=torch.float32), torch.tensor(y_train))\nloader = DataLoader(ds, batch_size=32, shuffle=True)\nfor xb, yb in loader:\n    print(xb.shape)"
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Batches pro Epoche",
    "Batches per epoch"
   ],
   "frage": [
    "120 Trainingsbeispiele, <code>batch_size=32</code>. Wie viele Batches liefert der DataLoader pro Epoche?",
    "120 training examples, <code>batch_size=32</code>. How many batches does the DataLoader deliver per epoch?"
   ],
   "nachkomma": 0,
   "ok": [
    "emhr37ayl3"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Letzter Batch",
    "Last batch"
   ],
   "frage": [
    "Wie viele Beispiele enthält der letzte Batch?",
    "How many examples does the last batch contain?"
   ],
   "erklaerung": [
    "3 · 32 = 96, es bleiben 24.",
    "3 · 32 = 96, 24 remain."
   ],
   "nachkomma": 0,
   "ok": [
    "11kzw39dx2o"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "drop_last",
    "drop_last"
   ],
   "frage": [
    "Mit <code>drop_last=True</code>: Wie viele Batches pro Epoche?",
    "With <code>drop_last=True</code>: how many batches per epoch?"
   ],
   "nachkomma": 0,
   "ok": [
    "1n2dgo2viob"
   ]
  },
  {
   "id": "s5",
   "typ": "zahl",
   "titel": [
    "Optimierungsschritte",
    "Optimisation steps"
   ],
   "frage": [
    "Ohne <code>drop_last</code> trainieren Sie 10 Epochen mit einem Optimierungsschritt pro Batch. Wie viele Schritte sind das?",
    "Without <code>drop_last</code> you train 10 epochs with one optimisation step per batch. How many steps is that?"
   ],
   "nachkomma": 0,
   "ok": [
    "1lai357y97"
   ]
  },
  {
   "id": "s6",
   "typ": "wahl",
   "titel": [
    "shuffle",
    "shuffle"
   ],
   "frage": [
    "Warum mischt man die Trainingsdaten (<code>shuffle=True</code>), die Testdaten aber nicht?",
    "Why shuffle the training data (<code>shuffle=True</code>) but not the test data?"
   ],
   "optionen": [
    [
     "Mischen beschleunigt die Testauswertung.",
     "Shuffling speeds up the evaluation."
    ],
    [
     "Im Training verhindert es, dass das Netz die Reihenfolge lernt; beim Testen ändert die Reihenfolge das Ergebnis nicht.",
     "In training it prevents the network from learning the order; for testing the order does not change the result."
    ],
    [
     "Testdaten dürfen nicht verändert werden.",
     "Test data must not be changed."
    ],
    [
     "Ohne Mischen gibt es keine Batches.",
     "Without shuffling there are no batches."
    ]
   ],
   "ok": [
    "1nkyvnr1hr2"
   ]
  }
 ]
});

LP.modul({
 "id": "training-loop",
 "blatt": 5,
 "icon": "🔁",
 "titel": [
  "Die Trainingsschleife",
  "The training loop"
 ],
 "kurz": [
  "Verlustfunktion, Gradienten und Optimierer in der richtigen Reihenfolge.",
  "Loss function, gradients and optimiser in the right order."
 ],
 "dauer": 20,
 "kapitel": [
  2,
  7
 ],
 "lernziele": [
  [
   "die Schritte eines Trainingsschritts ordnen",
   "order the steps of a training step"
  ],
  [
   "Softmax und Kreuzentropie berechnen",
   "compute softmax and cross-entropy"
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
   "code": "for epoche in range(10):\n    for xb, yb in loader:\n        ...",
   "frage": [
    "In welcher Reihenfolge stehen die Schritte in einem Trainingsschritt?",
    "In which order are the steps of a training step?"
   ],
   "erklaerung": [
    "Gradienten summieren sich in PyTorch auf, deshalb zuerst <code>zero_grad()</code>. <code>backward()</code> berechnet die Gradienten, <code>step()</code> ändert die Gewichte.",
    "Gradients accumulate in PyTorch, so <code>zero_grad()</code> comes first. <code>backward()</code> computes the gradients, <code>step()</code> updates the weights."
   ],
   "optionen": [
    [
     "<code>loss.backward()</code> → <code>optimizer.step()</code> → Vorhersage → Verlust",
     "<code>loss.backward()</code> → <code>optimizer.step()</code> → prediction → loss"
    ],
    [
     "<code>optimizer.zero_grad()</code> → Vorhersage → Verlust → <code>loss.backward()</code> → <code>optimizer.step()</code>",
     "<code>optimizer.zero_grad()</code> → prediction → loss → <code>loss.backward()</code> → <code>optimizer.step()</code>"
    ],
    [
     "Vorhersage → <code>optimizer.step()</code> → Verlust → <code>loss.backward()</code>",
     "prediction → <code>optimizer.step()</code> → loss → <code>loss.backward()</code>"
    ],
    [
     "Verlust → Vorhersage → <code>optimizer.zero_grad()</code> → <code>optimizer.step()</code>",
     "loss → prediction → <code>optimizer.zero_grad()</code> → <code>optimizer.step()</code>"
    ]
   ],
   "ok": [
    "pl6c8gepuz"
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Softmax",
    "Softmax"
   ],
   "frage": [
    "Das Netz liefert die Logits [2, 0, 0]. Mit welcher Wahrscheinlichkeit sagt es Klasse 0 vorher? (3 Nachkommastellen)",
    "The network outputs the logits [2, 0, 0]. With what probability does it predict class 0? (3 decimals)"
   ],
   "hinweise": [
    [
     "softmax(z)<sub>i</sub> = e<sup>z<sub>i</sub></sup> / Σ e<sup>z<sub>j</sub></sup>; e<sup>0</sup> = 1.",
     "softmax(z)<sub>i</sub> = e<sup>z<sub>i</sub></sup> / Σ e<sup>z<sub>j</sub></sup>; e<sup>0</sup> = 1."
    ]
   ],
   "erklaerung": [
    "e² / (e² + 2) = 7,389 / 9,389 ≈ 0,787.",
    "e² / (e² + 2) = 7.389 / 9.389 ≈ 0.787."
   ],
   "nachkomma": 3,
   "ok": [
    "27ni4mrgbnz",
    "45ltws9br9",
    "2fg1nslokn"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Kreuzentropie",
    "Cross-entropy"
   ],
   "code": "loss = nn.CrossEntropyLoss()(torch.tensor([[2.0, 0.0, 0.0]]), torch.tensor([0]))",
   "frage": [
    "Die richtige Klasse ist 0. Wie groß ist der Verlust <code>nn.CrossEntropyLoss</code>? (3 Nachkommastellen)",
    "The correct class is 0. What is the loss <code>nn.CrossEntropyLoss</code>? (3 decimals)"
   ],
   "erklaerung": [
    "−ln(0,787) ≈ 0,240. Je sicherer und richtiger die Vorhersage, desto näher liegt der Verlust an 0. <code>CrossEntropyLoss</code> enthält die Softmax bereits – deshalb gibt das Netz Logits aus.",
    "−ln(0.787) ≈ 0.240. The more confident and correct the prediction, the closer the loss gets to 0. <code>CrossEntropyLoss</code> already contains the softmax – that is why the network outputs logits."
   ],
   "nachkomma": 3,
   "ok": [
    "134wkz8ovv4",
    "1pu720hi4wy",
    "mn3io8d7sn"
   ]
  },
  {
   "id": "s4",
   "typ": "wahl",
   "titel": [
    "Auswerten",
    "Evaluating"
   ],
   "frage": [
    "Was gehört zum Auswerten auf den Testdaten?",
    "What belongs to evaluating on the test data?"
   ],
   "optionen": [
    [
     "<code>model.train()</code> und <code>loss.backward()</code>",
     "<code>model.train()</code> and <code>loss.backward()</code>"
    ],
    [
     "<code>model.eval()</code> und <code>with torch.no_grad():</code>",
     "<code>model.eval()</code> and <code>with torch.no_grad():</code>"
    ],
    [
     "<code>optimizer.step()</code> nach jeder Vorhersage",
     "<code>optimizer.step()</code> after every prediction"
    ],
    [
     "nichts, man ruft einfach <code>model(x)</code> auf",
     "nothing, you simply call <code>model(x)</code>"
    ]
   ],
   "ok": [
    "tc9facyhbs"
   ]
  }
 ]
});

LP.modul({
 "id": "onnx-netron",
 "blatt": 5,
 "icon": "🔍",
 "titel": [
  "Exportieren und ansehen",
  "Exporting and viewing"
 ],
 "kurz": [
  "Das Netz als ONNX speichern und in Netron untersuchen.",
  "Save the network as ONNX and inspect it in Netron."
 ],
 "dauer": 15,
 "kapitel": [
  7,
  11
 ],
 "lernziele": [
  [
   "ein Modell nach ONNX exportieren",
   "export a model to ONNX"
  ],
  [
   "ein Modell in Netron lesen",
   "read a model in Netron"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Export",
    "Export"
   ],
   "text": [
    "Der Export braucht ein Beispiel-Eingabetensor. Öffnen Sie die Datei anschließend in <a href=\"https://netron.app\" target=\"_blank\" rel=\"noopener\">netron.app</a> (läuft im Browser). Wie Sie ein ONNX-Modell danach ausführen, messen und quantisieren, zeigt das <a href=\"../tutorials/onnxruntime/onnxruntime.html\">Tutorial onnxruntime</a>.",
    "The export needs an example input tensor. Then open the file in <a href=\"https://netron.app\" target=\"_blank\" rel=\"noopener\">netron.app</a> (runs in the browser). How to then run, measure and quantise an ONNX model is shown in the <a href=\"../tutorials/onnxruntime/onnxruntime.en.html\">onnxruntime tutorial</a>."
   ],
   "code": "model = SimpleClassifier(4, 16, 3)\nbeispiel = torch.randn(1, 4)\ntorch.onnx.export(model, beispiel, \"simple_classifier.onnx\")   # benötigt das Paket onnxscript"
  },
  {
   "id": "s2",
   "typ": "text",
   "titel": [
    "Operator",
    "Operator"
   ],
   "frage": [
    "Wie heißt der ONNX-Operator, den Netron für ein <code>nn.Linear</code> anzeigt?",
    "What is the name of the ONNX operator Netron shows for an <code>nn.Linear</code>?"
   ],
   "erklaerung": [
    "<i>General Matrix Multiplication</i>: Gewichtsmatrix B und Bias C sind als Eingänge sichtbar. Je nach Exporter erscheint auch MatMul plus Add.",
    "<i>General Matrix Multiplication</i>: weight matrix B and bias C are visible as inputs. Depending on the exporter MatMul plus Add may appear instead."
   ],
   "ok": [
    "1wlb5hysrck",
    "2cv31f00f5b",
    "1wlb5hysrck"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Parameter im ersten Layer",
    "Parameters in the first layer"
   ],
   "frage": [
    "Wie viele Parameter (Gewichte und Bias) zeigt Netron für den ersten Layer?",
    "How many parameters (weights and bias) does Netron show for the first layer?"
   ],
   "nachkomma": 0,
   "ok": [
    "4465ycko5w"
   ]
  },
  {
   "id": "s4",
   "typ": "wahl",
   "titel": [
    "Wozu ONNX?",
    "Why ONNX?"
   ],
   "frage": [
    "Wozu dient das ONNX-Format?",
    "What is the ONNX format for?"
   ],
   "optionen": [
    [
     "Es macht das Training schneller.",
     "It makes training faster."
    ],
    [
     "Es ist ein offenes Austauschformat: Das Modell läuft ohne PyTorch, z. B. mit ONNX Runtime auf einem Roboter oder im Browser.",
     "It is an open exchange format: the model runs without PyTorch, e.g. with ONNX Runtime on a robot or in the browser."
    ],
    [
     "Es verschlüsselt das Modell.",
     "It encrypts the model."
    ],
    [
     "Es speichert die Trainingsdaten mit.",
     "It stores the training data as well."
    ]
   ],
   "ok": [
    "c16f9j7ijs"
   ]
  }
 ]
});
