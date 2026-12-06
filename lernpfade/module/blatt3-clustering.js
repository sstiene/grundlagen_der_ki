/* Lernpfad-Module (Aufgabenblatt 3). Format: LP.modul({...}) mit striktem JSON (geprüft von tools/lernpfad_hash.py --pruefen).
 * Texte als [de, en]. Schritt-Typen: info, zahl (nachkomma), text, wahl (optionen), reflexion (pruefpunkte).
 * "ok" enthält nur Prüfsummen der richtigen Antworten – neue mit tools/lernpfad_hash.py erzeugen. Keine Lösungen im Klartext eintragen.
 */

LP.modul({
 "id": "pinguine-erkunden",
 "blatt": 3,
 "icon": "🐧",
 "titel": [
  "Pinguine erkunden",
  "Exploring the penguins"
 ],
 "kurz": [
  "Den Pinguin-Datensatz laden, fehlende Werte finden und mit dem Pairplot ansehen.",
  "Load the penguin dataset, find missing values and look at it with a pair plot."
 ],
 "dauer": 15,
 "kapitel": [
  4
 ],
 "lernziele": [
  [
   "einen Datensatz laden und fehlende Werte behandeln",
   "load a dataset and handle missing values"
  ],
  [
   "mit dem Pairplot trennende Merkmale finden",
   "find separating features with a pair plot"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Größe",
    "Size"
   ],
   "code": "import seaborn as sns\ndf = sns.load_dataset(\"penguins\")\nprint(df.shape)\nprint(df.isna().sum())",
   "frage": [
    "Wie viele Pinguine enthält der Datensatz?",
    "How many penguins does the dataset contain?"
   ],
   "nachkomma": 0,
   "ok": [
    "2d2a7vpwmd8"
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "Fehlende Angaben",
    "Missing values"
   ],
   "frage": [
    "Bei wie vielen Pinguinen fehlt das Geschlecht (<code>sex</code>)?",
    "For how many penguins is the sex (<code>sex</code>) missing?"
   ],
   "nachkomma": 0,
   "ok": [
    "vpx6bnxbhp"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Vollständige Messwerte",
    "Complete measurements"
   ],
   "code": "num = df.select_dtypes(include=\"number\").columns\ndf = df.dropna(subset=num)",
   "frage": [
    "Sie behalten nur die numerischen Spalten und entfernen Zeilen mit fehlenden Messwerten. Wie viele Pinguine bleiben?",
    "You keep only the numeric columns and remove rows with missing measurements. How many penguins remain?"
   ],
   "erklaerung": [
    "k-Means bricht bei <code>NaN</code> ab. Die Spalte <code>species</code> sichern Sie als Ground Truth – zum Clustern wird sie nicht verwendet.",
    "k-means stops with an error on <code>NaN</code>. Keep the <code>species</code> column as ground truth – it is not used for clustering."
   ],
   "nachkomma": 0,
   "ok": [
    "hyjx8fnpqn"
   ]
  },
  {
   "id": "s4",
   "typ": "info",
   "titel": [
    "Pairplot",
    "Pair plot"
   ],
   "text": [
    "Der Pairplot zeigt jedes Merkmalspaar als Streudiagramm, eingefärbt nach Art.",
    "The pair plot shows each pair of features as a scatter plot, coloured by species."
   ],
   "code": "import matplotlib.pyplot as plt\nsns.pairplot(df, hue=\"species\")\nplt.show()"
  },
  {
   "id": "s5",
   "typ": "text",
   "titel": [
    "Trennendes Merkmal",
    "Separating feature"
   ],
   "frage": [
    "Adelie und Chinstrap überlappen in fast allen Merkmalen. In welchem Merkmal unterscheiden sie sich deutlich? (Spaltenname)",
    "Adelie and Chinstrap overlap in almost all features. In which feature do they differ clearly? (column name)"
   ],
   "erklaerung": [
    "Schnabellänge: im Mittel 38,8 mm (Adelie) gegenüber 48,8 mm (Chinstrap). Gentoo hebt sich dagegen in Schnabelhöhe, Flossenlänge und Gewicht ab.",
    "Bill length: on average 38.8 mm (Adelie) versus 48.8 mm (Chinstrap). Gentoo, in contrast, stands out in bill depth, flipper length and body mass."
   ],
   "ok": [
    "jont9bosgj",
    "wfd51cpe8y",
    "2qac2u7p2c",
    "26t0x1r7hjj"
   ]
  },
  {
   "id": "s6",
   "typ": "zahl",
   "titel": [
    "Gentoo",
    "Gentoo"
   ],
   "frage": [
    "Wie groß ist die mittlere Schnabelhöhe (<code>bill_depth_mm</code>) der Gentoo-Pinguine? (1 Nachkommastelle)",
    "What is the mean bill depth (<code>bill_depth_mm</code>) of the Gentoo penguins? (1 decimal)"
   ],
   "einheit": [
    "mm",
    "mm"
   ],
   "hinweise": [
    [
     "<code>df.groupby(\"species\")[\"bill_depth_mm\"].mean()</code>",
     "<code>df.groupby(\"species\")[\"bill_depth_mm\"].mean()</code>"
    ]
   ],
   "nachkomma": 1,
   "ok": [
    "2c9p28l3n5d"
   ]
  }
 ],
 "daten": [
  "Pinguin-Datensatz aus seaborn: <code>sns.load_dataset(\"penguins\")</code>",
  "penguin dataset from seaborn: <code>sns.load_dataset(\"penguins\")</code>"
 ]
});

