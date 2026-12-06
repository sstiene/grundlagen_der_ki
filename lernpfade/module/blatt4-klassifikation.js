/* Lernpfad-Module (Aufgabenblatt 4). Format: LP.modul({...}) mit striktem JSON (geprüft von tools/lernpfad_hash.py --pruefen).
 * Texte als [de, en]. Schritt-Typen: info, zahl (nachkomma), text, wahl (optionen), reflexion (pruefpunkte).
 * "ok" enthält nur Prüfsummen der richtigen Antworten – neue mit tools/lernpfad_hash.py erzeugen. Keine Lösungen im Klartext eintragen.
 */

LP.modul({
 "id": "train-test-split",
 "blatt": 4,
 "icon": "✂️",
 "titel": [
  "Trainings- und Testdaten",
  "Training and test data"
 ],
 "kurz": [
  "Daten richtig aufteilen und Data Leakage vermeiden.",
  "Split data correctly and avoid data leakage."
 ],
 "dauer": 15,
 "kapitel": [
  5,
  6
 ],
 "lernziele": [
  [
   "Daten stratifiziert in Training und Test aufteilen",
   "split data into training and test with stratification"
  ],
  [
   "Data Leakage beim Skalieren vermeiden",
   "avoid data leakage when scaling"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Aufteilen",
    "Splitting"
   ],
   "text": [
    "150 Schwertlilien, je 50 pro Art, vier Messwerte. Teilen Sie 80/20 auf – mit genau diesen Einstellungen.",
    "150 irises, 50 per species, four measurements. Split 80/20 – with exactly these settings."
   ],
   "code": "from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nX, y = load_iris(return_X_y=True)\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, random_state=42, stratify=y)"
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Testdaten",
    "Test data"
   ],
   "frage": [
    "Wie viele Blüten sind in den Testdaten?",
    "How many flowers are in the test data?"
   ],
   "nachkomma": 0,
   "ok": [
    "ufc3wvpxzx"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Stratifiziert",
    "Stratified"
   ],
   "frage": [
    "Wie viele Blüten der Art <i>setosa</i> sind in den Testdaten?",
    "How many <i>setosa</i> flowers are in the test data?"
   ],
   "hinweise": [
    [
     "<code>np.bincount(y_test)</code> zählt die Klassen.",
     "<code>np.bincount(y_test)</code> counts the classes."
    ]
   ],
   "erklaerung": [
    "<code>stratify=y</code> erhält das Klassenverhältnis: je 10 pro Art. Ohne Stratifizierung könnte eine Art im kleinen Testset zufällig fehlen.",
    "<code>stratify=y</code> preserves the class ratio: 10 per species. Without stratification a species might happen to be missing from the small test set."
   ],
   "nachkomma": 0,
   "ok": [
    "29g1xybto7o"
   ]
  },
  {
   "id": "s4",
   "typ": "wahl",
   "titel": [
    "Warum Testdaten?",
    "Why test data?"
   ],
   "frage": [
    "Warum darf das Modell die Testdaten beim Training nicht sehen?",
    "Why must the model not see the test data during training?"
   ],
   "optionen": [
    [
     "Weil das Training sonst zu lange dauert.",
     "Because training would otherwise take too long."
    ],
    [
     "Weil die gemessene Genauigkeit sonst zu optimistisch ist und nichts über neue Daten aussagt.",
     "Because the measured accuracy would otherwise be too optimistic and say nothing about new data."
    ],
    [
     "Weil scikit-learn das verbietet.",
     "Because scikit-learn forbids it."
    ],
    [
     "Weil Testdaten keine Labels haben.",
     "Because test data have no labels."
    ]
   ],
   "ok": [
    "1tiujyqeuzj"
   ]
  },
  {
   "id": "s5",
   "typ": "wahl",
   "titel": [
    "Skalieren ohne Leck",
    "Scaling without leakage"
   ],
   "frage": [
    "Wie skaliert man richtig?",
    "How do you scale correctly?"
   ],
   "erklaerung": [
    "Mittelwert und Standardabweichung gehören zum gelernten Modell. Fließen Testdaten in den <code>fit</code> ein, ist die Bewertung nicht mehr unabhängig (<em>Data Leakage</em>).",
    "Mean and standard deviation belong to the learned model. If test data flow into the <code>fit</code>, the evaluation is no longer independent (<em>data leakage</em>)."
   ],
   "optionen": [
    [
     "<code>fit</code> auf allen Daten, dann aufteilen.",
     "<code>fit</code> on all data, then split."
    ],
    [
     "<code>fit</code> nur auf den Trainingsdaten, <code>transform</code> auf Training und Test.",
     "<code>fit</code> only on the training data, <code>transform</code> on training and test."
    ],
    [
     "Training und Test getrennt mit je eigenem <code>fit</code> skalieren.",
     "Scale training and test separately, each with its own <code>fit</code>."
    ],
    [
     "Gar nicht skalieren.",
     "Do not scale at all."
    ]
   ],
   "ok": [
    "27ihtxygwg0"
   ]
  }
 ],
 "daten": [
  "Iris-Datensatz aus scikit-learn: <code>load_iris()</code>",
  "Iris dataset from scikit-learn: <code>load_iris()</code>"
 ]
});

