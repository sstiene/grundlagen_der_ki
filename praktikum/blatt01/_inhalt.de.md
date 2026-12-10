**Lernziele:** Kennenlernen zentraler Python-Bibliotheken zum Arbeiten mit tabellarischen Daten und Bilddaten sowie zur Datenvisualisierung.

**Vorbereitung:** Laden Sie sich das Aufgabenblatt 01 herunter. Legen Sie in Ihrem lokalen Arbeitsverzeichnis einen Ordner mit dem Namen *01_HSbenutzername1_HSbenutzername2* an. Dort legen Sie eine Kopie des Aufgabenblattes ab.

::: {.callout-note title="Vorwort"}

Die Aufgaben sind für eine Woche konzipiert und in der Regel nicht in den 1,5 Stunden Praktikum schaffbar. Nutzen Sie die Zeit im Praktikum, um Fragen zu stellen, so dass Sie in der Lage sind, die Aufgaben selbstständig umzusetzen. Natürlich können ChatGPT und Co. diesen Aufgabenzettel perfekt lösen. Sie dürfen gerne das LLM Ihrer Wahl zur Unterstützung heranziehen. Der Lerneffekt ist in meiner Erfahrung jedoch höher, wenn Sie zunächst versuchen, die Aufgabe eigenständig zu lösen, und sich erst anschließend die Lösung generieren und erklären lassen. Sollten Sie sich die Lösung generieren lassen, stellen Sie unbedingt sicher, dass Sie den Lösungsweg verstanden haben.

:::

## Aufgabe 1: Einrichten einer Python-ML-Umgebung

Es existieren viele Bibliotheken in Python, die im Bereich KI eingesetzt werden. Dies umfasst das Einlesen und Verarbeiten von Daten, die Visualisierung von Daten sowie Machine-Learning-Modelle. Zunächst installieren wir zentrale Bibliotheken, die in der Datenanalyse und im Machine Learning häufig verwendet werden. Die Installation erfolgt über den Python-Paketmanager `pip`. Anschließend prüfen wir, ob alle Pakete korrekt installiert wurden, indem wir sie in Python importieren. Eine funktionierende Umgebung ist Voraussetzung für alle weiteren Übungen.

[Aufgabe 1.1]{.aufgabe-nr} Installieren Sie die Pakete `pandas`, `sklearn`, `seaborn`, `opencv`, `ultralytics` und `pytorch`.

[Aufgabe 1.2]{.aufgabe-nr} Prüfen Sie die Installation, indem Sie die Pakete in einem kurzen Python-Skript importieren und die jeweilige Versionsnummer ausgeben. Welche Versionen haben Sie installiert?

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   Python pip: <https://pip.pypa.io/en/stable/getting-started/>
-   Sklearn: <https://scikit-learn.org/stable/>
-   Pandas: <https://pandas.pydata.org/>
-   Seaborn: <https://seaborn.pydata.org/>
-   OpenCV: <https://opencv.org/>
-   Ultralytics/Yolo: <https://docs.ultralytics.com/>
-   Pytorch: <https://pytorch.org/>

:::

## Aufgabe 2: Einlesen und Analysieren von tabellarischen Daten

Sie können unter dem unten angegebenen Link einen CropYield-Datensatz (*crop_yield.csv*) herunterladen. Dieser Datensatz enthält landwirtschaftliche Daten und ist darauf ausgelegt, den Ernteertrag (in Tonnen pro Hektar) basierend auf verschiedenen Faktoren vorherzusagen. Der Datensatz kann für Regressionsaufgaben im Machine Learning verwendet werden.

[Aufgabe 2.1]{.aufgabe-nr} Schreiben Sie ein Programm, das den Datensatz mit Hilfe von `pandas` einliest.

[Aufgabe 2.2]{.aufgabe-nr} Verwenden Sie die `pandas`-Bordmittel, um Informationen über den Datensatz herauszufinden: Welche Spalten gibt es? Welche Datentypen haben die Werte in den einzelnen Spalten? Wie viele Datensamples gibt es? Was sind die Minimal- und Maximalwerte je Spalte?

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 2.3]{.aufgabe-nr} Erweitern Sie Ihr Skript und erzeugen Sie einen gefilterten Datensatz, der nur Werte beinhaltet, an denen mehr als 100 mm Regen gefallen ist und ein Ertrag von über 7 t/ha erreicht wurde. Wie viele Datensamples verbleiben?

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   Datensatz: <https://www.kaggle.com/datasets/samuelotiattakorah/agriculture-crop-yield>
-   Pandas: <https://pandas.pydata.org/docs/>

