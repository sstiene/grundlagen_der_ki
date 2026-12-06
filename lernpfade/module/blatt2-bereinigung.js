/* Lernpfad-Module (Aufgabenblatt 2). Format: LP.modul({...}) mit striktem JSON (geprüft von tools/lernpfad_hash.py --pruefen).
 * Texte als [de, en]. Schritt-Typen: info, zahl (nachkomma), text, wahl (optionen), reflexion (pruefpunkte).
 * "ok" enthält nur Prüfsummen der richtigen Antworten – neue mit tools/lernpfad_hash.py erzeugen. Keine Lösungen im Klartext eintragen.
 */

LP.modul({
 "id": "rohdaten-probleme",
 "blatt": 2,
 "icon": "🧪",
 "titel": [
  "Probleme in Rohdaten erkennen",
  "Spotting problems in raw data"
 ],
 "kurz": [
  "Einen „schmutzigen“ Datensatz untersuchen, bevor man ihn bereinigt.",
  "Examine a “dirty” dataset before cleaning it."
 ],
 "dauer": 15,
 "kapitel": [
  3
 ],
 "lernziele": [
  [
   "typische Probleme von Rohdaten erkennen",
   "recognise typical problems of raw data"
  ],
  [
   "Probleme mit pandas zählen statt schätzen",
   "count problems with pandas instead of guessing"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "reflexion",
   "titel": [
    "Erster Blick",
    "First look"
   ],
   "frage": [
    "Öffnen Sie die Datei in einem Tabellenprogramm. Welche Probleme fallen Ihnen auf?",
    "Open the file in a spreadsheet program. Which problems do you notice?"
   ],
   "pruefpunkte": [
    [
     "leere Zeilen und Metadaten-Zeilen",
     "empty rows and metadata rows"
    ],
    [
     "Tippfehler und Varianten in Tiernamen und Ländern (z. B. Abkürzungen)",
     "typos and variants in animal names and countries (e.g. abbreviations)"
    ],
    [
     "Platzhalter wie „?“ oder „n/a“ statt fehlender Werte",
     "placeholders like “?” or “n/a” instead of missing values"
    ],
    [
     "doppelte Zeilen",
     "duplicate rows"
    ],
    [
     "unplausible Werte (Ausreißer)",
     "implausible values (outliers)"
    ],
    [
     "Sonderzeichen wie ™",
     "special characters such as ™"
    ]
   ]
  },
  {
   "id": "s2",
   "typ": "info",
   "titel": [
    "Einlesen",
    "Reading"
   ],
   "text": [
    "Die Datei ist durch Semikolon getrennt. Ohne <code>sep=\";\"</code> landet jede Zeile in einer einzigen Spalte.",
    "The file is semicolon-separated. Without <code>sep=\";\"</code> each line ends up in a single column."
   ],
   "code": "import pandas as pd\ndf = pd.read_csv(\"animal_data_dirty.csv\", sep=\";\")\nprint(df.shape)\nprint(df.head(10))"
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Zeilen",
    "Rows"
   ],
   "frage": [
    "Wie viele Zeilen liest pandas ein?",
    "How many rows does pandas read?"
   ],
   "nachkomma": 0,
   "ok": [
    "1ron1qmy9fx"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Zeilen ohne Tierart",
    "Rows without animal type"
   ],
   "frage": [
    "In wie vielen Zeilen fehlt die Tierart (<code>Animal type</code>)?",
    "In how many rows is the animal type (<code>Animal type</code>) missing?"
   ],
   "hinweise": [
    [
     "<code>df[\"Animal type\"].isna().sum()</code>",
     "<code>df[\"Animal type\"].isna().sum()</code>"
    ]
   ],
   "erklaerung": [
    "Diese Zeilen enthalten nur ein Datum und einen Namen – Metadaten, keine Beobachtungen.",
    "These rows only contain a date and a name – metadata, not observations."
   ],
   "nachkomma": 0,
   "ok": [
    "1e15hbxu128"
   ]
  },
  {
   "id": "s5",
   "typ": "zahl",
   "titel": [
    "Schreibweisen",
    "Spellings"
   ],
   "frage": [
    "Wie viele <b>verschiedene</b> Einträge hat die Spalte <code>Animal type</code> (ohne fehlende Werte)?",
    "How many <b>different</b> entries does the column <code>Animal type</code> have (without missing values)?"
   ],
   "hinweise": [
    [
     "<code>df[\"Animal type\"].value_counts()</code> zeigt alle Einträge mit Häufigkeit.",
     "<code>df[\"Animal type\"].value_counts()</code> shows all entries with their counts."
    ]
   ],
   "nachkomma": 0,
   "ok": [
    "1e6q8dbllri"
   ]
  },
  {
   "id": "s6",
   "typ": "zahl",
   "titel": [
    "Echte Tierarten",
    "Actual species"
   ],
   "frage": [
    "Wie viele <b>tatsächliche</b> Tierarten stecken hinter diesen Einträgen?",
    "How many <b>actual</b> species are behind these entries?"
   ],
   "erklaerung": [
    "Rotes Eichhörnchen, Igel, Luchs und Wisent – dazu Tippfehler wie „red squirell“, „ledgehod“ oder „European bisson“ und „European bison™“. Solche Varianten muss man vereinheitlichen, sonst zählt ein Modell vier Arten als zwölf.",
    "Red squirrel, hedgehog, lynx and European bison – plus typos such as “red squirell”, “ledgehod” or “European bisson” and “European bison™”. Such variants must be unified, otherwise a model counts four species as twelve."
   ],
   "nachkomma": 0,
   "ok": [
    "gwsi6ev77b"
   ]
  }
 ],
 "daten": [
  "<code>animal_data_dirty.csv</code> aus Ihrem Praktikumsordner (Semikolon-getrennt)",
  "<code>animal_data_dirty.csv</code> from your lab course folder (semicolon-separated)"
 ]
});

