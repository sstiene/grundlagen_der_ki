Rohdaten, wie sie bspw. mit verschiedenen Sensoren erfasst werden können, eignen sich nicht direkt zum KI-Training. Der Schritt der Datenerfassung und -verarbeitung ist der aufwendigste bei der Erstellung eines KI-Modells und benötigt ca. 80 % der Zeit.

**Lernziele:**

-   typische **Probleme von Rohdaten** erkennen
-   grundlegende **Datenbereinigung (Cleaning)** durchführen
-   **Ausreißer und fehlerhafte Daten** identifizieren
-   verstehen, wie sowohl **tabellarische Daten als auch Bilddaten** für ML vorbereitet werden

**Vorbereitung:** Laden Sie sich das Aufgabenblatt 02 herunter. Legen Sie in Ihrem lokalen Arbeitsverzeichnis einen Ordner mit dem Namen *02_HSbenutzername1_HSbenutzername2* an. Dort legen Sie eine Kopie des Aufgabenblattes ab.

::: {.callout-note title="Vorwort"}

Die Aufgaben sind für eine Woche konzipiert und in der Regel nicht in den 1,5 Stunden Praktikum schaffbar. Nutzen Sie die Zeit im Praktikum, um Fragen zu stellen, so dass Sie in der Lage sind, die Aufgaben selbstständig umzusetzen. Natürlich können ChatGPT und Co. diesen Aufgabenzettel perfekt lösen. Sie dürfen gerne das LLM Ihrer Wahl zur Unterstützung heranziehen. Der Lerneffekt ist in meiner Erfahrung jedoch höher, wenn Sie zunächst versuchen, die Aufgabe eigenständig zu lösen, und sich erst anschließend die Lösung generieren und erklären lassen. Sollten Sie sich die Lösung generieren lassen, stellen Sie unbedingt sicher, dass Sie den Lösungsweg verstanden haben.

:::

## Aufgabe 1: Data Cleaning

Im Praktikumsordner liegt die Datei *animal_data_dirty.csv*. Die Datensamples in dieser Datei haben verschiedene Probleme und sollten vor der Verwendung im Rahmen einer Modellerstellung bereinigt werden.

[Aufgabe 1.1]{.aufgabe-nr} Öffnen Sie die Datei zunächst in Excel (oder einem anderen CSV-Viewer Ihrer Wahl). Welche Probleme könnten im Datensatz vorhanden sein?

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 1.2]{.aufgabe-nr} Schreiben Sie ein Python-Skript, das den Datensatz einliest, mit `pandas`-Bordmitteln bereinigt und den bereinigten Datensatz abspeichert.

[Aufgabe 1.3]{.aufgabe-nr} Überlegen Sie, welche Aspekte von Data Cleaning bei Bildern notwendig sein könnten.

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   Video Data Cleaning (Einführung): <https://www.youtube.com/watch?v=WpX2F2BS3Qc>
-   Video Data Cleansing: <https://www.youtube.com/watch?v=kCP-H8VRDCw>

:::

## Aufgabe 2: Outlier Detection

In dieser Aufgabe lernen Sie zum ersten Mal `scikit-learn` kennen. Scikit-learn ist eine sehr umfangreiche Bibliothek und enthält viele relevante ML-Algorithmen. In dieser Aufgabe sollen mit Hilfe des Isolation-Forest-Algorithmus Outlier in einem Datensatz gefunden werden.

Manche Ausreißer sind wirklich interessante Datenpunkte und wichtig für die Analyse. Beispiel: Ein besonders hoher Ertrag oder eine seltene Krankheit kann wertvolle Information enthalten. Outlier können aber auch Probleme verursachen. Viele ML-Algorithmen (z. B. lineare Regression, k-Means, PCA) werden stark von extremen Werten beeinflusst. Ein einziger sehr hoher oder niedriger Wert kann z. B. die Gewichte einer linearen Regression komplett verzerren. Outlier Detection heißt daher erst einmal identifizieren, nicht automatisch löschen.

[Aufgabe 2.1]{.aufgabe-nr} Erstellen Sie mit Hilfe der `sklearn`-Funktion `make_blobs` einen künstlichen Datensatz mit 300 Samples und 2 Clustern. Erzeugen Sie dann mit der `numpy`-Funktion `random.uniform` 10 zusätzliche zufällige Datenpunkte (Outlier). Fügen Sie diese Outlier den anderen Daten hinzu (`X = np.vstack([X, outliers])`).

[Aufgabe 2.2]{.aufgabe-nr} Visualisieren Sie die Daten mit Hilfe eines `matplotlib`-Scatterplots.

[Aufgabe 2.3]{.aufgabe-nr} Erkennen Sie mit Hilfe des Isolation-Forest-Algorithmus die Outlier und visualisieren Sie diese mit `matplotlib`.

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   Scikit-learn: <https://scikit-learn.org/stable/index.html>
-   Sklearn make_blobs: <https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_blobs.html>
-   NumPy random.uniform: <https://numpy.org/doc/stable/reference/random/generated/numpy.random.uniform.html>
-   Scatterplots (Python Data Science Handbook): <https://jakevdp.github.io/PythonDataScienceHandbook/04.02-simple-scatter-plots.html>
-   Matplotlib Scatterplot: <https://matplotlib.org/stable/gallery/shapes_and_collections/scatter.html>
-   Isolation Forest (Tutorial): <https://www.datacamp.com/tutorial/isolation-forest>
-   Sklearn Isolation Forest: <https://scikit-learn.org/stable/modules/outlier_detection.html#isolation-forest>

:::

## Aufgabe 3: Vom Einzelbild zum Bild-Datensatz

Um von einem einzelnen Bild zu einem Bilddatensatz zu kommen, sind verschiedene Schritte durchzuführen:

-   Einzelbild verstehen (Dateiformat, Auflösung, Farbkanäle, …)
-   Technisches Cleaning (Bild defekt, falsche Auflösung, …)
-   Mehrere Bilder laden (Wo liegen die Daten und wie sind sie organisiert? …)
-   Konsistente Darstellung erzwingen (gleiche Größe, Farbraum, Auflösung, …)
-   Qualitätsprüfung und Cleaning (defekte Bilder, extrem helle/dunkle, falscher Inhalt)
-   Labeling (Annotieren der Bilder: Klassen, Segmente, …)
-   Bilder in einer Dataset-Struktur ablegen

[Aufgabe 3.1]{.aufgabe-nr} Laden Sie sich 10 Bilder eines Objekts in einen Ordner herunter (bspw. über die Google-Bildersuche).

[Aufgabe 3.2]{.aufgabe-nr} Führen Sie das technische Cleaning durch und erzeugen Sie eine konsistente Darstellung mit OpenCV.

::: {.callout-important title="Abgabe"}

Für die Abgabe komprimieren Sie die Dateien *aufgabe1.py*, *aufgabe2.py* und *aufgabe3.py* sowie das ausgefüllte Übungsblatt 02 in ein **.zip**-Archiv (nur ZIP, keine anderen Archiv-Formate!) mit dem Namen *02_HSbenutzername1_HSbenutzername2.zip*. Dieses Archiv laden Sie dann im Abgabebereich der Veranstaltung *Grundlagen der Künstlichen Intelligenz (Praktikum)* im Learning Management System (LMS) ILIAS hoch.

:::
