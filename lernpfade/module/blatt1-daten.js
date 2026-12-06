/* Lernpfad-Module (Aufgabenblatt 1). Format: LP.modul({...}) mit striktem JSON (geprüft von tools/lernpfad_hash.py --pruefen).
 * Texte als [de, en]. Schritt-Typen: info, zahl (nachkomma), text, wahl (optionen), reflexion (pruefpunkte).
 * "ok" enthält nur Prüfsummen der richtigen Antworten – neue mit tools/lernpfad_hash.py erzeugen. Keine Lösungen im Klartext eintragen.
 */

LP.modul({
 "id": "umgebung",
 "blatt": 1,
 "icon": "🧰",
 "titel": [
  "Eine Python-Umgebung für ML",
  "A Python environment for ML"
 ],
 "kurz": [
  "Pakete installieren, Installation prüfen und Versionen festhalten.",
  "Install packages, check the installation and record versions."
 ],
 "dauer": 15,
 "kapitel": [
  3
 ],
 "lernziele": [
  [
   "Pakete mit <code>pip</code> in einer virtuellen Umgebung installieren",
   "install packages with <code>pip</code> in a virtual environment"
  ],
  [
   "die Installation mit einem Import-Test prüfen",
   "check the installation with an import test"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Virtuelle Umgebung anlegen",
    "Create a virtual environment"
   ],
   "text": [
    "Legen Sie für das Praktikum eine eigene Umgebung an und installieren Sie dort die Pakete. Für PyTorch wählen Sie den passenden Befehl auf <a href=\"https://pytorch.org/get-started/locally/\" target=\"_blank\" rel=\"noopener\">pytorch.org</a> (mit oder ohne GPU).",
    "Create a separate environment for the lab course and install the packages there. For PyTorch pick the matching command on <a href=\"https://pytorch.org/get-started/locally/\" target=\"_blank\" rel=\"noopener\">pytorch.org</a> (with or without GPU)."
   ],
   "code": "python -m venv gki_venv\nsource gki_venv/bin/activate      # Windows: gki_venv\\Scripts\\activate\npip install pandas scikit-learn seaborn opencv-python ultralytics torch"
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Warum eine eigene Umgebung?",
    "Why a separate environment?"
   ],
   "frage": [
    "Wozu dient die virtuelle Umgebung vor allem?",
    "What is the main purpose of the virtual environment?"
   ],
   "erklaerung": [
    "Projekte brauchen oft unterschiedliche Versionen derselben Bibliothek. Die Umgebung kapselt sie und lässt sich jederzeit neu aufbauen.",
    "Projects often need different versions of the same library. The environment isolates them and can be rebuilt at any time."
   ],
   "optionen": [
    [
     "Sie macht Python schneller.",
     "It makes Python faster."
    ],
    [
     "Jedes Projekt hat eigene Paketversionen, die sich nicht gegenseitig stören.",
     "Each project has its own package versions that do not interfere with each other."
    ],
    [
     "Ohne sie kann <code>pip</code> nichts installieren.",
     "Without it <code>pip</code> cannot install anything."
    ],
    [
     "Sie ist nur unter Linux nötig.",
     "It is only needed on Linux."
    ]
   ],
   "ok": [
    "rd7ov68o9l"
   ]
  },
  {
   "id": "s3",
   "typ": "text",
   "titel": [
    "Paketnamen",
    "Package names"
   ],
   "frage": [
    "Unter welchem Namen installiert <code>pip</code> OpenCV (das Modul <code>cv2</code>)?",
    "Under which name does <code>pip</code> install OpenCV (the module <code>cv2</code>)?"
   ],
   "hinweise": [
    [
     "Der Importname <code>cv2</code> und der Paketname bei pip sind verschieden – schauen Sie in den Installationsbefehl oben.",
     "The import name <code>cv2</code> differs from the pip package name – look at the install command above."
    ]
   ],
   "erklaerung": [
    "Paket- und Importname können sich unterscheiden: <code>pip install opencv-python</code>, aber <code>import cv2</code>; ebenso <code>scikit-learn</code> und <code>import sklearn</code>.",
    "Package and import names can differ: <code>pip install opencv-python</code>, but <code>import cv2</code>; likewise <code>scikit-learn</code> and <code>import sklearn</code>."
   ],
   "ok": [
    "1j6gwvgrl89",
    "damm3gi05f",
    "1cchu30aizj"
   ]
  },
  {
   "id": "s4",
   "typ": "text",
   "titel": [
    "Version ausgeben",
    "Print the version"
   ],
   "code": "import pandas, sklearn, seaborn, cv2, torch, ultralytics\nprint(pandas.???)",
   "frage": [
    "Welches Attribut liefert bei den meisten Paketen die Versionsnummer, z. B. <code>pandas.???</code>?",
    "Which attribute gives the version number of most packages, e.g. <code>pandas.???</code>?"
   ],
   "erklaerung": [
    "<code>pandas.__version__</code>, <code>torch.__version__</code> usw. Läuft das Skript ohne Fehler, ist die Umgebung einsatzbereit.",
    "<code>pandas.__version__</code>, <code>torch.__version__</code> etc. If the script runs without errors, the environment is ready."
   ],
   "ok": [
    "10gylkqkrwo"
   ]
  },
  {
   "id": "s5",
   "typ": "reflexion",
   "titel": [
    "Versionen festhalten",
    "Record the versions"
   ],
   "frage": [
    "Notieren Sie die Versionen Ihrer sechs Pakete und Ihre Python-Version.",
    "Write down the versions of your six packages and your Python version."
   ],
   "pruefpunkte": [
    [
     "alle sechs Pakete: pandas, scikit-learn, seaborn, OpenCV, Ultralytics, PyTorch",
     "all six packages: pandas, scikit-learn, seaborn, OpenCV, Ultralytics, PyTorch"
    ],
    [
     "die Python-Version (<code>python --version</code>)",
     "the Python version (<code>python --version</code>)"
    ],
    [
     "bei PyTorch: mit oder ohne CUDA (<code>torch.cuda.is_available()</code>)?",
     "for PyTorch: with or without CUDA (<code>torch.cuda.is_available()</code>)?"
    ]
   ]
  }
 ]
});