LP.modul({
 "id": "daten-bereinigen",
 "blatt": 2,
 "icon": "🧹",
 "titel": [
  "Daten bereinigen mit pandas",
  "Cleaning data with pandas"
 ],
 "kurz": [
  "Leere Zeilen, Platzhalter, Dubletten und Schreibvarianten Schritt für Schritt beseitigen.",
  "Remove empty rows, placeholders, duplicates and spelling variants step by step."
 ],
 "dauer": 25,
 "kapitel": [
  3
 ],
 "lernziele": [
  [
   "eine Bereinigung in sinnvoller Reihenfolge aufbauen",
   "build a cleaning pipeline in a sensible order"
  ],
  [
   "Platzhalter, Dubletten und Varianten behandeln",
   "handle placeholders, duplicates and variants"
  ],
  [
   "Bereinigungsschritte begründen und dokumentieren",
   "justify and document cleaning steps"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Dubletten",
    "Duplicates"
   ],
   "code": "df = df[df[\"Animal type\"].notna()]\nprint(df.duplicated().sum())",
   "frage": [
    "Entfernen Sie zuerst die Zeilen ohne Tierart. Wie viele <b>exakt doppelte</b> Zeilen enthält der Rest?",
    "First remove the rows without animal type. How many <b>exact duplicate</b> rows does the rest contain?"
   ],
   "erklaerung": [
    "<code>duplicated()</code> markiert jede Wiederholung einer bereits gesehenen Zeile; <code>drop_duplicates()</code> entfernt sie.",
    "<code>duplicated()</code> marks every repetition of a row already seen; <code>drop_duplicates()</code> removes it."
   ],
   "nachkomma": 0,
   "ok": [
    "dc9yco5rvx"
   ]
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Platzhalter",
    "Placeholders"
   ],
   "code": "import numpy as np\ndf = df.replace([\"?\", \"\", \"NA\", \"n/a\", \"None\"], np.nan)",
   "frage": [
    "In der Datei stehen „?“, „n/a“ und leere Zeichenketten für fehlende Werte. Wie behandelt man sie am besten?",
    "The file uses “?”, “n/a” and empty strings for missing values. How are they best handled?"
   ],
   "erklaerung": [
    "Erst als echtes <code>NaN</code> zählt <code>isna()</code> die Lücken richtig, und numerische Spalten lassen sich umwandeln. 0 würde Mittelwerte verfälschen.",
    "Only as real <code>NaN</code> does <code>isna()</code> count the gaps correctly, and numeric columns can be converted. 0 would distort means."
   ],
   "optionen": [
    [
     "Zeilen mit solchen Einträgen sofort löschen.",
     "Delete rows with such entries immediately."
    ],
    [
     "Durch <code>np.nan</code> ersetzen, dann gezielt entscheiden, welche Spalten fehlen dürfen.",
     "Replace them with <code>np.nan</code>, then decide per column which values may be missing."
    ],
    [
     "Durch 0 ersetzen, damit man rechnen kann.",
     "Replace them with 0 so you can calculate."
    ],
    [
     "Stehen lassen, pandas erkennt sie automatisch.",
     "Leave them, pandas recognises them automatically."
    ]
   ],
   "ok": [
    "zj18z2wmm1"
   ]
  },
  {
   "id": "s3",
   "typ": "wahl",
   "titel": [
    "Reihenfolge",
    "Order"
   ],
   "frage": [
    "Warum sollte man Schreibvarianten (z. B. „European bison™“ → „European bison“) <b>vor</b> dem Entfernen von Dubletten vereinheitlichen?",
    "Why should spelling variants (e.g. “European bison™” → “European bison”) be unified <b>before</b> removing duplicates?"
   ],
   "optionen": [
    [
     "Weil <code>drop_duplicates</code> sonst einen Fehler wirft.",
     "Because <code>drop_duplicates</code> would otherwise raise an error."
    ],
    [
     "Weil Zeilen, die sich nur in der Schreibweise unterscheiden, sonst nicht als Dubletten erkannt werden.",
     "Because rows that differ only in spelling would otherwise not be recognised as duplicates."
    ],
    [
     "Die Reihenfolge ist egal.",
     "The order does not matter."
    ],
    [
     "Weil Dubletten nur in Textspalten vorkommen.",
     "Because duplicates only occur in text columns."
    ]
   ],
   "ok": [
    "22jednmbvbk"
   ]
  },
  {
   "id": "s4",
   "typ": "wahl",
   "titel": [
    "Abkürzungen",
    "Abbreviations"
   ],
   "frage": [
    "In der Spalte <code>Country</code> stehen „Poland“ und „PL“. Was ist sinnvoll?",
    "The column <code>Country</code> contains “Poland” and “PL”. What makes sense?"
   ],
   "optionen": [
    [
     "Mit einer Zuordnungstabelle auf eine Schreibweise abbilden (<code>df[\"Country\"].replace({\"PL\": \"Poland\", …})</code>).",
     "Map them to one spelling with a lookup table (<code>df[\"Country\"].replace({\"PL\": \"Poland\", …})</code>)."
    ],
    [
     "Alle Zeilen mit Abkürzungen löschen.",
     "Delete all rows with abbreviations."
    ],
    [
     "Beide Schreibweisen behalten – das Modell lernt das schon.",
     "Keep both spellings – the model will learn it."
    ],
    [
     "Die Spalte löschen.",
     "Delete the column."
    ]
   ],
   "ok": [
    "1v3au41ddcf"
   ]
  },
  {
   "id": "s5",
   "typ": "reflexion",
   "titel": [
    "Bereinigung dokumentieren",
    "Documenting the cleaning"
   ],
   "frage": [
    "Schreiben Sie Ihr Skript fertig und listen Sie Ihre Bereinigungsschritte in der Reihenfolge auf, in der Sie sie ausführen – jeweils mit einer kurzen Begründung.",
    "Finish your script and list your cleaning steps in the order you run them – each with a short justification."
   ],
   "pruefpunkte": [
    [
     "Leere/Metadaten-Zeilen entfernen",
     "remove empty/metadata rows"
    ],
    [
     "Spaltennamen vereinheitlichen",
     "unify column names"
    ],
    [
     "Text bereinigen (™, Leerzeichen, Tippfehler, Abkürzungen)",
     "clean text (™, spaces, typos, abbreviations)"
    ],
    [
     "Platzhalter → NaN, Zahlen und Datumswerte umwandeln",
     "placeholders → NaN, convert numbers and dates"
    ],
    [
     "Dubletten entfernen",
     "remove duplicates"
    ],
    [
     "Ausreißer erst untersuchen, dann begründet entfernen",
     "examine outliers first, then remove them with a reason"
    ],
    [
     "Ergebnis mit <code>to_csv</code> speichern",
     "save the result with <code>to_csv</code>"
    ]
   ]
  },
  {
   "id": "s6",
   "typ": "reflexion",
   "titel": [
    "Und bei Bildern?",
    "And for images?"
   ],
   "frage": [
    "Welche Aspekte von Data Cleaning sind bei Bilddaten notwendig?",
    "Which aspects of data cleaning are needed for image data?"
   ],
   "pruefpunkte": [
    [
     "defekte oder nicht lesbare Dateien",
     "corrupt or unreadable files"
    ],
    [
     "einheitliche Größe, Farbraum und Dateiformat",
     "consistent size, colour space and file format"
    ],
    [
     "Dubletten und fast gleiche Bilder",
     "duplicates and near-identical images"
    ],
    [
     "zu dunkle, überbelichtete oder unscharfe Bilder",
     "too dark, overexposed or blurred images"
    ],
    [
     "falscher Inhalt und falsche Labels",
     "wrong content and wrong labels"
    ]
   ]
  }
 ],
 "daten": [
  "<code>animal_data_dirty.csv</code> aus Ihrem Praktikumsordner (Semikolon-getrennt)",
  "<code>animal_data_dirty.csv</code> from your lab course folder (semicolon-separated)"
 ]
});