LP.modul({
 "id": "iris-pca",
 "blatt": 4,
 "icon": "🧭",
 "titel": [
  "Dimensionsreduktion mit PCA",
  "Dimensionality reduction with PCA"
 ],
 "kurz": [
  "Vier Merkmale auf zwei Hauptkomponenten projizieren – und wissen, was dabei verloren geht.",
  "Project four features onto two principal components – and know what gets lost."
 ],
 "dauer": 10,
 "kapitel": [
  4
 ],
 "lernziele": [
  [
   "eine PCA anwenden und die erklärte Varianz deuten",
   "apply a PCA and interpret the explained variance"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Erste Komponente",
    "First component"
   ],
   "code": "from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.decomposition import PCA\nX, y = load_iris(return_X_y=True)\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\nscaler = StandardScaler().fit(X_train)\nX_train, X_test = scaler.transform(X_train), scaler.transform(X_test)\npca = PCA(n_components=2).fit(X_train)\nA_train, A_test = pca.transform(X_train), pca.transform(X_test)\nprint(pca.explained_variance_ratio_)",
   "frage": [
    "Welchen Anteil der Varianz erklärt die erste Hauptkomponente? (in Prozent, 1 Nachkommastelle)",
    "What share of the variance does the first principal component explain? (in percent, 1 decimal)"
   ],
   "einheit": [
    "%",
    "%"
   ],
   "nachkomma": 1,
   "ok": [
    "1uck6ksvb8l",
    "2f2vvfqu5of",
    "lcwkshzk50"
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Beide zusammen",
    "Both together"
   ],
   "frage": [
    "Und beide Komponenten zusammen? (in Prozent, 1 Nachkommastelle)",
    "And both components together? (in percent, 1 decimal)"
   ],
   "einheit": [
    "%",
    "%"
   ],
   "nachkomma": 1,
   "ok": [
    "18rbtjyn0u0",
    "1sysbkbqf88",
    "i29jxl08jw"
   ]
  },
  {
   "id": "s3",
   "typ": "wahl",
   "titel": [
    "Was geht verloren?",
    "What gets lost?"
   ],
   "frage": [
    "Was ist der wichtigste Haken der PCA vor einer Klassifikation?",
    "What is the main catch of PCA before a classification?"
   ],
   "optionen": [
    [
     "Sie braucht die Klassenlabels.",
     "It needs the class labels."
    ],
    [
     "Sie maximiert die Varianz, nicht die Trennbarkeit der Klassen – trennende Information kann wegfallen.",
     "It maximises variance, not class separability – separating information can be lost."
    ],
    [
     "Sie funktioniert nur mit genau vier Merkmalen.",
     "It only works with exactly four features."
    ],
    [
     "Sie verändert die Testdaten.",
     "It changes the test data."
    ]
   ],
   "ok": [
    "14y49alkb07"
   ]
  }
 ],
 "daten": [
  "Iris-Datensatz aus scikit-learn: <code>load_iris()</code>",
  "Iris dataset from scikit-learn: <code>load_iris()</code>"
 ]
});