LP.modul({
 "id": "standardisieren",
 "blatt": 3,
 "icon": "⚖️",
 "titel": [
  "Merkmale standardisieren",
  "Standardising features"
 ],
 "kurz": [
  "Warum Abstände ohne Skalierung von einem einzigen Merkmal beherrscht werden.",
  "Why distances are dominated by a single feature without scaling."
 ],
 "dauer": 10,
 "kapitel": [
  3,
  4
 ],
 "lernziele": [
  [
   "den Einfluss von Einheiten und Wertebereichen auf Abstände verstehen",
   "understand the influence of units and value ranges on distances"
  ],
  [
   "den <code>StandardScaler</code> anwenden und einordnen",
   "apply and classify the <code>StandardScaler</code>"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Wer dominiert?",
    "Who dominates?"
   ],
   "code": "v = df[num].var()\nprint(v / v.sum() * 100)",
   "frage": [
    "Welchen Anteil (in Prozent) an der Summe der Varianzen aller vier Messwerte hat <code>body_mass_g</code>? (2 Nachkommastellen)",
    "What share (in percent) of the sum of variances of all four measurements does <code>body_mass_g</code> have? (2 decimals)"
   ],
   "einheit": [
    "%",
    "%"
   ],
   "erklaerung": [
    "Das Gewicht in Gramm streut um rund 800, die Schnabelmaße nur um wenige Millimeter. Ein Abstandsmaß sähe praktisch nur das Gewicht – und das Ergebnis hinge sogar davon ab, ob man in g oder kg misst.",
    "Body mass in grams varies by about 800, the bill measurements by only a few millimetres. A distance measure would see practically only the mass – and the result would even depend on whether you measure in g or kg."
   ],
   "nachkomma": 2,
   "ok": [
    "24n76wc37k1",
    "k4gixzlhva",
    "ht518nngeu"
   ]
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Formel",
    "Formula"
   ],
   "frage": [
    "Was rechnet der <code>StandardScaler</code> für jedes Merkmal?",
    "What does the <code>StandardScaler</code> compute for each feature?"
   ],
   "erklaerung": [
    "Mittelwert abziehen, durch die Standardabweichung teilen. Die erste Formel ist der <code>MinMaxScaler</code> (Normierung auf [0, 1]).",
    "Subtract the mean, divide by the standard deviation. The first formula is the <code>MinMaxScaler</code> (normalisation to [0, 1])."
   ],
   "optionen": [
    [
     "z = (x − min) / (max − min)",
     "z = (x − min) / (max − min)"
    ],
    [
     "z = (x − μ) / σ",
     "z = (x − μ) / σ"
    ],
    [
     "z = x / max",
     "z = x / max"
    ],
    [
     "z = log(x)",
     "z = log(x)"
    ]
   ],
   "ok": [
    "10y79ps2vc2"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Nach dem Skalieren",
    "After scaling"
   ],
   "frage": [
    "Welche Varianz hat jedes Merkmal nach dem <code>StandardScaler</code>?",
    "What variance does each feature have after the <code>StandardScaler</code>?"
   ],
   "erklaerung": [
    "Mittelwert 0, Varianz 1 – alle Merkmale gehen gleich stark in den Abstand ein. Darum taugt die Varianz nach dem Skalieren auch nicht mehr, um Merkmale auszuwählen (Bonusmodul).",
    "Mean 0, variance 1 – all features count equally in the distance. That is also why variance after scaling is no longer useful for selecting features (bonus module)."
   ],
   "nachkomma": 0,
   "ok": [
    "1vg6p47v7at"
   ]
  }
 ],
 "daten": [
  "Pinguin-Datensatz aus seaborn: <code>sns.load_dataset(\"penguins\")</code>",
  "penguin dataset from seaborn: <code>sns.load_dataset(\"penguins\")</code>"
 ]
});

