**Learning objectives:**

-   basic understanding of **object-oriented programming** in Python
-   understand how a **neural network is defined in PyTorch**
-   understand how to define **your own network**
-   working with the **PyTorch DataLoader**
-   **training** your own network
-   **saving** the trained network as ONNX

**Preparation:** Download exercise sheet 05. In your local working directory, create a folder named *05_HSusername1_HSusername2* and put a copy of the exercise sheet there. Activate the virtual environment (venv) in which PyTorch is installed and also install the packages for the ONNX export and the visualisation there: `pip install onnx onnxscript netron`.

::: {.callout-note title="Foreword"}

The tasks are designed for one week and usually cannot be finished in the 1.5 hours of the lab session. Use the lab time to ask questions so that you can then work on the tasks on your own. Of course, ChatGPT and similar tools can solve this sheet perfectly. You are welcome to use the LLM of your choice for support. In my experience, however, you learn more if you first try to solve a task yourself and only then have the solution generated and explained. If you do have the solution generated, make absolutely sure that you understand how it works.

:::

## Task 1: Object-oriented programming

[Task 1.1]{.aufgabe-nr} Self-study:

-   Familiarise yourself with the concept of object-oriented programming, for example with the video <https://www.youtube.com/watch?v=MOAjPjovzW8> and the LLM of your choice.

-   Explain in your own words the terms class, object, constructor, method and inheritance.

    [✍ Answer in the PDF form]{.antwort}

## Task 2: Defining your own neural network in PyTorch

[Task 2.1]{.aufgabe-nr} The class `SimpleClassifier`: create a Python file *my_first_model.py*. In it, define a class `SimpleClassifier` that inherits from `torch.nn.Module`.

-   Implement the constructor (the `__init__` method).
-   The constructor should receive the number of neurons per layer.
-   Instantiate the linear layers (`nn.Linear`) for a network with

    -   an input layer (e.g. 4 features),
    -   a hidden layer (16 neurons),
    -   an output layer (3 classes).

    How many `nn.Linear` layers do you need for this, and why?

    [✍ Answer in the PDF form]{.antwort}

[Task 2.2]{.aufgabe-nr} Defining the data flow (forward pass): write the `forward` method for your class.

-   Use the ReLU activation function after the first layer (i.e. for the hidden layer); no activation follows the output layer.
-   Make sure the data flows through the network sequentially.
-   Why is there no ReLU after the output layer, and what is the ReLU after the hidden layer for?

    [✍ Answer in the PDF form]{.antwort}

[Task 2.3]{.aufgabe-nr} Testing and visualising:

-   Use the function `torch.randn` to create a tensor that matches the dimensionality of your network's input layer, and pass this tensor through your network (forward pass). What shape does the output have, and why do the values change with every run?

    [✍ Answer in the PDF form]{.antwort}

-   Export your instantiated model in ONNX format.

-   Visualise your model with the Netron app <https://github.com/lutzroeder/netron>. It could look roughly like this:

    ![](b05_netron.png){fig-align="center"}

    How many trainable parameters does your network have?

    [✍ Answer in the PDF form]{.antwort}

::: {.callout-tip title="Useful links" collapse="false"}

-   PyTorch tutorial on building a network: <https://docs.pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html>
-   PyTorch nn.Module: <https://docs.pytorch.org/docs/stable/generated/torch.nn.Module.html>
-   PyTorch nn.Linear: <https://docs.pytorch.org/docs/stable/generated/torch.nn.Linear.html>
-   PyTorch ONNX export: <https://docs.pytorch.org/docs/stable/onnx_export.html>
-   Netron in the browser (no installation): <https://netron.app>

:::

::: {.callout-important title="Hand-in"}

For the hand-in, compress your Python files (*my_first_model.py* and the test script from task 2.3), the exported ONNX file and the completed exercise sheet 05 into a **.zip** archive (ZIP only, no other archive formats!) named *05_HSusername1_HSusername2.zip*. Upload this archive in the submission area of the course *Grundlagen der Künstlichen Intelligenz (Praktikum)* in the learning management system (LMS) ILIAS.

:::