LP.modul({
 "id": "pandas-erkunden",
 "blatt": 1,
 "icon": "📋",
 "titel": [
  "Tabellen mit pandas erkunden",
  "Exploring tables with pandas"
 ],
 "kurz": [
  "Den CropYield-Datensatz einlesen und mit pandas-Bordmitteln kennenlernen.",
  "Read the CropYield dataset and get to know it with pandas tools."
 ],
 "dauer": 15,
 "kapitel": [
  3
 ],
 "lernziele": [
  [
   "eine CSV-Datei mit <code>pd.read_csv</code> einlesen",
   "read a CSV file with <code>pd.read_csv</code>"
  ],
  [
   "Größe, Spalten, Datentypen und Wertebereiche bestimmen",
   "determine size, columns, data types and value ranges"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Einlesen",
    "Reading"
   ],
   "text": [
    "Laden Sie <code>crop_yield.csv</code> herunter und lesen Sie die Datei ein. <code>info()</code> zeigt Spalten, Datentypen und fehlende Werte, <code>describe()</code> Kennzahlen je Spalte.",
    "Download <code>crop_yield.csv</code> and read the file. <code>info()</code> shows columns, data types and missing values, <code>describe()</code> statistics per column."
   ],
   "code": "import pandas as pd\ndf = pd.read_csv(\"crop_yield.csv\")\ndf.info()\nprint(df.describe())"
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Anzahl Datensätze",
    "Number of samples"
   ],
   "frage": [
    "Wie viele Zeilen (Datensamples) hat der Datensatz?",
    "How many rows (samples) does the dataset have?"
   ],
   "hinweise": [
    [
     "<code>len(df)</code> oder <code>df.shape[0]</code>",
     "<code>len(df)</code> or <code>df.shape[0]</code>"
    ]
   ],
   "erklaerung": [
    "Eine Million Zeilen – zu viele, um sie alle in einem Diagramm darzustellen (nächstes Modul).",
    "One million rows – too many to show them all in one plot (next module)."
   ],
   "nachkomma": 0,
   "ok": [
    "1s50nlm5lcj"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Anzahl Spalten",
    "Number of columns"
   ],
   "frage": [
    "Wie viele Spalten hat der Datensatz?",
    "How many columns does the dataset have?"
   ],
   "hinweise": [
    [
     "<code>df.shape[1]</code> oder <code>len(df.columns)</code>",
     "<code>df.shape[1]</code> or <code>len(df.columns)</code>"
    ]
   ],
   "nachkomma": 0,
   "ok": [
    "2d33tvrnxvd"
   ]
  },
  {
   "id": "s4",
   "typ": "text",
   "titel": [
    "Datentypen",
    "Data types"
   ],
   "frage": [
    "Welchen Datentyp meldet pandas für die Spalte <code>Days_to_Harvest</code>?",
    "Which data type does pandas report for the column <code>Days_to_Harvest</code>?"
   ],
   "hinweise": [
    [
     "<code>df.dtypes</code> oder <code>df[\"Days_to_Harvest\"].dtype</code>",
     "<code>df.dtypes</code> or <code>df[\"Days_to_Harvest\"].dtype</code>"
    ]
   ],
   "erklaerung": [
    "Ganze Tage werden als <code>int64</code> gespeichert, Messwerte wie <code>Rainfall_mm</code> als <code>float64</code>, Ja/Nein-Spalten als <code>bool</code>.",
    "Whole days are stored as <code>int64</code>, measurements like <code>Rainfall_mm</code> as <code>float64</code>, yes/no columns as <code>bool</code>."
   ],
   "ok": [
    "j330112y7o",
    "ihqxsvpsg9"
   ]
  },
  {
   "id": "s5",
   "typ": "zahl",
   "titel": [
    "Wertebereich",
    "Value range"
   ],
   "frage": [
    "Wie groß ist der höchste Ertrag <code>Yield_tons_per_hectare</code>? (2 Nachkommastellen)",
    "What is the highest yield <code>Yield_tons_per_hectare</code>? (2 decimals)"
   ],
   "einheit": [
    "t/ha",
    "t/ha"
   ],
   "hinweise": [
    [
     "<code>df[\"Yield_tons_per_hectare\"].max()</code> oder die Zeile <code>max</code> in <code>describe()</code>",
     "<code>df[\"Yield_tons_per_hectare\"].max()</code> or the <code>max</code> row of <code>describe()</code>"
    ]
   ],
   "nachkomma": 2,
   "ok": [
    "9pxrqjj5md",
    "116layy3juj",
    "vtpf7q1hvs"
   ]
  },
  {
   "id": "s6",
   "typ": "zahl",
   "titel": [
    "Auffälligkeiten",
    "Anomalies"
   ],
   "frage": [
    "Wie viele Zeilen haben einen <b>negativen</b> Ertrag?",
    "How many rows have a <b>negative</b> yield?"
   ],
   "hinweise": [
    [
     "Filtern Sie mit einer Bedingung in eckigen Klammern: <code>df[df[\"…\"] &lt; 0]</code>",
     "Filter with a condition in square brackets: <code>df[df[\"…\"] &lt; 0]</code>"
    ]
   ],
   "erklaerung": [
    "Ein negativer Ertrag ist physikalisch unmöglich – ein erster Hinweis, dass man Daten nie ungeprüft übernehmen sollte (Aufgabenblatt 2).",
    "A negative yield is physically impossible – a first sign that data should never be used unchecked (exercise sheet 2)."
   ],
   "nachkomma": 0,
   "ok": [
    "1h7tj8qcchd"
   ]
  }
 ],
 "daten": [
  "<a href=\"https://www.kaggle.com/datasets/samuelotiattakorah/agriculture-crop-yield\" target=\"_blank\" rel=\"noopener\">Agriculture Crop Yield (Kaggle)</a>, Datei <code>crop_yield.csv</code>",
  "<a href=\"https://www.kaggle.com/datasets/samuelotiattakorah/agriculture-crop-yield\" target=\"_blank\" rel=\"noopener\">Agriculture Crop Yield (Kaggle)</a>, file <code>crop_yield.csv</code>"
 ]
});