LP.modul({
 "id": "kmeans",
 "blatt": 3,
 "icon": "🎯",
 "titel": [
  "k-Means clustern",
  "Clustering with k-means"
 ],
 "kurz": [
  "Die Pinguine in drei Cluster teilen und mit den echten Arten vergleichen.",
  "Split the penguins into three clusters and compare them with the true species."
 ],
 "dauer": 20,
 "kapitel": [
  4
 ],
 "lernziele": [
  [
   "k-Means mit scikit-learn anwenden",
   "apply k-means with scikit-learn"
  ],
  [
   "Cluster mit der Ground Truth vergleichen",
   "compare clusters with the ground truth"
  ],
  [
   "Fehlzuordnungen erklären",
   "explain misassignments"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "info",
   "titel": [
    "Clustern",
    "Clustering"
   ],
   "text": [
    "<code>n_init=10</code> startet k-Means zehnmal mit verschiedenen Startzentren und behält das beste Ergebnis; <code>random_state=42</code> macht es reproduzierbar.",
    "<code>n_init=10</code> starts k-means ten times with different initial centres and keeps the best result; <code>random_state=42</code> makes it reproducible."
   ],
   "code": "from sklearn.preprocessing import StandardScaler\nfrom sklearn.cluster import KMeans\nX = StandardScaler().fit_transform(df[num])\ndf[\"cluster\"] = KMeans(n_clusters=3, n_init=10, random_state=42).fit_predict(X)\nprint(pd.crosstab(df[\"cluster\"], df[\"species\"]))"
  },
  {
   "id": "s2",
   "typ": "wahl",
   "titel": [
    "Clusternummern",
    "Cluster numbers"
   ],
   "frage": [
    "Cluster 0 enthält fast nur Gentoo. Was folgt daraus für andere Läufe?",
    "Cluster 0 contains almost only Gentoo. What follows for other runs?"
   ],
   "optionen": [
    [
     "Cluster 0 ist immer Gentoo.",
     "Cluster 0 is always Gentoo."
    ],
    [
     "Die Nummern sind willkürlich; man ordnet jedem Cluster die häufigste Art zu.",
     "The numbers are arbitrary; each cluster is assigned its most frequent species."
    ],
    [
     "Man muss die Nummern alphabetisch sortieren.",
     "The numbers must be sorted alphabetically."
    ],
    [
     "k-Means kennt die Arten.",
     "k-means knows the species."
    ]
   ],
   "ok": [
    "10zauo5yvfo"
   ]
  },
  {
   "id": "s3",
   "typ": "zahl",
   "titel": [
    "Fehlzuordnungen",
    "Misassignments"
   ],
   "code": "ct = pd.crosstab(df[\"cluster\"], df[\"species\"])\nart = ct.idxmax(axis=1)                # Cluster → häufigste Art\nfalsch = (df[\"cluster\"].map(art) != df[\"species\"]).sum()",
   "frage": [
    "Ordnen Sie jedem Cluster seine häufigste Art zu. Wie viele der 342 Pinguine landen in einem „falschen“ Cluster?",
    "Assign each cluster its most frequent species. How many of the 342 penguins end up in a “wrong” cluster?"
   ],
   "erklaerung": [
    "29 von 342, also 8,5 %.",
    "29 of 342, i.e. 8.5 %."
   ],
   "nachkomma": 0,
   "ok": [
    "184niwwtagz"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Adjusted Rand Index",
    "Adjusted Rand Index"
   ],
   "code": "from sklearn.metrics import adjusted_rand_score\nprint(adjusted_rand_score(df[\"species\"], df[\"cluster\"]))",
   "frage": [
    "Wie groß ist der Adjusted Rand Index zwischen Clustern und Arten? (2 Nachkommastellen)",
    "What is the Adjusted Rand Index between clusters and species? (2 decimals)"
   ],
   "erklaerung": [
    "1 bedeutet perfekte Übereinstimmung, 0 Zufall. Der ARI ist unabhängig von der Nummerierung der Cluster.",
    "1 means perfect agreement, 0 chance. The ARI does not depend on how the clusters are numbered."
   ],
   "nachkomma": 2,
   "ok": [
    "1c7y6afoc09",
    "1ozakmz6jnb",
    "fzoopqqbz5"
   ]
  },
  {
   "id": "s5",
   "typ": "wahl",
   "titel": [
    "Wo hakt es?",
    "Where does it fail?"
   ],
   "frage": [
    "Welche Arten werden verwechselt?",
    "Which species are confused?"
   ],
   "erklaerung": [
    "Gentoo bildet ein eigenes Cluster. Adelie und Chinstrap unterscheiden sich fast nur in der Schnabellänge; die drei anderen, überlappenden Merkmale verwässern diesen Unterschied. Auffällig: Die falsch zugeordneten Adelie sind fast alle große Männchen – das Clustering trennt teilweise nach Körpergröße statt nach Art.",
    "Gentoo forms its own cluster. Adelie and Chinstrap differ almost only in bill length; the three other, overlapping features dilute this difference. Notably, the misassigned Adelie are almost all large males – the clustering partly separates by body size rather than species."
   ],
   "optionen": [
    [
     "Gentoo und Adelie",
     "Gentoo and Adelie"
    ],
    [
     "Adelie und Chinstrap",
     "Adelie and Chinstrap"
    ],
    [
     "Gentoo und Chinstrap",
     "Gentoo and Chinstrap"
    ],
    [
     "alle drei gleich oft",
     "all three equally often"
    ]
   ],
   "ok": [
    "lkq0e6ibnv"
   ]
  }
 ],
 "daten": [
  "Pinguin-Datensatz aus seaborn: <code>sns.load_dataset(\"penguins\")</code>",
  "penguin dataset from seaborn: <code>sns.load_dataset(\"penguins\")</code>"
 ]
});