:::

## Aufgabe 3: Datenvisualisierung

Ein Bild sagt mehr als tausend Zahlen. Nachdem Sie in Aufgabe 2 einen Datensatz mit `pandas` eingelesen und erkundet haben, möchten wir nun erste Beziehungen zwischen den Variablen visualisieren. Wir verwenden dafür die Bibliothek `seaborn`, um einfache Scatterplots zu erzeugen. Ziel ist nicht, sofort ein Modell zu trainieren, sondern ein visuelles Gefühl für die Daten zu entwickeln:

-   Welche Variablen könnten für Vorhersagen interessant sein?
-   Gibt es Ausreißer oder besondere Muster?
-   Wie hängen zwei oder mehrere Merkmale zusammen?

[Aufgabe 3.1]{.aufgabe-nr} Erstellen Sie einen Scatterplot, der die Niederschlagsmenge dem Ertrag gegenüberstellt. Sie werden merken, dass die Visualisierung etwas Zeit braucht und Sie auch den einzelnen Datenpunkt nicht mehr erkennen können. Reduzieren Sie daher den Datensatz unter Verwendung der `pandas`-Funktion `sample` um den Faktor 1000, bevor Sie ihn visualisieren. Welchen Zusammenhang können Sie erkennen?

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 3.2]{.aufgabe-nr} Erweitern Sie Ihre Analyse, indem Sie als `hue`-Wert des Scatterplots die Temperatur oder die Fruchtart setzen. Dadurch werden die Punkte in der Visualisierung entsprechend eingefärbt. Ist ein Zusammenhang zu erkennen? Kann es sich bei diesen Daten um reale Daten handeln?

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   Seaborn Scatterplot: <https://seaborn.pydata.org/generated/seaborn.scatterplot.html>
-   Pandas Sample: <https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sample.html>

:::

## Aufgabe 4: Arbeiten mit Bildern

Viele Machine-Learning-Anwendungen liegen im Bereich Computer Vision und interpretieren Bilder. Um solche Modelle zu erstellen, werden große Bild-Datensätze benötigt. In dieser Aufgabe lernen Sie den Umgang mit Bilddaten und OpenCV kennen.

[Aufgabe 4.1]{.aufgabe-nr} Lesen Sie das Bild *example.jpg* ein. OpenCV liest Bilder als BGR ein. Konvertieren Sie daher das eingelesene Bild als Erstes in ein RGB-Bild mit Hilfe der Funktion `cvtColor`.

[Aufgabe 4.2]{.aufgabe-nr} Geben Sie mit Hilfe der Funktion `shape` die Höhe, Breite und Anzahl der Kanäle aus.

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 4.3]{.aufgabe-nr} Erzeugen Sie ein zweites Bild, indem Sie das erste Bild auf 200x200 Pixel zuschneiden.

[Aufgabe 4.4]{.aufgabe-nr} Erzeugen Sie ein drittes Bild, indem Sie das erste Bild auf 200x200 Pixel skalieren. Verwenden Sie dazu die Funktion `resize`.

[Aufgabe 4.5]{.aufgabe-nr} Visualisieren Sie die drei Bilder mit Hilfe von `matplotlib`.

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   OpenCV BGR/RGB: <https://note.nkmk.me/en/python-opencv-bgr-rgb-cvtcolor/>
-   Crop/Resize: <https://opencv.org/blog/resizing-and-rescaling-images-with-opencv/>

:::

## Aufgabe 5: Personenerkennung mit OpenCV und Yolo

Das Skript *test_yolo.py* liest die Kamera Ihres Laptops aus, erkennt Personen darin und visualisiert sie. Testen Sie das Skript.

[Aufgabe 5.1]{.aufgabe-nr} Testen Sie die Grenzen der Personenerkennung. Wann funktioniert es noch? Beschreiben Sie wie Sie vorgegangen sind.

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 5.2]{.aufgabe-nr} Nutzen Sie ein LLM Ihrer Wahl und lassen Sie sich den Quelltext erklären. Kommentieren Sie ihn anschließend.

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   Ultralytics/Yolo: <https://docs.ultralytics.com/>
-   OpenCV VideoCapture: <https://docs.opencv.org/4.x/>