LP.modul({
 "id": "pandas-filtern",
 "blatt": 1,
 "icon": "🔎",
 "titel": [
  "Daten filtern",
  "Filtering data"
 ],
 "kurz": [
  "Mit Bedingungen Teilmengen eines Datensatzes bilden.",
  "Build subsets of a dataset with conditions."
 ],
 "dauer": 10,
 "kapitel": [
  3
 ],
 "lernziele": [
  [
   "Zeilen mit einer oder mehreren Bedingungen auswählen",
   "select rows with one or more conditions"
  ],
  [
   "Bedingungen mit <code>&amp;</code> und <code>|</code> verknüpfen",
   "combine conditions with <code>&amp;</code> and <code>|</code>"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "wahl",
   "titel": [
    "Bedingungen verknüpfen",
    "Combining conditions"
   ],
   "frage": [
    "Welche Zeile filtert korrekt „mehr als 100 mm Regen <b>und</b> Ertrag über 7 t/ha“?",
    "Which line correctly filters “more than 100 mm of rain <b>and</b> yield above 7 t/ha”?"
   ],
   "erklaerung": [
    "pandas verknüpft Bedingungen elementweise mit <code>&amp;</code> (und) bzw. <code>|</code> (oder). Die Klammern sind nötig, weil <code>&amp;</code> stärker bindet als <code>&gt;</code>; <code>and</code> funktioniert bei Spalten nicht.",
    "pandas combines conditions element-wise with <code>&amp;</code> (and) or <code>|</code> (or). The brackets are needed because <code>&amp;</code> binds more tightly than <code>&gt;</code>; <code>and</code> does not work on columns."
   ],
   "optionen": [
    [
     "<code>df[df.Rainfall_mm &gt; 100 and df.Yield_tons_per_hectare &gt; 7]</code>",
     "<code>df[df.Rainfall_mm &gt; 100 and df.Yield_tons_per_hectare &gt; 7]</code>"
    ],
    [
     "<code>df[(df.Rainfall_mm &gt; 100) &amp; (df.Yield_tons_per_hectare &gt; 7)]</code>",
     "<code>df[(df.Rainfall_mm &gt; 100) &amp; (df.Yield_tons_per_hectare &gt; 7)]</code>"
    ],
    [
     "<code>df[df.Rainfall_mm &gt; 100 &amp; df.Yield_tons_per_hectare &gt; 7]</code>",
     "<code>df[df.Rainfall_mm &gt; 100 &amp; df.Yield_tons_per_hectare &gt; 7]</code>"
    ],
    [
     "<code>df[(df.Rainfall_mm &gt; 100) | (df.Yield_tons_per_hectare &gt; 7)]</code>",
     "<code>df[(df.Rainfall_mm &gt; 100) | (df.Yield_tons_per_hectare &gt; 7)]</code>"
    ]
   ],
   "ok": [
    "t1j1354dhz"
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Gefilterter Datensatz",
    "Filtered dataset"
   ],
   "frage": [
    "Wie viele Zeilen haben mehr als 100 mm Regen und einen Ertrag über 7 t/ha?",
    "How many rows have more than 100 mm of rain and a yield above 7 t/ha?"
   ],
   "hinweise": [
    [
     "Verwenden Sie die Zeile aus dem vorigen Schritt und <code>len(...)</code>.",
     "Use the line from the previous step and <code>len(...)</code>."
    ]
   ],
   "nachkomma": 0,
   "ok": [
    "16vejxy07b8"
   ]
  },
  {
   "id": "s3",
   "typ": "wahl",
   "titel": [
    "Ein Blick auf die Bedingung",
    "A look at the condition"
   ],
   "frage": [
    "Der kleinste Niederschlag im Datensatz liegt knapp über 100 mm. Was bedeutet das für den Filter?",
    "The smallest rainfall in the dataset is just above 100 mm. What does this mean for the filter?"
   ],
   "erklaerung": [
    "Prüfen Sie Filter immer gegen die Wertebereiche (<code>describe()</code>): Eine Bedingung, die alle Zeilen erfüllen, sagt nichts aus.",
    "Always check filters against the value ranges (<code>describe()</code>): a condition that every row meets says nothing."
   ],
   "optionen": [
    [
     "Die Regenbedingung filtert praktisch nichts heraus; es zählt fast nur die Ertragsbedingung.",
     "The rain condition filters out practically nothing; almost only the yield condition counts."
    ],
    [
     "Der Filter liefert dann immer eine leere Tabelle.",
     "The filter then always returns an empty table."
    ],
    [
     "pandas ignoriert die Bedingung mit einer Warnung.",
     "pandas ignores the condition with a warning."
    ],
    [
     "Man muss <code>&gt;=</code> statt <code>&gt;</code> schreiben.",
     "You must write <code>&gt;=</code> instead of <code>&gt;</code>."
    ]
   ],
   "ok": [
    "1kwkd7ltjdb"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Gruppieren",
    "Grouping"
   ],
   "frage": [
    "Wie viele verschiedene Fruchtarten (<code>Crop</code>) enthält der Datensatz?",
    "How many different crops (<code>Crop</code>) does the dataset contain?"
   ],
   "hinweise": [
    [
     "<code>df[\"Crop\"].nunique()</code> oder <code>df[\"Crop\"].unique()</code>",
     "<code>df[\"Crop\"].nunique()</code> or <code>df[\"Crop\"].unique()</code>"
    ]
   ],
   "erklaerung": [
    "Mit <code>df.groupby(\"Crop\")[\"Yield_tons_per_hectare\"].mean()</code> sehen Sie: Alle sechs Kulturen haben fast denselben mittleren Ertrag (≈ 4,65 t/ha) – auch das ist auffällig.",
    "With <code>df.groupby(\"Crop\")[\"Yield_tons_per_hectare\"].mean()</code> you see: all six crops have almost the same mean yield (≈ 4.65 t/ha) – striking as well."
   ],
   "nachkomma": 0,
   "ok": [
    "en5nr86mki"
   ]
  }
 ],
 "daten": [
  "<code>crop_yield.csv</code> wie im vorigen Modul",
  "<code>crop_yield.csv</code> as in the previous module"
 ]
});

