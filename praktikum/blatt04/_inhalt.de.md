**Lernziele:**

-   **überwachtes Lernen** verstehen
-   erste **Klassifikationsmodelle** trainieren und evaluieren
-   **Trainings- und Testdaten** korrekt aufteilen
-   **Modellleistung** messen (Accuracy, Confusion Matrix)
-   Visualisieren von **Entscheidungsgrenzen** (2D-Beispiel)
-   Reflexion: **Grenzen von einfachen Klassifikatoren** erkennen

**Vorbereitung:** Laden Sie sich das Aufgabenblatt 04 herunter. Legen Sie in Ihrem lokalen Arbeitsverzeichnis einen Ordner mit dem Namen *04_HSbenutzername1_HSbenutzername2* an. Dort legen Sie eine Kopie des Aufgabenblattes ab.

::: {.callout-note title="Vorwort"}

Die Aufgaben sind für eine Woche konzipiert und in der Regel nicht in den 1,5 Stunden Praktikum schaffbar. Nutzen Sie die Zeit im Praktikum, um Fragen zu stellen, so dass Sie in der Lage sind, die Aufgaben selbstständig umzusetzen. Natürlich können ChatGPT und Co. diesen Aufgabenzettel perfekt lösen. Sie dürfen gerne das LLM Ihrer Wahl zur Unterstützung heranziehen. Der Lerneffekt ist in meiner Erfahrung jedoch höher, wenn Sie zunächst versuchen, die Aufgabe eigenständig zu lösen, und sich erst anschließend die Lösung generieren und erklären lassen. Sollten Sie sich die Lösung generieren lassen, stellen Sie unbedingt sicher, dass Sie den Lösungsweg verstanden haben.

:::

## Aufgabe 1: Klassifikation – Iris-Datensatz

Der Iris-Datensatz enthält Messungen von 150 Schwertlilien der drei Arten *setosa*, *versicolor* und *virginica* (je 50): Länge und Breite der Kelch- und der Kronblätter. Ziel ist es, aus diesen vier Merkmalen die Art vorherzusagen. Anders als beim Clustering in Aufgabenblatt 03 sind die Klassen beim Training bekannt – das ist überwachtes Lernen.

[Aufgabe 1.1]{.aufgabe-nr} Datenvorbereitung:

-   Laden Sie den `iris`-Datensatz mit Hilfe von `sklearn` (`load_iris`).
-   Teilen Sie die Daten mit `train_test_split` in 80 % Trainings- und 20 % Testdaten auf (`stratify=y`). Warum darf das Modell die Testdaten beim Training nicht sehen, und was bewirkt `stratify`?

    [✍ Antwort im PDF-Formular]{.antwort}

-   Normalisieren Sie die Merkmale mit dem `StandardScaler`. Warum wird der Scaler nur auf den Trainingsdaten angepasst (`fit`) und auf die Testdaten nur angewendet (`transform`)?

    [✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 1.2]{.aufgabe-nr} Dimensionsreduktion: Reduzieren Sie die normierten Merkmale mit einer PCA (`PCA` aus `sklearn.decomposition`) auf zwei Dimensionen. Wozu dient dieser Schritt hier, und was geht dabei möglicherweise verloren?

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 1.3]{.aufgabe-nr} Klassifikatoren trainieren: Trainieren Sie auf den PCA-Daten einen k-Nearest-Neighbors-Klassifikator (`KNeighborsClassifier` mit *k*=5), einen Entscheidungsbaum (`DecisionTreeClassifier` mit `max_depth=3`) und einen Random Forest (`RandomForestClassifier` mit 50 Bäumen). Beschreiben Sie kurz, wie die drei Verfahren eine Vorhersage treffen.

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 1.4]{.aufgabe-nr} Evaluation: Berechnen Sie für alle drei Klassifikatoren die Accuracy (`accuracy_score`) und die Confusion Matrix (`confusion_matrix`) auf den Testdaten. Welcher Klassifikator schneidet am besten ab, und welche Klassen werden verwechselt?

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 1.5]{.aufgabe-nr} Visualisierung: Stellen Sie die Vorhersagen des KNN-Klassifikators im PCA-Raum dar, getrennt für Trainings- und Testdaten und eingefärbt nach der echten Klasse. Markieren Sie falsch vorhergesagte Punkte als X in der Farbe ihrer echten Klasse. Visualisieren Sie anschließend die Entscheidungsgrenzen aller drei Klassifikatoren nebeneinander: Lassen Sie jeden Klassifikator dazu jeden Punkt eines feinen Gitters (`np.meshgrid`) vorhersagen und färben Sie die Flächen mit `plt.contourf` in hellen Varianten der Klassenfarben ein (`ListedColormap`). Wo verlaufen die Entscheidungsgrenzen, und wo liegen die Fehler? Welche Grenzen eines einfachen Klassifikators werden hier sichtbar?

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-note title="Bonus für Schnelle"}

-   Vergleichen Sie für alle drei Klassifikatoren die Accuracy auf den Trainings- und auf den Testdaten. Was fällt beim Random Forest auf?
-   Trainieren Sie den KNN-Klassifikator mit *k* = 1, 5, 15 und 50 Nachbarn und vergleichen Sie jeweils die Accuracy auf Trainings- und Testdaten. Was beobachten Sie, und welche Rolle spielt *k*?

    [✍ Antwort im PDF-Formular]{.antwort}

:::

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   Sklearn load_iris: <https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_iris.html>
-   Sklearn train_test_split: <https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html>
-   Sklearn PCA: <https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html>
-   Sklearn KNeighborsClassifier: <https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html>
-   Sklearn DecisionTreeClassifier: <https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html>
-   Sklearn RandomForestClassifier: <https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html>
-   Sklearn Confusion Matrix: <https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html>
-   Entscheidungsgrenzen verschiedener Klassifikatoren (Beispiel): <https://scikit-learn.org/stable/auto_examples/classification/plot_classifier_comparison.html>

:::

::: {.callout-important title="Abgabe"}

Für die Abgabe komprimieren Sie die Datei *aufgabe1.py* sowie das ausgefüllte Übungsblatt 04 in ein **.zip**-Archiv (nur ZIP, keine anderen Archiv-Formate!) mit dem Namen *04_HSbenutzername1_HSbenutzername2.zip*. Dieses Archiv laden Sie dann im Abgabebereich der Veranstaltung *Grundlagen der Künstlichen Intelligenz (Praktikum)* im Learning Management System (LMS) ILIAS hoch.

:::