:::

## Aufgabe 6: Eigene Trainingsdaten erzeugen mit einem Online-Labeler

Das YOLO-Modell aus Aufgabe 5 ist vortrainiert und kennt nur die Klassen des COCO-Datensatzes. Möchten Sie ein Objekt erkennen, das dort nicht vorkommt, müssen Sie das Modell mit eigenen Daten nachtrainieren. Dazu wird zu jedem Bild die Information benötigt, wo sich das Objekt befindet und um welche Klasse es sich handelt. Dieses Annotieren (Labeln) ist in der Praxis der aufwendigste Teil eines Computer-Vision-Projekts. Wir verwenden dafür den Online-Labeler `makesense.ai`: Er läuft vollständig im Browser, benötigt keine Installation und keine Anmeldung, und die Bilder werden nicht an einen Server übertragen.

::: {.callout-note title="Hinweis zum Datenschutz"}

Labeln Sie ausschließlich Gegenstände. Verwenden Sie keine Bilder, auf denen Personen erkennbar sind, und keine Bilder Dritter.

:::

[Aufgabe 6.1]{.aufgabe-nr} Nehmen Sie 15 bis 20 Bilder eines Alltagsgegenstands auf, der nicht zu den COCO-Klassen gehört (z. B. Kaffeebecher mit Hochschullogo, Tacker, Whiteboardmarker). Variieren Sie dabei Abstand, Perspektive, Hintergrund und Beleuchtung. Warum ist diese Variation für ein späteres Training wichtig?

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 6.2]{.aufgabe-nr} Öffnen Sie den Online-Labeler <https://www.makesense.ai/>, laden Sie Ihre Bilder hoch und wählen Sie *Object Detection*. Legen Sie eine Labelliste mit Ihrer Klasse an und zeichnen Sie in jedem Bild eine Bounding Box um jedes Vorkommen des Gegenstands.

[Aufgabe 6.3]{.aufgabe-nr} Exportieren Sie die Annotationen im YOLO-Format (*Actions* → *Export Annotations*). Sie erhalten pro Bild eine *.txt*-Datei wie unten dargestellt. Öffnen Sie eine davon in einem Texteditor: Was bedeuten die fünf Zahlen je Zeile, in welchem Wertebereich liegen sie und warum?

```
# bild_003.txt
0 0.512 0.437 0.204 0.318
0 0.781 0.652 0.132 0.221
```

[✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 6.4]{.aufgabe-nr} Schreiben Sie ein Skript, das ein Bild und die zugehörige Label-Datei einliest, die Werte in Pixelkoordinaten zurückrechnet und die Bounding Boxen mit `cv2.rectangle` in das Bild zeichnet. Nutzen Sie dafür Ihre Ergebnisse aus Aufgabe 4. Stimmen die gezeichneten Boxen mit Ihren Annotationen überein?

[Aufgabe 6.5]{.aufgabe-nr} Messen Sie, wie lange Sie für das Labeln eines Bildes gebraucht haben, und rechnen Sie hoch: Wie lange würde das Labeln von 10.000 Bildern dauern? Welche Konsequenz ergibt sich daraus für reale ML-Projekte?

[✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   Online-Labeler: <https://www.makesense.ai/>
-   YOLO-Datenformat: <https://docs.ultralytics.com/datasets/detect/>
-   Alternative Labeler: <https://www.cvat.ai/> und <https://labelstud.io/>

:::

::: {.callout-important title="Abgabe"}

Für die Abgabe komprimieren Sie die Dateien *aufgabe2.py*, *aufgabe3.py*, *aufgabe4.py*, *test_yolo_kommentiert.py* und *aufgabe6.py*, Ihre exportierten Label-Dateien (nur die *.txt*-Dateien, nicht die Bilder) sowie das ausgefüllte Übungsblatt 01 in ein **.zip**-Archiv (nur ZIP, keine anderen Archiv-Formate!) mit dem Namen *01_HSbenutzername1_HSbenutzername2.zip*. Dieses Archiv laden Sie dann im Abgabebereich der Veranstaltung *Grundlagen der Künstlichen Intelligenz (Praktikum)* im Learning Management System (LMS) ILIAS hoch.

:::