LP.modul({
 "id": "seaborn-scatter",
 "blatt": 1,
 "icon": "📈",
 "titel": [
  "Zusammenhänge sichtbar machen",
  "Making relationships visible"
 ],
 "kurz": [
  "Stichproben ziehen, Streudiagramme zeichnen und Zusammenhänge beurteilen.",
  "Draw samples, plot scatter plots and judge relationships."
 ],
 "dauer": 15,
 "kapitel": [
  3
 ],
 "lernziele": [
  [
   "eine reproduzierbare Stichprobe mit <code>sample</code> ziehen",
   "draw a reproducible sample with <code>sample</code>"
  ],
  [
   "Streudiagramme mit <code>seaborn</code> zeichnen und deuten",
   "draw and interpret scatter plots with <code>seaborn</code>"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Stichprobe",
    "Sample"
   ],
   "code": "df_s = df.sample(frac=0.001, random_state=42)\nprint(len(df_s))",
   "frage": [
    "Wie viele Zeilen hat die Stichprobe?",
    "How many rows does the sample have?"
   ],
   "erklaerung": [
    "<code>frac=0.001</code> reduziert um den Faktor 1000. <code>random_state</code> macht die Stichprobe reproduzierbar – alle erhalten dieselben Zeilen.",
    "<code>frac=0.001</code> reduces by a factor of 1000. <code>random_state</code> makes the sample reproducible – everyone gets the same rows."
   ],
   "nachkomma": 0,
   "ok": [
    "pa6ndq0gpk"
   ]
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Warum eine Stichprobe?",
    "Why a sample?"
   ],
   "frage": [
    "Warum zeichnet man nicht alle eine Million Punkte?",
    "Why not plot all one million points?"
   ],
   "optionen": [
    [
     "seaborn kann höchstens 1000 Punkte darstellen.",
     "seaborn can plot at most 1000 points."
    ],
    [
     "Es dauert lange, und die Punkte überdecken sich so stark, dass man die Verteilung nicht mehr erkennt.",
     "It takes long, and the points overlap so much that the distribution is no longer visible."
    ],
    [
     "Die Stichprobe ist genauer als der ganze Datensatz.",
     "The sample is more accurate than the full dataset."
    ],
    [
     "Weil sonst <code>random_state</code> nicht wirkt.",
     "Because otherwise <code>random_state</code> does not work."
    ]
   ],
   "ok": [
    "iw702a8jun"
   ]
  },
  {
   "id": "s3",
   "typ": "info",
   "titel": [
    "Streudiagramm",
    "Scatter plot"
   ],
   "text": [
    "Zeichnen Sie Niederschlag gegen Ertrag. Mit <code>hue</code> färben Sie die Punkte nach einer weiteren Spalte ein, z. B. <code>hue=\"Crop\"</code> oder <code>hue=\"Temperature_Celsius\"</code>.",
    "Plot rainfall against yield. <code>hue</code> colours the points by another column, e.g. <code>hue=\"Crop\"</code> or <code>hue=\"Temperature_Celsius\"</code>."
   ],
   "code": "import seaborn as sns, matplotlib.pyplot as plt\nsns.scatterplot(data=df_s, x=\"Rainfall_mm\", y=\"Yield_tons_per_hectare\", hue=\"Crop\")\nplt.show()"
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Korrelation",
    "Correlation"
   ],
   "frage": [
    "Wie groß ist der Korrelationskoeffizient zwischen <code>Rainfall_mm</code> und <code>Yield_tons_per_hectare</code> im <b>ganzen</b> Datensatz? (3 Nachkommastellen)",
    "What is the correlation coefficient between <code>Rainfall_mm</code> and <code>Yield_tons_per_hectare</code> in the <b>full</b> dataset? (3 decimals)"
   ],
   "hinweise": [
    [
     "<code>df[\"Rainfall_mm\"].corr(df[\"Yield_tons_per_hectare\"])</code>",
     "<code>df[\"Rainfall_mm\"].corr(df[\"Yield_tons_per_hectare\"])</code>"
    ]
   ],
   "erklaerung": [
    "Ein deutlicher positiver, nahezu linearer Zusammenhang: Mehr Regen geht mit mehr Ertrag einher – über den ganzen Bereich bis 1000 mm.",
    "A clear positive, almost linear relationship: more rain goes with more yield – across the whole range up to 1000 mm."
   ],
   "nachkomma": 3,
   "ok": [
    "25ycozh6zq0",
    "hu8zn4u046",
    "da0i8r822v"
   ]
  },
  {
   "id": "s5",
   "typ": "wahl",
   "titel": [
    "Echte Daten?",
    "Real data?"
   ],
   "frage": [
    "Was spricht dafür, dass der Datensatz <b>synthetisch</b> erzeugt wurde?",
    "What suggests that the dataset was generated <b>synthetically</b>?"
   ],
   "erklaerung": [
    "Bei echten Felddaten erwartet man Rauschen, Sättigung (zu viel Regen senkt den Ertrag wieder) und deutliche Unterschiede zwischen Kulturen. Für Übungen sind synthetische Daten praktisch, für Schlüsse über die Landwirtschaft taugen sie nicht.",
    "Real field data show noise, saturation (too much rain lowers the yield again) and clear differences between crops. Synthetic data are handy for exercises but not for conclusions about agriculture."
   ],
   "optionen": [
    [
     "Er hat eine Million Zeilen.",
     "It has one million rows."
    ],
    [
     "Der Zusammenhang bleibt bis 1000 mm Regen linear, die Streuung ist überall gleich, und die Kulturen unterscheiden sich im Ertrag kaum.",
     "The relationship stays linear up to 1000 mm of rain, the spread is the same everywhere, and the crops hardly differ in yield."
    ],
    [
     "Er liegt als CSV-Datei vor.",
     "It comes as a CSV file."
    ],
    [
     "Es gibt keine fehlenden Werte – reale Daten haben immer fehlende Werte.",
     "There are no missing values – real data always have missing values."
    ]
   ],
   "ok": [
    "ylbpdhighj"
   ]
  }
 ],
 "daten": [
  "<code>crop_yield.csv</code>",
  "<code>crop_yield.csv</code>"
 ]
});