LP.modul({
 "id": "klassifikatoren",
 "blatt": 4,
 "icon": "🌳",
 "titel": [
  "Drei Klassifikatoren im Vergleich",
  "Three classifiers compared"
 ],
 "kurz": [
  "KNN, Entscheidungsbaum und Random Forest trainieren und auf den Testdaten bewerten.",
  "Train KNN, decision tree and random forest and evaluate them on the test data."
 ],
 "dauer": 20,
 "kapitel": [
  5,
  6
 ],
 "lernziele": [
  [
   "drei Klassifikatoren trainieren",
   "train three classifiers"
  ],
  [
   "Accuracy und Confusion Matrix berechnen und deuten",
   "compute and interpret accuracy and confusion matrix"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Trainieren",
    "Training"
   ],
   "text": [
    "Trainieren Sie auf den PCA-Daten aus dem vorigen Modul.",
    "Train on the PCA data from the previous module."
   ],
   "code": "from sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.metrics import accuracy_score, confusion_matrix\nmodelle = {\"KNN\": KNeighborsClassifier(n_neighbors=5),\n           \"Baum\": DecisionTreeClassifier(max_depth=3, random_state=42),\n           \"Wald\": RandomForestClassifier(n_estimators=50, random_state=42)}\nfor name, m in modelle.items():\n    m.fit(A_train, y_train)\n    print(name, accuracy_score(y_test, m.predict(A_test)))"
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Accuracy KNN",
    "Accuracy KNN"
   ],
   "frage": [
    "Welche Accuracy erreicht KNN auf den Testdaten? (3 Nachkommastellen)",
    "What accuracy does KNN reach on the test data? (3 decimals)"
   ],
   "nachkomma": 3,
   "ok": [
    "1yii68mqb9o"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Accuracy Random Forest",
    "Accuracy random forest"
   ],
   "frage": [
    "Und der Random Forest? (3 Nachkommastellen)",
    "And the random forest? (3 decimals)"
   ],
   "erklaerung": [
    "28 von 30 statt 27 von 30: Der Vorsprung ist genau eine Blüte – bei 30 Testdaten kein belastbarer Unterschied.",
    "28 of 30 instead of 27 of 30: the lead is exactly one flower – not a robust difference with 30 test samples."
   ],
   "nachkomma": 3,
   "ok": [
    "1bbz05lxdxx",
    "l2o6hu6emm",
    "1x8vpzbg7qg"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Confusion Matrix",
    "Confusion matrix"
   ],
   "code": "print(confusion_matrix(y_test, modelle[\"KNN\"].predict(A_test)))",
   "frage": [
    "Wie viele <i>virginica</i> hält KNN für <i>versicolor</i>?",
    "How many <i>virginica</i> does KNN classify as <i>versicolor</i>?"
   ],
   "hinweise": [
    [
     "Zeilen = wahre Klasse, Spalten = Vorhersage; Reihenfolge setosa, versicolor, virginica.",
     "rows = true class, columns = prediction; order setosa, versicolor, virginica."
    ]
   ],
   "nachkomma": 0,
   "ok": [
    "1npnwqsyk9j"
   ]
  },
  {
   "id": "s5",
   "typ": "wahl",
   "titel": [
    "Fehlerfrei",
    "Error-free"
   ],
   "frage": [
    "Welche Art erkennen alle drei Klassifikatoren fehlerfrei?",
    "Which species do all three classifiers recognise without error?"
   ],
   "optionen": [
    [
     "setosa",
     "setosa"
    ],
    [
     "versicolor",
     "versicolor"
    ],
    [
     "virginica",
     "virginica"
    ],
    [
     "keine",
     "none"
    ]
   ],
   "ok": [
    "12ccsh2dmv0"
   ]
  }
 ],
 "daten": [
  "Iris-Datensatz aus scikit-learn: <code>load_iris()</code>",
  "Iris dataset from scikit-learn: <code>load_iris()</code>"
 ]
});

