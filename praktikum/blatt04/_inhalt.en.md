**Learning objectives:**

-   understand **supervised learning**
-   train and evaluate first **classification models**
-   split **training and test data** correctly
-   measure **model performance** (accuracy, confusion matrix)
-   visualise **decision boundaries** (2D example)
-   reflection: recognise the **limits of simple classifiers**

**Preparation:** Download exercise sheet 04. In your local working directory, create a folder named *04_HSusername1_HSusername2* and put a copy of the exercise sheet there.

::: {.callout-note title="Foreword"}

The tasks are designed for one week and usually cannot be finished in the 1.5 hours of the lab session. Use the lab time to ask questions so that you can then work on the tasks on your own. Of course, ChatGPT and similar tools can solve this sheet perfectly. You are welcome to use the LLM of your choice for support. In my experience, however, you learn more if you first try to solve a task yourself and only then have the solution generated and explained. If you do have the solution generated, make absolutely sure that you understand how it works.

:::

## Task 1: Classification – the Iris dataset

The Iris dataset contains measurements of 150 iris flowers of the three species *setosa*, *versicolor* and *virginica* (50 each): length and width of the sepals and the petals. The goal is to predict the species from these four features. Unlike the clustering on exercise sheet 03, the classes are known during training – that is supervised learning.

[Task 1.1]{.aufgabe-nr} Data preparation:

-   Load the `iris` dataset using `sklearn` (`load_iris`).

-   Split the data with `train_test_split` into 80 % training and 20 % test data (`stratify=y`). Why must the model not see the test data during training, and what does `stratify` do?

    [✍ Answer in the PDF form]{.antwort}

-   Normalise the features with the `StandardScaler`. Why is the scaler only fitted on the training data (`fit`) and merely applied to the test data (`transform`)?

    [✍ Answer in the PDF form]{.antwort}

[Task 1.2]{.aufgabe-nr} Dimensionality reduction: reduce the normalised features to two dimensions with a PCA (`PCA` from `sklearn.decomposition`). What is this step for here, and what might be lost in the process?

[✍ Answer in the PDF form]{.antwort}

[Task 1.3]{.aufgabe-nr} Train classifiers: on the PCA data, train a k-nearest-neighbours classifier (`KNeighborsClassifier` with *k* = 5), a decision tree (`DecisionTreeClassifier` with `max_depth=3`) and a random forest (`RandomForestClassifier` with 50 trees). Briefly describe how the three methods make a prediction.

[✍ Answer in the PDF form]{.antwort}

[Task 1.4]{.aufgabe-nr} Evaluation: for all three classifiers, compute the accuracy (`accuracy_score`) and the confusion matrix (`confusion_matrix`) on the test data. Which classifier performs best, and which classes are confused?

[✍ Answer in the PDF form]{.antwort}

[Task 1.5]{.aufgabe-nr} Visualisation: plot the predictions of the KNN classifier in PCA space, separately for training and test data and coloured by the true class. Mark wrongly predicted points as an X in the colour of their true class. Then visualise the decision boundaries of all three classifiers side by side: let each classifier predict every point of a fine grid (`np.meshgrid`) and colour the regions with `plt.contourf` in light versions of the class colours (`ListedColormap`). Where do the decision boundaries run, and where are the errors? Which limits of a simple classifier become visible here?

[✍ Answer in the PDF form]{.antwort}

::: {.callout-note title="Bonus for the quick ones"}

-   For all three classifiers, compare the accuracy on the training data and on the test data. What do you notice about the random forest?

-   Train the KNN classifier with *k* = 1, 5, 15 and 50 neighbours and compare the accuracy on training and test data each time. What do you observe, and what role does *k* play?

    [✍ Answer in the PDF form]{.antwort}

:::

::: {.callout-tip title="Useful links" collapse="false"}

-   Sklearn load_iris: <https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_iris.html>
-   Sklearn train_test_split: <https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html>
-   Sklearn PCA: <https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html>
-   Sklearn KNeighborsClassifier: <https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html>
-   Sklearn DecisionTreeClassifier: <https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html>
-   Sklearn RandomForestClassifier: <https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html>
-   Sklearn confusion matrix: <https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html>
-   Decision boundaries of different classifiers (example): <https://scikit-learn.org/stable/auto_examples/classification/plot_classifier_comparison.html>

:::

::: {.callout-important title="Hand-in"}

For the hand-in, compress the file *aufgabe1.py* and the completed exercise sheet 04 into a **.zip** archive (ZIP only, no other archive formats!) named *04_HSusername1_HSusername2.zip*. Upload this archive in the submission area of the course *Grundlagen der Künstlichen Intelligenz (Praktikum)* in the learning management system (LMS) ILIAS.

:::