LP.modul({
 "id": "bilder-opencv",
 "blatt": 1,
 "icon": "🖼️",
 "titel": [
  "Bilder als Arrays",
  "Images as arrays"
 ],
 "kurz": [
  "Ein Bild mit OpenCV einlesen, Farbkanäle verstehen, zuschneiden und skalieren.",
  "Read an image with OpenCV, understand colour channels, crop and resize."
 ],
 "dauer": 15,
 "kapitel": [
  3,
  8
 ],
 "lernziele": [
  [
   "Bilder mit OpenCV einlesen und die BGR-Reihenfolge berücksichtigen",
   "read images with OpenCV and handle the BGR order"
  ],
  [
   "Bilder zuschneiden (Crop) und skalieren (Resize)",
   "crop and resize images"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Einlesen",
    "Reading"
   ],
   "text": [
    "Laden Sie <code>feldbild.png</code> herunter. Ein Bild ist für OpenCV ein NumPy-Array der Form (Höhe, Breite, Kanäle).",
    "Download <code>feldbild.png</code>. For OpenCV an image is a NumPy array of shape (height, width, channels)."
   ],
   "code": "import cv2\nbild = cv2.imread(\"feldbild.png\")\nprint(bild.shape, bild.dtype)"
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Bildhöhe",
    "Image height"
   ],
   "frage": [
    "Wie hoch ist das Bild in Pixeln?",
    "How high is the image in pixels?"
   ],
   "hinweise": [
    [
     "<code>shape</code> beginnt mit der Höhe (Zeilen), nicht mit der Breite.",
     "<code>shape</code> starts with the height (rows), not the width."
    ]
   ],
   "nachkomma": 0,
   "ok": [
    "zm33qadrne"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "BGR statt RGB",
    "BGR instead of RGB"
   ],
   "frage": [
    "Das Schild oben links ist orange. Welchen Wert hat <code>bild[50, 60, 0]</code> <b>direkt nach</b> <code>cv2.imread</code>?",
    "The sign at the top left is orange. What is <code>bild[50, 60, 0]</code> <b>directly after</b> <code>cv2.imread</code>?"
   ],
   "hinweise": [
    [
     "OpenCV speichert die Kanäle in der Reihenfolge Blau, Grün, Rot.",
     "OpenCV stores the channels in the order blue, green, red."
    ]
   ],
   "erklaerung": [
    "Kanal 0 ist bei OpenCV Blau. Erst nach <code>cv2.cvtColor(bild, cv2.COLOR_BGR2RGB)</code> steht Rot (200) an Position 0 – sonst sehen Bilder in matplotlib bläulich aus.",
    "Channel 0 is blue in OpenCV. Only after <code>cv2.cvtColor(bild, cv2.COLOR_BGR2RGB)</code> is red (200) at position 0 – otherwise images look bluish in matplotlib."
   ],
   "nachkomma": 0,
   "ok": [
    "8v6gytrny9"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Nach der Umwandlung",
    "After the conversion"
   ],
   "frage": [
    "Welchen Wert hat Kanal 0 an derselben Stelle nach <code>cv2.cvtColor(bild, cv2.COLOR_BGR2RGB)</code>?",
    "What is channel 0 at the same position after <code>cv2.cvtColor(bild, cv2.COLOR_BGR2RGB)</code>?"
   ],
   "nachkomma": 0,
   "ok": [
    "v3tvrhu3il"
   ]
  },
  {
   "id": "s5",
   "typ": "text",
   "titel": [
    "Zuschneiden",
    "Cropping"
   ],
   "code": "h, w = rgb.shape[:2]\nausschnitt = rgb[h//2-100 : h//2+100, w//2-100 : w//2+100]",
   "frage": [
    "Sie schneiden einen 200 × 200 Pixel großen Ausschnitt aus der Bildmitte. Welche Form hat das Ergebnis? (z. B. <code>(10, 20, 3)</code>)",
    "You crop a 200 × 200 pixel section from the image centre. What is the shape of the result? (e.g. <code>(10, 20, 3)</code>)"
   ],
   "erklaerung": [
    "Zuschneiden ist Indizieren: Zeilen zuerst, dann Spalten. Der Inhalt außerhalb geht verloren, die Objekte behalten ihre Pixelgröße.",
    "Cropping is indexing: rows first, then columns. Content outside is lost, objects keep their pixel size."
   ],
   "ok": [
    "1ig3qpb39xe",
    "igjb0m7i5o",
    "rlxko5mea5"
   ]
  },
  {
   "id": "s6",
   "typ": "zahl",
   "titel": [
    "Skalieren",
    "Resizing"
   ],
   "frage": [
    "Sie skalieren das ganze Bild mit <code>cv2.resize(rgb, (224, 224))</code>. Wie viele Zahlenwerte (Elemente) enthält das Ergebnis?",
    "You resize the whole image with <code>cv2.resize(rgb, (224, 224))</code>. How many numbers (elements) does the result contain?"
   ],
   "hinweise": [
    [
     "Breite · Höhe · Kanäle",
     "width · height · channels"
    ]
   ],
   "erklaerung": [
    "224 · 224 · 3 = 150 528. Das ganze Bild bleibt erhalten, wird aber verzerrt, weil 640 × 480 nicht quadratisch ist. 224 × 224 ist eine typische Eingabegröße von Bildklassifikatoren.",
    "224 · 224 · 3 = 150,528. The whole image is kept but distorted because 640 × 480 is not square. 224 × 224 is a typical input size of image classifiers."
   ],
   "nachkomma": 0,
   "ok": [
    "cg7ezk40hf"
   ]
  }
 ],
 "daten": [
  "<a href=\"daten/feldbild.png\" download>feldbild.png</a> (640 × 480 Pixel, hier herunterladen)",
  "<a href=\"daten/feldbild.png\" download>feldbild.png</a> (640 × 480 pixels, download here)"
 ]
});