LP.modul({
 "id": "kmeans-ohne-skalierung",
 "blatt": 3,
 "icon": "📏",
 "titel": [
  "k-Means ohne Skalierung",
  "k-means without scaling"
 ],
 "kurz": [
  "Dasselbe Clustering auf den Rohdaten – und was dabei schiefgeht.",
  "The same clustering on the raw data – and what goes wrong."
 ],
 "dauer": 10,
 "kapitel": [
  4
 ],
 "lernziele": [
  [
   "den Effekt fehlender Skalierung messen",
   "measure the effect of missing scaling"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Fehlzuordnungen",
    "Misassignments"
   ],
   "frage": [
    "Clustern Sie <code>df[num]</code> ohne <code>StandardScaler</code> (sonst gleiche Einstellungen). Wie viele Pinguine sind jetzt falsch zugeordnet?",
    "Cluster <code>df[num]</code> without <code>StandardScaler</code> (otherwise same settings). How many penguins are misassigned now?"
   ],
   "nachkomma": 0,
   "ok": [
    "14k24yb9dwh"
   ]
  },
  {
   "id": "s2",
   "typ": "zahl",
   "titel": [
    "ARI",
    "ARI"
   ],
   "frage": [
    "Und der Adjusted Rand Index? (2 Nachkommastellen)",
    "And the Adjusted Rand Index? (2 decimals)"
   ],
   "nachkomma": 2,
   "ok": [
    "2crwg9nglov",
    "21pnn016a22",
    "2f8umvtsgnf"
   ]
  },
  {
   "id": "s3",
   "typ": "text",
   "titel": [
    "Dominierendes Merkmal",
    "Dominant feature"
   ],
   "frage": [
    "Nach welchem Merkmal teilt k-Means jetzt praktisch ein? (Spaltenname)",
    "By which feature does k-means now practically split? (column name)"
   ],
   "erklaerung": [
    "Die Cluster sind Gewichtsklassen (ca. 3,5 / 4,5 / 5,4 kg). Chinstrap bekommt kein eigenes Cluster mehr, weil Adelie und Chinstrap gleich schwer sind.",
    "The clusters are weight classes (approx. 3.5 / 4.5 / 5.4 kg). Chinstrap no longer gets its own cluster because Adelie and Chinstrap weigh the same."
   ],
   "ok": [
    "24hrrgyvo3a",
    "vmxucasshp",
    "23mclvhg92f",
    "1ok451grgsk"
   ]
  }
 ],
 "daten": [
  "Pinguin-Datensatz aus seaborn: <code>sns.load_dataset(\"penguins\")</code>",
  "penguin dataset from seaborn: <code>sns.load_dataset(\"penguins\")</code>"
 ]
});

