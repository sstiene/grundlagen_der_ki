**Lernziele:**

-   Grundverständnis der **objektorientierten Programmierung** in Python
-   verstehen, wie ein **neuronales Netz in PyTorch** definiert wird
-   verstehen, wie man ein **eigenes Netz** definiert
-   Umgang mit dem **PyTorch-DataLoader**
-   **Trainieren** eines eigenen Netzes
-   **Speichern** des trainierten Netzes als ONNX

**Vorbereitung:** Laden Sie sich das Aufgabenblatt 05 herunter. Legen Sie in Ihrem lokalen Arbeitsverzeichnis einen Ordner mit dem Namen *05_HSbenutzername1_HSbenutzername2* an. Dort legen Sie eine Kopie des Aufgabenblattes ab. Aktivieren Sie die virtuelle Umgebung (venv), in der PyTorch installiert ist, und installieren Sie dort zusätzlich die Pakete für den ONNX-Export und die Visualisierung: `pip install onnx onnxscript netron`.

::: {.callout-note title="Vorwort"}

Die Aufgaben sind für eine Woche konzipiert und in der Regel nicht in den 1,5 Stunden Praktikum schaffbar. Nutzen Sie die Zeit im Praktikum, um Fragen zu stellen, so dass Sie in der Lage sind, die Aufgaben selbstständig umzusetzen. Natürlich können ChatGPT und Co. diesen Aufgabenzettel perfekt lösen. Sie dürfen gerne das LLM Ihrer Wahl zur Unterstützung heranziehen. Der Lerneffekt ist in meiner Erfahrung jedoch höher, wenn Sie zunächst versuchen, die Aufgabe eigenständig zu lösen, und sich erst anschließend die Lösung generieren und erklären lassen. Sollten Sie sich die Lösung generieren lassen, stellen Sie unbedingt sicher, dass Sie den Lösungsweg verstanden haben.

:::

## Aufgabe 1: Objektorientierte Programmierung

[Aufgabe 1.1]{.aufgabe-nr} Selbststudium:

-   Machen Sie sich mit dem Konzept der objektorientierten Programmierung vertraut, zum Beispiel mit dem Video <https://www.youtube.com/watch?v=MOAjPjovzW8> und einem LLM Ihrer Wahl.
-   Erklären Sie in eigenen Worten die Begriffe Klasse, Objekt, Konstruktor, Methode und Vererbung.

    [✍ Antwort im PDF-Formular]{.antwort}

## Aufgabe 2: Ein eigenes neuronales Netz in PyTorch definieren

[Aufgabe 2.1]{.aufgabe-nr} Die Klasse `SimpleClassifier`: Erstellen Sie eine Python-Datei *my_first_model.py*. Definieren Sie darin eine Klasse `SimpleClassifier`, die von `torch.nn.Module` erbt.

-   Implementieren Sie den Konstruktor (die `__init__`-Methode).
-   Der Konstruktor soll die Anzahl der Neuronen je Layer übergeben bekommen.
-   Instanziieren Sie die linearen Layer (`nn.Linear`) für ein Netz mit
    -   Input Layer (z. B. 4 Features),
    -   Hidden Layer (16 Neuronen),
    -   Output Layer (3 Klassen).

    Wie viele `nn.Linear`-Layer benötigen Sie dafür, und warum?

    [✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 2.2]{.aufgabe-nr} Den Datenfluss (Forward Pass) festlegen: Schreiben Sie die `forward`-Methode für Ihre Klasse.

-   Nutzen Sie die ReLU-Aktivierungsfunktion nach dem ersten Layer (also für den Hidden Layer); auf den Output Layer folgt keine Aktivierung.
-   Stellen Sie sicher, dass die Daten sequenziell durch das Netz fließen.
-   Warum folgt auf den Output Layer keine ReLU, und wozu dient die ReLU nach dem Hidden Layer?

    [✍ Antwort im PDF-Formular]{.antwort}

[Aufgabe 2.3]{.aufgabe-nr} Testen und visualisieren:

-   Erstellen Sie mit der Funktion `torch.randn` einen Tensor, der zur Dimensionalität des Input Layers Ihres Netzes passt, und lassen Sie diesen Tensor durch Ihr Netz laufen (Forward Pass). Welche Form hat die Ausgabe, und warum ändern sich die Werte bei jedem Lauf?

    [✍ Antwort im PDF-Formular]{.antwort}

-   Exportieren Sie Ihr instanziiertes Modell im ONNX-Format.
-   Visualisieren Sie Ihr Modell mit der Netron-App <https://github.com/lutzroeder/netron>. Es könnte ungefähr so aussehen:

    ![](b05_netron.png){fig-align="center"}

    Wie viele trainierbare Parameter hat Ihr Netz?

    [✍ Antwort im PDF-Formular]{.antwort}

::: {.callout-tip title="Hilfreiche Links" collapse="false"}

-   PyTorch-Tutorial zum Aufbau eines Netzes: <https://docs.pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html>
-   PyTorch nn.Module: <https://docs.pytorch.org/docs/stable/generated/torch.nn.Module.html>
-   PyTorch nn.Linear: <https://docs.pytorch.org/docs/stable/generated/torch.nn.Linear.html>
-   PyTorch ONNX-Export: <https://docs.pytorch.org/docs/stable/onnx_export.html>
-   Netron im Browser (ohne Installation): <https://netron.app>

:::

::: {.callout-important title="Abgabe"}

Für die Abgabe komprimieren Sie Ihre Python-Dateien (*my_first_model.py* und das Testskript aus Aufgabe 2.3), die exportierte ONNX-Datei sowie das ausgefüllte Übungsblatt 05 in ein **.zip**-Archiv (nur ZIP, keine anderen Archiv-Formate!) mit dem Namen *05_HSbenutzername1_HSbenutzername2.zip*. Dieses Archiv laden Sie dann im Abgabebereich der Veranstaltung *Grundlagen der Künstlichen Intelligenz (Praktikum)* im Learning Management System (LMS) ILIAS hoch.

:::
