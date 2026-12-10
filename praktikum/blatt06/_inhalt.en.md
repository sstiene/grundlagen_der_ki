Coding agents read code, edit files and run commands. In this lab, the language model behind the agent runs locally: LM Studio provides it on the Ubuntu machines in the PC pool (task 1). With the coding agent OpenCode you then solve the same programming task in two ways and compare result, effort and token consumption: in variant A you check every intermediate result yourself, in variant B a reviewer agent takes on this role (figure 1).

![Figure 1: Course of the lab. Both variants start with the same plan in their own copy of the project folder. Green: you, blue: agents, grey: files.](ablauf1.en.svg){.ablauf width="100%"}

**Learning objectives:**

-   provide a local language model with LM Studio and connect it to a coding agent
-   let a coding agent plan a larger programming task and evaluate the plan
-   define your own agents with restricted permissions and connect them into an agent loop
-   compare result, effort and token consumption of agent prompting and agent loop

**Preparation:** Download exercise sheet 06. In your local working directory, create a folder named *06_HSusername1_HSusername2* and put a copy of the exercise sheet there. Also download the template *b06_vorlage.zip*. Work on an Ubuntu machine in the PC pool; LM Studio and the language models are already installed there.

::: {.callout-note title="Foreword"}

The tasks are designed for two weeks. Use the lab time to ask questions so that you can then work on the tasks on your own. Here the agent writes the program code; what is assessed is how well you guide it, check its results and compare the variants.

:::

## Task 1: Local language models with LM Studio

LM Studio with several language models is installed on the Ubuntu machines in the PC pool. LM Studio loads a model into the graphics memory and serves it at `http://127.0.0.1:1234/v1` through an OpenAI-compatible interface, which OpenCode also uses. Prompts and code do not leave the machine, and there are no costs or quotas. In return, the hardware determines how large the model and its context length can be and how fast it answers. The context length is the number of tokens the model can process at once, input and answer together.

[Task 1.1]{.aufgabe-nr} Start LM Studio once from the application menu and open a terminal. List the installed models and estimate the memory required by the model `qwen/qwen3-coder-30b` for two context lengths. Then load it with the larger one and start the server. Which models are installed (name, number of parameters, size)? By how much does the estimated memory requirement grow with the context length, and what does the model have to store for every token in the context?

```bash
lms ls
lms load --estimate-only qwen/qwen3-coder-30b --context-length 4096
lms load --estimate-only qwen/qwen3-coder-30b --context-length 32768
lms load qwen/qwen3-coder-30b --context-length 32768
lms server start
curl http://127.0.0.1:1234/v1/models
```

If the terminal cannot find the command `lms`, call it as `~/.lmstudio/bin/lms`. All steps also work in the LM Studio user interface; the commands, however, make the settings traceable and repeatable.

[✍ Answer in the PDF form]{.antwort}

[Task 1.2]{.aufgabe-nr} Send the model a first request directly through the interface. How many prompt and completion tokens does the server report in the `usage` field, how long does the answer take, and roughly how many tokens per second does the model therefore generate?

```
time curl -s http://127.0.0.1:1234/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model": "qwen/qwen3-coder-30b",
       "messages": [{"role": "user", "content":
         "Schreibe eine Python-Funktion, die Fahrenheit in Celsius umrechnet."}]}' \
  | python3 -m json.tool
```

(The prompt asks for a Python function that converts Fahrenheit to Celsius.)

[✍ Answer in the PDF form]{.antwort}

::: {.callout-note title="Before every start of OpenCode"}

LM Studio must be running and the model must be loaded with the full context length. So load it explicitly with the following commands at the start of every session, for example after logging in again. If LM Studio loads a model by itself only when a request arrives, it chooses a default context length that is often too small for OpenCode.

```bash
lms unload --all
lms load qwen/qwen3-coder-30b --context-length 32768
lms server start
```

:::

::: {.callout-tip title="Useful links" collapse="false"}

-   LM Studio in the terminal (`lms`): <https://lmstudio.ai/docs/cli>
-   OpenAI-compatible interface: <https://lmstudio.ai/docs/developer/openai-compat>

:::

## Task 2: Setting up OpenCode

