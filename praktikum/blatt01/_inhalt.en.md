**Learning objectives:** get to know key Python libraries for working with tabular data and image data and for visualising data.

**Preparation:** Download exercise sheet 01. In your local working directory, create a folder named *01_HSusername1_HSusername2* and put a copy of the exercise sheet there.

::: {.callout-note title="Foreword"}

The tasks are designed for one week and usually cannot be finished in the 1.5 hours of the lab session. Use the lab time to ask questions so that you can then work on the tasks on your own. Of course, ChatGPT and similar tools can solve this sheet perfectly. You are welcome to use the LLM of your choice for support. In my experience, however, you learn more if you first try to solve a task yourself and only then have the solution generated and explained. If you do have the solution generated, make absolutely sure that you understand how it works.

:::

## Task 1: Setting up a Python ML environment

Python has many libraries that are used in AI. They cover reading and processing data, visualising data and machine learning models. First we install key libraries that are widely used in data analysis and machine learning. Installation uses the Python package manager `pip`. Then we check that all packages were installed correctly by importing them in Python. A working environment is the prerequisite for all further exercises.

[Task 1.1]{.aufgabe-nr} Install the packages `pandas`, `sklearn`, `seaborn`, `opencv`, `ultralytics` and `pytorch`.

[Task 1.2]{.aufgabe-nr} Check the installation by importing the packages in a short Python script and printing each version number. Which versions did you install?

[✍ Answer in the PDF form]{.antwort}

::: {.callout-tip title="Useful links" collapse="false"}

-   Python pip: <https://pip.pypa.io/en/stable/getting-started/>
-   Sklearn: <https://scikit-learn.org/stable/>
-   Pandas: <https://pandas.pydata.org/>
-   Seaborn: <https://seaborn.pydata.org/>
-   OpenCV: <https://opencv.org/>
-   Ultralytics/Yolo: <https://docs.ultralytics.com/>
-   Pytorch: <https://pytorch.org/>

:::

## Task 2: Reading and analysing tabular data

Using the link below you can download a CropYield dataset (*crop_yield.csv*). The dataset contains agricultural data and is designed to predict crop yield (in tonnes per hectare) from various factors. It can be used for regression tasks in machine learning.

[Task 2.1]{.aufgabe-nr} Write a program that reads the dataset using `pandas`.

[Task 2.2]{.aufgabe-nr} Use the built-in `pandas` tools to find out about the dataset: Which columns are there? Which data types do the values in each column have? How many data samples are there? What are the minimum and maximum values per column?

[✍ Answer in the PDF form]{.antwort}

[Task 2.3]{.aufgabe-nr} Extend your script and create a filtered dataset that only contains rows with more than 100 mm of rain and a yield above 7 t/ha. How many data samples remain?

[✍ Answer in the PDF form]{.antwort}

::: {.callout-tip title="Useful links" collapse="false"}

-   Dataset: <https://www.kaggle.com/datasets/samuelotiattakorah/agriculture-crop-yield>
-   Pandas: <https://pandas.pydata.org/docs/>

:::

## Task 3: Data visualisation

A picture says more than a thousand numbers. Now that you have read and explored a dataset with `pandas` in task 2, we want to visualise the first relationships between the variables. We use the library `seaborn` to create simple scatter plots. The goal is not to train a model straight away but to develop a visual feel for the data:

-   Which variables could be interesting for predictions?
-   Are there outliers or special patterns?
-   How are two or more features related?

[Task 3.1]{.aufgabe-nr} Create a scatter plot of rainfall against yield. You will notice that the plot takes a while and that you can no longer make out individual data points. Therefore reduce the dataset by a factor of 1000 using the `pandas` function `sample` before plotting it. What relationship can you see?

[✍ Answer in the PDF form]{.antwort}

[Task 3.2]{.aufgabe-nr} Extend your analysis by setting the temperature or the crop type as the `hue` value of the scatter plot. This colours the points accordingly. Can you see a relationship? Could this be real data?

[✍ Answer in the PDF form]{.antwort}

::: {.callout-tip title="Useful links" collapse="false"}

-   Seaborn scatter plot: <https://seaborn.pydata.org/generated/seaborn.scatterplot.html>
-   Pandas sample: <https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sample.html>

:::

## Task 4: Working with images

Many machine learning applications are in computer vision and interpret images. Building such models requires large image datasets. In this task you learn how to handle image data with OpenCV.

