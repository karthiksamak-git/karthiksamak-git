<p><picture><source media="(max-width: 680px)" srcset="./assets/visuals/skyline-mobile.svg"><img width="100%" src="./assets/visuals/skyline.svg" alt="N S Karthik Samak · Software developer in Bengaluru"></picture></p>

<p align="center"><a href="mailto:nskarthiksamak@gmail.com"><picture><source media="(max-width: 680px)" srcset="./assets/visuals/email-touch.svg"><img width="24%" src="./assets/visuals/email-nav.svg" alt="Email"></picture></a> <a href="https://www.linkedin.com/in/karthik-samak/"><picture><source media="(max-width: 680px)" srcset="./assets/visuals/linkedin-touch.svg"><img width="24%" src="./assets/visuals/linkedin-nav.svg" alt="LinkedIn"></picture></a> <a href="https://orcid.org/0009-0008-1883-1837"><picture><source media="(max-width: 680px)" srcset="./assets/visuals/orcid-touch.svg"><img width="24%" src="./assets/visuals/orcid-nav.svg" alt="ORCID"></picture></a> <a href="https://github.com/karthiksamak-git?tab=repositories"><picture><source media="(max-width: 680px)" srcset="./assets/visuals/repos-touch.svg"><img width="24%" src="./assets/visuals/repos-nav.svg" alt="Repos"></picture></a></p>

I’m Karthik. I build machine learning tools, numerical solvers and full-stack apps.

## Interactive projects

<a href="https://dl-train-framework.vercel.app/playground"><picture><source media="(max-width: 680px)" srcset="./assets/visuals/classify-mobile.svg"><img width="100%" src="./assets/visuals/classify.svg" alt="Draw a sneaker. Run my 1.87 MB PyTorch classifier in your browser with ONNX."></picture></a>

<a href="https://llm-finetune-eval.vercel.app/results"><picture><source media="(max-width: 680px)" srcset="./assets/visuals/query-mobile.svg"><img width="100%" src="./assets/visuals/query.svg" alt="Compare SQL results. On 200 held-out questions, execution match on synthetic tables rose from 19.5% to 77.5% after LoRA fine-tuning."></picture></a>

<a href="https://scientific-computing-numerical-simu.vercel.app/playground"><picture><source media="(max-width: 680px)" srcset="./assets/visuals/solver-mobile.svg"><img width="100%" src="./assets/visuals/solver.svg" alt="Test a numerical solver. Adjust the step size and compare errors."></picture></a>