OpenCode is an open-source coding agent for the terminal. OpenCode runs commands with your permissions: only start it in the project folder and check every permission request.

[Task 2.1]{.aufgabe-nr} Install OpenCode, create the Python environment outside the project folder and connect the local model from task 1. Then start OpenCode in the folder *b06_vorlage*. Which version and which model (command `/models`) are you using?

```bash
wget https://github.com/anomalyco/opencode/releases/download/v1.18.33/opencode-linux-x64.tar.gz
tar -xzf opencode-linux-x64.tar.gz -C .
chmod +x opencode

python3 -m venv blatt06_venv && source blatt06_venv/bin/activate
pip install -r requirements.txt
```

The connection to LM Studio is part of OpenCode's global configuration. The following command creates it; an existing file is overwritten.

```
mkdir -p ~/.config/opencode
cat > ~/.config/opencode/opencode.json << 'EOF'
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "lmstudio": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "LM Studio (PC-Pool)",
      "options": { "baseURL": "http://127.0.0.1:1234/v1", "includeUsage": true },
      "models": {
        "qwen/qwen3-coder-30b": {
          "limit": { "context": 32768, "output": 8192 }
        }
      }
    }
  },
  "model": "lmstudio/qwen/qwen3-coder-30b",
  "small_model": "lmstudio/qwen/qwen3-coder-30b"
}
EOF
```

The model identifier must exactly match the identifier that `/v1/models` reports in task 1.1. With `limit.context`, OpenCode knows the loaded context length and summarises long sessions in good time. Thanks to `small_model`, the session titles are also generated locally instead of via the cloud service OpenCode Zen, and `includeUsage` makes LM Studio report the token counts that `opencode stats` evaluates. Outside the PC pool, you can instead connect OpenCode to the GWDG models via the SAIA API (see links).

[✍ Answer in the PDF form]{.antwort}

[Task 2.2]{.aufgabe-nr} In a second terminal, measure what a first message such as “Hallo” costs in OpenCode, and watch what arrives at the model. Afterwards start a new session with `/new`. How many input tokens does this one message use, what does the input to the model consist of, and why is it so much longer than in task 1.2?

```bash
opencode stats                  # before
lms log stream --filter input   # keep running, send "Hallo" in OpenCode, then Ctrl+C
opencode stats                  # after
```

[✍ Answer in the PDF form]{.antwort}

::: {.callout-tip title="Useful links" collapse="false"}

-   OpenCode documentation (1.x): <https://opencode.ai/docs/>
-   OpenCode with LM Studio: <https://opencode.ai/docs/providers/#lm-studio>
-   OpenCode agents and their permissions (task 5): <https://opencode.ai/docs/agents/>
-   SAIA API and quotas: <https://docs.hpc.gwdg.de/services/ai-services/saia/index.html>
-   Requesting an API key: <https://kisski.gwdg.de/en/leistungen/2-02-llm-service>
-   OpenCode with GWDG models: <https://docs.hpc.gwdg.de/services/ai-services/coco-ai/agentic_coding/index.html>

:::

## Task 3: Letting an agent plan a larger programming task

