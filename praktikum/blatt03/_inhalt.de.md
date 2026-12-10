**Lernziele:**

-   verstehen, wie **k-Means-Clustering** funktioniert
-   Daten **vorbereiten, skalieren und visualisieren**
-   Unterschiede zwischen **Clustering und Ground Truth** erkennen
-   Einfluss von **Feature-Skalierung und Korrelation** auf unüberwachtes Lernen verstehen
-   Ergebnisse interpretieren und kritisch reflektieren

**Vorbereitung:** Laden Sie sich das Aufgabenblatt 03 herunter. Legen Sie in Ihrem lokalen Arbeitsverzeichnis einen Ordner mit dem Namen *03_HSbenutzername1_HSbenutzername2* an. Dort legen Sie eine Kopie des Aufgabenblattes ab.

::: {.callout-note title="Vorwort"}

Die Aufgaben sind für eine Woche konzipiert und in der Regel nicht in den 1,5 Stunden Praktikum schaffbar. Nutzen Sie die Zeit im Praktikum, um Fragen zu stellen, so dass Sie in der Lage sind, die Aufgaben selbstständig umzusetzen. Natürlich können ChatGPT und Co. diesen Aufgabenzettel perfekt lösen. Sie dürfen gerne das LLM Ihrer Wahl zur Unterstützung heranziehen. Der Lerneffekt ist in meiner Erfahrung jedoch höher, wenn Sie zunächst versuchen, die Aufgabe eigenständig zu lösen, und sich erst anschließend die Lösung generieren und erklären lassen. Sollten Sie sich die Lösung generieren lassen, stellen Sie unbedingt sicher, dass Sie den Lösungsweg verstanden haben.

:::

## Aufgabe 1: Clustering

Die Bibliothek `seaborn` bringt verschiedene Datensätze mit. In dieser Aufgabe wird der Pinguin-Datensatz (`penguins`) verwendet. Ziel ist es, ein Gefühl für die Daten zu bekommen und sie per k-Means in Cluster aufzuteilen.

[Aufgabe 1.1]{.aufgabe-nr} Datenvorbereitung:

-   Laden Sie den `penguins`-Datensatz mit Hilfe von `seaborn`.
-   Visualisieren Sie ihn mit einem `seaborn`-Pairplot. Welche Merkmale trennen die Klassen auf?

    [✍ Antwort im PDF-Formular]{.antwort}

-   Reduzieren Sie den Datensatz auf alle numerischen Werte (`select_dtypes`).
-   Normalisieren Sie die verbliebenen numerischen Werte (`StandardScaler` aus `sklearn`). Warum könnte das Normalisieren wichtig sein?

    [✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 1.2]{.aufgabe-nr} Clustering: Nutzen Sie das k-Means-Clustering von `sklearn` (`KMeans`), um die Pinguine in drei Cluster aufzuteilen.

[Aufgabe 1.3]{.aufgabe-nr} Visualisieren Sie das Ergebnis. Erzeugen Sie dazu zwei Scatterplots: einen Plot, der gleichen Clustern die gleiche Farbe gibt, und einen Scatterplot, der gleichen Pinguinspezies die gleiche Farbe gibt.

Ihr Ergebnis sollte ungefähr so aussehen:

![](b03_kmeans_ergebnis.png){fig-align="center"}

Im rechten Bild wurden zusätzlich die falsch geclusterten Punkte markiert. Welche Pinguinklassen werden bereits gut getrennt und wo kann das Clustering noch nicht gut zwischen den Klassen unterscheiden? Nutzen Sie für Ihre Analyse hier auch den Pairplot.

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 1.4]{.aufgabe-nr} Führen Sie das Clustering ohne vorherige Normierung der Daten durch. Welche Unterschiede sehen Sie zwischen normierten und unnormierten Daten im Clustering-Ergebnis? Welche Features dominieren ohne Normierung?

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-note title="Bonus für Schnelle"}

-   Versuchen Sie selbst, das rechte Bild zu erzeugen, indem Sie bestimmen, welche Punkte falsch zugeordnet wurden.
-   Erzeugen Sie sich eine Korrelationsmatrix der normalisierten Werte und überlegen Sie, welche Features sich wahrscheinlich nicht zum Clustern eignen. Was bedeutet es, wenn Merkmale korreliert sind?

    [✍ Antwort im PDF-Formular]{.antwort}

-   Entfernen Sie hochkorrelierte Features (Korrelation > 0,8).
-   Bestimmen Sie dann die Varianz innerhalb der verbleibenden Features.
-   Wählen Sie die beiden Features mit der höchsten Varianz aus und führen Sie das Clustering erneut durch.

:::

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   k-Means (Video): <https://www.youtube.com/watch?v=4b5d3muPQmA>
-   Sklearn KMeans: <https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html>
-   Pinguin-Datensatz (Kaggle): <https://www.kaggle.com/code/tirendazacademy/penguin-dataset-data-visualization-with-seaborn>

:::

::: {.callout-important title="Abgabe"}

Für die Abgabe komprimieren Sie die Datei *aufgabe1.py* sowie das ausgefüllte Übungsblatt 03 in ein **.zip**-Archiv (nur ZIP, keine anderen Archiv-Formate!) mit dem Namen *03_HSbenutzername1_HSbenutzername2.zip*. Dieses Archiv laden Sie dann im Abgabebereich der Veranstaltung *Grundlagen der Künstlichen Intelligenz (Praktikum)* im Learning Management System (LMS) ILIAS hoch.

:::