**Source code** &nbsp; [Classifier](https://github.com/karthiksamak-git/End-to-End-Deep-Learning-Training-Framework) &nbsp;·&nbsp; [Text-to-SQL](https://github.com/karthiksamak-git/LLM-Fine-Tuning-Evaluation-Pipeline) &nbsp;·&nbsp; [Solvers](https://github.com/karthiksamak-git/Scientific-Computing-Numerical-Simulation-Platform)

<details>
<summary><strong>How the experiments work</strong></summary>

- **Image classifier** · I trained the model on Fashion-MNIST and exported it from PyTorch to ONNX. The 1.87 MB model runs on the device, so your sketch stays in your browser.
- **Text-to-SQL** · I tested SmolLM2 on 200 held-out questions. On synthetic tables, its SQL results matched the reference results **19.5%** of the time without examples, **45.5%** with three examples and **77.5%** after LoRA fine-tuning. [Inspect the run](https://github.com/karthiksamak-git/LLM-Fine-Tuning-Evaluation-Pipeline/blob/main/web/public/data/comparison.json).
- **Numerical simulation** · I implemented solvers in Python and C++17 and checked them against analytical solutions and SciPy. The playground runs TypeScript versions of the algorithms.

</details>

## Contribution snake

<picture>
  <source media="(max-width: 680px)" srcset="https://raw.githubusercontent.com/karthiksamak-git/karthiksamak-git/contribution-art/snake-mobile.svg">
  <img width="100%" src="https://raw.githubusercontent.com/karthiksamak-git/karthiksamak-git/contribution-art/snake.svg" alt="An animated snake follows the green days on my public GitHub contribution calendar.">
</picture>

## Engineering toolkit

<picture><source media="(max-width: 680px)" srcset="./assets/visuals/stack-mobile.svg"><img width="100%" src="./assets/visuals/stack.svg" alt="Python, PyTorch, Java, C++17, TypeScript, Kotlin, ONNX, Next.js, React, Apex, MongoDB and SQL"></picture>

- **[RenewalIQ](https://github.com/karthiksamak-git/renewaliq-salesforce)** turns changes in account health into follow-up tasks in Salesforce using Apex and Lightning Web Components.
- **[EventHub](https://github.com/karthiksamak-git/EventHub)** lets organizers sell tickets, verify UPI payments and scan QR codes at the door. [Visit the app](https://event-hub-84xa.vercel.app/)
- **[ML benchmarking](https://github.com/karthiksamak-git/ML-Model-Benchmarking-Evaluation-Framework)** compares classifiers on the same data splits and records the results in MLflow.

<details>
<summary><strong>Experience and education</strong></summary>

- **SURE Trust** · Salesforce virtual internship focused on data modelling, access controls and Flow automation.
- **Mindmatrix** · Android development internship building AI-assisted content tools with Kotlin and Jetpack Compose.
- **Handshake AI** · Contract development with MongoDB, Express, React and Node.js.
- **Vanillakart** · WordPress development with PHP, JavaScript and CSS.

**Visvesvaraya Technological University** · B.E. in Computer Science and Engineering, AI and Machine Learning minor · CGPA 8.6/10

</details>

<details>
<summary><strong>Tools, earlier projects and credentials</strong></summary>

I work with **Python, Java, C++, TypeScript, Kotlin and Apex**. My projects use PyTorch and ONNX for machine learning, React and Next.js for web interfaces, and MongoDB and SQL for data.

Two earlier projects explored retrieval and developer tools. I built a search system over 4,000 pages of clinical references with LangChain and Pinecone, and a Flask app that uses the GitHub API to summarize the languages and frameworks in a developer’s repositories.

**Selected credentials** · Oracle Cloud Infrastructure 2025 Generative AI Professional, AWS Academy Cloud Developing, Google Cloud Computing Foundations and NPTEL Programming in Java.

</details>

<details>
<summary><strong>Chaos experiment</strong> &nbsp; What changes when two starting points are 0.000001 apart?</summary>

This butterfly is a **Lorenz attractor**. I traced it with a fourth-order Runge–Kutta solver.

<picture><img width="100%" src="./assets/hero.svg" alt="My fourth-order Runge–Kutta simulation of the Lorenz attractor."></picture>

Here’s what happens when I run the same equations twice, changing only the starting value of *x*.

<picture><img width="100%" src="./assets/divergence.svg" alt="The two x coordinates overlap for most of the first 25 time units, then follow visibly different paths."></picture>

The two lines look like one until about *t* = 27. That separation is a hallmark of chaos. Even with the same rules, a tiny difference in where you start can change where you end up.

[Run the experiment](https://github.com/karthiksamak-git/karthiksamak-git/blob/main/lorenz.py) with `python lorenz.py` in a clone of this repository. It uses only the Python standard library.

<sub>Artwork uses Space Grotesk and Fashion-MNIST sample 1691 by Zalando Research.</sub>

</details>

---

<p align="center">
  <strong>Open to internships and collaborations</strong><br>
  <a href="mailto:nskarthiksamak@gmail.com">Email me</a> &nbsp;·&nbsp; <a href="https://www.linkedin.com/in/karthik-samak/">LinkedIn</a> &nbsp;·&nbsp; <a href="https://orcid.org/0009-0008-1883-1837">ORCID</a>
</p>

<p align="center">
  <a href="https://github.com/sponsors/karthiksamak-git"><img src="./assets/visuals/sponsor.svg" width="234" alt="Sponsor Karthik Samak on GitHub"></a>
</p>

<picture>
  <source media="(max-width: 680px)" srcset="./assets/visuals/dusk-mobile.svg">
  <img width="100%" src="./assets/visuals/dusk.svg" alt="A golden sunset behind a neon skyline, with twin bridges reflected in the water.">
</picture>
