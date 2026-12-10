Raw data, such as data recorded by various sensors, is not directly suitable for training AI. Collecting and processing data is the most time-consuming step in building an AI model and takes about 80 % of the time.

**Learning objectives:**

-   recognise typical **problems in raw data**
-   carry out basic **data cleaning**
-   identify **outliers and faulty data**
-   understand how both **tabular data and image data** are prepared for ML

**Preparation:** Download exercise sheet 02. In your local working directory, create a folder named *02_HSusername1_HSusername2* and put a copy of the exercise sheet there.

::: {.callout-note title="Foreword"}

The tasks are designed for one week and usually cannot be finished in the 1.5 hours of the lab session. Use the lab time to ask questions so that you can then work on the tasks on your own. Of course, ChatGPT and similar tools can solve this sheet perfectly. You are welcome to use the LLM of your choice for support. In my experience, however, you learn more if you first try to solve a task yourself and only then have the solution generated and explained. If you do have the solution generated, make absolutely sure that you understand how it works.

:::

## Task 1: Data cleaning

The lab folder contains the file *animal_data_dirty.csv*. The data samples in this file have various problems and should be cleaned before they are used to build a model.

[Task 1.1]{.aufgabe-nr} First open the file in Excel (or another CSV viewer of your choice). Which problems might the dataset have?

[✍ Answer in the PDF form]{.antwort}

[Task 1.2]{.aufgabe-nr} Write a Python script that reads the dataset, cleans it with the built-in `pandas` tools and saves the cleaned dataset.

[Task 1.3]{.aufgabe-nr} Think about which aspects of data cleaning could be necessary for images.

[✍ Answer in the PDF form]{.antwort}

::: {.callout-tip title="Useful links" collapse="false"}

-   Video data cleaning (introduction): <https://www.youtube.com/watch?v=WpX2F2BS3Qc>
-   Video data cleansing: <https://www.youtube.com/watch?v=kCP-H8VRDCw>

:::

## Task 2: Outlier detection

In this task you meet `scikit-learn` for the first time. Scikit-learn is a very extensive library and contains many relevant ML algorithms. In this task you use the Isolation Forest algorithm to find outliers in a dataset.

Some outliers are genuinely interesting data points and important for the analysis. Example: a particularly high yield or a rare disease can carry valuable information. But outliers can also cause problems. Many ML algorithms (e.g. linear regression, k-means, PCA) are strongly influenced by extreme values. A single very high or very low value can, for example, completely distort the weights of a linear regression. Outlier detection therefore means identifying first, not deleting automatically.

[Task 2.1]{.aufgabe-nr} Use the `sklearn` function `make_blobs` to create an artificial dataset with 300 samples and 2 clusters. Then use the `numpy` function `random.uniform` to create 10 additional random data points (outliers). Add these outliers to the other data (`X = np.vstack([X, outliers])`).

[Task 2.2]{.aufgabe-nr} Visualise the data with a `matplotlib` scatter plot.

[Task 2.3]{.aufgabe-nr} Detect the outliers with the Isolation Forest algorithm and visualise them with `matplotlib`.

::: {.callout-tip title="Useful links" collapse="false"}

-   Scikit-learn: <https://scikit-learn.org/stable/index.html>
-   Sklearn make_blobs: <https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_blobs.html>
-   NumPy random.uniform: <https://numpy.org/doc/stable/reference/random/generated/numpy.random.uniform.html>
-   Scatter plots (Python Data Science Handbook): <https://jakevdp.github.io/PythonDataScienceHandbook/04.02-simple-scatter-plots.html>
-   Matplotlib scatter plot: <https://matplotlib.org/stable/gallery/shapes_and_collections/scatter.html>
-   Isolation Forest (tutorial): <https://www.datacamp.com/tutorial/isolation-forest>
-   Sklearn Isolation Forest: <https://scikit-learn.org/stable/modules/outlier_detection.html#isolation-forest>

:::

## Task 3: From a single image to an image dataset

Getting from a single image to an image dataset involves several steps:

-   understand a single image (file format, resolution, colour channels, ...)
-   technical cleaning (image corrupt, wrong resolution, ...)
-   load several images (where is the data and how is it organised? ...)
-   enforce a consistent representation (same size, colour space, resolution, ...)
-   quality check and cleaning (corrupt images, extremely bright/dark ones, wrong content)
-   labelling (annotating the images: classes, segments, ...)
-   store the images in a dataset structure

[Task 3.1]{.aufgabe-nr} Download 10 images of an object into a folder (e.g. via Google image search).

[Task 3.2]{.aufgabe-nr} Carry out the technical cleaning and create a consistent representation with OpenCV.

::: {.callout-important title="Hand-in"}

For the hand-in, compress the files *aufgabe1.py*, *aufgabe2.py* and *aufgabe3.py* and the completed exercise sheet 02 into a **.zip** archive (ZIP only, no other archive formats!) named *02_HSusername1_HSusername2.zip*. Upload this archive in the submission area of the course *Grundlagen der Künstlichen Intelligenz (Praktikum)* in the learning management system (LMS) ILIAS.

:::