*TASK.md* describes the package `wetterpipeline`: read raw data from four weather stations, clean it, flag outliers with an Isolation Forest and produce a report. The visible tests in *tests/* only check part of this. Use the Tab key to switch between the agents *Plan* (analyses, does not change anything unasked) and *Build* (implements).

[Task 3.1]{.aufgabe-nr} Let the Plan agent create an implementation plan for *TASK.md* (work packages, dependencies, order, test strategy) and save it as *PLAN.md*, switching to the Build agent if necessary. Evaluate the plan: does the order fit the dependencies, and which requirements are missing? Add to *PLAN.md* by hand if needed.

[✍ Answer in the PDF form]{.antwort}

[Task 3.2]{.aufgabe-nr} Quit OpenCode and create two copies of the project folder so that both variants start with the same plan (figure 1).

```bash
cd .. && cp -r b06_vorlage variante_a && cp -r b06_vorlage variante_b
```

::: {.callout-note title="Measurement log for tasks 4 and 5"}

As in task 2.2, run `opencode stats` directly before the first and after the last prompt; the difference in input and output tokens is the consumption including all subagents. Do not use OpenCode for anything else in between. Also note your prompts including permission approvals, your active time, the run time and the result of `python -m pytest -q`. Use the same model with the same context length in both variants.

:::

## Task 4: Variant A: agent prompting

In the classic way of working, you are the reviewer yourself: you give an instruction, the Build agent implements it, you check the result and formulate the next instruction (figure 2, left).

![Figure 2: Left: in variant A you check every result yourself. Right: in variant B the orchestrator starts the coder and the reviewer in every round; the reviewer writes its verdict to *reviews/runde-n.md*. The loop ends with `APPROVED` or after round 4.](ablauf2.en.svg){.ablauf width="100%"}

[Task 4.1]{.aufgabe-nr} Start OpenCode in the folder *variante_a* and let the Build agent implement *TASK.md* according to *PLAN.md*. After every answer, check the result yourself, for example with `python -m pytest -q`, a program run and a look at the outputs, and formulate concrete follow-up instructions until you are satisfied with the result, but for at most 60 minutes of active time. Where did you have to intervene, and which errors would you have missed without your own checks?

[✍ Answer in the PDF form]{.antwort}

## Task 5: Variant B: agent loop with coder and reviewer

In the agent loop, a reviewer agent takes over your role as checker (pattern *evaluator-optimizer*): the orchestrator alternately starts *coder* and *reviewer* (figure 2, right). Subagents start with a fresh context; everything they need must be in the instruction or in files, for example in *PLAN.md* and the review files. Each agent is a Markdown file in *.opencode/agents/* with a header (description, mode, permissions; the last matching rule wins) and the system prompt.

[Task 5.1]{.aufgabe-nr} In the folder *variante_b*, complete the places marked `TODO` in *orchestrator.md*, *coder.md* and *reviewer.md*. The orchestrator may only start the two subagents, the reviewer may only write in *reviews/*, and the coder may change neither tests nor data nor *TASK.md*.

[Task 5.2]{.aufgabe-nr} Start OpenCode in *variante_b*, switch to the orchestrator with the Tab key and start the loop with the following instruction. Only intervene when OpenCode asks for permission; you can reach the child sessions of the subagents with `<Leader>+down arrow`. How many rounds were needed, what did the reviewer criticise, and do you agree with its verdict?

```
Setze TASK.md gemäß PLAN.md um. Arbeite in Runden aus coder und reviewer,
bis der Reviewer APPROVED meldet, höchstens 4 Runden.
```

(In English: implement TASK.md according to PLAN.md; work in rounds of coder and reviewer until the reviewer reports APPROVED, at most 4 rounds. The template's agent files are in German, so the prompt is too.)

[✍ Answer in the PDF form]{.antwort}

## Task 6: Comparing the variants

Language models do not answer deterministically, so one run is only a sample. After the hand-in, the lecturers check both folders with hidden acceptance tests and evaluate the measurements of all pairs together.

[Task 6.1]{.aufgabe-nr} Enter your measurements, numbers only please (tokens without thousands separators, tests as “passed/total”).

| **Measure**                        | **Variant A** | **Variant B** |
|:-----------------------------------|:-------------:|:-------------:|
| Input tokens                       |       ✍       |       ✍       |
| Output tokens                      |       ✍       |       ✍       |
| Prompts (incl. approvals)          |       ✍       |       ✍       |
| Active time (minutes)              |       ✍       |       ✍       |
| Run time (minutes)                 |       ✍       |       ✍       |
| Visible tests (passed/total)       |       ✍       |       ✍       |
| Own grade (1 to 5)                 |       ✍       |       ✍       |

[Task 6.2]{.aufgabe-nr} Compare the variants: where do they differ clearly, and why? From how many similar tasks onwards would the effort for the agent files pay off? What do you check before you adopt code generated by an agent?

[✍ Answer in the PDF form]{.antwort}

::: {.callout-important title="Hand-in"}

For the hand-in, compress the folders *variante_a* and *variante_b* (each without the folder *ausgabe*) and the completed exercise sheet 06 into a **.zip** archive (ZIP only, no other archive formats!) named *06_HSusername1_HSusername2.zip*. Upload this archive in the submission area of the course *Grundlagen der Künstlichen Intelligenz* in the learning management system ILIAS.

:::
