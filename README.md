<p>
<a href="https://scientific-computing-numerical-simu.vercel.app/ode">
  <picture>
    <source media="(max-width: 640px)" srcset="./assets/hero-mobile.svg">
    <img width="100%" src="./assets/hero.svg" alt="N S Karthik Samak · Software developer in Bengaluru, India · Explore the Lorenz attractor">
  </picture>
</a>
</p>

I’m Karthik. I build tools that let you test an idea yourself. Draw a sneaker and see what a neural network calls it, or change a simulation’s step size and watch the error grow.

**[Email](mailto:nskarthiksamak@gmail.com)** &nbsp;·&nbsp; [LinkedIn](https://www.linkedin.com/in/karthik-samak/) &nbsp;·&nbsp; [ORCID](https://orcid.org/0009-0008-1883-1837) &nbsp;·&nbsp; [Repos](https://github.com/karthiksamak-git?tab=repositories)

## Selected work

<table>
<tr>
<td width="24%" align="center"><a href="https://dl-train-framework.vercel.app/playground"><img width="100%" src="./assets/sneaker.svg" alt="Try the Fashion-MNIST sneaker sample"></a></td>
<td>
<strong>In-browser image classifier</strong><br>
I trained a clothing classifier in PyTorch and exported it to ONNX. The 1.87 MB model runs on your device, so your drawing stays in the browser.<br>
<strong><a href="https://dl-train-framework.vercel.app/playground">Draw a sneaker</a></strong> &nbsp;·&nbsp; <a href="https://github.com/karthiksamak-git/End-to-End-Deep-Learning-Training-Framework">Source</a>
</td>
</tr>
<tr>
<td width="24%" align="center"><a href="https://llm-finetune-eval.vercel.app/results"><picture><source media="(max-width: 1000px)" srcset="./assets/sql-compact.svg"><img width="100%" src="./assets/sql.svg" alt="Execution match on 200 questions. Zero-shot 19.5%, three-shot 45.5%, LoRA 77.5%."></picture></a></td>
<td>
<strong>Text-to-SQL with LoRA</strong><br>
On 200 held-out questions, SmolLM2 matched the expected SQL results on synthetic tables <strong>19.5%</strong> of the time without examples and <strong>77.5%</strong> after fine-tuning.<br>
<strong><a href="https://llm-finetune-eval.vercel.app/results">Compare results</a></strong> &nbsp;·&nbsp; <a href="https://github.com/karthiksamak-git/LLM-Fine-Tuning-Evaluation-Pipeline">Source</a>
</td>
</tr>
<tr>
<td width="24%" align="center"><a href="https://scientific-computing-numerical-simu.vercel.app/playground"><img width="100%" src="./assets/simulation.svg" alt="Explore the numerical simulation playground"></a></td>
<td>
<strong>Numerical simulation</strong><br>
I wrote solvers from scratch in Python and C++17 and checked them against analytical solutions and SciPy. Try different step sizes to see where a method loses accuracy.<br>
<strong><a href="https://scientific-computing-numerical-simu.vercel.app/playground">Try a solver</a></strong> &nbsp;·&nbsp; <a href="https://github.com/karthiksamak-git/Scientific-Computing-Numerical-Simulation-Platform">Source</a>
</td>
</tr>
</table>

<details>
<summary><strong>Behind the banner</strong> &nbsp; What changes when two starting points are 0.000001 apart?</summary>

The butterfly at the top is a **Lorenz attractor**. I traced it with a fourth-order Runge–Kutta solver. Here’s what happens when I run the same equations twice, changing only the starting value of *x*.

<img width="100%" src="./assets/divergence.svg" alt="The two x coordinates overlap for most of the first 25 time units, then follow visibly different paths.">

The two lines look like one until about *t* = 27. That separation is a hallmark of chaos. Even with the same rules, a tiny difference in where you start can change where you end up.

[Run the experiment](https://github.com/karthiksamak-git/karthiksamak-git/blob/main/lorenz.py) with `python lorenz.py` in a clone of this repository. It uses only the Python standard library.

</details>

## Beyond the demos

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

**Illustration credits** · The sneaker is [Fashion-MNIST](https://github.com/zalandoresearch/fashion-mnist) test sample 1691 by Zalando Research ([MIT](https://github.com/karthiksamak-git/karthiksamak-git/blob/main/assets/Fashion-MNIST-LICENSE.txt)). Each dot in the [SQL comparison](https://github.com/karthiksamak-git/LLM-Fine-Tuning-Evaluation-Pipeline/blob/main/web/public/data/comparison.json) represents one question per row. The banner uses Space Grotesk by Florian Karsten.

</details>

---

I’m open to internships and collaborations. [Get in touch →](mailto:nskarthiksamak@gmail.com)