LP.modul({
 "id": "yolo-erkennen",
 "blatt": 1,
 "icon": "🎯",
 "titel": [
  "Objekterkennung mit YOLO",
  "Object detection with YOLO"
 ],
 "kurz": [
  "Ein vortrainiertes YOLO-Modell ausprobieren und seine Grenzen testen.",
  "Try a pre-trained YOLO model and test its limits."
 ],
 "dauer": 20,
 "kapitel": [
  8
 ],
 "lernziele": [
  [
   "ein vortrainiertes Erkennungsmodell anwenden",
   "apply a pre-trained detection model"
  ],
  [
   "Klassen, Konfidenz und Grenzen eines Modells einschätzen",
   "judge classes, confidence and limits of a model"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Modell starten",
    "Run the model"
   ],
   "text": [
    "Das Skript liest die Kamera, erkennt Objekte und zeichnet sie ein. Beim ersten Start lädt Ultralytics das Modell <code>yolov8n.pt</code> herunter. Ohne Kamera geht es auch mit einem Bild: <code>model(\"feldbild.png\")</code>.",
    "The script reads the camera, detects objects and draws them. On first start Ultralytics downloads the model <code>yolov8n.pt</code>. Without a camera, use an image: <code>model(\"feldbild.png\")</code>."
   ],
   "code": "from ultralytics import YOLO\nmodel = YOLO(\"yolov8n.pt\")\nfor r in model(source=0, stream=True, show=True):\n    print([model.names[int(c)] for c in r.boxes.cls])"
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Klassen",
    "Classes"
   ],
   "frage": [
    "Wie viele Klassen kennt das vortrainierte Modell? (<code>len(model.names)</code>)",
    "How many classes does the pre-trained model know? (<code>len(model.names)</code>)"
   ],
   "erklaerung": [
    "Das Modell wurde auf dem COCO-Datensatz trainiert und kennt dessen 80 Alltagsklassen – Unkraut oder Apfelsorten gehören nicht dazu.",
    "The model was trained on the COCO dataset and knows its 80 everyday classes – weeds or apple varieties are not among them."
   ],
   "nachkomma": 0,
   "ok": [
    "1r09z4d62wy"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Klassennummer",
    "Class number"
   ],
   "frage": [
    "Welche Nummer hat die Klasse <code>person</code>?",
    "Which number does the class <code>person</code> have?"
   ],
   "hinweise": [
    [
     "<code>model.names</code> ist ein Wörterbuch von Nummer zu Name.",
     "<code>model.names</code> is a dictionary from number to name."
    ]
   ],
   "nachkomma": 0,
   "ok": [
    "tuqfb7jj9t"
   ]
  },
  {
   "id": "s4",
   "typ": "wahl",
   "titel": [
    "Konfidenz",
    "Confidence"
   ],
   "frage": [
    "Was passiert, wenn Sie die Konfidenzschwelle erhöhen (<code>model(..., conf=0.8)</code>)?",
    "What happens if you raise the confidence threshold (<code>model(..., conf=0.8)</code>)?"
   ],
   "optionen": [
    [
     "Es werden mehr Objekte erkannt.",
     "More objects are detected."
    ],
    [
     "Es werden weniger, dafür sicherere Erkennungen angezeigt; schwierige Fälle fallen weg.",
     "Fewer but more certain detections are shown; difficult cases drop out."
    ],
    [
     "Das Modell wird genauer trainiert.",
     "The model is trained more accurately."
    ],
    [
     "Die Bildrate sinkt deutlich.",
     "The frame rate drops markedly."
    ]
   ],
   "ok": [
    "203ci56tb25"
   ]
  },
  {
   "id": "s5",
   "typ": "reflexion",
   "titel": [
    "Grenzen testen",
    "Testing the limits"
   ],
   "frage": [
    "Wann erkennt das Modell eine Person noch, wann nicht mehr? Beschreiben Sie Ihr Vorgehen und Ihre Beobachtungen.",
    "When does the model still detect a person, when not? Describe your procedure and observations."
   ],
   "pruefpunkte": [
    [
     "systematisch vorgehen: immer nur einen Faktor ändern",
     "work systematically: change only one factor at a time"
    ],
    [
     "Faktoren: Abstand, Teilverdeckung, Licht, ungewöhnliche Haltung, nur Teile des Körpers",
     "factors: distance, partial occlusion, light, unusual posture, only parts of the body"
    ],
    [
     "die angezeigte Konfidenz beobachten, nicht nur „erkannt/nicht erkannt“",
     "watch the displayed confidence, not just “detected/not detected”"
    ]
   ]
  }
 ]
});