LP.modul({
 "id": "metriken",
 "blatt": 4,
 "icon": "📊",
 "titel": [
  "Precision, Recall und F1",
  "Precision, recall and F1"
 ],
 "kurz": [
  "Aus der Confusion Matrix mehr herauslesen als die Accuracy.",
  "Read more from the confusion matrix than accuracy."
 ],
 "dauer": 15,
 "kapitel": [
  6
 ],
 "lernziele": [
  [
   "Precision und Recall aus der Confusion Matrix berechnen",
   "compute precision and recall from the confusion matrix"
  ],
  [
   "den F1-Score einordnen",
   "classify the F1 score"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Die Matrix",
    "The matrix"
   ],
   "text": [
    "Confusion Matrix des KNN-Klassifikators (Zeilen: wahre Klasse, Spalten: Vorhersage):<br><code>setosa&nbsp;&nbsp;&nbsp;&nbsp;[10, 0, 0]<br>versicolor [ 0, 9, 1]<br>virginica&nbsp; [ 0, 2, 8]</code><br><b>Precision</b> einer Klasse: Anteil der richtigen unter allen Vorhersagen dieser Klasse (Spalte). <b>Recall</b>: Anteil der gefundenen unter allen echten Fällen (Zeile).",
    "Confusion matrix of the KNN classifier (rows: true class, columns: prediction):<br><code>setosa&nbsp;&nbsp;&nbsp;&nbsp;[10, 0, 0]<br>versicolor [ 0, 9, 1]<br>virginica&nbsp; [ 0, 2, 8]</code><br><b>Precision</b> of a class: share of correct ones among all predictions of that class (column). <b>Recall</b>: share found among all true cases (row)."
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Precision",
    "Precision"
   ],
   "frage": [
    "Wie groß ist die Precision für <i>versicolor</i>? (3 Nachkommastellen)",
    "What is the precision for <i>versicolor</i>? (3 decimals)"
   ],
   "hinweise": [
    [
     "Spalte versicolor: 0 + 9 + 2 Vorhersagen, davon 9 richtig.",
     "Column versicolor: 0 + 9 + 2 predictions, 9 of them correct."
    ]
   ],
   "nachkomma": 3,
   "ok": [
    "xzknt0yr9m",
    "218v3vej2ap",
    "2xsxipszan"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Recall",
    "Recall"
   ],
   "frage": [
    "Wie groß ist der Recall für <i>virginica</i>? (2 Nachkommastellen)",
    "What is the recall for <i>virginica</i>? (2 decimals)"
   ],
   "nachkomma": 2,
   "ok": [
    "hqfj8on3rq"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "F1-Score",
    "F1 score"
   ],
   "frage": [
    "Wie groß ist der F1-Score für <i>versicolor</i>? (3 Nachkommastellen)",
    "What is the F1 score for <i>versicolor</i>? (3 decimals)"
   ],
   "hinweise": [
    [
     "F1 = 2 · P · R / (P + R); der Recall für versicolor ist 9/10.",
     "F1 = 2 · P · R / (P + R); the recall for versicolor is 9/10."
    ]
   ],
   "erklaerung": [
    "Der F1-Score ist das harmonische Mittel von Precision und Recall – er wird nur hoch, wenn beide hoch sind. <code>classification_report</code> berechnet alles auf einmal.",
    "The F1 score is the harmonic mean of precision and recall – it is only high if both are high. <code>classification_report</code> computes everything at once."
   ],
   "nachkomma": 3,
   "ok": [
    "1didt7yy8dn",
    "2b2k06qnnkx",
    "1y4uiewl6o3"
   ]
  },
  {
   "id": "s5",
   "typ": "wahl",
   "titel": [
    "Wann zählt welche?",
    "When does which matter?"
   ],
   "frage": [
    "Ein Unkrauterkennungssystem soll möglichst <b>kein Unkraut übersehen</b>. Welche Größe ist dafür entscheidend?",
    "A weed detection system should <b>miss as few weeds as possible</b>. Which measure is decisive?"
   ],
   "erklaerung": [
    "Übersehene Unkräuter sind falsch Negative – genau die misst der Recall. Wer dagegen möglichst wenig Mittel auf Kulturpflanzen spritzen will, achtet auf die Precision.",
    "Missed weeds are false negatives – exactly what recall measures. Those who want to spray as little as possible on crop plants watch precision."
   ],
   "optionen": [
    [
     "Precision für Unkraut",
     "precision for weeds"
    ],
    [
     "Recall für Unkraut",
     "recall for weeds"
    ],
    [
     "Accuracy",
     "accuracy"
    ],
    [
     "die Anzahl der Testdaten",
     "the number of test samples"
    ]
   ],
   "ok": [
    "1l6kh8a6u64"
   ]
  }
 ],
 "daten": [
  "Iris-Datensatz aus scikit-learn: <code>load_iris()</code>",
  "Iris dataset from scikit-learn: <code>load_iris()</code>"
 ]
});

