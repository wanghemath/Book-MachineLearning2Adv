# Advanced Machine Learning and Statistical Learning Theory

This is a Quarto e-book package for MATH 7339 / Machine Learning and Statistical Learning Theory II.

## Scope

The package focuses on advanced statistical learning theory, GLMs, splines, kernel smoothing, Bayesian ML, Monte Carlo and MCMC, RKHS, kernel methods, Gaussian processes, latent-variable models, TDA, graphical models, MDP/RL foundations, causal inference, A/B testing, and a project studio.

Time series, NLP, transformers, and sequence models are intentionally left for a separate project.

## Build

```bash
quarto render
```

Preview:

```bash
quarto preview
```

## Plotly.js policy

Plotly.js is included exactly once in:

```text
assets/includes/in_header.html
```

Do not add additional Plotly script tags inside chapter files. Use the global `ML2` helper functions or add new helper functions to the single header include.

## Suggested Python environment

```bash
pip install -r requirements.txt
```

## Structure

- `_quarto.yml` — Quarto book configuration
- `chapters/` — chapter `.qmd` files
- `labs/` — Jupyter notebook lab stubs and lab summary
- `assets/includes/in_header.html` — one global Plotly.js include and common interactive functions
- `assets/css/book.scss` — book styling
- `references.bib` — bibliography
