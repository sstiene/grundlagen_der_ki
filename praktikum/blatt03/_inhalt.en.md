**Learning objectives:**

-   understand how **k-means clustering** works
-   **prepare, scale and visualise** data
-   recognise differences between **clustering and ground truth**
-   understand the influence of **feature scaling and correlation** on unsupervised learning
-   interpret results and reflect on them critically

**Preparation:** Download exercise sheet 03. In your local working directory, create a folder named *03_HSusername1_HSusername2* and put a copy of the exercise sheet there.

::: {.callout-note title="Foreword"}

The tasks are designed for one week and usually cannot be finished in the 1.5 hours of the lab session. Use the lab time to ask questions so that you can then work on the tasks on your own. Of course, ChatGPT and similar tools can solve this sheet perfectly. You are welcome to use the LLM of your choice for support. In my experience, however, you learn more if you first try to solve a task yourself and only then have the solution generated and explained. If you do have the solution generated, make absolutely sure that you understand how it works.

:::

## Task 1: Clustering

The library `seaborn` comes with several datasets. This task uses the penguin dataset (`penguins`). The goal is to get a feel for the data and to split it into clusters with k-means.

[Task 1.1]{.aufgabe-nr} Data preparation:

-   Load the `penguins` dataset using `seaborn`.

-   Visualise it with a `seaborn` pair plot. Which features separate the classes?

    [✍ Answer in the PDF form]{.antwort}

-   Reduce the dataset to all numerical values (`select_dtypes`).

-   Normalise the remaining numerical values (`StandardScaler` from `sklearn`). Why could normalising be important?

    [✍ Answer in the PDF form]{.antwort}

[Task 1.2]{.aufgabe-nr} Clustering: use the k-means clustering of `sklearn` (`KMeans`) to split the penguins into three clusters.

[Task 1.3]{.aufgabe-nr} Visualise the result. Create two scatter plots: one that gives points of the same cluster the same colour, and one that gives penguins of the same species the same colour.

Your result should look roughly like this:

![](b03_kmeans_ergebnis.png){fig-align="center"}

In the right-hand plot, the wrongly clustered points are also marked. Which penguin classes are already separated well, and where can the clustering not yet distinguish well between the classes? Use the pair plot for your analysis here as well.

[✍ Answer in the PDF form]{.antwort}

[Task 1.4]{.aufgabe-nr} Run the clustering without normalising the data first. What differences do you see in the clustering result between normalised and unnormalised data? Which features dominate without normalisation?

[✍ Answer in the PDF form]{.antwort}

::: {.callout-note title="Bonus for the quick ones"}

-   Try to create the right-hand plot yourself by determining which points were assigned wrongly.

-   Create a correlation matrix of the normalised values and think about which features are probably not suitable for clustering. What does it mean if features are correlated?

    [✍ Answer in the PDF form]{.antwort}

-   Remove highly correlated features (correlation > 0.8).
-   Then determine the variance within the remaining features.
-   Choose the two features with the highest variance and run the clustering again.

:::

::: {.callout-tip title="Useful links" collapse="false"}

-   k-means (video): <https://www.youtube.com/watch?v=4b5d3muPQmA>
-   Sklearn KMeans: <https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html>
-   Penguin dataset (Kaggle): <https://www.kaggle.com/code/tirendazacademy/penguin-dataset-data-visualization-with-seaborn>

:::

::: {.callout-important title="Hand-in"}

For the hand-in, compress the file *aufgabe1.py* and the completed exercise sheet 03 into a **.zip** archive (ZIP only, no other archive formats!) named *03_HSusername1_HSusername2.zip*. Upload this archive in the submission area of the course *Grundlagen der Künstlichen Intelligenz (Praktikum)* in the learning management system (LMS) ILIAS.

:::
