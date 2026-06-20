# Build notes

Plotly.js is loaded exactly once in `assets/includes/in_header.html`.

The reusable JavaScript source file is `assets/ts-interactives.js`. The file is also listed under `project.resources` in `_quarto.yml`, so Quarto copies it to `_book/assets/ts-interactives.js`. This prevents preview/deployment 404 errors such as:

```text
/assets/ts-interactives.js (404: Not Found)
```

Clean rebuild:

```bash
rm -rf _book .quarto
quarto render --no-cache
quarto preview --no-cache
```

If the book is inside Google Drive/OneDrive/iCloud and Quarto reports a final rename error, copy the project to a local folder such as `~/Projects/AdvancedMachineLearning` and render there.


## Chapter 9 update

Chapter 9 now contains the full kernel smoothing and local polynomial regression chapter. The package includes Chapter 9 interactive functions in both assets/ts-interactives.js and the embedded header script. Plotly.js remains loaded once in assets/includes/in_header.html.


## Chapter 10 update

Added full Bayesian Thinking chapter and Chapter 10 Plotly interactive functions. Plotly remains loaded exactly once through assets/includes/in_header.html.


## Interactive module fix

The Chapter 4+ Plotly modules now use `ML2.onReady(...)` instead of directly attaching to `DOMContentLoaded`. This handles Quarto preview/live reload and pages opened after the DOM has already finished loading. The Plotly containers also have explicit height and width to prevent blank zero-height charts. Plotly.js is still loaded exactly once in `assets/includes/in_header.html`; the reusable functions are embedded there and mirrored in `assets/ts-interactives.js`.
