# Advanced Machine Learning and Statistical Learning Theory II

**MATH 7339 / Machine Learning and Statistical Learning Theory II**  
**Instructor:** He Wang  
**Repository:** <https://github.com/wanghemath/Book-MachineLearning2Adv>

This repository contains a Quarto interactive e-book for an advanced machine learning theory course designed for students in the **MS Applied Mathematics** program. The book emphasizes mathematical foundations, statistical learning theory, probabilistic modeling, computational experiments, and responsible AI-assisted learning.

The book is designed as the second course in a machine learning theory sequence. It assumes students have already seen basic regression, classification, optimization, linear algebra, probability, and introductory machine learning models. This second course focuses on deeper theory and more advanced modeling frameworks.

Time series, NLP, transformers, and general sequence models are intentionally left for a separate project.

---

## Book theme

The central mathematical object of the course is the learning problem:

$$
(X,Y) \sim P, \qquad f: X \mapsto Y,
$$

where the goal is to choose a model or algorithm with small prediction risk

$$
R(f) = E[L(Y,f(X))].
$$

In practice, we only observe a finite training set and must work with empirical and regularized objectives such as

$$
\hat R_n(f) + \lambda \Omega(f).
$$

The course studies how different model classes control complexity, uncertainty, geometry, probability, and computation.

---

## Main topics

The e-book covers:

- statistical learning review, risk, empirical risk, and Bayes prediction;
- bias-variance tradeoff and the curse of dimensionality;
- model complexity, effective degrees of freedom, AIC/BIC, CV, bootstrap, and VC dimension;
- OLS assumptions, diagnostics, likelihood, and robust modeling ideas;
- exponential families and generalized linear models;
- Poisson regression and count models;
- splines, regularization, and generalized additive models;
- kernel smoothing and local regression;
- Bayesian thinking, Bayesian regression, and Bayesian model selection;
- Monte Carlo and Markov chain Monte Carlo;
- RKHS theory, kernel methods, and Gaussian processes;
- PCA, LDA, probabilistic PCA, factor analysis, ICA, kernel PCA, and manifold learning;
- topological data analysis;
- graphical models;
- Markov decision processes and reinforcement learning foundations;
- causal inference, A/B testing, and capstone project design.

---

## Repository structure

```text
.
├── _quarto.yml
├── index.qmd
├── introduction.qmd
├── roadmap.qmd
├── interactive-htmls.qmd
├── references.qmd
├── references.bib
├── requirements.txt
├── environment.yml
├── assets/
│   ├── css/book.scss
│   ├── includes/in_header.html
│   └── ts-interactives.js
├── chapters/
│   ├── chapter-01-advanced-statistical-learning.qmd
│   ├── ...
│   └── chapter-24-project-studio.qmd
├── labs/
│   ├── labs-summary.qmd
│   ├── lab-01-advanced-statistical-learning.ipynb
│   ├── ...
│   └── lab-24-project-studio.ipynb
├── projects/
│   ├── paper-reading-template.qmd
│   └── project-proposal-template.qmd
└── data/
    └── README.md
```

---

## Build the Quarto book

Install Quarto from <https://quarto.org/>.

Then clone the repository and render the book:

```bash
git clone https://github.com/wanghemath/Book-MachineLearning2Adv.git
cd Book-MachineLearning2Adv
quarto render
```

Preview locally:

```bash
quarto preview
```

The rendered site will be written to `_book/`.

If Quarto has trouble rendering inside a synced cloud folder such as Google Drive, move the project to a local folder such as `~/Projects/Book-MachineLearning2Adv` and rebuild:

```bash
rm -rf _book .quarto
quarto render --no-cache
quarto preview --no-cache
```

---

## Python environment

The labs are written for Google Colab, but they can also be run locally with Jupyter.

Using `pip`:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Using `conda`:

```bash
conda env create -f environment.yml
conda activate ml2-adv
```

Common Python packages used in the labs include:

- `numpy`
- `pandas`
- `matplotlib`
- `scipy`
- `scikit-learn`
- `statsmodels`
- optional TDA packages such as `ripser` and `persim`

---

## Computer labs

