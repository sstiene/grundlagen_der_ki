/* Lernpfade: geordnete Folgen von Modulen (Module stehen in module/*.js). Ein Modul darf in mehreren Pfaden vorkommen;
 * der Fortschritt gilt überall. Format: LP.pfad({...}) mit striktem JSON; abschnitte[].module = Modul-IDs in Reihenfolge.
 * Innerhalb eines Pfades wird ein Modul freigeschaltet, sobald das vorige abgeschlossen ist. „Alle Module“ erzeugt lernpfade.js selbst.
 */

LP.pfad({
 "id": "praktikum",
 "icon": "🎓",
 "titel": [
  "Praktikum Grundlagen der KI",
  "Lab course Fundamentals of AI"
 ],
 "kurz": [
  "Alle sechs Aufgabenblätter, zerlegt in kleine Schritte – in der Reihenfolge des Semesters.",
  "All six exercise sheets, broken down into small steps – in the order of the semester."
 ],
 "abschnitte": [
  {
   "titel": [
    "Vorbereitung",
    "Preparation"
   ],
   "kurz": [
    "Für alle, die Python auffrischen wollen.",
    "For everyone who wants to brush up on Python."
   ],
   "module": [
    "python-basics",
    "numpy-basics"
   ]
  },
  {
   "titel": [
    "Woche 1 · Arbeiten mit Daten",
    "Week 1 · Working with data"
   ],
   "module": [
    "umgebung",
    "pandas-erkunden",
    "pandas-filtern",
    "seaborn-scatter",
    "bilder-opencv",
    "yolo-erkennen",
    "labels-yolo"
   ]
  },
  {
   "titel": [
    "Woche 2 · Daten bereinigen",
    "Week 2 · Cleaning data"
   ],
   "module": [
    "rohdaten-probleme",
    "daten-bereinigen",
    "ausreisser",
    "bilddatensatz"
   ]
  },
  {
   "titel": [
    "Woche 3 · Clustering",
    "Week 3 · Clustering"
   ],
   "module": [
    "pinguine-erkunden",
    "standardisieren",
    "kmeans",
    "kmeans-ohne-skalierung",
    "merkmalsauswahl"
   ]
  },
  {
   "titel": [
    "Woche 4 · Klassifikation",
    "Week 4 · Classification"
   ],
   "module": [
    "train-test-split",
    "iris-pca",
    "klassifikatoren",
    "metriken",
    "entscheidungsgrenzen",
    "overfitting"
   ]
  },
  {
   "titel": [
    "Woche 5 · Neuronale Netze mit PyTorch",
    "Week 5 · Neural networks in PyTorch"
   ],
   "module": [
    "oop-python",
    "nn-module",
    "forward-relu",
    "dataloader",
    "training-loop",
    "onnx-netron"
   ]
  },
  {
   "titel": [
    "Woche 6 · Coding Agents",
    "Week 6 · Coding agents"
   ],
   "module": [
    "lokale-llms",
    "agent-kontext",
    "plan-agent",
    "agent-rechte",
    "agent-vergleich"
   ]
  }
 ]
});

LP.pfad({
 "id": "daten",
 "icon": "📋",
 "titel": [
  "Daten verstehen und aufbereiten",
  "Understanding and preparing data"
 ],
 "kurz": [
  "Von Python-Grundlagen über pandas bis zur Datenbereinigung – der Weg zu sauberen Trainingsdaten.",
  "From Python basics via pandas to data cleaning – the way to clean training data."
 ],
 "abschnitte": [
  {
   "titel": [
    "Werkzeuge",
    "Tools"
   ],
   "module": [
    "python-basics",
    "numpy-basics",
    "umgebung"
   ]
  },
  {
   "titel": [
    "Tabellen",
    "Tables"
   ],
   "module": [
    "pandas-erkunden",
    "pandas-filtern",
    "seaborn-scatter"
   ]
  },
  {
   "titel": [
    "Bereinigen",
    "Cleaning"
   ],
   "module": [
    "rohdaten-probleme",
    "daten-bereinigen",
    "ausreisser",
    "standardisieren"
   ]
  }
 ]
});

LP.pfad({
 "id": "bildverarbeitung",
 "icon": "🖼️",
 "titel": [
  "Bilddaten und Objekterkennung",
  "Image data and object detection"
 ],
 "kurz": [
  "Bilder als Arrays, Bilddatensätze, YOLO und Labels – die Grundlagen für Computer Vision.",
  "Images as arrays, image datasets, YOLO and labels – the basics of computer vision."
 ],
 "abschnitte": [
  {
   "titel": [
    "Bilder",
    "Images"
   ],
   "module": [
    "numpy-basics",
    "bilder-opencv",
    "bilddatensatz"
   ]
  },
  {
   "titel": [
    "Erkennen und labeln",
    "Detecting and labelling"
   ],
   "module": [
    "yolo-erkennen",
    "labels-yolo"
   ]
  }
 ]
});

LP.pfad({
 "id": "klassisches-ml",
 "icon": "🌳",
 "titel": [
  "Klassisches Machine Learning",
  "Classical machine learning"
 ],
 "kurz": [
  "Clustering und Klassifikation mit scikit-learn – samt richtiger Bewertung.",
  "Clustering and classification with scikit-learn – including proper evaluation."
 ],
 "abschnitte": [
  {
   "titel": [
    "Unüberwacht",
    "Unsupervised"
   ],
   "module": [
    "pinguine-erkunden",
    "standardisieren",
    "kmeans",
    "kmeans-ohne-skalierung",
    "merkmalsauswahl"
   ]
  },
  {
   "titel": [
    "Überwacht",
    "Supervised"
   ],
   "module": [
    "train-test-split",
    "iris-pca",
    "klassifikatoren",
    "entscheidungsgrenzen"
   ]
  },
  {
   "titel": [
    "Bewerten",
    "Evaluating"
   ],
   "module": [
    "metriken",
    "overfitting"
   ]
  }
 ]
});

LP.pfad({
 "id": "neuronale-netze",
 "icon": "🧠",
 "titel": [
  "Neuronale Netze mit PyTorch",
  "Neural networks with PyTorch"
 ],
 "kurz": [
  "Vom Python-Objekt zum trainierten und exportierten Netz.",
  "From Python object to trained and exported network."
 ],
 "abschnitte": [
  {
   "titel": [
    "Bausteine",
    "Building blocks"
   ],
   "module": [
    "oop-python",
    "numpy-basics",
    "nn-module",
    "forward-relu"
   ]
  },
  {
   "titel": [
    "Trainieren und exportieren",
    "Training and exporting"
   ],
   "module": [
    "dataloader",
    "training-loop",
    "onnx-netron"
   ]
  }
 ]
});

LP.pfad({
 "id": "ki-agenten",
 "icon": "🤖",
 "titel": [
  "Mit Coding Agents arbeiten",
  "Working with coding agents"
 ],
 "kurz": [
  "Lokale Sprachmodelle, Agenten mit Rechten und der Vergleich zweier Arbeitsweisen.",
  "Local language models, agents with permissions and the comparison of two ways of working."
 ],
 "abschnitte": [
  {
   "titel": [
    "Grundlagen",
    "Basics"
   ],
   "module": [
    "lokale-llms",
    "agent-kontext"
   ]
  },
  {
   "titel": [
    "Planen, begrenzen, vergleichen",
    "Plan, restrict, compare"
   ],
   "module": [
    "plan-agent",
    "agent-rechte",
    "agent-vergleich"
   ]
  }
 ]
});