LP.modul({
 "id": "ausreisser",
 "blatt": 2,
 "icon": "🌲",
 "titel": [
  "Ausreißer mit dem Isolation Forest",
  "Outliers with the Isolation Forest"
 ],
 "kurz": [
  "Künstliche Daten mit Ausreißern erzeugen und mit scikit-learn wiederfinden.",
  "Generate artificial data with outliers and find them again with scikit-learn."
 ],
 "dauer": 20,
 "kapitel": [
  3,
  4
 ],
 "lernziele": [
  [
   "Testdaten mit <code>make_blobs</code> erzeugen",
   "generate test data with <code>make_blobs</code>"
  ],
  [
   "Ausreißer mit dem Isolation Forest erkennen",
   "detect outliers with the Isolation Forest"
  ],
  [
   "erkennen von entfernen unterscheiden",
   "distinguish detecting from removing"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Daten erzeugen",
    "Generate data"
   ],
   "text": [
    "Erzeugen Sie 300 Punkte in 2 Clustern und fügen Sie 10 zufällige Punkte hinzu. Verwenden Sie genau diese Startwerte, damit Ihre Zahlen mit der Prüfung übereinstimmen.",
    "Generate 300 points in 2 clusters and add 10 random points. Use exactly these seeds so that your numbers match the check."
   ],
   "code": "import numpy as np\nfrom sklearn.datasets import make_blobs\nX, _ = make_blobs(n_samples=300, centers=2, cluster_std=1.0, random_state=42)\nnp.random.seed(42)\nausreisser = np.random.uniform(low=-10, high=10, size=(10, 2))\nX = np.vstack([X, ausreisser])"
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Form",
    "Shape"
   ],
   "frage": [
    "Wie viele Zeilen hat <code>X</code> jetzt?",
    "How many rows does <code>X</code> have now?"
   ],
   "nachkomma": 0,
   "ok": [
    "13vdad0ns6m"
   ]
  },
  {
   "id": "s3",
   "typ": "info",
   "titel": [
    "Isolation Forest",
    "Isolation Forest"
   ],
   "text": [
    "Der Isolation Forest teilt die Daten zufällig immer weiter auf. Punkte, die sich mit wenigen Schnitten isolieren lassen, gelten als Ausreißer. <code>contamination</code> gibt an, welcher Anteil als Ausreißer markiert werden soll; <code>predict</code> liefert −1 für Ausreißer.",
    "The Isolation Forest splits the data at random again and again. Points that can be isolated with few cuts count as outliers. <code>contamination</code> sets the share to be flagged; <code>predict</code> returns −1 for outliers."
   ],
   "code": "from sklearn.ensemble import IsolationForest\niso = IsolationForest(contamination=10/310, random_state=42)\nlabel = iso.fit_predict(X)\nprint((label == -1).sum(), (label[-10:] == -1).sum())"
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Markierte Punkte",
    "Flagged points"
   ],
   "frage": [
    "Wie viele Punkte markiert der Isolation Forest insgesamt als Ausreißer?",
    "How many points does the Isolation Forest flag as outliers in total?"
   ],
   "erklaerung": [
    "Mit <code>contamination=10/310</code> markiert er genau den vorgegebenen Anteil – die Zahl ist also eine Vorgabe, kein Ergebnis.",
    "With <code>contamination=10/310</code> it flags exactly the given share – the number is a setting, not a result."
   ],
   "nachkomma": 0,
   "ok": [
    "1jb8ottsy3o"
   ]
  },
  {
   "id": "s5",
   "typ": "zahl",
   "titel": [
    "Treffer",
    "Hits"
   ],
   "frage": [
    "Wie viele der 10 künstlich hinzugefügten Punkte (die letzten 10 Zeilen) sind darunter?",
    "How many of the 10 artificially added points (the last 10 rows) are among them?"
   ],
   "hinweise": [
    [
     "Die künstlichen Punkte sind <code>label[-10:]</code>.",
     "The artificial points are <code>label[-10:]</code>."
    ]
   ],
   "erklaerung": [
    "Nicht alle: Zufällige Punkte können zufällig nahe an einem Cluster liegen und sind dann keine echten Ausreißer – dafür werden einige Randpunkte der Cluster markiert.",
    "Not all: random points may happen to lie close to a cluster and are then no real outliers – instead some edge points of the clusters are flagged."
   ],
   "nachkomma": 0,
   "ok": [
    "1mxosoin4a4",
    "1e8ikbh6tp",
    "p6edo5fk8m"
   ]
  },
  {
   "id": "s6",
   "typ": "wahl",
   "titel": [
    "Und dann?",
    "And then?"
   ],
   "frage": [
    "Was macht man mit erkannten Ausreißern?",
    "What do you do with detected outliers?"
   ],
   "optionen": [
    [
     "Immer löschen, sie verfälschen nur das Modell.",
     "Always delete them, they only distort the model."
    ],
    [
     "Erst untersuchen: Messfehler entfernen, echte seltene Fälle (z. B. Rekordertrag) behalten.",
     "Examine them first: remove measurement errors, keep genuine rare cases (e.g. a record yield)."
    ],
    [
     "Durch den Mittelwert ersetzen.",
     "Replace them with the mean."
    ],
    [
     "In ein eigenes Cluster schieben.",
     "Move them to their own cluster."
    ]
   ],
   "ok": [
    "2f5zf1lwxq1"
   ]
  }
 ]
});