The labs are designed for **independent study**. Each notebook begins with the mathematical and statistical background needed before programming, followed by guided code, experiments, AI-assisted learning prompts, exercises, and mini-project ideas.

Students can open the labs directly in Google Colab after the repository is pushed to GitHub.

| Lab | Topic | Notebook | Open in Colab |
|---:|---|---|---|
| 1 | Advanced statistical learning foundations | [Notebook](labs/lab-01-advanced-statistical-learning.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-01-advanced-statistical-learning.ipynb) |
| 2 | Bias-variance and curse of dimensionality | [Notebook](labs/lab-02-bias-variance-curse-dimensionality.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-02-bias-variance-curse-dimensionality.ipynb) |
| 3 | Model complexity and generalization | [Notebook](labs/lab-03-model-complexity-generalization.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-03-model-complexity-generalization.ipynb) |
| 4 | OLS assumptions and diagnostics | [Notebook](labs/lab-04-ols-assumptions-diagnostics.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-04-ols-assumptions-diagnostics.ipynb) |
| 5 | Exponential families and GLMs | [Notebook](labs/lab-05-exponential-families-glms.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-05-exponential-families-glms.ipynb) |
| 6 | Poisson regression and count models | [Notebook](labs/lab-06-poisson-count-models.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-06-poisson-count-models.ipynb) |
| 7 | Splines and regularization | [Notebook](labs/lab-07-splines-regularization.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-07-splines-regularization.ipynb) |
| 8 | Generalized additive models | [Notebook](labs/lab-08-generalized-additive-models.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-08-generalized-additive-models.ipynb) |
| 9 | Kernel smoothing and local regression | [Notebook](labs/lab-09-kernel-smoothing-local-regression.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-09-kernel-smoothing-local-regression.ipynb) |
| 10 | Bayesian thinking | [Notebook](labs/lab-10-bayesian-thinking.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-10-bayesian-thinking.ipynb) |
| 11 | Bayesian regression and model selection | [Notebook](labs/lab-11-bayesian-regression-model-selection.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-11-bayesian-regression-model-selection.ipynb) |
| 12 | Monte Carlo methods | [Notebook](labs/lab-12-monte-carlo-methods.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-12-monte-carlo-methods.ipynb) |
| 13 | Markov chain Monte Carlo | [Notebook](labs/lab-13-markov-chain-monte-carlo.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-13-markov-chain-monte-carlo.ipynb) |
| 14 | Reproducing kernel Hilbert spaces | [Notebook](labs/lab-14-rkhs.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-14-rkhs.ipynb) |
| 15 | Kernel methods | [Notebook](labs/lab-15-kernel-methods-regression-classification.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-15-kernel-methods-regression-classification.ipynb) |
| 16 | Gaussian processes | [Notebook](labs/lab-16-gaussian-processes.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-16-gaussian-processes.ipynb) |
| 17 | PCA, LDA, and SVD | [Notebook](labs/lab-17-pca-lda-svd.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-17-pca-lda-svd.ipynb) |
| 18 | PPCA, factor analysis, and ICA | [Notebook](labs/lab-18-ppca-factor-analysis-ica.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-18-ppca-factor-analysis-ica.ipynb) |
| 19 | Kernel PCA and manifold learning | [Notebook](labs/lab-19-kernel-pca-manifold-learning.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-19-kernel-pca-manifold-learning.ipynb) |
| 20 | Topological data analysis | [Notebook](labs/lab-20-topological-data-analysis.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-20-topological-data-analysis.ipynb) |
| 21 | Graphical models | [Notebook](labs/lab-21-graphical-models.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-21-graphical-models.ipynb) |
| 22 | MDPs and RL foundations | [Notebook](labs/lab-22-mdp-rl-foundations.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-22-mdp-rl-foundations.ipynb) |
| 23 | Causal inference and A/B testing | [Notebook](labs/lab-23-causal-inference-ab-testing.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-23-causal-inference-ab-testing.ipynb) |
| 24 | Capstone project studio | [Notebook](labs/lab-24-project-studio.ipynb) | [Colab](https://colab.research.google.com/github/wanghemath/Book-MachineLearning2Adv/blob/main/labs/lab-24-project-studio.ipynb) |

For the full lab guide, see [`labs/labs-summary.qmd`](labs/labs-summary.qmd).

---

## Chapter roadmap

| Chapter | Topic |
|---:|---|
| 1 | Advanced statistical learning foundations |
| 2 | Bias-variance tradeoff and the curse of dimensionality |
| 3 | Model complexity and generalization |
| 4 | OLS assumptions, likelihood, and diagnostics |
| 5 | Exponential families and GLMs |
| 6 | Poisson regression and count models |
| 7 | Basis expansions, splines, and regularization |
| 8 | Generalized additive models |
| 9 | Kernel smoothing and local regression |
| 10 | Bayesian thinking for machine learning |
| 11 | Bayesian regression, regularization, and model selection |
| 12 | Monte Carlo methods |
| 13 | Markov chain Monte Carlo |
| 14 | Reproducing kernel Hilbert spaces |
| 15 | Kernel methods for regression and classification |
| 16 | Gaussian processes |
| 17 | PCA, LDA, and SVD |
| 18 | Probabilistic PCA, factor analysis, and ICA |
| 19 | Kernel PCA and nonlinear manifold learning |
| 20 | Topological data analysis |
| 21 | Graphical models |
| 22 | Markov decision processes and reinforcement learning foundations |
| 23 | Causal inference and A/B testing |
| 24 | Capstone project studio |

---

## Interactive HTML examples

The book uses Plotly.js for browser-based interactive examples.

Important policy:

- Plotly.js is included exactly once in `assets/includes/in_header.html`.
- Do not add extra Plotly CDN script tags inside individual chapter files.
- Shared interactive functions live in `assets/ts-interactives.js`.
- Chapter pages should call registered functions through the global `ML2` namespace.

A typical chapter interactive block looks like:

```html
<div id="ch01-demo" class="ml2-interactive"></div>

<script>
ML2.onReady(function() {
  ML2.renderSomeChapterDemo("ch01-demo");
});
</script>
```

---

## AI-assisted learning policy

The book includes AI-assisted learning components. Students are encouraged to use AI as a study partner, but not as a substitute for mathematical reasoning.

Recommended uses:

- ask for a plain-language explanation of a definition;
- check each step of a derivation;
- generate a simple example or counterexample;
- debug Python code after first trying independently;
- compare two models conceptually;
- critique assumptions and possible failure modes.

Students should always verify AI-generated claims mathematically or computationally.

---

## Suggested workflow for students

1. Read the chapter overview and mathematical definitions.
2. Work through the chapter derivations.
3. Run the interactive HTML examples.
4. Open the corresponding lab in Google Colab.
5. Run every code cell and modify parameters.
6. Complete the independent-study exercises.
7. Write a short reflection: what changed, what failed, and why?
8. Use the lab as a starting point for a mini-project or final project.

---

## Suggested workflow for instructors

1. Edit chapter `.qmd` files in `chapters/`.
2. Edit lab notebooks in `labs/`.
3. Keep common JavaScript in `assets/ts-interactives.js`.
4. Keep global header scripts in `assets/includes/in_header.html`.
5. Rebuild with:

```bash
rm -rf _book .quarto
quarto render --no-cache
```

6. Push the repository to GitHub.
7. Enable GitHub Pages for the rendered site if desired.

---

## Troubleshooting

### Plotly figures do not show

Check that:

- `assets/includes/in_header.html` is included in `_quarto.yml`;
- Plotly.js appears only once;
- `assets/ts-interactives.js` is copied as a Quarto resource;
- the chapter uses `ML2.onReady(...)` rather than a raw `DOMContentLoaded` listener.

### Google Colab links do not open

The Colab links require that the notebooks exist in the GitHub repository on the `main` branch. After pushing the repository, the links should open correctly.

### Quarto render fails in a cloud-synced folder

Render the project outside Google Drive, OneDrive, or Dropbox. Cloud-sync tools can interfere with Quarto's temporary rename operations.

---

## License and reuse

This repository is intended for course use and student learning. Add the desired license file before public release if the materials should be reused by others.

---

## Acknowledgment

The course materials are developed for advanced machine learning and statistical learning theory instruction, with an emphasis on mathematical clarity, computational experimentation, and modern AI-assisted learning.