LP.modul({
 "id": "merkmalsauswahl",
 "blatt": 3,
 "icon": "🧩",
 "titel": [
  "Korrelierte Merkmale aussortieren",
  "Removing correlated features"
 ],
 "kurz": [
  "Mit der Korrelationsmatrix redundante Merkmale finden und das Clustering verbessern.",
  "Find redundant features with the correlation matrix and improve the clustering."
 ],
 "dauer": 20,
 "kapitel": [
  4
 ],
 "lernziele": [
  [
   "Korrelationen berechnen und deuten",
   "compute and interpret correlations"
  ],
  [
   "Merkmale begründet auswählen",
   "select features with a reason"
  ]
 ],
 "schritte": [
  {
   "id": "s1",
   "typ": "zahl",
   "titel": [
    "Stärkste Korrelation",
    "Strongest correlation"
   ],
   "code": "print(df[num].corr().round(2))",
   "frage": [
    "Wie stark sind Flossenlänge und Gewicht korreliert? (2 Nachkommastellen)",
    "How strongly are flipper length and body mass correlated? (2 decimals)"
   ],
   "erklaerung": [
    "Große Pinguine haben lange Flossen. Beide Merkmale tragen weitgehend dieselbe Information – bei k-Means zählt die Körpergröße damit doppelt.",
    "Large penguins have long flippers. Both features carry largely the same information – in k-means body size thus counts twice."
   ],
   "nachkomma": 2,
   "ok": [
    "1ypsh93kk11",
    "1vw1kcmbjba",
    "10xggavb7gk"
   ]
  },
  {
   "id": "s2",
   "typ": "text",
   "titel": [
    "Welches entfernen?",
    "Which one to remove?"
   ],
   "frage": [
    "Sie entfernen bei |r| &gt; 0,8 das zweite Merkmal des Paares. Welche Spalte fällt weg?",
    "At |r| &gt; 0.8 you remove the second feature of the pair. Which column is dropped?"
   ],
   "hinweise": [
    [
     "Nur ein Paar liegt über 0,8. Die Spalten stehen in der Reihenfolge bill_length, bill_depth, flipper_length, body_mass.",
     "Only one pair is above 0.8. The column order is bill_length, bill_depth, flipper_length, body_mass."
    ]
   ],
   "ok": [
    "1azgf02xx3c",
    "27pldy9nlpa"
   ]
  },
  {
   "id": "s3",
   "typ": "wahl",
   "titel": [
    "Varianz als Kriterium?",
    "Variance as a criterion?"
   ],
   "frage": [
    "Warum kann man nach dem <code>StandardScaler</code> nicht die Merkmale mit der größten Varianz auswählen?",
    "Why can you not pick the features with the largest variance after the <code>StandardScaler</code>?"
   ],
   "erklaerung": [
    "Auf den Rohdaten (alle in mm) haben Flossenlänge und Schnabellänge die größte Varianz. Vorsicht: Varianz misst Streuung, nicht Trennkraft.",
    "On the raw data (all in mm) flipper length and bill length have the largest variance. Careful: variance measures spread, not separating power."
   ],
   "optionen": [
    [
     "Weil dann alle Varianzen 1 sind.",
     "Because then all variances are 1."
    ],
    [
     "Weil der Scaler die Reihenfolge der Spalten ändert.",
     "Because the scaler changes the column order."
    ],
    [
     "Weil Varianzen negativ werden.",
     "Because variances become negative."
    ],
    [
     "Das geht problemlos.",
     "That works fine."
    ]
   ],
   "ok": [
    "asst3hki2s"
   ]
  },
  {
   "id": "s4",
   "typ": "zahl",
   "titel": [
    "Zwei Merkmale",
    "Two features"
   ],
   "frage": [
    "Clustern Sie nur mit <code>flipper_length_mm</code> und <code>bill_length_mm</code> (standardisiert, sonst gleiche Einstellungen). Wie viele Pinguine sind falsch zugeordnet?",
    "Cluster with only <code>flipper_length_mm</code> and <code>bill_length_mm</code> (standardised, otherwise same settings). How many penguins are misassigned?"
   ],
   "nachkomma": 0,
   "ok": [
    "28nihhm1vgg"
   ]
  },
  {
   "id": "s5",
   "typ": "zahl",
   "titel": [
    "ARI mit zwei Merkmalen",
    "ARI with two features"
   ],
   "frage": [
    "Wie groß ist jetzt der Adjusted Rand Index? (2 Nachkommastellen)",
    "What is the Adjusted Rand Index now? (2 decimals)"
   ],
   "erklaerung": [
    "Besser als mit allen vier Merkmalen (0,79): Die Schnabellänge – der einzige Unterschied zwischen Adelie und Chinstrap – ist jetzt eines von zwei statt von vier Merkmalen. Weniger, aber passende Merkmale schlagen viele.",
    "Better than with all four features (0.79): bill length – the only difference between Adelie and Chinstrap – is now one of two instead of four features. Fewer but fitting features beat many."
   ],
   "nachkomma": 2,
   "ok": [
    "hg6n85uk44",
    "2fofqr35t73",
    "3uceizkfb9"
   ]
  }
 ],
 "daten": [
  "Pinguin-Datensatz aus seaborn: <code>sns.load_dataset(\"penguins\")</code>",
  "penguin dataset from seaborn: <code>sns.load_dataset(\"penguins\")</code>"
 ],
 "bonus": true
});