LP.modul({
 "id": "labels-yolo",
 "blatt": 1,
 "icon": "🏷️",
 "titel": [
  "Labels im YOLO-Format",
  "Labels in YOLO format"
 ],
 "kurz": [
  "Annotationen verstehen, in Pixel zurückrechnen und den Aufwand des Labelns abschätzen.",
  "Understand annotations, convert them back to pixels and estimate the labelling effort."
 ],
 "dauer": 20,
 "kapitel": [
  8
 ],
 "lernziele": [
  [
   "das YOLO-Labelformat lesen",
   "read the YOLO label format"
  ],
  [
   "normierte Koordinaten in Pixel umrechnen",
   "convert normalised coordinates to pixels"
  ],
  [
   "den Aufwand des Labelns realistisch einschätzen",
   "estimate the labelling effort realistically"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Das Format",
    "The format"
   ],
   "text": [
    "Labeler wie <a href=\"https://www.makesense.ai/\" target=\"_blank\" rel=\"noopener\">makesense.ai</a> exportieren je Bild eine Textdatei mit einer Zeile pro Objekt: <code>klasse x_mitte y_mitte breite höhe</code>. Die vier Werte sind auf Bildbreite bzw. -höhe normiert (0 bis 1).",
    "Labellers like <a href=\"https://www.makesense.ai/\" target=\"_blank\" rel=\"noopener\">makesense.ai</a> export one text file per image with one line per object: <code>class x_center y_center width height</code>. The four values are normalised to image width or height (0 to 1)."
   ],
   "code": "# bild_003.txt  (Bild: 640 x 480 Pixel)\n0 0.512 0.437 0.204 0.318\n0 0.781 0.652 0.132 0.221"
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Warum normiert?",
    "Why normalised?"
   ],
   "frage": [
    "Warum speichert YOLO die Werte zwischen 0 und 1 statt in Pixeln?",
    "Why does YOLO store the values between 0 and 1 instead of in pixels?"
   ],
   "optionen": [
    [
     "Damit die Dateien kleiner werden.",
     "To make the files smaller."
    ],
    [
     "Die Labels bleiben gültig, wenn das Bild für das Training skaliert wird.",
     "The labels stay valid when the image is resized for training."
    ],
    [
     "Weil Pixel keine Kommazahlen haben können.",
     "Because pixels cannot have decimals."
    ],
    [
     "Weil makesense.ai keine Pixel kennt.",
     "Because makesense.ai does not know pixels."
    ]
   ],
   "ok": [
    "1v0v1rytqoo"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Linke Kante",
    "Left edge"
   ],
   "frage": [
    "Wo liegt die linke Kante (x1) der ersten Box in Pixeln? (abrunden mit <code>int</code>)",
    "Where is the left edge (x1) of the first box in pixels? (round down with <code>int</code>)"
   ],
   "hinweise": [
    [
     "x_mitte · Breite des Bildes ergibt den Mittelpunkt in Pixeln; davon die halbe Boxbreite abziehen.",
     "x_center · image width gives the centre in pixels; subtract half the box width."
    ],
    [
     "0,512 · 640 = 327,68; Boxbreite 0,204 · 640 = 130,56",
     "0.512 · 640 = 327.68; box width 0.204 · 640 = 130.56"
    ]
   ],
   "erklaerung": [
    "x1 = 327,68 − 65,28 = 262,4 → 262.",
    "x1 = 327.68 − 65.28 = 262.4 → 262."
   ],
   "nachkomma": 0,
   "ok": [
    "25r0gnr6lpm"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Obere Kante",
    "Top edge"
   ],
   "frage": [
    "Und die obere Kante (y1) derselben Box? (abrunden)",
    "And the top edge (y1) of the same box? (round down)"
   ],
   "hinweise": [
    [
     "Für y-Werte gilt die Bildhöhe 480.",
     "For y values use the image height 480."
    ]
   ],
   "erklaerung": [
    "0,437 · 480 − 0,318 · 480 / 2 = 209,76 − 76,32 = 133,44 → 133.",
    "0.437 · 480 − 0.318 · 480 / 2 = 209.76 − 76.32 = 133.44 → 133."
   ],
   "nachkomma": 0,
   "ok": [
    "1q0ly29sv3b"
   ]
  },
  {
   "id": "s5",
   "typ": "info",
   "titel": [
    "Boxen einzeichnen",
    "Drawing boxes"
   ],
   "text": [
    "Mit diesen Formeln zeichnet <code>cv2.rectangle</code> die Boxen ins Bild. Vergleichen Sie bei Ihren eigenen Labels: Passt alles?",
    "With these formulas <code>cv2.rectangle</code> draws the boxes into the image. Compare with your own labels: does everything fit?"
   ],
   "code": "x1, y1 = int(xm - bw/2), int(ym - bh/2)\nx2, y2 = int(xm + bw/2), int(ym + bh/2)\ncv2.rectangle(bild, (x1, y1), (x2, y2), (0, 255, 0), 2)"
  },
  {
   "id": "s6",
   "typ": "zahl",
   "titel": [
    "Aufwand hochrechnen",
    "Extrapolating the effort"
   ],
   "frage": [
    "Angenommen, ein Bild zu labeln dauert 25 Sekunden. Wie viele <b>Stunden</b> dauern 10 000 Bilder? (1 Nachkommastelle)",
    "Suppose labelling one image takes 25 seconds. How many <b>hours</b> do 10,000 images take? (1 decimal)"
   ],
   "einheit": [
    "h",
    "h"
   ],
   "erklaerung": [
    "250 000 s ≈ 69,4 h, also fast zwei Arbeitswochen – ohne Pausen und Qualitätskontrolle. Deshalb setzt man auf vortrainierte Modelle, Vorab-Labels durch ein Modell und gezielte Auswahl der Bilder.",
    "250,000 s ≈ 69.4 h, almost two working weeks – without breaks and quality control. That is why pre-trained models, model-assisted pre-labelling and careful image selection are used."
   ],
   "nachkomma": 1,
   "ok": [
    "1egeip64i4q",
    "1ghyu3nqpnx",
    "24w9jgf5afb"
   ]
  },
  {
   "id": "s7",
   "typ": "reflexion",
   "titel": [
    "Variation",
    "Variation"
   ],
   "frage": [
    "Warum sollten Ihre eigenen Trainingsbilder Abstand, Perspektive, Hintergrund und Beleuchtung variieren?",
    "Why should your own training images vary distance, perspective, background and lighting?"
   ],
   "pruefpunkte": [
    [
     "Das Modell lernt nur, was in den Daten vorkommt.",
     "The model only learns what occurs in the data."
    ],
    [
     "Ohne Variation lernt es zufällige Merkmale (z. B. immer derselbe Tisch) statt des Objekts.",
     "Without variation it learns incidental features (e.g. always the same table) instead of the object."
    ],
    [
     "Die spätere Einsatzumgebung sieht anders aus als die Aufnahmesituation.",
     "The later deployment environment looks different from the recording situation."
    ]
   ]
  }
 ]
});