LP.modul({
 "id": "bilddatensatz",
 "blatt": 2,
 "icon": "🗂️",
 "titel": [
  "Vom Einzelbild zum Bilddatensatz",
  "From single image to image dataset"
 ],
 "kurz": [
  "Bilder aus dem Netz technisch bereinigen und einheitlich ablegen.",
  "Clean images from the web technically and store them consistently."
 ],
 "dauer": 25,
 "kapitel": [
  3,
  8
 ],
 "lernziele": [
  [
   "technische Probleme in Bildsammlungen erkennen",
   "recognise technical problems in image collections"
  ],
  [
   "Bilder einheitlich skalieren, ohne sie zu verzerren",
   "resize images consistently without distorting them"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "wahl",
   "titel": [
    "Dateiformate",
    "File formats"
   ],
   "frage": [
    "In Ihrem Download-Ordner liegen .jpg, .png, .webp und .avif-Dateien. Was ist das Problem?",
    "Your download folder contains .jpg, .png, .webp and .avif files. What is the problem?"
   ],
   "erklaerung": [
    "Prüfen Sie deshalb jedes Bild: <code>if bild is None</code> → aussortieren, und vereinheitlichen Sie auf 3 Kanäle.",
    "So check every image: <code>if bild is None</code> → discard, and unify to 3 channels."
   ],
   "optionen": [
    [
     "Keins, OpenCV liest alle Formate gleich.",
     "None, OpenCV reads all formats the same way."
    ],
    [
     "Manche Formate kann <code>cv2.imread</code> je nach Installation nicht lesen (liefert <code>None</code>), und PNGs können einen vierten Kanal (Transparenz) haben.",
     "Depending on the installation <code>cv2.imread</code> cannot read some formats (returns <code>None</code>), and PNGs may have a fourth channel (transparency)."
    ],
    [
     "JPG-Bilder sind immer schwarz-weiß.",
     "JPG images are always black and white."
    ],
    [
     "Man darf Formate nicht mischen.",
     "Formats must not be mixed."
    ]
   ],
   "ok": [
    "af2kbxuqee"
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Seitenverhältnis erhalten",
    "Keeping the aspect ratio"
   ],
   "frage": [
    "Ein Bild mit 1920 × 1080 Pixeln soll auf 224 Pixel Breite verkleinert werden, ohne es zu verzerren. Wie hoch wird es?",
    "An image of 1920 × 1080 pixels is to be scaled to a width of 224 pixels without distortion. How high will it be?"
   ],
   "erklaerung": [
    "1080 · 224 / 1920 = 126. Die fehlenden Zeilen bis 224 füllt man mit einem Rand auf (<em>Letterbox</em>) – so bleibt die Form der Objekte erhalten.",
    "1080 · 224 / 1920 = 126. The missing rows up to 224 are padded (<em>letterbox</em>) – the shape of objects is preserved."
   ],
   "nachkomma": 0,
   "ok": [
    "1flbpgl8dq"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Speicherbedarf",
    "Memory"
   ],
   "frage": [
    "Wie viele Bytes belegt ein 224 × 224 RGB-Bild als <code>uint8</code>-Array?",
    "How many bytes does a 224 × 224 RGB image take as a <code>uint8</code> array?"
   ],
   "erklaerung": [
    "Ein Byte je Wert: 224 · 224 · 3 = 150 528 Byte ≈ 147 KiB. 10 000 Bilder brauchen also rund 1,4 GiB im Arbeitsspeicher.",
    "One byte per value: 224 · 224 · 3 = 150,528 bytes ≈ 147 KiB. 10,000 images thus need about 1.4 GiB of memory."
   ],
   "nachkomma": 0,
   "ok": [
    "18frhvwuabv"
   ]
  },
  {
   "id": "s4",
   "typ": "info",
   "titel": [
    "Konsistent ablegen",
    "Store consistently"
   ],
   "text": [
    "Ein einfaches Gerüst: alle Bilder laden, Defekte aussortieren, einheitlich skalieren und nummeriert speichern. Ergänzen Sie selbst Prüfungen auf zu dunkle oder zu helle Bilder (Mittelwert der Pixel).",
    "A simple skeleton: load all images, discard broken ones, resize consistently and save them numbered. Add your own checks for too dark or too bright images (mean pixel value)."
   ],
   "code": "from pathlib import Path\nimport cv2\nziel = Path(\"bilder_clean\"); ziel.mkdir(exist_ok=True)\nfor i, datei in enumerate(sorted(Path(\"bilder\").iterdir()), 1):\n    bild = cv2.imread(str(datei), cv2.IMREAD_COLOR)   # erzwingt 3 Kanäle\n    if bild is None:\n        print(\"defekt:\", datei.name); continue\n    bild = cv2.resize(bild, (224, 224))\n    cv2.imwrite(str(ziel / f\"bild_{i:03d}.png\"), bild)"
  },
  {
   "id": "s5",
   "typ": "reflexion",
   "titel": [
    "Ihre Bildsammlung",
    "Your image collection"
   ],
   "frage": [
    "Laden Sie 10 Bilder eines Objekts herunter und bereinigen Sie sie. Welche Probleme sind aufgetreten, und wie haben Sie sie gelöst?",
    "Download 10 images of an object and clean them. Which problems occurred, and how did you solve them?"
   ],
   "pruefpunkte": [
    [
     "Formate, die nicht lesbar waren",
     "formats that could not be read"
    ],
    [
     "Transparenz/Alphakanal",
     "transparency/alpha channel"
    ],
    [
     "sehr unterschiedliche Größen und Seitenverhältnisse",
     "very different sizes and aspect ratios"
    ],
    [
     "Wasserzeichen, Text, mehrere Objekte im Bild",
     "watermarks, text, several objects in the image"
    ],
    [
     "Rechte an Bildern aus dem Netz",
     "rights to images from the web"
    ]
   ]
  }
 ]
});