[Task 4.1]{.aufgabe-nr} Read the image *example.jpg*. OpenCV reads images as BGR. So first convert the image to RGB using the function `cvtColor`.

[Task 4.2]{.aufgabe-nr} Use `shape` to print the height, width and number of channels.

[✍ Answer in the PDF form]{.antwort}

[Task 4.3]{.aufgabe-nr} Create a second image by cropping the first image to 200x200 pixels.

[Task 4.4]{.aufgabe-nr} Create a third image by scaling the first image to 200x200 pixels. Use the function `resize`.

[Task 4.5]{.aufgabe-nr} Display the three images using `matplotlib`.

::: {.callout-tip title="Useful links" collapse="false"}

-   OpenCV BGR/RGB: <https://note.nkmk.me/en/python-opencv-bgr-rgb-cvtcolor/>
-   Crop/resize: <https://opencv.org/blog/resizing-and-rescaling-images-with-opencv/>

:::

## Task 5: Person detection with OpenCV and Yolo

The script *test_yolo.py* reads your laptop's camera, detects people in the image and visualises them. Test the script.

[Task 5.1]{.aufgabe-nr} Test the limits of the person detection. When does it still work? Describe how you went about it.

[✍ Answer in the PDF form]{.antwort}

[Task 5.2]{.aufgabe-nr} Use the LLM of your choice to explain the source code to you. Then add comments to it.

::: {.callout-tip title="Useful links" collapse="false"}

-   Ultralytics/Yolo: <https://docs.ultralytics.com/>
-   OpenCV VideoCapture: <https://docs.opencv.org/4.x/>

:::

## Task 6: Creating your own training data with an online labeller

The YOLO model from task 5 is pre-trained and only knows the classes of the COCO dataset. If you want to detect an object that is not among them, you have to fine-tune the model with your own data. For every image you need to know where the object is and which class it belongs to. In practice this annotation (labelling) is the most time-consuming part of a computer vision project. We use the online labeller `makesense.ai`: it runs entirely in the browser, needs no installation and no account, and the images are not sent to a server.

::: {.callout-note title="Note on data protection"}

Only label objects. Do not use images in which people can be recognised, and do not use other people's images.

:::

[Task 6.1]{.aufgabe-nr} Take 15 to 20 photos of an everyday object that is not one of the COCO classes (e.g. a coffee mug with the university logo, a stapler, a whiteboard marker). Vary the distance, perspective, background and lighting. Why is this variation important for later training?

[✍ Answer in the PDF form]{.antwort}

[Task 6.2]{.aufgabe-nr} Open the online labeller <https://www.makesense.ai/>, upload your images and choose *Object Detection*. Create a label list with your class and draw a bounding box around every occurrence of the object in each image.

[Task 6.3]{.aufgabe-nr} Export the annotations in YOLO format (*Actions* → *Export Annotations*). You get one *.txt* file per image as shown below. Open one of them in a text editor: what do the five numbers per line mean, which range do they lie in, and why?

```
# bild_003.txt
0 0.512 0.437 0.204 0.318
0 0.781 0.652 0.132 0.221
```

[✍ Answer in the PDF form]{.antwort}

[Task 6.4]{.aufgabe-nr} Write a script that reads an image and its label file, converts the values back to pixel coordinates and draws the bounding boxes into the image with `cv2.rectangle`. Use your results from task 4. Do the drawn boxes match your annotations?

[Task 6.5]{.aufgabe-nr} Measure how long it took you to label one image and extrapolate: how long would labelling 10,000 images take? What does this mean for real ML projects?

[✍ Answer in the PDF form]{.antwort}

::: {.callout-tip title="Useful links" collapse="false"}

-   Online labeller: <https://www.makesense.ai/>
-   YOLO data format: <https://docs.ultralytics.com/datasets/detect/>
-   Alternative labellers: <https://www.cvat.ai/> and <https://labelstud.io/>

:::

::: {.callout-important title="Hand-in"}

For the hand-in, compress the files *aufgabe2.py*, *aufgabe3.py*, *aufgabe4.py*, *test_yolo_kommentiert.py* and *aufgabe6.py*, your exported label files (only the *.txt* files, not the images) and the completed exercise sheet 01 into a **.zip** archive (ZIP only, no other archive formats!) named *01_HSusername1_HSusername2.zip*. Upload this archive in the submission area of the course *Grundlagen der Künstlichen Intelligenz (Praktikum)* in the learning management system (LMS) ILIAS.

:::