LP.modul({
 "id": "entscheidungsgrenzen",
 "blatt": 4,
 "icon": "🗺️",
 "titel": [
  "Entscheidungsgrenzen",
  "Decision boundaries"
 ],
 "kurz": [
  "Sehen, wie verschiedene Verfahren den Merkmalsraum aufteilen.",
  "See how different methods divide the feature space."
 ],
 "dauer": 20,
 "kapitel": [
  5
 ],
 "lernziele": [
  [
   "Entscheidungsgrenzen auf einem Gitter visualisieren",
   "visualise decision boundaries on a grid"
  ],
  [
   "aus der Form der Grenze auf das Verfahren schließen",
   "infer the method from the shape of the boundary"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Gitter vorhersagen",
    "Predicting a grid"
   ],
   "text": [
    "Lassen Sie jeden Klassifikator jeden Punkt eines feinen Gitters vorhersagen und färben Sie die Flächen ein.",
    "Let each classifier predict every point of a fine grid and colour the areas."
   ],
   "code": "import numpy as np, matplotlib.pyplot as plt\nxx, yy = np.meshgrid(np.linspace(-3, 3.5, 300), np.linspace(-3, 3, 300))\nz = modelle[\"Baum\"].predict(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)\nplt.contourf(xx, yy, z, alpha=0.3)\nplt.scatter(A_test[:, 0], A_test[:, 1], c=y_test, edgecolor=\"k\")\nplt.show()"
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Entscheidungsbaum",
    "Decision tree"
   ],
   "frage": [
    "Wie sehen die Grenzen eines Entscheidungsbaums aus?",
    "What do the boundaries of a decision tree look like?"
   ],
   "erklaerung": [
    "Jede Frage im Baum lautet „Merkmal ≤ Schwellwert?“ – das teilt den Raum nur parallel zu den Achsen.",
    "Each question in the tree reads “feature ≤ threshold?” – that divides the space only parallel to the axes."
   ],
   "optionen": [
    [
     "glatte Kurven",
     "smooth curves"
    ],
    [
     "achsenparallele Rechtecke",
     "axis-parallel rectangles"
    ],
    [
     "Kreise um jeden Trainingspunkt",
     "circles around each training point"
    ],
    [
     "eine einzige schräge Gerade",
     "a single oblique straight line"
    ]
   ],
   "ok": [
    "onhp50eq1m"
   ]
  },
  {
   "id": "s3",
   "typ": "wahl",
   "titel": [
    "KNN",
    "KNN"
   ],
   "frage": [
    "Warum ist die KNN-Grenze unregelmäßig?",
    "Why is the KNN boundary irregular?"
   ],
   "optionen": [
    [
     "Weil jede Vorhersage nur von den nächsten Trainingspunkten abhängt.",
     "Because each prediction depends only on the nearest training points."
    ],
    [
     "Weil KNN zufällig rät.",
     "Because KNN guesses at random."
    ],
    [
     "Weil die PCA fehlerhaft ist.",
     "Because the PCA is faulty."
    ],
    [
     "Weil KNN viele Bäume kombiniert.",
     "Because KNN combines many trees."
    ]
   ],
   "ok": [
    "1ewfrguaq1b"
   ]
  },
  {
   "id": "s4",
   "typ": "reflexion",
   "titel": [
    "Grenzen der Verfahren",
    "Limits of the methods"
   ],
   "frage": [
    "Wo liegen die Fehler, und was kann ein einfacher Klassifikator hier grundsätzlich nicht leisten?",
    "Where are the errors, and what can a simple classifier fundamentally not achieve here?"
   ],
   "pruefpunkte": [
    [
     "Fehler liegen dort, wo sich versicolor und virginica überlappen",
     "errors lie where versicolor and virginica overlap"
    ],
    [
     "überlappende Klassen kann kein Verfahren fehlerfrei trennen",
     "no method can separate overlapping classes without error"
    ],
    [
     "durch die PCA fehlt ein Teil der Information",
     "part of the information is missing due to the PCA"
    ],
    [
     "nur die Testdaten zeigen die echte Leistung",
     "only the test data show the real performance"
    ]
   ]
  }
 ],
 "daten": [
  "Iris-Datensatz aus scikit-learn: <code>load_iris()</code>",
  "Iris dataset from scikit-learn: <code>load_iris()</code>"
 ]
});

LP.modul({
 "id": "overfitting",
 "blatt": 4,
 "icon": "🎚️",
 "titel": [
  "Overfitting und Underfitting",
  "Overfitting and underfitting"
 ],
 "kurz": [
  "Trainings- und Testgenauigkeit vergleichen und den Hyperparameter k einordnen.",
  "Compare training and test accuracy and classify the hyperparameter k."
 ],
 "dauer": 15,
 "kapitel": [
  6
 ],
 "lernziele": [
  [
   "Overfitting an der Lücke zwischen Training und Test erkennen",
   "recognise overfitting from the gap between training and test"
  ],
  [
   "Hyperparameter richtig wählen",
   "choose hyperparameters correctly"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Random Forest",
    "Random forest"
   ],
   "frage": [
    "Welche Accuracy erreicht der Random Forest auf den <b>Trainings</b>daten? (3 Nachkommastellen)",
    "What accuracy does the random forest reach on the <b>training</b> data? (3 decimals)"
   ],
   "erklaerung": [
    "Alle Trainingsdaten richtig, im Test 93 %: Die Bäume wachsen ohne Tiefenbegrenzung und lernen die Trainingsdaten teilweise auswendig.",
    "All training data correct, 93 % in the test: the trees grow without a depth limit and partly memorise the training data."
   ],
   "nachkomma": 3,
   "ok": [
    "1lirtygtnpx"
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Großes k",
    "Large k"
   ],
   "code": "for k in [1, 5, 15, 50]:\n    m = KNeighborsClassifier(n_neighbors=k).fit(A_train, y_train)\n    print(k, m.score(A_train, y_train), m.score(A_test, y_test))",
   "frage": [
    "Trainieren Sie KNN mit k = 50. Welche Accuracy ergibt sich auf den Testdaten? (3 Nachkommastellen)",
    "Train KNN with k = 50. What accuracy results on the test data? (3 decimals)"
   ],
   "nachkomma": 3,
   "ok": [
    "fv0z2ly9za"
   ]
  },
  {
   "id": "s3",
   "typ": "wahl",
   "titel": [
    "Diagnose",
    "Diagnosis"
   ],
   "frage": [
    "k = 1: Training 1,000, Test 0,933. k = 50: Training 0,858, Test 0,800. Was liegt vor?",
    "k = 1: training 1.000, test 0.933. k = 50: training 0.858, test 0.800. What is the case?"
   ],
   "optionen": [
    [
     "k = 1 Underfitting, k = 50 Overfitting",
     "k = 1 underfitting, k = 50 overfitting"
    ],
    [
     "k = 1 Overfitting, k = 50 Underfitting",
     "k = 1 overfitting, k = 50 underfitting"
    ],
    [
     "beide Overfitting",
     "both overfitting"
    ],
    [
     "beide optimal",
     "both optimal"
    ]
   ],
   "ok": [
    "yn61mx7zwx"
   ]
  },
  {
   "id": "s4",
   "typ": "wahl",
   "titel": [
    "k wählen",
    "Choosing k"
   ],
   "frage": [
    "Wie wählt man k richtig?",
    "How do you choose k correctly?"
   ],
   "optionen": [
    [
     "Den Wert mit der besten Test-Accuracy nehmen.",
     "Take the value with the best test accuracy."
    ],
    [
     "Per Kreuzvalidierung auf den Trainingsdaten; die Testdaten bleiben für die Schlussbewertung.",
     "By cross-validation on the training data; the test data are kept for the final evaluation."
    ],
    [
     "Immer k = 5.",
     "Always k = 5."
    ],
    [
     "k gleich der Anzahl der Klassen.",
     "k equal to the number of classes."
    ]
   ],
   "ok": [
    "1y3f2lfd6pi"
   ]
  }
 ],
 "daten": [
  "Iris-Datensatz aus scikit-learn: <code>load_iris()</code>",
  "Iris dataset from scikit-learn: <code>load_iris()</code>"
 ],
 "bonus": true
});
