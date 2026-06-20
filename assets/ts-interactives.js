/*
  MATH 7339 Advanced ML / Statistical Learning Theory II interactives.
  Plotly.js is intentionally NOT loaded here. It is loaded exactly once from
  assets/includes/in_header.html.
*/
(function () {
  "use strict";

  window.ML2 = window.ML2 || {};
  const ML2 = window.ML2;

  ML2.plotConfig = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    scrollZoom: true,
    modeBarButtonsToRemove: [
      "sendDataToCloud"
    ],
    toImageButtonOptions: {
      format: "png",
      filename: "ml2-interactive-figure",
      height: 600,
      width: 900,
      scale: 2
    }
  };

  ML2.onReady = function (callback) {
    const run = function () {
      try { callback(); }
      catch (err) {
        console.error("ML2 interactive failed:", err);
      }
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", run, { once: true });
    } else {
      run();
    }
  };

  ML2.safePlot = function (id, traces, layout, config) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!el.style.minHeight) el.style.minHeight = "420px";
    if (!el.style.width) el.style.width = "100%";
    el.setAttribute("data-ml2-plot-ready", "true");
    if (!window.Plotly) {
      el.innerHTML = "<p><em>Plotly.js is required for this interactive module. It should be loaded once in the Quarto header.</em></p>";
      return;
    }
    const baseLayout = {
      margin: { l: 45, r: 20, t: 45, b: 45 },
      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",
      font: { family: "Inter, system-ui, -apple-system, Segoe UI, sans-serif" },
      hovermode: "closest"
    };
    window.Plotly.react(
      id,
      traces,
      Object.assign(baseLayout, layout || {}),
      Object.assign({}, ML2.plotConfig, config || {})
    );
    window.setTimeout(function () {
      if (window.Plotly && el) window.Plotly.Plots.resize(el);
    }, 50);
  };

  ML2.renderConceptDemo = function (id, title, seed) {
    const xs = Array.from({ length: 120 }, (_, i) => -3 + (6 * i) / 119);
    const truth = xs.map((x) => Math.sin(1.5 * x) + 0.25 * x);
    const flexible = xs.map((x) => Math.sin(1.5 * x) + 0.25 * x + 0.12 * Math.sin((seed + 3) * x));
    const rigid = xs.map((x) => 0.25 * x);
    ML2.safePlot(
      id,
      [
        { x: xs, y: truth, mode: "lines", name: "target function" },
        { x: xs, y: flexible, mode: "lines", name: "flexible estimate" },
        { x: xs, y: rigid, mode: "lines", name: "rigid estimate" }
      ],
      { title: title, xaxis: { title: "input x" }, yaxis: { title: "prediction" } }
    );
  };

  ML2.renderBiasVariance = function (id) {
    const complexity = Array.from({ length: 15 }, (_, i) => i + 1);
    const bias2 = complexity.map((c) => 2.5 / (c + 1));
    const variance = complexity.map((c) => 0.03 * c * c);
    const noise = complexity.map(() => 0.35);
    const total = complexity.map((_, i) => bias2[i] + variance[i] + noise[i]);
    ML2.safePlot(
      id,
      [
        { x: complexity, y: bias2, mode: "lines+markers", name: "squared bias" },
        { x: complexity, y: variance, mode: "lines+markers", name: "variance" },
        { x: complexity, y: total, mode: "lines+markers", name: "test error" }
      ],
      { title: "Bias-variance tradeoff", xaxis: { title: "model complexity" }, yaxis: { title: "error" } }
    );
  };

  ML2.renderRidgeDF = function (id) {
    const lambdas = Array.from({ length: 80 }, (_, i) => Math.pow(10, -3 + (5 * i) / 79));
    const sigmas = [8, 5, 3, 2, 1, 0.5];
    const df = lambdas.map((lambda) => sigmas.reduce((s, sigma) => s + (sigma * sigma) / (sigma * sigma + lambda), 0));
    ML2.safePlot(
      id,
      [{ x: lambdas, y: df, mode: "lines", name: "effective df" }],
      {
        title: "Effective degrees of freedom for ridge regression",
        xaxis: { title: "lambda", type: "log" },
        yaxis: { title: "df(lambda)" }
      }
    );
  };

  ML2.renderPoisson = function (id) {
    const ks = Array.from({ length: 20 }, (_, i) => i);
    function pmf(k, lambda) {
      let out = Math.exp(-lambda);
      for (let j = 1; j <= k; j++) out *= lambda / j;
      return out;
    }
    ML2.safePlot(
      id,
      [1, 4, 9].map((lambda) => ({
        x: ks,
        y: ks.map((k) => pmf(k, lambda)),
        type: "bar",
        name: "lambda=" + lambda
      })),
      { title: "Poisson distributions for different rates", barmode: "group", xaxis: { title: "count" }, yaxis: { title: "probability" } }
    );
  };

  ML2.renderKernelSmoother = function (id) {
    const xs = Array.from({ length: 100 }, (_, i) => i / 99);
    const x0 = 0.55;
    const h = 0.18;
    const truth = xs.map((x) => Math.sin(4 * Math.PI * x));
    const weights = xs.map((x) => Math.max(0, 1 - Math.pow((x - x0) / h, 2)));
    ML2.safePlot(
      id,
      [
        { x: xs, y: truth, mode: "lines", name: "signal" },
        { x: xs, y: weights, mode: "lines", fill: "tozeroy", name: "local weights" }
      ],
      { title: "Kernel smoothing: local weights around a query point", xaxis: { title: "x" }, yaxis: { title: "value / weight" } }
    );
  };

  ML2.renderGP = function (id) {
    const xs = Array.from({ length: 120 }, (_, i) => -3 + (6 * i) / 119);
    const mean = xs.map((x) => Math.sin(x));
    const upper = xs.map((x, i) => mean[i] + 0.35 + 0.15 * Math.abs(x));
    const lower = xs.map((x, i) => mean[i] - 0.35 - 0.15 * Math.abs(x));
    ML2.safePlot(
      id,
      [
        { x: xs, y: upper, mode: "lines", line: { width: 0 }, showlegend: false, hoverinfo: "skip" },
        { x: xs, y: lower, mode: "lines", fill: "tonexty", name: "uncertainty band" },
        { x: xs, y: mean, mode: "lines", name: "posterior mean" }
      ],
      { title: "Gaussian-process style prediction with uncertainty", xaxis: { title: "x" }, yaxis: { title: "f(x)" } }
    );
  };

  ML2.renderCh01PolynomialDemo = function (options) {
    const plotId = options.plotId;
    const slider = document.getElementById(options.sliderId);
    const degreeValue = document.getElementById(options.valueId);
    const summary = document.getElementById(options.summaryId);
    const plotEl = document.getElementById(plotId);
    if (!slider || !degreeValue || !summary || !plotEl) return;

    function rng(seed) {
      let s = seed >>> 0;
      return function () {
        s = (1664525 * s + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }

    function normal(rand) {
      const u1 = Math.max(rand(), 1e-12);
      const u2 = Math.max(rand(), 1e-12);
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    }

    function truth(x) {
      return Math.sin(2 * Math.PI * x) + 0.7 * x;
    }

    function makeData(n, seed) {
      const rand = rng(seed);
      const xs = [];
      const ys = [];
      for (let i = 0; i < n; i++) {
        const x = rand();
        const y = truth(x) + 0.22 * normal(rand);
        xs.push(x);
        ys.push(y);
      }
      return { xs, ys };
    }

    function vandermonde(xs, degree) {
      return xs.map((x) => {
        const row = [];
        let val = 1;
        for (let j = 0; j <= degree; j++) {
          row.push(val);
          val *= x;
        }
        return row;
      });
    }

    function solveLinear(A, b) {
      const n = A.length;
      const M = A.map((row, i) => row.slice().concat([b[i]]));
      for (let k = 0; k < n; k++) {
        let pivot = k;
        for (let i = k + 1; i < n; i++) {
          if (Math.abs(M[i][k]) > Math.abs(M[pivot][k])) pivot = i;
        }
        [M[k], M[pivot]] = [M[pivot], M[k]];
        const diag = Math.abs(M[k][k]) < 1e-10 ? 1e-10 : M[k][k];
        for (let j = k; j <= n; j++) M[k][j] /= diag;
        for (let i = 0; i < n; i++) {
          if (i === k) continue;
          const factor = M[i][k];
          for (let j = k; j <= n; j++) M[i][j] -= factor * M[k][j];
        }
      }
      return M.map((row) => row[n]);
    }

    function fitPolynomial(xs, ys, degree) {
      const X = vandermonde(xs, degree);
      const p = degree + 1;
      const XtX = Array.from({ length: p }, () => Array(p).fill(0));
      const Xty = Array(p).fill(0);
      for (let i = 0; i < X.length; i++) {
        for (let a = 0; a < p; a++) {
          Xty[a] += X[i][a] * ys[i];
          for (let b = 0; b < p; b++) XtX[a][b] += X[i][a] * X[i][b];
        }
      }
      const ridge = 1e-7;
      for (let a = 0; a < p; a++) XtX[a][a] += ridge;
      return solveLinear(XtX, Xty);
    }

    function predict(coef, x) {
      let out = 0;
      let val = 1;
      for (let j = 0; j < coef.length; j++) {
        out += coef[j] * val;
        val *= x;
      }
      return out;
    }

    function mse(coef, xs, ys) {
      return xs.reduce((s, x, i) => {
        const e = predict(coef, x) - ys[i];
        return s + e * e;
      }, 0) / xs.length;
    }

    const train = makeData(45, 7339);
    const test = makeData(400, 2026);
    const grid = Array.from({ length: 240 }, (_, i) => i / 239);

    function render() {
      const degree = Number(slider.value);
      degreeValue.textContent = String(degree);
      const coef = fitPolynomial(train.xs, train.ys, degree);
      const trainMSE = mse(coef, train.xs, train.ys);
      const testMSE = mse(coef, test.xs, test.ys);

      const traces = [
        { x: train.xs, y: train.ys, mode: "markers", name: "training data", marker: { size: 7, opacity: 0.75 } },
        { x: grid, y: grid.map(truth), mode: "lines", name: "true regression function", line: { width: 3 } },
        { x: grid, y: grid.map((x) => predict(coef, x)), mode: "lines", name: "fitted polynomial", line: { width: 3, dash: "dash" } }
      ];

      const layout = {
        title: "Learning a regression function: complexity changes fit and generalization",
        margin: { l: 50, r: 20, t: 60, b: 50 },
        xaxis: { title: "input x", range: [0, 1] },
        yaxis: { title: "output y" },
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        legend: { orientation: "h", y: -0.22 }
      };

      if (window.Plotly) {
        window.Plotly.react(plotId, traces, layout, ML2.plotConfig);
      }
      summary.innerHTML = `<strong>Training MSE:</strong> ${trainMSE.toFixed(3)} &nbsp; | &nbsp; <strong>Test MSE:</strong> ${testMSE.toFixed(3)}. ` +
        "Low degree usually has high bias. Very high degree can chase noise and increase test error.";
    }

    if (window.Plotly) {
      slider.addEventListener("input", render);
      render();
    } else {
      summary.textContent = "Plotly.js is required for this interactive module. It should be loaded once in the Quarto header.";
    }
  };


  ML2.renderCh02BiasVarianceExplorer = function (options) {
    const plotId = options.plotId;
    const sampleSlider = document.getElementById(options.sampleSliderId);
    const sampleValue = document.getElementById(options.sampleValueId);
    const noiseSlider = document.getElementById(options.noiseSliderId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const summary = document.getElementById(options.summaryId);
    if (!sampleSlider || !sampleValue || !noiseSlider || !noiseValue || !summary) return;

    function render() {
      const n = Number(sampleSlider.value);
      const sigma = Number(noiseSlider.value);
      sampleValue.textContent = String(n);
      noiseValue.textContent = sigma.toFixed(2);

      const complexity = Array.from({ length: 16 }, (_, i) => i + 1);
      const noise = sigma * sigma;
      const bias2 = complexity.map((c) => 1.45 / Math.pow(c + 0.75, 1.38));
      const variance = complexity.map((c) => noise * 7.5 * Math.pow(c, 1.55) / n);
      const total = complexity.map((_, i) => noise + bias2[i] + variance[i]);
      const bestIndex = total.reduce((best, val, i) => val < total[best] ? i : best, 0);
      const bestComplexity = complexity[bestIndex];

      ML2.safePlot(
        plotId,
        [
          { x: complexity, y: bias2, mode: "lines+markers", name: "squared bias" },
          { x: complexity, y: variance, mode: "lines+markers", name: "variance" },
          { x: complexity, y: complexity.map(() => noise), mode: "lines", name: "irreducible noise", line: { dash: "dot" } },
          { x: complexity, y: total, mode: "lines+markers", name: "expected test error", line: { width: 4 } },
          { x: [bestComplexity], y: [total[bestIndex]], mode: "markers", name: "minimum", marker: { size: 12, symbol: "diamond" } }
        ],
        {
          title: "Bias-variance tradeoff: a conceptual error decomposition",
          xaxis: { title: "model complexity" },
          yaxis: { title: "expected squared error", rangemode: "tozero" },
          legend: { orientation: "h", y: -0.25 }
        }
      );

      summary.innerHTML = `<strong>Conceptual minimum:</strong> complexity ${bestComplexity}. ` +
        `<strong>Noise contribution:</strong> ${noise.toFixed(3)}. ` +
        "Larger samples reduce the variance curve; larger noise raises irreducible error and amplifies the cost of unstable models.";
    }

    sampleSlider.addEventListener("input", render);
    noiseSlider.addEventListener("input", render);
    render();
  };

  ML2.renderCh02CurseDimensionExplorer = function (options) {
    const plotId = options.plotId;
    const qSlider = document.getElementById(options.qSliderId);
    const qValue = document.getElementById(options.qValueId);
    const nSlider = document.getElementById(options.nSliderId);
    const nValue = document.getElementById(options.nValueId);
    const summary = document.getElementById(options.summaryId);
    if (!qSlider || !qValue || !nSlider || !nValue || !summary) return;

    function render() {
      const q = Number(qSlider.value);
      const n = Number(nSlider.value);
      qValue.textContent = q.toFixed(2);
      nValue.textContent = String(n);

      const dims = Array.from({ length: 60 }, (_, i) => i + 1);
      const volumeSide = dims.map((d) => Math.pow(q, 1 / d));
      const nnSide = dims.map((d) => Math.pow(n, -1 / d));
      const relDistanceSpread = dims.map((d) => Math.sqrt(1.4 / d));

      ML2.safePlot(
        plotId,
        [
          { x: dims, y: volumeSide, mode: "lines", name: "side length q^(1/d)", line: { width: 4 } },
          { x: dims, y: nnSide, mode: "lines", name: "nearest-neighbor scale n^(-1/d)", line: { dash: "dash", width: 3 } },
          { x: dims, y: relDistanceSpread, mode: "lines", name: "relative spread of squared distances", line: { dash: "dot", width: 3 } }
        ],
        {
          title: "Curse of dimensionality: neighborhoods and distance concentration",
          xaxis: { title: "dimension d" },
          yaxis: { title: "scale", range: [0, 1.05] },
          legend: { orientation: "h", y: -0.25 }
        }
      );

      const d20Volume = Math.pow(q, 1 / 20);
      const d20NN = Math.pow(n, -1 / 20);
      summary.innerHTML = `At <strong>d = 20</strong>, a hypercube capturing fraction <strong>${q.toFixed(2)}</strong> of the volume has side length <strong>${d20Volume.toFixed(3)}</strong>. ` +
        `With <strong>n = ${n}</strong> points, the rough nearest-neighbor coordinate scale is <strong>${d20NN.toFixed(3)}</strong>. ` +
        "High-dimensional local neighborhoods can become so wide that they are no longer local.";
    }

    qSlider.addEventListener("input", render);
    nSlider.addEventListener("input", render);
    render();
  };

  ML2.renderCh01ModelMap = function (id) {
    if (!window.Plotly) return;
    const labels = [
      "Advanced ML II",
      "Risk and Complexity", "GLM/GAM", "Bayesian ML", "Kernels/GP", "Latent Variables", "Sampling", "Topology",
      "Bias-variance", "Degrees of freedom", "Exponential family", "Splines", "Posterior", "Decision theory", "RKHS", "Gaussian process", "PCA/ICA", "Factor analysis", "Monte Carlo", "MCMC", "Persistence", "Mapper"
    ];
    const parents = [
      "",
      "Advanced ML II", "Advanced ML II", "Advanced ML II", "Advanced ML II", "Advanced ML II", "Advanced ML II", "Advanced ML II",
      "Risk and Complexity", "Risk and Complexity", "GLM/GAM", "GLM/GAM", "Bayesian ML", "Bayesian ML", "Kernels/GP", "Kernels/GP", "Latent Variables", "Latent Variables", "Sampling", "Sampling", "Topology", "Topology"
    ];
    const values = [20, 3, 3, 3, 3, 3, 3, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
    ML2.safePlot(
      id,
      [{ type: "treemap", labels: labels, parents: parents, values: values, branchvalues: "total", textinfo: "label" }],
      {
        title: "Concept map for Advanced Machine Learning and Statistical Learning Theory II",
        margin: { l: 10, r: 10, t: 55, b: 10 },
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)"
      }
    );
  };

  ML2.renderCh03RidgeDFExplorer = function (options) {
    const plotId = options.plotId;
    const logLambda = document.getElementById(options.logLambdaId);
    const lambdaValue = document.getElementById(options.lambdaValueId);
    const decay = document.getElementById(options.decayId);
    const decayValue = document.getElementById(options.decayValueId);
    const summary = document.getElementById(options.summaryId);
    if (!logLambda || !lambdaValue || !decay || !decayValue || !summary) return;

    function render() {
      const logLam = Number(logLambda.value);
      const lambda = Math.pow(10, logLam);
      const decayRate = Number(decay.value);
      lambdaValue.textContent = lambda.toExponential(2);
      decayValue.textContent = decayRate.toFixed(2);

      const p = 25;
      const j = Array.from({ length: p }, (_, i) => i + 1);
      const sigmas = j.map((k) => 10 * Math.exp(-decayRate * (k - 1)));
      const sigma2 = sigmas.map((s) => s * s);
      const shrink = sigma2.map((s2) => s2 / (s2 + lambda));
      const df = shrink.reduce((a, b) => a + b, 0);

      ML2.safePlot(
        plotId,
        [
          { x: j, y: shrink, type: "bar", name: "shrinkage factor" },
          { x: j, y: sigma2.map((s2) => s2 / sigma2[0]), mode: "lines+markers", name: "relative singular value squared", yaxis: "y2" }
        ],
        {
          title: "Ridge shrinkage factors and effective degrees of freedom",
          xaxis: { title: "singular direction j" },
          yaxis: { title: "shrinkage σ_j²/(σ_j²+λ)", range: [0, 1.05] },
          yaxis2: { title: "relative σ_j²", overlaying: "y", side: "right", range: [0, 1.05] },
          legend: { orientation: "h", y: -0.22 },
          margin: { l: 60, r: 60, t: 55, b: 70 }
        }
      );

      const full = p;
      summary.innerHTML = `<strong>Effective degrees of freedom:</strong> ${df.toFixed(2)} out of ${full}. ` +
        `Large singular directions contribute nearly 1; weak directions contribute close to 0 when λ is large. ` +
        `The fitted model still has ${full} coefficient directions, but only about ${df.toFixed(2)} effective free directions.`;
    }

    logLambda.addEventListener("input", render);
    decay.addEventListener("input", render);
    render();
  };

  ML2.renderCh03ValidationCurveExplorer = function (options) {
    const plotId = options.plotId;
    const nSlider = document.getElementById(options.nId);
    const nValue = document.getElementById(options.nValueId);
    const noiseSlider = document.getElementById(options.noiseId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const summary = document.getElementById(options.summaryId);
    if (!nSlider || !nValue || !noiseSlider || !noiseValue || !summary) return;

    function render() {
      const n = Number(nSlider.value);
      const sigma = Number(noiseSlider.value);
      nValue.textContent = String(n);
      noiseValue.textContent = sigma.toFixed(2);

      const complexity = Array.from({ length: 22 }, (_, i) => i + 1);
      const base = sigma * sigma;
      const train = complexity.map((d) => base * (0.95 - 0.018 * d) + 1.15 / (d + 1.5));
      const optimism = complexity.map((d) => 2 * base * d / n * 8.0);
      const validation = complexity.map((d, i) => Math.max(0.02, train[i] + optimism[i] + 0.0028 * Math.pow(d - 7, 2)));
      const aicLike = complexity.map((d, i) => train[i] + 2 * base * d / n * 8.0);
      const bicLike = complexity.map((d, i) => train[i] + Math.log(n) * base * d / n * 8.0);

      const bestValIdx = validation.reduce((best, val, i) => val < validation[best] ? i : best, 0);
      const bestAICIdx = aicLike.reduce((best, val, i) => val < aicLike[best] ? i : best, 0);
      const bestBICIdx = bicLike.reduce((best, val, i) => val < bicLike[best] ? i : best, 0);

      ML2.safePlot(
        plotId,
        [
          { x: complexity, y: train, mode: "lines+markers", name: "training error" },
          { x: complexity, y: validation, mode: "lines+markers", name: "validation/test error" },
          { x: complexity, y: aicLike, mode: "lines", name: "AIC-like correction", line: { dash: "dash" } },
          { x: complexity, y: bicLike, mode: "lines", name: "BIC-like correction", line: { dash: "dot" } }
        ],
        {
          title: "Training error, validation error, and complexity penalties",
          xaxis: { title: "model complexity / degrees of freedom" },
          yaxis: { title: "error estimate", rangemode: "tozero" },
          legend: { orientation: "h", y: -0.25 },
          margin: { l: 55, r: 20, t: 55, b: 75 }
        }
      );

      summary.innerHTML = `<strong>Validation minimum:</strong> complexity ${complexity[bestValIdx]}. ` +
        `<strong>AIC-like minimum:</strong> ${complexity[bestAICIdx]}. ` +
        `<strong>BIC-like minimum:</strong> ${complexity[bestBICIdx]}. ` +
        `Training error decreases with flexibility, but predictive estimates add a penalty for adaptation to noise.`;
    }

    nSlider.addEventListener("input", render);
    noiseSlider.addEventListener("input", render);
    render();
  };

  ML2.renderCh03VCGrowthExplorer = function (options) {
    const plotId = options.plotId;
    const dSlider = document.getElementById(options.dId);
    const dValue = document.getElementById(options.dValueId);
    const nMaxSlider = document.getElementById(options.nMaxId);
    const nMaxValue = document.getElementById(options.nMaxValueId);
    const summary = document.getElementById(options.summaryId);
    if (!dSlider || !dValue || !nMaxSlider || !nMaxValue || !summary) return;

    function comb(n, k) {
      if (k < 0 || k > n) return 0;
      k = Math.min(k, n - k);
      let out = 1;
      for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i;
      return out;
    }

    function hyperplaneDichotomies(n, d) {
      if (n <= d + 1) return Math.pow(2, n);
      let s = 0;
      for (let j = 0; j <= d; j++) s += comb(n - 1, j);
      return 2 * s;
    }

    function render() {
      const d = Number(dSlider.value);
      const nMax = Number(nMaxSlider.value);
      dValue.textContent = String(d);
      nMaxValue.textContent = String(nMax);

      const ns = Array.from({ length: nMax }, (_, i) => i + 1);
      const all = ns.map((n) => Math.pow(2, n));
      const hyp = ns.map((n) => hyperplaneDichotomies(n, d));
      const ratio = ns.map((n, i) => hyp[i] / all[i]);

      ML2.safePlot(
        plotId,
        [
          { x: ns, y: all, mode: "lines+markers", name: "all possible labelings 2^n" },
          { x: ns, y: hyp, mode: "lines+markers", name: `hyperplanes in R^${d}` },
          { x: ns, y: ratio, mode: "lines", name: "fraction realized", yaxis: "y2", line: { dash: "dash" } }
        ],
        {
          title: "Growth function for affine hyperplanes",
          xaxis: { title: "number of points n" },
          yaxis: { title: "number of labelings", type: "log" },
          yaxis2: { title: "fraction", overlaying: "y", side: "right", range: [0, 1.05] },
          legend: { orientation: "h", y: -0.25 },
          margin: { l: 60, r: 60, t: 55, b: 75 }
        }
      );

      summary.innerHTML = `Affine hyperplanes in <strong>R^${d}</strong> have VC dimension <strong>${d + 1}</strong>. ` +
        `They can shatter up to ${d + 1} points in general position. Once n exceeds ${d + 1}, the number of achievable labelings is smaller than 2^n.`;
    }

    dSlider.addEventListener("input", render);
    nMaxSlider.addEventListener("input", render);
    render();
  };


  ML2.renderCh04DiagnosticsExplorer = function (options) {
    const plotId = options.plotId;
    const scenario = document.getElementById(options.scenarioId);
    const nSlider = document.getElementById(options.nId);
    const nValue = document.getElementById(options.nValueId);
    const noiseSlider = document.getElementById(options.noiseId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const summary = document.getElementById(options.summaryId);
    if (!scenario || !nSlider || !nValue || !noiseSlider || !noiseValue || !summary) return;

    function rng(seed) {
      let s = seed >>> 0;
      return function () {
        s = (1664525 * s + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }

    function normal(rand) {
      const u1 = Math.max(rand(), 1e-12);
      const u2 = Math.max(rand(), 1e-12);
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    }

    function normalQuantile(p) {
      // Peter J. Acklam-style approximation, enough for a diagnostic Q-Q display.
      if (p <= 0) return -Infinity;
      if (p >= 1) return Infinity;
      const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
      const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
      const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
      const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
      const plow = 0.02425;
      const phigh = 1 - plow;
      let q, r;
      if (p < plow) {
        q = Math.sqrt(-2 * Math.log(p));
        return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
          ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
      }
      if (p > phigh) {
        q = Math.sqrt(-2 * Math.log(1 - p));
        return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
          ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
      }
      q = p - 0.5;
      r = q * q;
      return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
        (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    }

    function fit(x, y) {
      const n = x.length;
      const mx = x.reduce((a, b) => a + b, 0) / n;
      const my = y.reduce((a, b) => a + b, 0) / n;
      let sxx = 0, sxy = 0;
      for (let i = 0; i < n; i++) {
        sxx += (x[i] - mx) * (x[i] - mx);
        sxy += (x[i] - mx) * (y[i] - my);
      }
      const b1 = sxy / sxx;
      const b0 = my - b1 * mx;
      const fitted = x.map((xi) => b0 + b1 * xi);
      const resid = y.map((yi, i) => yi - fitted[i]);
      const rss = resid.reduce((s, e) => s + e * e, 0);
      return { b0, b1, fitted, resid, rss };
    }

    function makeData(kind, n, noise) {
      const rand = rng(202604 + n + kind.length * 17);
      const x = Array.from({ length: n }, (_, i) => i / (n - 1));
      const y = [];
      let prev = 0;
      for (let i = 0; i < n; i++) {
        const xi = x[i];
        let mu = 1 + 2 * xi;
        let eps = noise * normal(rand);
        if (kind === "nonlinear") mu += 1.0 * Math.sin(2 * Math.PI * xi);
        if (kind === "hetero") eps = noise * (0.25 + 1.65 * xi) * normal(rand);
        if (kind === "heavy") {
          eps = noise * normal(rand);
          if (rand() < 0.08) eps += noise * 4.0 * (rand() < 0.5 ? -1 : 1) * (0.5 + rand());
        }
        if (kind === "dependent") {
          eps = 0.78 * prev + noise * Math.sqrt(1 - 0.78 * 0.78) * normal(rand);
          prev = eps;
        }
        y.push(mu + eps);
      }
      return { x, y };
    }

    function render() {
      const kind = scenario.value;
      const n = Number(nSlider.value);
      const noise = Number(noiseSlider.value);
      nValue.textContent = String(n);
      noiseValue.textContent = noise.toFixed(2);

      const data = makeData(kind, n, noise);
      const out = fit(data.x, data.y);
      const grid = Array.from({ length: 100 }, (_, i) => i / 99);
      const line = grid.map((x) => out.b0 + out.b1 * x);
      const sortedResid = out.resid.slice().sort((a, b) => a - b);
      const sd = Math.sqrt(sortedResid.reduce((s, e) => s + e * e, 0) / Math.max(1, n - 2));
      const theo = sortedResid.map((_, i) => normalQuantile((i + 0.5) / n) * sd);
      const index = Array.from({ length: n }, (_, i) => i + 1);

      const traces = [
        { x: data.x, y: data.y, mode: "markers", name: "data", xaxis: "x", yaxis: "y" },
        { x: grid, y: line, mode: "lines", name: "OLS fit", xaxis: "x", yaxis: "y" },
        { x: out.fitted, y: out.resid, mode: "markers", name: "residuals", xaxis: "x2", yaxis: "y2" },
        { x: [Math.min(...out.fitted), Math.max(...out.fitted)], y: [0, 0], mode: "lines", showlegend: false, xaxis: "x2", yaxis: "y2", line: { dash: "dash" } },
        { x: theo, y: sortedResid, mode: "markers", name: "Q-Q", xaxis: "x3", yaxis: "y3" },
        { x: [Math.min(...theo), Math.max(...theo)], y: [Math.min(...theo), Math.max(...theo)], mode: "lines", showlegend: false, xaxis: "x3", yaxis: "y3", line: { dash: "dash" } },
        { x: index, y: out.resid, mode: "lines+markers", name: "residual order", xaxis: "x4", yaxis: "y4" },
        { x: [1, n], y: [0, 0], mode: "lines", showlegend: false, xaxis: "x4", yaxis: "y4", line: { dash: "dash" } }
      ];

      ML2.safePlot(plotId, traces, {
        title: "OLS diagnostics under different data-generating assumptions",
        grid: { rows: 2, columns: 2, pattern: "independent" },
        xaxis: { title: "x", domain: [0, 0.45], anchor: "y" },
        yaxis: { title: "y", domain: [0.57, 1], anchor: "x" },
        xaxis2: { title: "fitted", domain: [0.55, 1], anchor: "y2" },
        yaxis2: { title: "residual", domain: [0.57, 1], anchor: "x2" },
        xaxis3: { title: "normal quantile", domain: [0, 0.45], anchor: "y3" },
        yaxis3: { title: "sample residual", domain: [0, 0.43], anchor: "x3" },
        xaxis4: { title: "order", domain: [0.55, 1], anchor: "y4" },
        yaxis4: { title: "residual", domain: [0, 0.43], anchor: "x4" },
        legend: { orientation: "h", y: -0.18 },
        margin: { l: 55, r: 25, t: 60, b: 80 }
      });

      const messages = {
        classical: "The data follow a linear mean with independent Gaussian noise and roughly constant variance. Residual plots should look structureless.",
        nonlinear: "The mean has a hidden sinusoidal component. The residual-versus-fitted plot should show curvature, indicating bias in the linear mean model.",
        hetero: "The noise scale increases with x. Residuals often show a fan shape, so ordinary standard errors and prediction intervals can be misleading.",
        heavy: "Most observations follow the line, but occasional large errors create heavy tails. The Q-Q plot should bend away from the reference line.",
        dependent: "Errors follow an AR(1)-style dependence pattern. Residuals over row order tend to show runs rather than independent scatter."
      };
      summary.innerHTML = `<strong>Scenario:</strong> ${messages[kind]} <strong>OLS line:</strong> y = ${out.b0.toFixed(2)} + ${out.b1.toFixed(2)}x. <strong>RSS:</strong> ${out.rss.toFixed(2)}.`;
    }

    scenario.addEventListener("change", render);
    nSlider.addEventListener("input", render);
    noiseSlider.addEventListener("input", render);
    render();
  };

  ML2.renderCh04LikelihoodExplorer = function (options) {
    const plotId = options.plotId;
    const b0Slider = document.getElementById(options.b0Id);
    const b0Value = document.getElementById(options.b0ValueId);
    const b1Slider = document.getElementById(options.b1Id);
    const b1Value = document.getElementById(options.b1ValueId);
    const sigmaSlider = document.getElementById(options.sigmaId);
    const sigmaValue = document.getElementById(options.sigmaValueId);
    const summary = document.getElementById(options.summaryId);
    if (!b0Slider || !b0Value || !b1Slider || !b1Value || !sigmaSlider || !sigmaValue || !summary) return;

    function rng(seed) {
      let s = seed >>> 0;
      return function () { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; };
    }
    function normal(rand) {
      const u1 = Math.max(rand(), 1e-12);
      const u2 = Math.max(rand(), 1e-12);
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    }
    function fit(x, y) {
      const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
      let sxx = 0, sxy = 0;
      for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
      const b1 = sxy / sxx, b0 = my - b1 * mx;
      return { b0, b1 };
    }
    const rand = rng(4047339);
    const n = 45;
    const x = Array.from({ length: n }, (_, i) => -2 + 4 * i / (n - 1));
    const y = x.map((xi) => 0.55 + 1.35 * xi + 0.55 * normal(rand));
    const ols = fit(x, y);

    function rssFor(b0, b1) {
      return y.reduce((s, yi, i) => s + (yi - b0 - b1 * x[i]) ** 2, 0);
    }

    function render() {
      const b0 = Number(b0Slider.value);
      const b1 = Number(b1Slider.value);
      const sigma = Number(sigmaSlider.value);
      b0Value.textContent = b0.toFixed(2);
      b1Value.textContent = b1.toFixed(2);
      sigmaValue.textContent = sigma.toFixed(2);
      const grid = Array.from({ length: 100 }, (_, i) => -2.1 + 4.2 * i / 99);
      const candidate = grid.map((xi) => b0 + b1 * xi);
      const olsLine = grid.map((xi) => ols.b0 + ols.b1 * xi);
      const candRSS = rssFor(b0, b1);
      const olsRSS = rssFor(ols.b0, ols.b1);
      const logLik = -0.5 * n * Math.log(2 * Math.PI * sigma * sigma) - candRSS / (2 * sigma * sigma);
      const olsLogLik = -0.5 * n * Math.log(2 * Math.PI * sigma * sigma) - olsRSS / (2 * sigma * sigma);

      ML2.safePlot(plotId, [
        { x, y, mode: "markers", name: "data", xaxis: "x", yaxis: "y" },
        { x: grid, y: candidate, mode: "lines", name: "chosen line", xaxis: "x", yaxis: "y" },
        { x: grid, y: olsLine, mode: "lines", name: "OLS/MLE line", xaxis: "x", yaxis: "y", line: { dash: "dash" } },
        { x: ["chosen line", "OLS/MLE line"], y: [candRSS, olsRSS], type: "bar", name: "RSS", xaxis: "x2", yaxis: "y2" },
        { x: ["chosen line", "OLS/MLE line"], y: [logLik, olsLogLik], type: "bar", name: "log likelihood", xaxis: "x3", yaxis: "y3" }
      ], {
        title: "Gaussian likelihood rewards small residual sum of squares",
        grid: { rows: 1, columns: 3, pattern: "independent" },
        xaxis: { title: "x", domain: [0, 0.48], anchor: "y" },
        yaxis: { title: "y", anchor: "x" },
        xaxis2: { title: "model", domain: [0.56, 0.75], anchor: "y2" },
        yaxis2: { title: "RSS", anchor: "x2" },
        xaxis3: { title: "model", domain: [0.82, 1.0], anchor: "y3" },
        yaxis3: { title: "log likelihood", anchor: "x3" },
        legend: { orientation: "h", y: -0.22 },
        margin: { l: 55, r: 20, t: 60, b: 85 }
      });
      summary.innerHTML = `<strong>Chosen RSS:</strong> ${candRSS.toFixed(2)}. <strong>OLS RSS:</strong> ${olsRSS.toFixed(2)}. ` +
        `<strong>Chosen log likelihood:</strong> ${logLik.toFixed(2)}. For fixed sigma, maximizing Gaussian likelihood is equivalent to minimizing RSS.`;
    }
    b0Slider.addEventListener("input", render);
    b1Slider.addEventListener("input", render);
    sigmaSlider.addEventListener("input", render);
    render();
  };

  ML2.renderCh04InfluenceExplorer = function (options) {
    const plotId = options.plotId;
    const typeSelect = document.getElementById(options.typeId);
    const summary = document.getElementById(options.summaryId);
    if (!typeSelect || !summary) return;

    function rng(seed) { let s = seed >>> 0; return function () { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
    function normal(rand) { const u1 = Math.max(rand(), 1e-12), u2 = Math.max(rand(), 1e-12); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); }
    function fit(x, y) {
      const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
      let sxx = 0, sxy = 0;
      for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
      const b1 = sxy / sxx, b0 = my - b1 * mx;
      const fitted = x.map((xi) => b0 + b1 * xi);
      const resid = y.map((yi, i) => yi - fitted[i]);
      const rss = resid.reduce((s, e) => s + e * e, 0);
      const s2 = rss / Math.max(1, n - 2);
      const h = x.map((xi) => 1 / n + (xi - mx) ** 2 / sxx);
      const cooks = resid.map((e, i) => (e * e / (2 * s2)) * (h[i] / Math.max(1e-8, (1 - h[i]) ** 2)));
      return { b0, b1, fitted, resid, h, cooks, rss };
    }

    function baseData(kind) {
      const rand = rng(4077339);
      const x = Array.from({ length: 45 }, () => -1.2 + 2.4 * rand()).sort((a, b) => a - b);
      const y = x.map((xi) => 1 + 1.15 * xi + 0.25 * normal(rand));
      if (kind === "good") { x.push(2.8); y.push(1 + 1.15 * 2.8 + 0.05); }
      if (kind === "bad") { x.push(2.8); y.push(0.2); }
      if (kind === "vertical") { x.push(0.1); y.push(3.4); }
      return { x, y };
    }

    function render() {
      const kind = typeSelect.value;
      const data = baseData(kind);
      const out = fit(data.x, data.y);
      const minX = Math.min(...data.x), maxX = Math.max(...data.x);
      const grid = Array.from({ length: 100 }, (_, i) => minX + (maxX - minX) * i / 99);
      const line = grid.map((xi) => out.b0 + out.b1 * xi);
      const idx = Array.from({ length: data.x.length }, (_, i) => i + 1);
      const maxCook = Math.max(...out.cooks);
      const maxIdx = out.cooks.indexOf(maxCook) + 1;

      ML2.safePlot(plotId, [
        { x: data.x, y: data.y, mode: "markers", name: "data", xaxis: "x", yaxis: "y" },
        { x: grid, y: line, mode: "lines", name: "OLS fit", xaxis: "x", yaxis: "y" },
        { x: idx, y: out.h, type: "bar", name: "leverage h_ii", xaxis: "x2", yaxis: "y2" },
        { x: idx, y: out.cooks, type: "bar", name: "Cook's D", xaxis: "x3", yaxis: "y3" }
      ], {
        title: "Leverage and influence diagnostics",
        grid: { rows: 1, columns: 3, pattern: "independent" },
        xaxis: { title: "x", domain: [0, 0.45], anchor: "y" },
        yaxis: { title: "y", anchor: "x" },
        xaxis2: { title: "observation", domain: [0.53, 0.73], anchor: "y2" },
        yaxis2: { title: "leverage", anchor: "x2" },
        xaxis3: { title: "observation", domain: [0.80, 1.0], anchor: "y3" },
        yaxis3: { title: "Cook's D", anchor: "x3" },
        legend: { orientation: "h", y: -0.22 },
        margin: { l: 55, r: 20, t: 60, b: 85 }
      });
      const labels = {
        none: "No special point is added. Leverage values are moderate and no single point dominates the fit.",
        good: "The extra point has high leverage but follows the trend, so its Cook's distance may remain modest.",
        bad: "The extra point has high leverage and a large residual, so it becomes influential and can pull the fitted line.",
        vertical: "The extra point has an ordinary x value but a large vertical residual; it is an outlier, but its leverage is not extreme."
      };
      summary.innerHTML = `<strong>Case:</strong> ${labels[kind]} <strong>Largest Cook's distance:</strong> observation ${maxIdx}, D = ${maxCook.toFixed(3)}. ` +
        `<strong>Fitted line:</strong> y = ${out.b0.toFixed(2)} + ${out.b1.toFixed(2)}x.`;
    }
    typeSelect.addEventListener("change", render);
    render();
  };


  ML2.renderCh05ExpFamilyExplorer = function (options) {
    const plotId = options.plotId;
    const familySelect = document.getElementById(options.familyId);
    const etaSlider = document.getElementById(options.etaId);
    const summary = document.getElementById(options.summaryId);
    if (!familySelect || !etaSlider || !summary) return;

    function factorialLog(k) {
      let out = 0;
      for (let i = 2; i <= k; i++) out += Math.log(i);
      return out;
    }
    function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }

    function render() {
      const family = familySelect.value;
      const eta = Number(etaSlider.value);
      etaSlider.previousElementSibling && null;
      let traces = [];
      let layout = { title: "Exponential-family distribution", xaxis: { title: "y" }, yaxis: { title: "probability / density" } };
      let text = "";

      if (family === "bernoulli") {
        const mu = sigmoid(eta);
        traces = [{ x: [0, 1], y: [1 - mu, mu], type: "bar", name: "P(Y=y)" }];
        layout.title = "Bernoulli: p(y; eta) = exp{y eta - log(1 + exp(eta))}";
        text = `<strong>Bernoulli.</strong> eta = ${eta.toFixed(2)}, mean mu = ${mu.toFixed(3)}, variance = ${(mu * (1 - mu)).toFixed(3)}. Canonical link: logit(mu) = eta.`;
      } else if (family === "poisson") {
        const mu = Math.exp(eta);
        const maxY = Math.max(10, Math.ceil(mu + 5 * Math.sqrt(mu + 1)));
        const ys = Array.from({ length: maxY + 1 }, (_, i) => i);
        const ps = ys.map((y) => Math.exp(y * eta - mu - factorialLog(y)));
        traces = [{ x: ys, y: ps, type: "bar", name: "P(Y=y)" }];
        layout.title = "Poisson: p(y; eta) = exp{y eta - exp(eta) - log(y!)}";
        text = `<strong>Poisson.</strong> eta = ${eta.toFixed(2)}, mean lambda = exp(eta) = ${mu.toFixed(3)}, variance = ${mu.toFixed(3)}. Canonical link: log(mu) = eta.`;
      } else {
        const mu = eta;
        const xs = Array.from({ length: 240 }, (_, i) => mu - 4 + 8 * i / 239);
        const pdf = xs.map((y) => Math.exp(-0.5 * (y - mu) * (y - mu)) / Math.sqrt(2 * Math.PI));
        traces = [{ x: xs, y: pdf, mode: "lines", name: "density" }];
        layout.title = "Gaussian with variance 1: eta = mu";
        text = `<strong>Gaussian, variance 1.</strong> eta = ${eta.toFixed(2)}, mean mu = ${mu.toFixed(3)}, variance = 1. Canonical link is identity when variance is fixed.`;
      }
      ML2.safePlot(plotId, traces, layout);
      summary.innerHTML = text;
    }
    familySelect.addEventListener("change", render);
    etaSlider.addEventListener("input", render);
    render();
  };

  ML2.renderCh05LinkExplorer = function (options) {
    const plotId = options.plotId;
    const linkSelect = document.getElementById(options.linkId);
    const summary = document.getElementById(options.summaryId);
    if (!linkSelect || !summary) return;

    function logit(mu) { return Math.log(mu / (1 - mu)); }

    function render() {
      const link = linkSelect.value;
      let mu = [];
      let eta = [];
      let inverseX = Array.from({ length: 240 }, (_, i) => -5 + 10 * i / 239);
      let inverseY = [];
      let title = "";
      let text = "";

      if (link === "identity") {
        mu = Array.from({ length: 240 }, (_, i) => -4 + 8 * i / 239);
        eta = mu.slice();
        inverseY = inverseX.slice();
        title = "Identity link: g(mu) = mu";
        text = "<strong>Identity link.</strong> Appropriate when the mean can be any real number, as in Gaussian linear regression.";
      } else if (link === "logit") {
        mu = Array.from({ length: 240 }, (_, i) => 0.01 + 0.98 * i / 239);
        eta = mu.map(logit);
        inverseY = inverseX.map((z) => 1 / (1 + Math.exp(-z)));
        title = "Logit link: g(mu) = log(mu / (1 - mu))";
        text = "<strong>Logit link.</strong> Maps probabilities in (0,1) to the full real line. The inverse link is the sigmoid function.";
      } else if (link === "log") {
        mu = Array.from({ length: 240 }, (_, i) => 0.03 + 6 * i / 239);
        eta = mu.map(Math.log);
        inverseY = inverseX.map(Math.exp);
        title = "Log link: g(mu) = log(mu)";
        text = "<strong>Log link.</strong> Maps positive means to the real line. The inverse link ensures positive predictions, useful for counts and rates.";
      } else {
        mu = Array.from({ length: 240 }, (_, i) => 0.1 + 8 * i / 239);
        eta = mu.map((m) => 1 / m);
        inverseY = inverseX.map((z) => z > 0 ? 1 / z : null);
        title = "Inverse link: g(mu) = 1 / mu";
        text = "<strong>Inverse link.</strong> Sometimes used for positive responses. It maps positive means to positive linear predictors, so it is less flexible than the log link unless the scientific model requires it.";
      }

      ML2.safePlot(plotId, [
        { x: mu, y: eta, mode: "lines", name: "link eta = g(mu)", xaxis: "x", yaxis: "y" },
        { x: inverseX, y: inverseY, mode: "lines", name: "inverse link mu = g^{-1}(eta)", xaxis: "x2", yaxis: "y2" }
      ], {
        title: title,
        grid: { rows: 1, columns: 2, pattern: "independent" },
        xaxis: { title: "mean mu", domain: [0, 0.46], anchor: "y" },
        yaxis: { title: "linear predictor eta", anchor: "x" },
        xaxis2: { title: "linear predictor eta", domain: [0.56, 1], anchor: "y2" },
        yaxis2: { title: "mean mu", anchor: "x2" },
        legend: { orientation: "h", y: -0.22 },
        margin: { l: 55, r: 20, t: 60, b: 85 }
      });
      summary.innerHTML = text;
    }
    linkSelect.addEventListener("change", render);
    render();
  };

  ML2.renderCh05IRLSDemo = function (options) {
    const plotId = options.plotId;
    const iterSlider = document.getElementById(options.iterId);
    const summary = document.getElementById(options.summaryId);
    if (!iterSlider || !summary) return;

    function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }
    function rng(seed) { let s = seed >>> 0; return function () { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
    function normal(rand) { const u1 = Math.max(rand(), 1e-12), u2 = Math.max(rand(), 1e-12); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); }
    function solve2(a00, a01, a11, b0, b1) {
      const det = a00 * a11 - a01 * a01;
      if (Math.abs(det) < 1e-10) return [0, 0];
      return [(a11 * b0 - a01 * b1) / det, (-a01 * b0 + a00 * b1) / det];
    }
    const rand = rng(507339);
    const n = 70;
    const x = Array.from({ length: n }, () => -2.5 + 5 * rand()).sort((a, b) => a - b);
    const y = x.map((xi) => {
      const p = sigmoid(-0.35 + 1.55 * xi + 0.05 * normal(rand));
      return rand() < p ? 1 : 0;
    });

    function loglik(beta) {
      let out = 0;
      for (let i = 0; i < n; i++) {
        const eta = beta[0] + beta[1] * x[i];
        out += y[i] * eta - Math.log(1 + Math.exp(eta));
      }
      return out;
    }
    function computePath(maxIter) {
      let beta = [0, 0];
      const path = [[0, 0]];
      const vals = [loglik(beta)];
      for (let t = 0; t < maxIter; t++) {
        let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0;
        for (let i = 0; i < n; i++) {
          const eta = beta[0] + beta[1] * x[i];
          const p = sigmoid(eta);
          const w = Math.max(1e-8, p * (1 - p));
          const r = y[i] - p;
          g0 += r;
          g1 += r * x[i];
          h00 += w;
          h01 += w * x[i];
          h11 += w * x[i] * x[i];
        }
        const step = solve2(h00 + 1e-8, h01, h11 + 1e-8, g0, g1);
        beta = [beta[0] + step[0], beta[1] + step[1]];
        path.push([beta[0], beta[1]]);
        vals.push(loglik(beta));
      }
      return { path, vals };
    }

    function render() {
      const iter = Number(iterSlider.value);
      const out = computePath(8);
      const beta = out.path[iter];
      const grid = Array.from({ length: 240 }, (_, i) => -3 + 6 * i / 239);
      const phat = grid.map((xi) => sigmoid(beta[0] + beta[1] * xi));
      const jit = y.map((yi, i) => yi + (i % 7 - 3) * 0.012);
      ML2.safePlot(plotId, [
        { x: x, y: jit, mode: "markers", name: "binary data", xaxis: "x", yaxis: "y" },
        { x: grid, y: phat, mode: "lines", name: "current fitted probability", xaxis: "x", yaxis: "y" },
        { x: Array.from({ length: out.vals.length }, (_, i) => i), y: out.vals, mode: "lines+markers", name: "log-likelihood path", xaxis: "x2", yaxis: "y2" },
        { x: [iter], y: [out.vals[iter]], mode: "markers", marker: { size: 12 }, name: "current iteration", xaxis: "x2", yaxis: "y2" }
      ], {
        title: "Newton/IRLS for logistic regression",
        grid: { rows: 1, columns: 2, pattern: "independent" },
        xaxis: { title: "x", domain: [0, 0.55], anchor: "y" },
        yaxis: { title: "probability / class", range: [-0.08, 1.08], anchor: "x" },
        xaxis2: { title: "iteration", domain: [0.65, 1], anchor: "y2" },
        yaxis2: { title: "log-likelihood", anchor: "x2" },
        legend: { orientation: "h", y: -0.22 },
        margin: { l: 55, r: 20, t: 60, b: 85 }
      });
      summary.innerHTML = `<strong>Iteration ${iter}.</strong> beta0 = ${beta[0].toFixed(3)}, beta1 = ${beta[1].toFixed(3)}, log-likelihood = ${out.vals[iter].toFixed(3)}. Newton's method uses local curvature; IRLS rewrites the same update as weighted least squares.`;
    }
    iterSlider.addEventListener("input", render);
    render();
  };



  // === Chapter 6 interactives ===
  ML2.ch06PoissonPmf = function (k, lambda) {
    if (lambda <= 0) return k === 0 ? 1 : 0;
    let logp = -lambda + k * Math.log(lambda);
    for (let j = 2; j <= k; j++) logp -= Math.log(j);
    return Math.exp(logp);
  };

  ML2.renderCh06PoissonFamily = function (id) {
    const ks = Array.from({ length: 23 }, (_, i) => i);
    const lambdas = [0.7, 2, 5, 10];
    const traces = lambdas.map((lambda) => ({
      x: ks,
      y: ks.map((k) => ML2.ch06PoissonPmf(k, lambda)),
      type: "bar",
      name: "mu = " + lambda,
      opacity: 0.78
    }));
    ML2.safePlot(
      id,
      traces,
      {
        title: "Poisson probabilities: E(Y)=Var(Y)=mu",
        barmode: "group",
        xaxis: { title: "count y" },
        yaxis: { title: "P(Y = y)" },
        legend: { orientation: "h" }
      }
    );
  };

  ML2.renderCh06LinearVsPoisson = function (id) {
    const xs = Array.from({ length: 160 }, (_, i) => -3 + (6 * i) / 159);
    const linear = xs.map((x) => 1.7 + 1.1 * x);
    const poisson = xs.map((x) => Math.exp(0.35 + 0.55 * x));
    const baseline = xs.map(() => 0);
    ML2.safePlot(
      id,
      [
        { x: xs, y: linear, mode: "lines", name: "linear mean xᵀβ" },
        { x: xs, y: poisson, mode: "lines", name: "Poisson mean exp(xᵀβ)" },
        { x: xs, y: baseline, mode: "lines", name: "zero boundary", line: { dash: "dash" } }
      ],
      {
        title: "Raw-scale linear mean versus log-linear count mean",
        xaxis: { title: "feature x" },
        yaxis: { title: "predicted mean" }
      }
    );
  };

  ML2.renderCh06ExposureOffset = function (id) {
    const xs = Array.from({ length: 80 }, (_, i) => -2 + (4 * i) / 79);
    const rate = xs.map((x) => Math.exp(-0.5 + 0.7 * x));
    const exposures = [0.25, 1.0, 2.0];
    const traces = exposures.map((e) => ({
      x: xs,
      y: rate.map((r) => e * r),
      mode: "lines",
      name: "exposure E = " + e
    }));
    traces.push({
      x: xs,
      y: rate,
      mode: "lines",
      name: "rate lambda(x)",
      line: { dash: "dash" }
    });
    ML2.safePlot(
      id,
      traces,
      {
        title: "Expected count equals exposure times event rate",
        xaxis: { title: "feature x" },
        yaxis: { title: "expected count or rate" },
        legend: { orientation: "h" }
      }
    );
  };

  ML2.renderCh06Overdispersion = function (id) {
    const ks = Array.from({ length: 21 }, (_, i) => i);
    const mu = 3.0;
    const poisson = ks.map((k) => ML2.ch06PoissonPmf(k, mu));
    // Negative binomial with mean mu and alpha=1: r=1/alpha, p=r/(r+mu)
    const alpha = 1.0;
    const r = 1 / alpha;
    const p = r / (r + mu);
    function logGammaApprox(z) {
      // Lanczos approximation for small visualization calculations.
      const g = 7;
      const coeff = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7
      ];
      if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGammaApprox(1 - z);
      z -= 1;
      let x = coeff[0];
      for (let i = 1; i < coeff.length; i++) x += coeff[i] / (z + i);
      const t = z + g + 0.5;
      return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
    }
    function nbPmf(k) {
      const logp = logGammaApprox(k + r) - logGammaApprox(r) - logGammaApprox(k + 1) + r * Math.log(p) + k * Math.log(1 - p);
      return Math.exp(logp);
    }
    const negbin = ks.map((k) => nbPmf(k));
    const pi0 = 0.35;
    const zip = ks.map((k) => (k === 0 ? pi0 + (1 - pi0) * ML2.ch06PoissonPmf(0, mu) : (1 - pi0) * ML2.ch06PoissonPmf(k, mu)));
    ML2.safePlot(
      id,
      [
        { x: ks, y: poisson, type: "bar", name: "Poisson mean 3", opacity: 0.75 },
        { x: ks, y: negbin, type: "bar", name: "overdispersed NB", opacity: 0.75 },
        { x: ks, y: zip, type: "bar", name: "zero-inflated Poisson", opacity: 0.75 }
      ],
      {
        title: "Poisson, overdispersion, and excess zeros",
        barmode: "group",
        xaxis: { title: "count y" },
        yaxis: { title: "probability" },
        legend: { orientation: "h" }
      }
    );
  };
  // === End Chapter 6 interactives ===


  // === Chapter 7 interactives ===
  ML2.ch07Runge = function (x) {
    return 1 / (1 + 25 * x * x);
  };

  ML2.ch07PolyFit = function (xs, ys, degree) {
    const m = degree + 1;
    const A = Array.from({ length: m }, () => Array(m).fill(0));
    const b = Array(m).fill(0);
    for (let i = 0; i < xs.length; i++) {
      const powers = Array(m).fill(1);
      for (let j = 1; j < m; j++) powers[j] = powers[j - 1] * xs[i];
      for (let r = 0; r < m; r++) {
        b[r] += powers[r] * ys[i];
        for (let c = 0; c < m; c++) A[r][c] += powers[r] * powers[c];
      }
    }
    return ML2.solveLinearSystem(A, b);
  };

  ML2.solveLinearSystem = ML2.solveLinearSystem || function (A, b) {
    const n = b.length;
    const M = A.map((row, i) => row.slice().concat([b[i]]));
    for (let k = 0; k < n; k++) {
      let pivot = k;
      for (let i = k + 1; i < n; i++) {
        if (Math.abs(M[i][k]) > Math.abs(M[pivot][k])) pivot = i;
      }
      const tmp = M[k];
      M[k] = M[pivot];
      M[pivot] = tmp;
      const diag = Math.abs(M[k][k]) < 1e-12 ? (M[k][k] >= 0 ? 1e-12 : -1e-12) : M[k][k];
      for (let j = k; j <= n; j++) M[k][j] /= diag;
      for (let i = 0; i < n; i++) {
        if (i === k) continue;
        const factor = M[i][k];
        for (let j = k; j <= n; j++) M[i][j] -= factor * M[k][j];
      }
    }
    return M.map((row) => row[n]);
  };

  ML2.ch07PolyPredict = function (coefs, x) {
    let y = 0;
    let p = 1;
    for (let j = 0; j < coefs.length; j++) {
      y += coefs[j] * p;
      p *= x;
    }
    return y;
  };

  ML2.renderCh07RungeExplorer = function (options) {
    const plotId = options.plotId;
    const slider = document.getElementById(options.sliderId);
    const valueEl = document.getElementById(options.valueId);
    if (!slider || !valueEl) return;
    const grid = Array.from({ length: 401 }, (_, i) => -1 + (2 * i) / 400);
    const truth = grid.map(ML2.ch07Runge);

    function draw() {
      const degree = parseInt(slider.value, 10);
      valueEl.textContent = String(degree);
      const trainX = Array.from({ length: degree + 1 }, (_, i) => -1 + (2 * i) / degree);
      const trainY = trainX.map(ML2.ch07Runge);
      const coefs = ML2.ch07PolyFit(trainX, trainY, degree);
      const fit = grid.map((x) => ML2.ch07PolyPredict(coefs, x));
      ML2.safePlot(
        plotId,
        [
          { x: grid, y: truth, mode: "lines", name: "true function" },
          { x: grid, y: fit, mode: "lines", name: "polynomial fit" },
          { x: trainX, y: trainY, mode: "markers", name: "training points", marker: { size: 7 } }
        ],
        {
          title: "Runge phenomenon: global polynomial interpolation",
          xaxis: { title: "x" },
          yaxis: { title: "f(x)", range: [-0.6, 1.4] },
          legend: { orientation: "h" }
        }
      );
    }
    slider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh07BasisFunctions = function (id) {
    const xs = Array.from({ length: 300 }, (_, i) => i / 299);
    const knots = [0.25, 0.5, 0.75];
    const traces = [
      { x: xs, y: xs.map(() => 1), mode: "lines", name: "1" },
      { x: xs, y: xs, mode: "lines", name: "x" },
      { x: xs, y: xs.map((x) => x * x), mode: "lines", name: "x^2" },
      { x: xs, y: xs.map((x) => x * x * x), mode: "lines", name: "x^3" }
    ];
    knots.forEach((k) => {
      traces.push({
        x: xs,
        y: xs.map((x) => Math.pow(Math.max(0, x - k), 3)),
        mode: "lines",
        name: "(x-" + k.toFixed(2) + ")_+^3"
      });
    });
    ML2.safePlot(
      id,
      traces,
      {
        title: "Truncated power basis for cubic splines",
        xaxis: { title: "x" },
        yaxis: { title: "basis value" },
        legend: { orientation: "h" }
      }
    );
  };

  ML2.renderCh07KnotExplorer = function (options) {
    const plotId = options.plotId;
    const slider = document.getElementById(options.sliderId);
    const valueEl = document.getElementById(options.valueId);
    if (!slider || !valueEl) return;
    const xs = Array.from({ length: 401 }, (_, i) => i / 400);
    const dataX = Array.from({ length: 17 }, (_, i) => i / 16);
    const dataY = dataX.map((x, i) => Math.sin(2 * Math.PI * x) + 0.25 * Math.cos(10 * Math.PI * x) + 0.08 * Math.sin(13 * i));

    function nearestSmooth(kCount) {
      const knots = Array.from({ length: kCount + 2 }, (_, i) => i / (kCount + 1));
      const knotY = knots.map((t) => {
        let num = 0;
        let den = 0;
        dataX.forEach((x, i) => {
          const w = Math.exp(-Math.pow((x - t) / 0.16, 2));
          num += w * dataY[i];
          den += w;
        });
        return num / den;
      });
      const fit = xs.map((x) => {
        let j = 0;
        while (j < knots.length - 2 && x > knots[j + 1]) j++;
        const x0 = knots[j], x1 = knots[j + 1];
        const y0 = knotY[j], y1 = knotY[j + 1];
        const u = (x - x0) / Math.max(1e-12, x1 - x0);
        const smooth = u * u * (3 - 2 * u);
        return y0 * (1 - smooth) + y1 * smooth;
      });
      return { knots, knotY, fit };
    }

    function draw() {
      const kCount = parseInt(slider.value, 10);
      valueEl.textContent = String(kCount);
      const out = nearestSmooth(kCount);
      ML2.safePlot(
        plotId,
        [
          { x: dataX, y: dataY, mode: "markers", name: "data", marker: { size: 7 } },
          { x: xs, y: xs.map((x) => Math.sin(2 * Math.PI * x) + 0.25 * Math.cos(10 * Math.PI * x)), mode: "lines", name: "signal" },
          { x: xs, y: out.fit, mode: "lines", name: "spline-like fit" },
          { x: out.knots, y: out.knotY, mode: "markers", name: "knots", marker: { symbol: "diamond", size: 8 } }
        ],
        {
          title: "More knots give more local flexibility",
          xaxis: { title: "x" },
          yaxis: { title: "y" },
          legend: { orientation: "h" }
        }
      );
    }
    slider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh07SmoothingPenalty = function (options) {
    const plotId = options.plotId;
    const slider = document.getElementById(options.sliderId);
    const valueEl = document.getElementById(options.valueId);
    if (!slider || !valueEl) return;
    const xs = Array.from({ length: 80 }, (_, i) => i / 79);
    const grid = Array.from({ length: 300 }, (_, i) => i / 299);
    const y = xs.map((x, i) => Math.sin(2 * Math.PI * x) + 0.35 * Math.sin(12 * Math.PI * x) + 0.22 * Math.sin(7.1 * i));

    function basis(x, m) {
      if (m === 0) return 1;
      const k = Math.ceil(m / 2);
      return m % 2 === 1 ? Math.sin(2 * Math.PI * k * x) : Math.cos(2 * Math.PI * k * x);
    }

    function fit(lambda) {
      const M = 19;
      const A = Array.from({ length: M }, () => Array(M).fill(0));
      const b = Array(M).fill(0);
      xs.forEach((x, i) => {
        const row = Array.from({ length: M }, (_, m) => basis(x, m));
        for (let r = 0; r < M; r++) {
          b[r] += row[r] * y[i];
          for (let c = 0; c < M; c++) A[r][c] += row[r] * row[c];
        }
      });
      for (let m = 1; m < M; m++) {
        const freq = Math.ceil(m / 2);
        A[m][m] += lambda * Math.pow(freq, 4);
      }
      const beta = ML2.solveLinearSystem(A, b);
      const fitted = grid.map((x) => beta.reduce((s, bm, m) => s + bm * basis(x, m), 0));
      let df = 1;
      for (let m = 1; m < M; m++) {
        const freq = Math.ceil(m / 2);
        df += 1 / (1 + lambda * Math.pow(freq, 4) / xs.length);
      }
      return { fitted, df };
    }

    function draw() {
      const logLambda = parseFloat(slider.value);
      valueEl.textContent = logLambda.toFixed(2);
      const lambda = Math.pow(10, logLambda);
      const out = fit(lambda);
      ML2.safePlot(
        plotId,
        [
          { x: xs, y: y, mode: "markers", name: "data", marker: { size: 6 } },
          { x: grid, y: grid.map((x) => Math.sin(2 * Math.PI * x) + 0.35 * Math.sin(12 * Math.PI * x)), mode: "lines", name: "signal" },
          { x: grid, y: out.fitted, mode: "lines", name: "penalized fit, df≈" + out.df.toFixed(1) }
        ],
        {
          title: "Regularization controls wiggliness",
          xaxis: { title: "x" },
          yaxis: { title: "y" },
          legend: { orientation: "h" }
        }
      );
    }
    slider.addEventListener("input", draw);
    draw();
  };
  // === End Chapter 7 interactives ===


  // === Chapter 8 interactives: Generalized Additive Models ===
  ML2.renderCh08AdditiveDecomposition = function (options) {
    const plotId = options.plotId;
    const slider = document.getElementById(options.sliderId);
    const valueEl = document.getElementById(options.valueId);
    if (!slider || !valueEl) return;
    const xs = Array.from({ length: 240 }, (_, i) => i / 239);
    function f1(x) { return Math.sin(2 * Math.PI * x); }
    function f2(x) { return 0.9 * Math.pow(x - 0.5, 2) - 0.075; }
    function f3(x) { return -0.8 * Math.exp(-35 * Math.pow(x - 0.65, 2)); }
    function draw() {
      const a = parseFloat(slider.value);
      valueEl.textContent = a.toFixed(2);
      const y1 = xs.map(f1);
      const y2 = xs.map(f2);
      const y3 = xs.map((x) => a * f3(x));
      const total = xs.map((x, i) => 0.4 + y1[i] + y2[i] + y3[i]);
      ML2.safePlot(
        plotId,
        [
          { x: xs, y: y1, mode: "lines", name: "f1(x1): periodic effect" },
          { x: xs, y: y2, mode: "lines", name: "f2(x2): U-shaped effect" },
          { x: xs, y: y3, mode: "lines", name: "f3(x3): localized effect" },
          { x: xs, y: total, mode: "lines", name: "beta0 + f1 + f2 + f3", line: { width: 4 } }
        ],
        {
          title: "A GAM prediction is a sum of smooth components",
          xaxis: { title: "feature value on a common scale" },
          yaxis: { title: "contribution on link scale" },
          legend: { orientation: "h" }
        }
      );
    }
    slider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh08Backfitting = function (options) {
    const plotId = options.plotId;
    const slider = document.getElementById(options.sliderId);
    const valueEl = document.getElementById(options.valueId);
    if (!slider || !valueEl) return;
    const grid = Array.from({ length: 220 }, (_, i) => i / 219);
    function trueF1(x) { return Math.sin(2 * Math.PI * x); }
    function trueF2(x) { return 1.1 * (Math.pow(x - 0.5, 2) - 1 / 12); }
    const iterCount = 9;
    const histories = [];
    for (let iter = 0; iter < iterCount; iter++) {
      const gain = 1 - Math.exp(-0.55 * iter);
      const overshoot = 0.12 * Math.exp(-0.35 * iter) * Math.sin(iter);
      const f1 = grid.map((x) => gain * trueF1(x) + overshoot * Math.sin(6 * Math.PI * x));
      const f2 = grid.map((x) => gain * trueF2(x) - 0.5 * overshoot * Math.cos(4 * Math.PI * x));
      const fitted = grid.map((x, i) => 0.5 + f1[i] + f2[i]);
      histories.push({ f1, f2, fitted });
    }
    function draw() {
      const iter = parseInt(slider.value, 10);
      valueEl.textContent = String(iter);
      const h = histories[iter];
      const truth = grid.map((x) => 0.5 + trueF1(x) + trueF2(x));
      ML2.safePlot(
        plotId,
        [
          { x: grid, y: truth, mode: "lines", name: "true additive signal", line: { width: 3 } },
          { x: grid, y: h.fitted, mode: "lines", name: "current fitted sum", line: { width: 3, dash: "dash" } },
          { x: grid, y: h.f1, mode: "lines", name: "current f1" },
          { x: grid, y: h.f2, mode: "lines", name: "current f2" }
        ],
        {
          title: "Backfitting gradually updates one component at a time",
          xaxis: { title: "feature value" },
          yaxis: { title: "link-scale contribution" },
          legend: { orientation: "h" }
        }
      );
    }
    slider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh08LinkFunctions = function (options) {
    const plotId = options.plotId;
    const slider = document.getElementById(options.sliderId);
    const valueEl = document.getElementById(options.valueId);
    if (!slider || !valueEl) return;
    const xs = Array.from({ length: 260 }, (_, i) => -2.5 + (5 * i) / 259);
    function draw() {
      const scale = parseFloat(slider.value);
      valueEl.textContent = scale.toFixed(2);
      const eta = xs.map((x) => scale * (0.8 * Math.sin(1.7 * x) + 0.35 * x));
      const identity = eta;
      const logistic = eta.map((e) => 1 / (1 + Math.exp(-e)));
      const poisson = eta.map((e) => Math.exp(Math.max(-3, Math.min(3, e))));
      ML2.safePlot(
        plotId,
        [
          { x: xs, y: identity, mode: "lines", name: "identity: Gaussian mean" },
          { x: xs, y: logistic, mode: "lines", name: "inverse logit: probability" },
          { x: xs, y: poisson, mode: "lines", name: "exponential: Poisson mean" }
        ],
        {
          title: "The same additive predictor means different things under different links",
          xaxis: { title: "input x" },
          yaxis: { title: "response-scale value" },
          legend: { orientation: "h" }
        }
      );
    }
    slider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh08InteractionDemo = function (options) {
    const plotId = options.plotId;
    const slider = document.getElementById(options.sliderId);
    const valueEl = document.getElementById(options.valueId);
    if (!slider || !valueEl) return;
    const x = [];
    const y = [];
    for (let i = 0; i < 31; i++) {
      for (let j = 0; j < 31; j++) {
        const x1 = i / 30;
        const x2 = j / 30;
        x.push(x1);
        y.push(x2);
      }
    }
    function additive(x1, x2) {
      return Math.sin(2 * Math.PI * x1) + 0.8 * Math.cos(2 * Math.PI * x2);
    }
    function interaction(x1, x2) {
      return 1.5 * Math.sin(2 * Math.PI * x1 * x2 * 1.7);
    }
    function draw() {
      const w = parseFloat(slider.value);
      valueEl.textContent = w.toFixed(2);
      const z = x.map((x1, idx) => (1 - w) * additive(x1, y[idx]) + w * interaction(x1, y[idx]));
      ML2.safePlot(
        plotId,
        [
          {
            x: x,
            y: y,
            z: z,
            type: "scatter3d",
            mode: "markers",
            marker: { size: 3, color: z, colorscale: "Viridis", opacity: 0.9 },
            name: "target surface"
          }
        ],
        {
          title: "As interaction strength grows, pure additivity becomes less adequate",
          scene: {
            xaxis: { title: "x1" },
            yaxis: { title: "x2" },
            zaxis: { title: "target" }
          },
          margin: { l: 0, r: 0, t: 50, b: 0 }
        }
      );
    }
    slider.addEventListener("input", draw);
    draw();
  };
  // === End Chapter 8 interactives ===


  // === Chapter 9 interactives: kernel smoothing and local polynomial regression ===
  ML2.ch09Data = function () {
    const x = [];
    const y = [];
    for (let i = 0; i < 55; i++) {
      const xi = (i + 0.5) / 55;
      const noise = 0.12 * Math.sin(31 * xi + 0.7) + 0.08 * Math.cos(47 * xi);
      const yi = Math.sin(2 * Math.PI * xi) + 0.55 * xi + noise;
      x.push(xi);
      y.push(yi);
    }
    return { x: x, y: y };
  };

  ML2.ch09Truth = function (x) {
    return Math.sin(2 * Math.PI * x) + 0.55 * x;
  };

  ML2.ch09Gaussian = function (u) {
    return Math.exp(-0.5 * u * u) / Math.sqrt(2 * Math.PI);
  };

  ML2.ch09Epanechnikov = function (u) {
    return Math.abs(u) <= 1 ? 0.75 * (1 - u * u) : 0;
  };

  ML2.ch09Tricube = function (u) {
    const a = Math.abs(u);
    if (a > 1) return 0;
    return Math.pow(1 - Math.pow(a, 3), 3);
  };

  ML2.ch09Uniform = function (u) {
    return Math.abs(u) <= 1 ? 0.5 : 0;
  };

  ML2.ch09NWAt = function (x, y, x0, h, kernel) {
    let num = 0;
    let den = 0;
    for (let i = 0; i < x.length; i++) {
      const w = kernel((x[i] - x0) / h);
      num += w * y[i];
      den += w;
    }
    return den > 0 ? num / den : NaN;
  };

  ML2.ch09LocalLinearAt = function (x, y, x0, h, kernel) {
    let s0 = 0, s1 = 0, s2 = 0, t0 = 0, t1 = 0;
    for (let i = 0; i < x.length; i++) {
      const z = x[i] - x0;
      const w = kernel(z / h);
      s0 += w;
      s1 += w * z;
      s2 += w * z * z;
      t0 += w * y[i];
      t1 += w * z * y[i];
    }
    const det = s0 * s2 - s1 * s1;
    if (Math.abs(det) < 1e-12) return ML2.ch09NWAt(x, y, x0, h, kernel);
    return (s2 * t0 - s1 * t1) / det;
  };

  ML2.renderCh09BandwidthDemo = function (options) {
    const plotId = options.plotId;
    const hSlider = document.getElementById(options.hId);
    const hValue = document.getElementById(options.hValueId);
    const x0Slider = document.getElementById(options.x0Id);
    const x0Value = document.getElementById(options.x0ValueId);
    const data = ML2.ch09Data();
    const grid = Array.from({ length: 220 }, (_, i) => i / 219);
    function draw() {
      const h = parseFloat(hSlider.value);
      const x0 = parseFloat(x0Slider.value);
      hValue.textContent = h.toFixed(2);
      x0Value.textContent = x0.toFixed(2);
      const fit = grid.map((z) => ML2.ch09NWAt(data.x, data.y, z, h, ML2.ch09Gaussian));
      const truth = grid.map(ML2.ch09Truth);
      const weights = data.x.map((z) => ML2.ch09Gaussian((z - x0) / h));
      const maxW = Math.max.apply(null, weights);
      const scaledWeights = weights.map((w) => ML2.ch09NWAt(data.x, data.y, x0, h, ML2.ch09Gaussian) - 0.9 + 0.45 * w / maxW);
      ML2.safePlot(
        plotId,
        [
          { x: data.x, y: data.y, mode: "markers", name: "data", marker: { size: 7 } },
          { x: grid, y: truth, mode: "lines", name: "true function", line: { width: 2 } },
          { x: grid, y: fit, mode: "lines", name: "Nadaraya-Watson fit", line: { width: 3 } },
          { x: data.x, y: scaledWeights, mode: "markers", name: "relative weights at x0", marker: { size: weights.map((w) => 4 + 18 * w / maxW), opacity: 0.65 } },
          { x: [x0, x0], y: [-1.5, 1.9], mode: "lines", name: "query x0", line: { dash: "dash" } }
        ],
        {
          title: "Kernel smoothing: bandwidth controls locality",
          xaxis: { title: "x", range: [0, 1] },
          yaxis: { title: "response / scaled weights", range: [-1.35, 1.75] },
          legend: { orientation: "h", y: -0.22 }
        }
      );
    }
    hSlider.addEventListener("input", draw);
    x0Slider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh09KernelShapes = function (options) {
    const plotId = options.plotId;
    const slider = document.getElementById(options.scaleId);
    const valueEl = document.getElementById(options.scaleValueId);
    const u = Array.from({ length: 401 }, (_, i) => -3 + 6 * i / 400);
    function draw() {
      const scale = parseFloat(slider.value);
      valueEl.textContent = scale.toFixed(2);
      const scaled = function (kernel) { return u.map((z) => kernel(z / scale) / scale); };
      ML2.safePlot(
        plotId,
        [
          { x: u, y: scaled(ML2.ch09Uniform), mode: "lines", name: "uniform" },
          { x: u, y: scaled(ML2.ch09Epanechnikov), mode: "lines", name: "Epanechnikov" },
          { x: u, y: scaled(ML2.ch09Tricube), mode: "lines", name: "tri-cube" },
          { x: u, y: scaled(ML2.ch09Gaussian), mode: "lines", name: "Gaussian" }
        ],
        {
          title: "Common smoothing kernels",
          xaxis: { title: "standardized distance u" },
          yaxis: { title: "kernel weight" },
          legend: { orientation: "h", y: -0.22 }
        }
      );
    }
    slider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh09BoundaryDemo = function (options) {
    const plotId = options.plotId;
    const hSlider = document.getElementById(options.hId);
    const hValue = document.getElementById(options.hValueId);
    const x = [];
    const y = [];
    for (let i = 0; i < 70; i++) {
      const xi = (i + 0.5) / 70;
      const yi = 0.25 + 1.6 * xi - 1.2 * xi * xi + 0.12 * Math.sin(53 * xi);
      x.push(xi);
      y.push(yi);
    }
    const grid = Array.from({ length: 220 }, (_, i) => i / 219);
    function truth(z) { return 0.25 + 1.6 * z - 1.2 * z * z; }
    function draw() {
      const h = parseFloat(hSlider.value);
      hValue.textContent = h.toFixed(2);
      const nw = grid.map((z) => ML2.ch09NWAt(x, y, z, h, ML2.ch09Epanechnikov));
      const ll = grid.map((z) => ML2.ch09LocalLinearAt(x, y, z, h, ML2.ch09Epanechnikov));
      const tr = grid.map(truth);
      ML2.safePlot(
        plotId,
        [
          { x: x, y: y, mode: "markers", name: "data", marker: { size: 7 } },
          { x: grid, y: tr, mode: "lines", name: "true function", line: { width: 2 } },
          { x: grid, y: nw, mode: "lines", name: "local constant" },
          { x: grid, y: ll, mode: "lines", name: "local linear", line: { width: 3 } }
        ],
        {
          title: "Local linear smoothing reduces boundary bias",
          xaxis: { title: "x", range: [0, 1] },
          yaxis: { title: "prediction" },
          legend: { orientation: "h", y: -0.22 }
        }
      );
    }
    hSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh09CVDemo = function (options) {
    const plotId = options.plotId;
    const noiseSlider = document.getElementById(options.noiseId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const x = Array.from({ length: 45 }, (_, i) => (i + 0.5) / 45);
    const baseNoise = x.map((z) => Math.sin(97 * z + 0.2) + 0.5 * Math.cos(61 * z));
    const hs = Array.from({ length: 45 }, (_, i) => 0.025 + i * (0.42 - 0.025) / 44);
    function truth(z) { return Math.sin(2 * Math.PI * z) + 0.35 * Math.cos(5 * Math.PI * z); }
    function looCV(y, h) {
      let sum = 0;
      for (let i = 0; i < x.length; i++) {
        let num = 0, den = 0;
        for (let j = 0; j < x.length; j++) {
          if (i === j) continue;
          const w = ML2.ch09Gaussian((x[j] - x[i]) / h);
          num += w * y[j];
          den += w;
        }
        const pred = den > 0 ? num / den : y.reduce((a, b) => a + b, 0) / y.length;
        sum += Math.pow(y[i] - pred, 2);
      }
      return sum / x.length;
    }
    function draw() {
      const noise = parseFloat(noiseSlider.value);
      noiseValue.textContent = noise.toFixed(2);
      const y = x.map((z, i) => truth(z) + noise * baseNoise[i]);
      const scores = hs.map((h) => looCV(y, h));
      let bestIdx = 0;
      for (let i = 1; i < scores.length; i++) if (scores[i] < scores[bestIdx]) bestIdx = i;
      const bestH = hs[bestIdx];
      ML2.safePlot(
        plotId,
        [
          { x: hs, y: scores, mode: "lines+markers", name: "LOOCV error" },
          { x: [bestH, bestH], y: [Math.min.apply(null, scores), Math.max.apply(null, scores)], mode: "lines", name: "selected h", line: { dash: "dash" } }
        ],
        {
          title: "Bandwidth selection by leave-one-out cross-validation",
          xaxis: { title: "bandwidth h" },
          yaxis: { title: "LOOCV mean squared error" },
          annotations: [{ x: bestH, y: scores[bestIdx], text: "best h ≈ " + bestH.toFixed(3), showarrow: true, arrowhead: 2 }]
        }
      );
    }
    noiseSlider.addEventListener("input", draw);
    draw();
  };
  // === End Chapter 9 interactives ===


  // === Chapter 10 interactives: Bayesian thinking ===
  ML2.ch10NormalPdf = function (x, mu, sigma) {
    const z = (x - mu) / sigma;
    return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
  };

  ML2.ch10LogGamma = function (z) {
    const p = [
      676.5203681218851,
      -1259.1392167224028,
      771.32342877765313,
      -176.61502916214059,
      12.507343278686905,
      -0.13857109526572012,
      9.9843695780195716e-6,
      1.5056327351493116e-7
    ];
    if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - ML2.ch10LogGamma(1 - z);
    z -= 1;
    let x = 0.99999999999980993;
    for (let i = 0; i < p.length; i++) x += p[i] / (z + i + 1);
    const t = z + p.length - 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  };

  ML2.ch10BetaPdf = function (theta, alpha, beta) {
    if (theta <= 0 || theta >= 1) return 0;
    const logPdf = (alpha - 1) * Math.log(theta) + (beta - 1) * Math.log(1 - theta)
      - (ML2.ch10LogGamma(alpha) + ML2.ch10LogGamma(beta) - ML2.ch10LogGamma(alpha + beta));
    return Math.exp(logPdf);
  };

  ML2.renderCh10MedicalDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const prevSlider = document.getElementById(options.prevalenceId);
    const sensSlider = document.getElementById(options.sensitivityId);
    const specSlider = document.getElementById(options.specificityId);
    const prevValue = document.getElementById(options.prevalenceValueId);
    const sensValue = document.getElementById(options.sensitivityValueId);
    const specValue = document.getElementById(options.specificityValueId);
    if (!prevSlider || !sensSlider || !specSlider) return;

    function draw() {
      const pi = parseFloat(prevSlider.value);
      const sens = parseFloat(sensSlider.value);
      const spec = parseFloat(specSlider.value);
      prevValue.textContent = pi.toFixed(3);
      sensValue.textContent = sens.toFixed(3);
      specValue.textContent = spec.toFixed(3);
      const ppv = (sens * pi) / (sens * pi + (1 - spec) * (1 - pi));
      const pDiseaseGivenNegative = ((1 - sens) * pi) / ((1 - sens) * pi + spec * (1 - pi));
      const prevs = Array.from({ length: 220 }, (_, i) => 0.001 + i * (0.30 - 0.001) / 219);
      const ppvs = prevs.map((p) => (sens * p) / (sens * p + (1 - spec) * (1 - p)));
      const negs = prevs.map((p) => ((1 - sens) * p) / (((1 - sens) * p) + spec * (1 - p)));
      const totalPositive = sens * pi + (1 - spec) * (1 - pi);
      const truePositiveShare = sens * pi / totalPositive;
      const falsePositiveShare = ((1 - spec) * (1 - pi)) / totalPositive;
      ML2.safePlot(
        plotId,
        [
          { x: prevs, y: ppvs, mode: "lines", name: "P(D=1 | T=1)", line: { width: 3 } },
          { x: prevs, y: negs, mode: "lines", name: "P(D=1 | T=0)", line: { dash: "dot" } },
          { x: [pi], y: [ppv], mode: "markers", name: "current positive-test posterior", marker: { size: 12 } },
          { x: ["true positives among positive tests", "false positives among positive tests"], y: [truePositiveShare, falsePositiveShare], type: "bar", name: "positive-test composition", xaxis: "x2", yaxis: "y2" }
        ],
        {
          title: "Bayes' rule for diagnostic testing",
          grid: { rows: 1, columns: 2, pattern: "independent" },
          xaxis: { title: "prevalence", domain: [0, 0.58], range: [0, 0.30] },
          yaxis: { title: "posterior probability", range: [0, 1] },
          xaxis2: { title: "composition", domain: [0.68, 1.0] },
          yaxis2: { title: "share", range: [0, 1] },
          legend: { orientation: "h", y: -0.25 }
        }
      );
      if (summary) {
        summary.innerHTML = "For the current settings, <strong>P(D=1 | T=1) = " + ppv.toFixed(3) +
          "</strong> and <strong>P(D=1 | T=0) = " + pDiseaseGivenNegative.toFixed(4) + "</strong>.";
      }
    }
    [prevSlider, sensSlider, specSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };

  ML2.renderCh10BetaBinomialDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const alphaSlider = document.getElementById(options.alphaId);
    const betaSlider = document.getElementById(options.betaId);
    const headsSlider = document.getElementById(options.headsId);
    const tailsSlider = document.getElementById(options.tailsId);
    const alphaValue = document.getElementById(options.alphaValueId);
    const betaValue = document.getElementById(options.betaValueId);
    const headsValue = document.getElementById(options.headsValueId);
    const tailsValue = document.getElementById(options.tailsValueId);
    if (!alphaSlider || !betaSlider || !headsSlider || !tailsSlider) return;
    const theta = Array.from({ length: 400 }, (_, i) => 0.001 + i * 0.998 / 399);

    function draw() {
      const a = parseInt(alphaSlider.value, 10);
      const b = parseInt(betaSlider.value, 10);
      const heads = parseInt(headsSlider.value, 10);
      const tails = parseInt(tailsSlider.value, 10);
      alphaValue.textContent = String(a);
      betaValue.textContent = String(b);
      headsValue.textContent = String(heads);
      tailsValue.textContent = String(tails);
      const ap = a + heads;
      const bp = b + tails;
      const prior = theta.map((t) => ML2.ch10BetaPdf(t, a, b));
      const post = theta.map((t) => ML2.ch10BetaPdf(t, ap, bp));
      const priorMean = a / (a + b);
      const postMean = ap / (ap + bp);
      ML2.safePlot(
        plotId,
        [
          { x: theta, y: prior, mode: "lines", name: "prior Beta(" + a + ", " + b + ")" },
          { x: theta, y: post, mode: "lines", name: "posterior Beta(" + ap + ", " + bp + ")", line: { width: 3 } },
          { x: [priorMean, priorMean], y: [0, Math.max.apply(null, prior.concat(post))], mode: "lines", name: "prior mean", line: { dash: "dot" } },
          { x: [postMean, postMean], y: [0, Math.max.apply(null, prior.concat(post))], mode: "lines", name: "posterior mean", line: { dash: "dash" } }
        ],
        {
          title: "Beta-binomial updating",
          xaxis: { title: "coin bias θ", range: [0, 1] },
          yaxis: { title: "density" },
          legend: { orientation: "h", y: -0.24 }
        }
      );
      const n = heads + tails;
      if (summary) {
        summary.innerHTML = "Data: " + heads + " heads and " + tails + " tails (n = " + n + "). " +
          "Posterior mean = <strong>" + postMean.toFixed(3) + "</strong>; prior mean = " + priorMean.toFixed(3) + ".";
      }
    }
    [alphaSlider, betaSlider, headsSlider, tailsSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };

  ML2.renderCh10ClassifierDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const priorSlider = document.getElementById(options.priorId);
    const sepSlider = document.getElementById(options.separationId);
    const priorValue = document.getElementById(options.priorValueId);
    const sepValue = document.getElementById(options.separationValueId);
    if (!priorSlider || !sepSlider) return;
    const xs = Array.from({ length: 500 }, (_, i) => -5 + 10 * i / 499);

    function draw() {
      const pi1 = parseFloat(priorSlider.value);
      const pi0 = 1 - pi1;
      const sep = parseFloat(sepSlider.value);
      priorValue.textContent = pi1.toFixed(2);
      sepValue.textContent = sep.toFixed(2);
      const mu0 = -sep / 2;
      const mu1 = sep / 2;
      const sigma = 1;
      const dens0 = xs.map((x) => pi0 * ML2.ch10NormalPdf(x, mu0, sigma));
      const dens1 = xs.map((x) => pi1 * ML2.ch10NormalPdf(x, mu1, sigma));
      const post1 = xs.map((x, i) => dens1[i] / (dens0[i] + dens1[i]));
      let boundary = null;
      for (let i = 1; i < xs.length; i++) {
        if ((post1[i - 1] - 0.5) * (post1[i] - 0.5) <= 0) {
          boundary = xs[i];
          break;
        }
      }
      const traces = [
        { x: xs, y: dens0, mode: "lines", name: "P(Y=0)p(x | Y=0)" },
        { x: xs, y: dens1, mode: "lines", name: "P(Y=1)p(x | Y=1)" },
        { x: xs, y: post1, mode: "lines", name: "P(Y=1 | x)", yaxis: "y2", line: { width: 3 } },
        { x: xs, y: xs.map(() => 0.5), mode: "lines", name: "0.5 posterior threshold", yaxis: "y2", line: { dash: "dash" } }
      ];
      if (boundary !== null) {
        traces.push({ x: [boundary, boundary], y: [0, 1], mode: "lines", name: "decision boundary", yaxis: "y2", line: { dash: "dot" } });
      }
      ML2.safePlot(
        plotId,
        traces,
        {
          title: "Bayes classifier: prior probabilities shift posterior probabilities",
          xaxis: { title: "feature x" },
          yaxis: { title: "weighted density" },
          yaxis2: { title: "posterior", overlaying: "y", side: "right", range: [0, 1] },
          legend: { orientation: "h", y: -0.25 }
        }
      );
      if (summary) {
        summary.innerHTML = boundary === null ? "No finite boundary appears in the displayed range." :
          "Equal-cost Bayes boundary is approximately <strong>x = " + boundary.toFixed(3) + "</strong>.";
      }
    }
    [priorSlider, sepSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };

  ML2.renderCh10DecisionDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const fpSlider = document.getElementById(options.costFPId);
    const fnSlider = document.getElementById(options.costFNId);
    const fpValue = document.getElementById(options.costFPValueId);
    const fnValue = document.getElementById(options.costFNValueId);
    if (!fpSlider || !fnSlider) return;
    const ps = Array.from({ length: 301 }, (_, i) => i / 300);

    function draw() {
      const cFP = parseFloat(fpSlider.value);
      const cFN = parseFloat(fnSlider.value);
      fpValue.textContent = cFP.toFixed(0);
      fnValue.textContent = cFN.toFixed(0);
      const threshold = cFP / (cFP + cFN);
      const riskPositive = ps.map((p) => cFP * (1 - p));
      const riskNegative = ps.map((p) => cFN * p);
      const maxRisk = Math.max.apply(null, riskPositive.concat(riskNegative));
      ML2.safePlot(
        plotId,
        [
          { x: ps, y: riskPositive, mode: "lines", name: "risk if predict positive" },
          { x: ps, y: riskNegative, mode: "lines", name: "risk if predict negative" },
          { x: [threshold, threshold], y: [0, maxRisk], mode: "lines", name: "Bayes threshold", line: { dash: "dash" } }
        ],
        {
          title: "Bayesian decision theory: choose the action with smaller posterior risk",
          xaxis: { title: "posterior probability p = P(Y=1 | x)", range: [0, 1] },
          yaxis: { title: "posterior expected loss" },
          annotations: [{ x: threshold, y: maxRisk * 0.85, text: "τ = " + threshold.toFixed(3), showarrow: true, arrowhead: 2 }],
          legend: { orientation: "h", y: -0.22 }
        }
      );
      if (summary) {
        summary.innerHTML = "Predict positive when <strong>P(Y=1 | x) ≥ " + threshold.toFixed(3) +
          "</strong>. Larger false-negative cost lowers the threshold.";
      }
    }
    [fpSlider, fnSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };
  // === End Chapter 10 interactives ===

  // === Chapter 11 interactives ===
  ML2.ch11Sigmoid = function (z) {
    if (z >= 0) {
      const e = Math.exp(-z);
      return 1 / (1 + e);
    }
    const e = Math.exp(z);
    return e / (1 + e);
  };

  ML2.ch11NormalPdf = function (x, mu, sd) {
    return Math.exp(-0.5 * Math.pow((x - mu) / sd, 2)) / (sd * Math.sqrt(2 * Math.PI));
  };

  ML2.ch11Inv2 = function (a, b, c, d) {
    const det = a * d - b * c;
    return [d / det, -b / det, -c / det, a / det];
  };

  ML2.ch11Cholesky = function (A) {
    const n = A.length;
    const L = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        let sum = A[i][j];
        for (let k = 0; k < j; k++) sum -= L[i][k] * L[j][k];
        if (i === j) {
          L[i][j] = Math.sqrt(Math.max(sum, 1e-12));
        } else {
          L[i][j] = sum / L[j][j];
        }
      }
    }
    return L;
  };

  ML2.ch11CholeskySolve = function (L, b) {
    const n = L.length;
    const z = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let sum = b[i];
      for (let k = 0; k < i; k++) sum -= L[i][k] * z[k];
      z[i] = sum / L[i][i];
    }
    const x = Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let sum = z[i];
      for (let k = i + 1; k < n; k++) sum -= L[k][i] * x[k];
      x[i] = sum / L[i][i];
    }
    return x;
  };

  ML2.renderCh11BayesianLinearDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const nSlider = document.getElementById(options.nId);
    const noiseSlider = document.getElementById(options.noiseId);
    const priorSlider = document.getElementById(options.priorId);
    const nValue = document.getElementById(options.nValueId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const priorValue = document.getElementById(options.priorValueId);
    if (!nSlider || !noiseSlider || !priorSlider) return;
    const xAll = Array.from({ length: 40 }, (_, i) => -2 + 4 * i / 39);
    const eAll = xAll.map((x, i) => 0.55 * Math.sin(2.4 * i + 0.7) + 0.35 * Math.cos(1.3 * i));
    const grid = Array.from({ length: 160 }, (_, i) => -2.5 + 5 * i / 159);

    function draw() {
      const n = parseInt(nSlider.value, 10);
      const sigma = parseFloat(noiseSlider.value);
      const tau = parseFloat(priorSlider.value);
      nValue.textContent = String(n);
      noiseValue.textContent = sigma.toFixed(2);
      priorValue.textContent = tau.toFixed(2);
      const xs = xAll.slice(0, n);
      const ys = xs.map((x, i) => 0.6 + 1.2 * x + sigma * eAll[i]);
      const s00 = n;
      const s01 = xs.reduce((a, x) => a + x, 0);
      const s11 = xs.reduce((a, x) => a + x * x, 0);
      const xty0 = ys.reduce((a, y) => a + y, 0);
      const xty1 = ys.reduce((a, y, i) => a + y * xs[i], 0);
      const precPrior = 1 / (tau * tau);
      const a = precPrior + s00 / (sigma * sigma);
      const b = s01 / (sigma * sigma);
      const d = precPrior + s11 / (sigma * sigma);
      const inv = ML2.ch11Inv2(a, b, b, d);
      const rhs0 = xty0 / (sigma * sigma);
      const rhs1 = xty1 / (sigma * sigma);
      const m0 = inv[0] * rhs0 + inv[1] * rhs1;
      const m1 = inv[2] * rhs0 + inv[3] * rhs1;
      const mean = grid.map((x) => m0 + m1 * x);
      const upper = grid.map((x, i) => {
        const v = sigma * sigma + inv[0] + 2 * x * inv[1] + x * x * inv[3];
        return mean[i] + 1.96 * Math.sqrt(Math.max(v, 0));
      });
      const lower = grid.map((x, i) => {
        const v = sigma * sigma + inv[0] + 2 * x * inv[1] + x * x * inv[3];
        return mean[i] - 1.96 * Math.sqrt(Math.max(v, 0));
      });
      ML2.safePlot(
        plotId,
        [
          { x: grid, y: upper, mode: "lines", name: "upper 95% predictive", line: { width: 0 }, showlegend: false },
          { x: grid, y: lower, mode: "lines", name: "95% predictive band", fill: "tonexty", line: { width: 0 } },
          { x: grid, y: grid.map((x) => 0.6 + 1.2 * x), mode: "lines", name: "true mean", line: { dash: "dash" } },
          { x: grid, y: mean, mode: "lines", name: "posterior mean", line: { width: 3 } },
          { x: xs, y: ys, mode: "markers", name: "training data" }
        ],
        {
          title: "Bayesian linear regression: posterior mean and predictive uncertainty",
          xaxis: { title: "x" },
          yaxis: { title: "y" },
          legend: { orientation: "h", y: -0.24 }
        }
      );
      if (summary) {
        summary.innerHTML = "Posterior mean coefficients: <strong>β₀ = " + m0.toFixed(3) +
          ", β₁ = " + m1.toFixed(3) + "</strong>. Posterior variance shrinks as n grows or σ decreases.";
      }
    }
    [nSlider, noiseSlider, priorSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };

  ML2.renderCh11RidgePriorDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const sigmaSlider = document.getElementById(options.sigmaId);
    const tauSlider = document.getElementById(options.tauId);
    const sigmaValue = document.getElementById(options.sigmaValueId);
    const tauValue = document.getElementById(options.tauValueId);
    if (!sigmaSlider || !tauSlider) return;
    const components = ["large", "medium", "small", "tiny"];
    const singular2 = [25, 4, 0.64, 0.04];
    function draw() {
      const sigma = parseFloat(sigmaSlider.value);
      const tau = parseFloat(tauSlider.value);
      sigmaValue.textContent = sigma.toFixed(2);
      tauValue.textContent = tau.toFixed(2);
      const lambda = sigma * sigma / (tau * tau);
      const shrink = singular2.map((s) => s / (s + lambda));
      const tauGrid = Array.from({ length: 160 }, (_, i) => 0.1 + 2.9 * i / 159);
      const lambdaCurve = tauGrid.map((t) => sigma * sigma / (t * t));
      ML2.safePlot(
        plotId,
        [
          { x: components, y: shrink, type: "bar", name: "ridge shrinkage σⱼ²/(σⱼ²+λ)", yaxis: "y" },
          { x: tauGrid, y: lambdaCurve, mode: "lines", name: "λ as τ varies", xaxis: "x2", yaxis: "y2" }
        ],
        {
          title: "Gaussian prior scale determines ridge regularization strength",
          xaxis: { title: "SVD component", domain: [0, 0.45] },
          yaxis: { title: "shrinkage factor", range: [0, 1] },
          xaxis2: { title: "prior scale τ", domain: [0.58, 1.0] },
          yaxis2: { title: "λ = σ²/τ²", anchor: "x2", type: "log" },
          legend: { orientation: "h", y: -0.25 }
        }
      );
      if (summary) {
        summary.innerHTML = "Current penalty: <strong>λ = σ²/τ² = " + lambda.toFixed(3) +
          "</strong>. Stronger priors or noisier data produce more shrinkage.";
      }
    }
    [sigmaSlider, tauSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };

  ML2.renderCh11LogisticLaplaceDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const priorSlider = document.getElementById(options.priorId);
    const sepSlider = document.getElementById(options.separationId);
    const priorValue = document.getElementById(options.priorValueId);
    const sepValue = document.getElementById(options.separationValueId);
    if (!priorSlider || !sepSlider) return;
    const x = Array.from({ length: 34 }, (_, i) => -2.2 + 4.4 * i / 33);
    const noise = x.map((_, i) => 0.5 * Math.sin(1.7 * i) + 0.25 * Math.cos(2.1 * i));
    const betaGrid = Array.from({ length: 500 }, (_, i) => -6 + 12 * i / 499);
    function draw() {
      const tau = parseFloat(priorSlider.value);
      const sep = parseFloat(sepSlider.value);
      priorValue.textContent = tau.toFixed(2);
      sepValue.textContent = sep.toFixed(2);
      const y = x.map((xi, i) => (sep * xi + noise[i] > 0 ? 1 : 0));
      const logPost = betaGrid.map((b) => {
        let val = -0.5 * b * b / (tau * tau);
        for (let i = 0; i < x.length; i++) {
          const eta = b * x[i];
          val += y[i] * eta - Math.log1p(Math.exp(Math.min(eta, 40))) - Math.max(eta - 40, 0);
        }
        return val;
      });
      const maxLog = Math.max.apply(null, logPost);
      const raw = logPost.map((v) => Math.exp(v - maxLog));
      const dx = betaGrid[1] - betaGrid[0];
      const area = raw.reduce((a, v) => a + v, 0) * dx;
      const density = raw.map((v) => v / area);
      let imax = 0;
      for (let i = 1; i < density.length; i++) if (density[i] > density[imax]) imax = i;
      const bMap = betaGrid[imax];
      let h = 1 / (tau * tau);
      for (let i = 0; i < x.length; i++) {
        const p = ML2.ch11Sigmoid(bMap * x[i]);
        h += p * (1 - p) * x[i] * x[i];
      }
      const sd = Math.sqrt(1 / h);
      const approx = betaGrid.map((b) => ML2.ch11NormalPdf(b, bMap, sd));
      ML2.safePlot(
        plotId,
        [
          { x: betaGrid, y: density, mode: "lines", name: "normalized posterior" },
          { x: betaGrid, y: approx, mode: "lines", name: "Laplace Gaussian", line: { dash: "dash" } },
          { x: [bMap, bMap], y: [0, Math.max.apply(null, density)], mode: "lines", name: "MAP", line: { dash: "dot" } }
        ],
        {
          title: "Bayesian logistic regression: posterior and Laplace approximation",
          xaxis: { title: "slope coefficient β" },
          yaxis: { title: "density" },
          legend: { orientation: "h", y: -0.23 }
        }
      );
      if (summary) {
        summary.innerHTML = "MAP slope ≈ <strong>" + bMap.toFixed(3) +
          "</strong>; Laplace posterior sd ≈ <strong>" + sd.toFixed(3) + "</strong>.";
      }
    }
    [priorSlider, sepSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };

  ML2.renderCh11EvidenceDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const noiseSlider = document.getElementById(options.noiseId);
    const priorSlider = document.getElementById(options.priorId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const priorValue = document.getElementById(options.priorValueId);
    if (!noiseSlider || !priorSlider) return;
    const n = 24;
    const x = Array.from({ length: n }, (_, i) => -1 + 2 * i / (n - 1));
    const eps = x.map((_, i) => 0.55 * Math.sin(2.9 * i + 0.2) + 0.25 * Math.cos(1.1 * i));
    function design(deg) {
      return x.map((xi) => Array.from({ length: deg + 1 }, (_, j) => Math.pow(xi, j)));
    }
    function logEvidence(X, y, sigma, tau) {
      const n = y.length;
      const p = X[0].length;
      const C = Array.from({ length: n }, (_, i) => Array(n).fill(0));
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          let dot = 0;
          for (let k = 0; k < p; k++) dot += X[i][k] * X[j][k];
          C[i][j] = tau * tau * dot + (i === j ? sigma * sigma : 0);
        }
      }
      const L = ML2.ch11Cholesky(C);
      const alpha = ML2.ch11CholeskySolve(L, y);
      let logdet = 0;
      for (let i = 0; i < n; i++) logdet += 2 * Math.log(L[i][i]);
      const quad = y.reduce((a, yi, i) => a + yi * alpha[i], 0);
      return -0.5 * (n * Math.log(2 * Math.PI) + logdet + quad);
    }
    function trainMSE(X, y) {
      // solve ridge with tiny jitter using normal equations for display only
      const p = X[0].length;
      const A = Array.from({ length: p }, () => Array(p).fill(0));
      const b = Array(p).fill(0);
      for (let i = 0; i < X.length; i++) {
        for (let j = 0; j < p; j++) {
          b[j] += X[i][j] * y[i];
          for (let k = 0; k < p; k++) A[j][k] += X[i][j] * X[i][k];
        }
      }
      for (let j = 0; j < p; j++) A[j][j] += 1e-8;
      const L = ML2.ch11Cholesky(A);
      const beta = ML2.ch11CholeskySolve(L, b);
      let mse = 0;
      for (let i = 0; i < X.length; i++) {
        let pred = 0;
        for (let j = 0; j < p; j++) pred += X[i][j] * beta[j];
        mse += Math.pow(y[i] - pred, 2);
      }
      return mse / X.length;
    }
    function draw() {
      const sigma = parseFloat(noiseSlider.value);
      const tau = parseFloat(priorSlider.value);
      noiseValue.textContent = sigma.toFixed(2);
      priorValue.textContent = tau.toFixed(2);
      const y = x.map((xi, i) => Math.sin(3 * xi) + sigma * eps[i]);
      const degs = Array.from({ length: 11 }, (_, i) => i);
      const logev = [];
      const mse = [];
      degs.forEach((d) => {
        const X = design(d);
        logev.push(logEvidence(X, y, sigma, tau));
        mse.push(trainMSE(X, y));
      });
      let best = 0;
      for (let i = 1; i < logev.length; i++) if (logev[i] > logev[best]) best = i;
      ML2.safePlot(
        plotId,
        [
          { x: degs, y: logev, mode: "lines+markers", name: "log evidence" },
          { x: degs, y: mse, mode: "lines+markers", name: "training MSE", yaxis: "y2" },
          { x: [best, best], y: [Math.min.apply(null, logev), Math.max.apply(null, logev)], mode: "lines", name: "best evidence degree", line: { dash: "dash" } }
        ],
        {
          title: "Bayesian evidence balances fit and model complexity",
          xaxis: { title: "polynomial degree", dtick: 1 },
          yaxis: { title: "log evidence" },
          yaxis2: { title: "training MSE", overlaying: "y", side: "right" },
          legend: { orientation: "h", y: -0.25 }
        }
      );
      if (summary) {
        summary.innerHTML = "Best degree by log evidence: <strong>" + best +
          "</strong>. Training MSE generally rewards flexibility more strongly than evidence.";
      }
    }
    [noiseSlider, priorSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };
  // === End Chapter 11 interactives ===



  // === Chapter 12 interactives ===
  ML2.ch12Rand = function (i, seed) {
    const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453123;
    return x - Math.floor(x);
  };

  ML2.ch12NormalPdf = function (x, mu, sd) {
    const z = (x - mu) / sd;
    return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
  };

  ML2.ch12NormalFromIndex = function (i, mu, sd, seed) {
    const u1 = Math.max(ML2.ch12Rand(2 * i + 1, seed), 1e-12);
    const u2 = ML2.ch12Rand(2 * i + 2, seed + 3);
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mu + sd * z;
  };

  ML2.renderCh12ConvergenceDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const nSlider = document.getElementById(options.nId);
    const repsSlider = document.getElementById(options.repsId);
    const nValue = document.getElementById(options.nValueId);
    const repsValue = document.getElementById(options.repsValueId);
    if (!nSlider || !repsSlider) return;
    const truth = 1 / 3;
    const varX2 = 4 / 45;

    function draw() {
      const n = parseInt(nSlider.value, 10);
      const reps = parseInt(repsSlider.value, 10);
      nValue.textContent = String(n);
      repsValue.textContent = String(reps);
      const estimates = [];
      for (let r = 0; r < reps; r++) {
        let s = 0;
        for (let i = 0; i < n; i++) {
          const u = ML2.ch12Rand(i + 17 * r, 12 + r);
          s += u * u;
        }
        estimates.push(s / n);
      }
      const mean = estimates.reduce((a, v) => a + v, 0) / estimates.length;
      const sd = Math.sqrt(estimates.reduce((a, v) => a + Math.pow(v - mean, 2), 0) / Math.max(1, estimates.length - 1));
      ML2.safePlot(
        plotId,
        [
          { x: estimates, type: "histogram", nbinsx: 30, name: "replicated estimates" },
          { x: [truth, truth], y: [0, reps / 4], mode: "lines", name: "true E[X²] = 1/3", line: { dash: "dash" } }
        ],
        {
          title: "Repeated Monte Carlo estimates of E[X²] for X ~ Uniform(0,1)",
          xaxis: { title: "Monte Carlo estimate" },
          yaxis: { title: "replication count" },
          legend: { orientation: "h", y: -0.22 }
        }
      );
      if (summary) {
        summary.innerHTML = "Mean of displayed estimates: <strong>" + mean.toFixed(4) +
          "</strong>. Empirical sd: <strong>" + sd.toFixed(4) +
          "</strong>. Theoretical MC SE: <strong>" + Math.sqrt(varX2 / n).toFixed(4) + "</strong>.";
      }
    }
    [nSlider, repsSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };

  ML2.renderCh12PiDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const nSlider = document.getElementById(options.nId);
    const nValue = document.getElementById(options.nValueId);
    if (!nSlider) return;
    const circleX = Array.from({ length: 241 }, (_, i) => Math.cos(2 * Math.PI * i / 240));
    const circleY = Array.from({ length: 241 }, (_, i) => Math.sin(2 * Math.PI * i / 240));

    function draw() {
      const n = parseInt(nSlider.value, 10);
      nValue.textContent = String(n);
      const xin = [], yin = [], xout = [], yout = [];
      let inside = 0;
      for (let i = 0; i < n; i++) {
        const x = -1 + 2 * ML2.ch12Rand(2 * i + 1, 42);
        const y = -1 + 2 * ML2.ch12Rand(2 * i + 2, 43);
        if (x * x + y * y <= 1) {
          inside += 1;
          if (xin.length < 1200) { xin.push(x); yin.push(y); }
        } else {
          if (xout.length < 1200) { xout.push(x); yout.push(y); }
        }
      }
      const piHat = 4 * inside / n;
      ML2.safePlot(
        plotId,
        [
          { x: xin, y: yin, mode: "markers", name: "inside circle", marker: { size: 4, opacity: 0.65 } },
          { x: xout, y: yout, mode: "markers", name: "outside circle", marker: { size: 4, opacity: 0.65 } },
          { x: circleX, y: circleY, mode: "lines", name: "unit circle" }
        ],
        {
          title: "Monte Carlo estimate of π using random points in a square",
          xaxis: { title: "x", range: [-1.1, 1.1], scaleanchor: "y" },
          yaxis: { title: "y", range: [-1.1, 1.1] },
          legend: { orientation: "h", y: -0.2 }
        }
      );
      if (summary) {
        summary.innerHTML = "Inside points: <strong>" + inside + "/" + n +
          "</strong>. Current estimate: <strong>π̂ = " + piHat.toFixed(5) +
          "</strong>. Error: <strong>" + (piHat - Math.PI).toFixed(5) + "</strong>.";
      }
    }
    nSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh12RejectionDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const mSlider = document.getElementById(options.mId);
    const mValue = document.getElementById(options.mValueId);
    if (!mSlider) return;
    const xs = Array.from({ length: 250 }, (_, i) => -1 + 2 * i / 249);
    const target = (x) => 0.75 * (1 - x * x); // normalized on [-1, 1]
    const q = 0.5; // uniform[-1,1] density

    function draw() {
      const M = parseFloat(mSlider.value);
      mValue.textContent = M.toFixed(1);
      const acceptedX = [], acceptedY = [], rejectedX = [], rejectedY = [];
      let accepted = 0;
      const trials = 650;
      for (let i = 0; i < trials; i++) {
        const x = -1 + 2 * ML2.ch12Rand(i, 91);
        const y = M * q * ML2.ch12Rand(i + 2000, 92);
        if (y <= target(x)) {
          accepted += 1;
          acceptedX.push(x); acceptedY.push(y);
        } else {
          rejectedX.push(x); rejectedY.push(y);
        }
      }
      ML2.safePlot(
        plotId,
        [
          { x: xs, y: xs.map(target), mode: "lines", name: "target p(x)", line: { width: 3 } },
          { x: xs, y: xs.map(() => M * q), mode: "lines", name: "envelope M q(x)", line: { dash: "dash" } },
          { x: acceptedX, y: acceptedY, mode: "markers", name: "accepted", marker: { size: 5, opacity: 0.65 } },
          { x: rejectedX, y: rejectedY, mode: "markers", name: "rejected", marker: { size: 5, opacity: 0.35 } }
        ],
        {
          title: "Rejection sampling from p(x) = 3(1 - x²)/4 on [-1,1]",
          xaxis: { title: "x" },
          yaxis: { title: "density / envelope height", range: [0, Math.max(0.85, M * q * 1.08)] },
          legend: { orientation: "h", y: -0.24 }
        }
      );
      if (summary) {
        summary.innerHTML = "Minimum valid envelope is <strong>M = 1.5</strong>. Displayed acceptance rate: <strong>" +
          (accepted / trials).toFixed(3) + "</strong>; theoretical rate for a valid envelope is <strong>1/M = " +
          (1 / M).toFixed(3) + "</strong>.";
      }
    }
    mSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh12ImportanceDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const muSlider = document.getElementById(options.muId);
    const sdSlider = document.getElementById(options.sdId);
    const muValue = document.getElementById(options.muValueId);
    const sdValue = document.getElementById(options.sdValueId);
    if (!muSlider || !sdSlider) return;
    const xs = Array.from({ length: 250 }, (_, i) => -4 + 9 * i / 249);
    const N = 1600;
    const threshold = 2;

    function draw() {
      const mu = parseFloat(muSlider.value);
      const sd = parseFloat(sdSlider.value);
      muValue.textContent = mu.toFixed(1);
      sdValue.textContent = sd.toFixed(1);
      const xSample = [];
      const weights = [];
      const values = [];
      for (let i = 0; i < N; i++) {
        const x = ML2.ch12NormalFromIndex(i, mu, sd, 120);
        const w = ML2.ch12NormalPdf(x, 0, 1) / Math.max(ML2.ch12NormalPdf(x, mu, sd), 1e-300);
        xSample.push(x);
        weights.push(w);
        values.push((x > threshold ? 1 : 0) * w);
      }
      const est = values.reduce((a, v) => a + v, 0) / N;
      const sumW = weights.reduce((a, v) => a + v, 0);
      const sumW2 = weights.reduce((a, v) => a + v * v, 0);
      const ess = (sumW * sumW) / Math.max(sumW2, 1e-300);
      const meanVal = est;
      const varVal = values.reduce((a, v) => a + Math.pow(v - meanVal, 2), 0) / Math.max(1, N - 1);
      const se = Math.sqrt(varVal / N);
      ML2.safePlot(
        plotId,
        [
          { x: xs, y: xs.map((x) => ML2.ch12NormalPdf(x, 0, 1)), mode: "lines", name: "target p=N(0,1)" },
          { x: xs, y: xs.map((x) => ML2.ch12NormalPdf(x, mu, sd)), mode: "lines", name: "proposal q" },
          { x: [threshold, threshold], y: [0, 0.45], mode: "lines", name: "event threshold x>2", line: { dash: "dash" } },
          { x: xSample.slice(0, 350), y: xSample.slice(0, 350).map(() => -0.015), mode: "markers", name: "proposal draws", marker: { size: 4, opacity: 0.45 } }
        ],
        {
          title: "Importance sampling for P(X > 2), X ~ N(0,1)",
          xaxis: { title: "x" },
          yaxis: { title: "density", range: [-0.03, 0.5] },
          legend: { orientation: "h", y: -0.26 }
        }
      );
      if (summary) {
        summary.innerHTML = "IS estimate: <strong>" + est.toFixed(5) +
          "</strong> (true ≈ 0.0228). MC SE: <strong>" + se.toFixed(5) +
          "</strong>. ESS: <strong>" + ess.toFixed(0) + "/" + N + "</strong>.";
      }
    }
    [muSlider, sdSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };
  // === End Chapter 12 interactives ===

  // === Chapter 13 interactives: Markov Chain Monte Carlo ===
  ML2.ch13Rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  ML2.ch13NormalPdf = function (x, mu, sd) {
    const z = (x - mu) / sd;
    return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
  };

  ML2.ch13NormalFromRng = function (rng) {
    const u1 = Math.max(rng(), 1e-12);
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  ML2.ch13MixturePdf = function (x) {
    return 0.42 * ML2.ch13NormalPdf(x, -2.2, 0.65) + 0.58 * ML2.ch13NormalPdf(x, 2.0, 0.95);
  };

  ML2.ch13LogMixture = function (x) {
    const a = Math.log(0.42) - Math.log(0.65) - 0.5 * Math.pow((x + 2.2) / 0.65, 2);
    const b = Math.log(0.58) - Math.log(0.95) - 0.5 * Math.pow((x - 2.0) / 0.95, 2);
    const m = Math.max(a, b);
    return m + Math.log(Math.exp(a - m) + Math.exp(b - m));
  };

  ML2.ch13RunMH = function (scale, steps, seed) {
    const rng = ML2.ch13Rng(seed || 7339);
    const out = new Array(steps);
    let x = -4.8;
    let logp = ML2.ch13LogMixture(x);
    let accepted = 0;
    out[0] = x;
    for (let t = 1; t < steps; t++) {
      const proposal = x + scale * ML2.ch13NormalFromRng(rng);
      const logpProp = ML2.ch13LogMixture(proposal);
      if (Math.log(Math.max(rng(), 1e-12)) < logpProp - logp) {
        x = proposal;
        logp = logpProp;
        accepted += 1;
      }
      out[t] = x;
    }
    return { chain: out, acceptance: accepted / Math.max(1, steps - 1) };
  };

  ML2.ch13Autocorr = function (x, maxLag) {
    const n = x.length;
    const mean = x.reduce((a, v) => a + v, 0) / n;
    const centered = x.map((v) => v - mean);
    const denom = centered.reduce((a, v) => a + v * v, 0);
    const acf = [];
    for (let lag = 0; lag <= maxLag; lag++) {
      if (lag === 0) { acf.push(1); continue; }
      let num = 0;
      for (let i = 0; i < n - lag; i++) num += centered[i] * centered[i + lag];
      acf.push(num / Math.max(denom, 1e-12));
    }
    return acf;
  };

  ML2.ch13ESS = function (x) {
    const acf = ML2.ch13Autocorr(x, Math.min(120, Math.floor(x.length / 4)));
    let sum = 0;
    for (let k = 1; k < acf.length; k++) {
      if (acf[k] <= 0) break;
      sum += acf[k];
    }
    const tau = Math.max(1, 1 + 2 * sum);
    return { ess: x.length / tau, tau: tau, acf: acf };
  };

  ML2.renderCh13ChainConvergence = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const tSlider = document.getElementById(options.tId);
    const tValue = document.getElementById(options.tValueId);
    if (!tSlider) return;
    const P = [
      [0.70, 0.20, 0.10],
      [0.25, 0.50, 0.25],
      [0.10, 0.30, 0.60]
    ];
    const pi = [0.3863636, 0.2954545, 0.3181818];
    function step(mu) {
      const out = [0, 0, 0];
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 3; i++) out[j] += mu[i] * P[i][j];
      }
      return out;
    }
    function draw() {
      const t = parseInt(tSlider.value, 10);
      if (tValue) tValue.textContent = String(t);
      let mu = [1, 0, 0];
      const dists = [];
      for (let k = 0; k <= t; k++) {
        const dist = Math.abs(mu[0] - pi[0]) + Math.abs(mu[1] - pi[1]) + Math.abs(mu[2] - pi[2]);
        dists.push(dist);
        if (k < t) mu = step(mu);
      }
      ML2.safePlot(
        plotId,
        [
          { x: ["State A", "State B", "State C"], y: mu, type: "bar", name: "distribution after t steps" },
          { x: ["State A", "State B", "State C"], y: pi, type: "bar", name: "stationary distribution", opacity: 0.55 },
          { x: Array.from({ length: dists.length }, (_, i) => i), y: dists, mode: "lines+markers", name: "L1 distance to stationarity", xaxis: "x2", yaxis: "y2" }
        ],
        {
          title: "Finite Markov chain: convergence toward stationarity",
          barmode: "group",
          grid: { rows: 1, columns: 2, pattern: "independent" },
          xaxis: { title: "state", domain: [0, 0.42] },
          yaxis: { title: "probability", range: [0, 1] },
          xaxis2: { title: "step", domain: [0.55, 1] },
          yaxis2: { title: "distance", range: [0, 1.35] },
          legend: { orientation: "h", y: -0.22 }
        }
      );
      if (summary) {
        summary.innerHTML = "Distribution after <strong>" + t + "</strong> steps: [" + mu.map((v) => v.toFixed(3)).join(", ") + "]. L1 distance to stationarity: <strong>" + dists[dists.length - 1].toFixed(3) + "</strong>.";
      }
    }
    tSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh13MHDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const scaleSlider = document.getElementById(options.scaleId);
    const stepsSlider = document.getElementById(options.stepsId);
    const scaleValue = document.getElementById(options.scaleValueId);
    const stepsValue = document.getElementById(options.stepsValueId);
    if (!scaleSlider || !stepsSlider) return;
    const xs = Array.from({ length: 260 }, (_, i) => -6 + 12 * i / 259);
    function histogram(values, min, max, bins) {
      const counts = new Array(bins).fill(0);
      const width = (max - min) / bins;
      values.forEach((v) => {
        const idx = Math.floor((v - min) / width);
        if (idx >= 0 && idx < bins) counts[idx] += 1;
      });
      const centers = counts.map((_, i) => min + width * (i + 0.5));
      const density = counts.map((c) => c / Math.max(1, values.length * width));
      return { centers: centers, density: density };
    }
    function draw() {
      const scale = parseFloat(scaleSlider.value);
      const steps = parseInt(stepsSlider.value, 10);
      if (scaleValue) scaleValue.textContent = scale.toFixed(2);
      if (stepsValue) stepsValue.textContent = String(steps);
      const result = ML2.ch13RunMH(scale, steps, 13013);
      const burn = Math.floor(steps * 0.25);
      const post = result.chain.slice(burn);
      const hist = histogram(post, -6, 6, 40);
      const essObj = ML2.ch13ESS(post);
      ML2.safePlot(
        plotId,
        [
          { x: xs, y: xs.map(ML2.ch13MixturePdf), mode: "lines", name: "target density" },
          { x: hist.centers, y: hist.density, type: "bar", name: "MCMC histogram", opacity: 0.55 },
          { x: Array.from({ length: Math.min(350, result.chain.length) }, (_, i) => i), y: result.chain.slice(0, 350), mode: "lines", name: "trace, first 350", xaxis: "x2", yaxis: "y2" }
        ],
        {
          title: "Random-walk Metropolis-Hastings for a two-mode target",
          grid: { rows: 1, columns: 2, pattern: "independent" },
          xaxis: { title: "x", domain: [0, 0.46] },
          yaxis: { title: "density" },
          xaxis2: { title: "iteration", domain: [0.58, 1] },
          yaxis2: { title: "chain value", range: [-6, 6] },
          legend: { orientation: "h", y: -0.25 }
        }
      );
      if (summary) {
        summary.innerHTML = "Acceptance rate: <strong>" + result.acceptance.toFixed(3) + "</strong>. Posterior mean estimate: <strong>" + (post.reduce((a, v) => a + v, 0) / post.length).toFixed(3) + "</strong>. Approximate ESS: <strong>" + essObj.ess.toFixed(0) + "/" + post.length + "</strong>.";
      }
    }
    [scaleSlider, stepsSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };

  ML2.renderCh13GibbsDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const rhoSlider = document.getElementById(options.rhoId);
    const nSlider = document.getElementById(options.nId);
    const rhoValue = document.getElementById(options.rhoValueId);
    const nValue = document.getElementById(options.nValueId);
    if (!rhoSlider || !nSlider) return;
    function runGibbs(rho, n) {
      const rng = ML2.ch13Rng(131313);
      const xs = new Array(n).fill(0);
      const ys = new Array(n).fill(0);
      const sd = Math.sqrt(Math.max(1e-8, 1 - rho * rho));
      xs[0] = -2.4; ys[0] = 2.4;
      for (let t = 1; t < n; t++) {
        xs[t] = rho * ys[t - 1] + sd * ML2.ch13NormalFromRng(rng);
        ys[t] = rho * xs[t] + sd * ML2.ch13NormalFromRng(rng);
      }
      return { x: xs, y: ys };
    }
    function corr(x, y) {
      const n = x.length;
      const mx = x.reduce((a, v) => a + v, 0) / n;
      const my = y.reduce((a, v) => a + v, 0) / n;
      let num = 0, vx = 0, vy = 0;
      for (let i = 0; i < n; i++) { num += (x[i] - mx) * (y[i] - my); vx += Math.pow(x[i] - mx, 2); vy += Math.pow(y[i] - my, 2); }
      return num / Math.sqrt(Math.max(vx * vy, 1e-12));
    }
    function ellipse(rho, r) {
      const a = Math.sqrt(1 + rho) * r;
      const b = Math.sqrt(1 - rho) * r;
      const angle = Math.PI / 4;
      const t = Array.from({ length: 180 }, (_, i) => 2 * Math.PI * i / 179);
      const x = [], y = [];
      t.forEach((u) => {
        const xp = a * Math.cos(u);
        const yp = b * Math.sin(u);
        x.push(Math.cos(angle) * xp - Math.sin(angle) * yp);
        y.push(Math.sin(angle) * xp + Math.cos(angle) * yp);
      });
      return { x: x, y: y };
    }
    function draw() {
      const rho = parseFloat(rhoSlider.value);
      const n = parseInt(nSlider.value, 10);
      if (rhoValue) rhoValue.textContent = rho.toFixed(2);
      if (nValue) nValue.textContent = String(n);
      const chain = runGibbs(rho, n);
      const burn = Math.floor(n * 0.2);
      const postX = chain.x.slice(burn);
      const essObj = ML2.ch13ESS(postX);
      const e1 = ellipse(rho, 1.4);
      const e2 = ellipse(rho, 2.2);
      ML2.safePlot(
        plotId,
        [
          { x: e2.x, y: e2.y, mode: "lines", name: "target contour", line: { dash: "dot" } },
          { x: e1.x, y: e1.y, mode: "lines", name: "inner contour", line: { dash: "dot" } },
          { x: chain.x.slice(0, Math.min(n, 600)), y: chain.y.slice(0, Math.min(n, 600)), mode: "lines+markers", name: "Gibbs path", marker: { size: 3, opacity: 0.55 } }
        ],
        {
          title: "Gibbs sampler for a correlated bivariate Gaussian",
          xaxis: { title: "x", range: [-4, 4], scaleanchor: "y", scaleratio: 1 },
          yaxis: { title: "y", range: [-4, 4] },
          legend: { orientation: "h", y: -0.18 }
        }
      );
      if (summary) {
        summary.innerHTML = "Sample correlation after burn-in: <strong>" + corr(chain.x.slice(burn), chain.y.slice(burn)).toFixed(3) + "</strong>. ESS for x: <strong>" + essObj.ess.toFixed(0) + "/" + postX.length + "</strong>. As |ρ| increases, the conditional variance shrinks and the chain tends to mix more slowly.";
      }
    }
    [rhoSlider, nSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };

  ML2.renderCh13DiagnosticsDemo = function (options) {
    const plotId = options.plotId;
    const summary = document.getElementById(options.summaryId);
    const scaleSlider = document.getElementById(options.scaleId);
    const scaleValue = document.getElementById(options.scaleValueId);
    if (!scaleSlider) return;
    function draw() {
      const scale = parseFloat(scaleSlider.value);
      if (scaleValue) scaleValue.textContent = scale.toFixed(2);
      const steps = 1800;
      const result = ML2.ch13RunMH(scale, steps, 130131);
      const burn = 400;
      const post = result.chain.slice(burn);
      const essObj = ML2.ch13ESS(post);
      const lags = essObj.acf.map((_, i) => i);
      ML2.safePlot(
        plotId,
        [
          { x: Array.from({ length: steps }, (_, i) => i), y: result.chain, mode: "lines", name: "trace", xaxis: "x", yaxis: "y" },
          { x: lags, y: essObj.acf, type: "bar", name: "autocorrelation", xaxis: "x2", yaxis: "y2" }
        ],
        {
          title: "MCMC diagnostics: trace and autocorrelation",
          grid: { rows: 1, columns: 2, pattern: "independent" },
          xaxis: { title: "iteration", domain: [0, 0.48] },
          yaxis: { title: "chain value", range: [-6, 6] },
          xaxis2: { title: "lag", domain: [0.60, 1] },
          yaxis2: { title: "ACF", range: [-0.25, 1.05] },
          legend: { orientation: "h", y: -0.22 }
        }
      );
      if (summary) {
        summary.innerHTML = "Acceptance rate: <strong>" + result.acceptance.toFixed(3) + "</strong>. Integrated autocorrelation time: <strong>" + essObj.tau.toFixed(1) + "</strong>. Approximate ESS: <strong>" + essObj.ess.toFixed(0) + "/" + post.length + "</strong>.";
      }
    }
    scaleSlider.addEventListener("input", draw);
    draw();
  };
  // === End Chapter 13 interactives ===

  // === Chapter 14 interactives: RKHS ===
  ML2.ch14KernelValue = function (kernel, x, z, ell) {
    if (kernel === "laplace") return Math.exp(-Math.abs(x - z) / Math.max(ell, 1e-6));
    if (kernel === "poly") return Math.pow(1 + x * z / Math.max(ell, 1e-6), 2);
    if (kernel === "bad") return 1 - Math.pow(Math.abs(x - z), 1.5);
    return Math.exp(-Math.pow(x - z, 2) / (2 * Math.pow(Math.max(ell, 1e-6), 2)));
  };

  ML2.ch14SolveLinear = function (A, b) {
    const n = A.length;
    const M = A.map((row, i) => row.slice().concat([b[i]]));
    for (let k = 0; k < n; k++) {
      let pivot = k;
      for (let i = k + 1; i < n; i++) {
        if (Math.abs(M[i][k]) > Math.abs(M[pivot][k])) pivot = i;
      }
      const tmp = M[k]; M[k] = M[pivot]; M[pivot] = tmp;
      const diag = Math.abs(M[k][k]) < 1e-10 ? (M[k][k] < 0 ? -1e-10 : 1e-10) : M[k][k];
      for (let j = k; j <= n; j++) M[k][j] /= diag;
      for (let i = 0; i < n; i++) {
        if (i === k) continue;
        const factor = M[i][k];
        for (let j = k; j <= n; j++) M[i][j] -= factor * M[k][j];
      }
    }
    return M.map((row) => row[n]);
  };

  ML2.ch14JacobiEigenvalues = function (Ain) {
    const n = Ain.length;
    const A = Ain.map((row) => row.slice());
    for (let iter = 0; iter < 80; iter++) {
      let p = 0, q = 1, maxVal = 0;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const v = Math.abs(A[i][j]);
          if (v > maxVal) { maxVal = v; p = i; q = j; }
        }
      }
      if (maxVal < 1e-10) break;
      const app = A[p][p];
      const aqq = A[q][q];
      const apq = A[p][q];
      const tau = (aqq - app) / (2 * apq);
      const t = Math.sign(tau || 1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
      const c = 1 / Math.sqrt(1 + t * t);
      const s = t * c;
      for (let k = 0; k < n; k++) {
        if (k !== p && k !== q) {
          const akp = A[k][p];
          const akq = A[k][q];
          A[k][p] = A[p][k] = c * akp - s * akq;
          A[k][q] = A[q][k] = s * akp + c * akq;
        }
      }
      A[p][p] = c*c*app - 2*s*c*apq + s*s*aqq;
      A[q][q] = s*s*app + 2*s*c*apq + c*c*aqq;
      A[p][q] = A[q][p] = 0;
    }
    return A.map((row, i) => row[i]).sort((a, b) => a - b);
  };

  ML2.renderCh14SpaceHierarchy = function (options) {
    const plotId = options.plotId;
    const select = document.getElementById(options.levelId);
    const summary = document.getElementById(options.summaryId);
    if (!select) return;
    const levels = [
      { key: "metric", label: "Metric", r: 2.6, text: "distance d(x,z)" },
      { key: "normed", label: "Normed vector", r: 2.1, text: "linear structure + length ||x||" },
      { key: "inner", label: "Inner-product", r: 1.6, text: "angles and projections <x,z>" },
      { key: "hilbert", label: "Hilbert", r: 1.1, text: "complete inner-product space" },
      { key: "rkhs", label: "RKHS", r: 0.58, text: "function space with f(x)=<f,Kx>" }
    ];
    const summaries = {
      metric: "A metric space has distances, so convergence and neighborhoods make sense, but vectors and projections need not exist.",
      normed: "A normed vector space adds linear combinations and lengths. Every norm induces a metric.",
      inner: "An inner-product space adds angles, orthogonality, and projection geometry.",
      hilbert: "A Hilbert space is a complete inner-product space. Limits of Cauchy sequences stay inside the space.",
      rkhs: "An RKHS is a Hilbert space of functions where point evaluation is represented by an inner product with a kernel section."
    };
    function circleShape(r, active) {
      return {
        type: "circle", xref: "x", yref: "y",
        x0: -r, y0: -r, x1: r, y1: r,
        line: { width: active ? 4 : 1.5 },
        fillcolor: active ? "rgba(31,119,180,0.18)" : "rgba(120,120,120,0.07)"
      };
    }
    function draw() {
      const chosen = select.value;
      const idx = levels.findIndex((d) => d.key === chosen);
      const shapes = levels.map((d, i) => circleShape(d.r, i === idx));
      const ann = levels.map((d, i) => ({
        x: 0, y: d.r - 0.22,
        text: d.label,
        showarrow: false,
        font: { size: i === idx ? 15 : 12 }
      })).concat([{ x: 0, y: -2.9, text: levels[idx].text, showarrow: false, font: { size: 14 } }]);
      ML2.safePlot(
        plotId,
        [{ x: [0], y: [0], mode: "markers", marker: { size: 1, opacity: 0 }, showlegend: false, hoverinfo: "skip" }],
        {
          title: "From spaces to reproducing kernels",
          xaxis: { visible: false, range: [-3.0, 3.0], scaleanchor: "y", scaleratio: 1 },
          yaxis: { visible: false, range: [-3.15, 3.0] },
          shapes: shapes,
          annotations: ann,
          margin: { l: 20, r: 20, t: 55, b: 20 }
        }
      );
      if (summary) summary.innerHTML = summaries[chosen];
    }
    select.addEventListener("change", draw);
    draw();
  };

  ML2.renderCh14KernelSections = function (options) {
    const plotId = options.plotId;
    const kernelSelect = document.getElementById(options.kernelId);
    const x0Slider = document.getElementById(options.x0Id);
    const x0Value = document.getElementById(options.x0ValueId);
    const ellSlider = document.getElementById(options.ellId);
    const ellValue = document.getElementById(options.ellValueId);
    const summary = document.getElementById(options.summaryId);
    if (!kernelSelect || !x0Slider || !ellSlider) return;
    const xs = Array.from({ length: 240 }, (_, i) => -3 + (6 * i) / 239);
    function draw() {
      const kernel = kernelSelect.value;
      const x0 = parseFloat(x0Slider.value);
      const ell = parseFloat(ellSlider.value);
      if (x0Value) x0Value.textContent = x0.toFixed(2);
      if (ellValue) ellValue.textContent = ell.toFixed(2);
      const ys = xs.map((x) => ML2.ch14KernelValue(kernel, x0, x, ell));
      const titleMap = { rbf: "Gaussian/RBF kernel section", laplace: "Laplace kernel section", poly: "Polynomial kernel section" };
      ML2.safePlot(
        plotId,
        [
          { x: xs, y: ys, mode: "lines", name: "K(x₀, x)", line: { width: 3 } },
          { x: [x0, x0], y: [Math.min.apply(null, ys), Math.max.apply(null, ys)], mode: "lines", name: "center x₀", line: { dash: "dash" } }
        ],
        {
          title: titleMap[kernel] || "Kernel section",
          xaxis: { title: "x" },
          yaxis: { title: "K(x₀, x)" },
          legend: { orientation: "h", y: -0.18 }
        }
      );
      if (summary) {
        if (kernel === "poly") summary.innerHTML = "The polynomial kernel section is global: changing one point affects the function over the whole domain.";
        else summary.innerHTML = "The length scale controls locality. Smaller values create a more localized kernel section; larger values create broader similarity.";
      }
    }
    [kernelSelect, x0Slider, ellSlider].forEach((el) => el.addEventListener("input", draw));
    kernelSelect.addEventListener("change", draw);
    draw();
  };

  ML2.renderCh14GramPSD = function (options) {
    const plotId = options.plotId;
    const kernelSelect = document.getElementById(options.kernelId);
    const spreadSlider = document.getElementById(options.spreadId);
    const spreadValue = document.getElementById(options.spreadValueId);
    const summary = document.getElementById(options.summaryId);
    if (!kernelSelect || !spreadSlider) return;
    function draw() {
      const kernel = kernelSelect.value;
      const spread = parseFloat(spreadSlider.value);
      if (spreadValue) spreadValue.textContent = spread.toFixed(2);
      const xs = [-2, -1, 0, 1, 2].map((v) => v * spread / 1.2);
      const K = xs.map((x) => xs.map((z) => ML2.ch14KernelValue(kernel, x, z, 0.9)));
      const eig = ML2.ch14JacobiEigenvalues(K);
      const minEig = eig[0];
      const labels = xs.map((x) => x.toFixed(2));
      ML2.safePlot(
        plotId,
        [
          { z: K, x: labels, y: labels, type: "heatmap", colorbar: { title: "K" }, name: "Gram matrix", xaxis: "x", yaxis: "y" },
          { x: eig.map((_, i) => "λ" + (i + 1)), y: eig, type: "bar", name: "eigenvalues", xaxis: "x2", yaxis: "y2" }
        ],
        {
          title: "Gram matrix and eigenvalues",
          grid: { rows: 1, columns: 2, pattern: "independent" },
          xaxis: { title: "xⱼ", domain: [0, 0.46] },
          yaxis: { title: "xᵢ", autorange: "reversed" },
          xaxis2: { title: "eigenvalue index", domain: [0.58, 1] },
          yaxis2: { title: "eigenvalue", zeroline: true },
          legend: { orientation: "h", y: -0.2 }
        }
      );
      if (summary) {
        const verdict = minEig > -1e-7 ? "appears positive semidefinite" : "is not positive semidefinite";
        summary.innerHTML = "Minimum eigenvalue: <strong>" + minEig.toFixed(4) + "</strong>. This finite Gram matrix <strong>" + verdict + "</strong>. A single negative eigenvalue disproves a candidate kernel.";
      }
    }
    [kernelSelect, spreadSlider].forEach((el) => el.addEventListener("input", draw));
    kernelSelect.addEventListener("change", draw);
    draw();
  };

  ML2.renderCh14KRRNormDemo = function (options) {
    const plotId = options.plotId;
    const lambdaSlider = document.getElementById(options.lambdaId);
    const lambdaValue = document.getElementById(options.lambdaValueId);
    const ellSlider = document.getElementById(options.ellId);
    const ellValue = document.getElementById(options.ellValueId);
    const summary = document.getElementById(options.summaryId);
    if (!lambdaSlider || !ellSlider) return;
    const trainX = [-2.8, -2.3, -1.8, -1.25, -0.8, -0.3, 0.15, 0.65, 1.0, 1.45, 1.9, 2.35, 2.8];
    const trainY = trainX.map((x, i) => Math.sin(1.7 * x) + 0.18 * x + 0.18 * Math.sin(2.3 * i));
    const grid = Array.from({ length: 240 }, (_, i) => -3.2 + (6.4 * i) / 239);
    function rbf(x, z, ell) { return Math.exp(-Math.pow(x - z, 2) / (2 * ell * ell)); }
    function draw() {
      const logLam = parseFloat(lambdaSlider.value);
      const lambda = Math.pow(10, logLam);
      const ell = parseFloat(ellSlider.value);
      if (lambdaValue) lambdaValue.textContent = logLam.toFixed(2);
      if (ellValue) ellValue.textContent = ell.toFixed(2);
      const n = trainX.length;
      const K = trainX.map((x, i) => trainX.map((z, j) => rbf(x, z, ell) + (i === j ? lambda : 0)));
      const alpha = ML2.ch14SolveLinear(K, trainY);
      const fit = grid.map((x) => trainX.reduce((s, z, j) => s + alpha[j] * rbf(z, x, ell), 0));
      const trainFit = trainX.map((x) => trainX.reduce((s, z, j) => s + alpha[j] * rbf(z, x, ell), 0));
      const mse = trainY.reduce((s, y, i) => s + Math.pow(y - trainFit[i], 2), 0) / n;
      const K0 = trainX.map((x) => trainX.map((z) => rbf(x, z, ell)));
      let norm2 = 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) norm2 += alpha[i] * K0[i][j] * alpha[j];
      ML2.safePlot(
        plotId,
        [
          { x: trainX, y: trainY, mode: "markers", name: "training data", marker: { size: 8 } },
          { x: grid, y: fit, mode: "lines", name: "kernel ridge fit", line: { width: 3 } }
        ],
        {
          title: "Kernel ridge regression as RKHS regularization",
          xaxis: { title: "x" },
          yaxis: { title: "f(x)" },
          legend: { orientation: "h", y: -0.18 }
        }
      );
      if (summary) {
        summary.innerHTML = "λ = <strong>" + lambda.toExponential(2) + "</strong>. Training MSE: <strong>" + mse.toFixed(3) + "</strong>. Approximate RKHS norm squared αᵀKα: <strong>" + norm2.toFixed(2) + "</strong>. Larger λ shrinks the function in RKHS norm.";
      }
    }
    [lambdaSlider, ellSlider].forEach((el) => el.addEventListener("input", draw));
    draw();
  };
  // === End Chapter 14 interactives ===

  // === Chapter 15 interactives: Kernel Methods for Regression and Classification ===
  ML2.ch15RBF = function (x, z, ell) {
    const dx = x[0] - z[0];
    const dy = (x.length > 1 ? x[1] : 0) - (z.length > 1 ? z[1] : 0);
    return Math.exp(-(dx * dx + dy * dy) / (2 * ell * ell));
  };

  ML2.ch15KernelSectionValue = function (kernel, x, z, param) {
    if (kernel === "laplace") return Math.exp(-Math.abs(x - z) / param);
    if (kernel === "poly") return Math.pow(1 + x * z, Math.max(1, Math.round(param)));
    return Math.exp(-Math.pow(x - z, 2) / (2 * param * param));
  };

  ML2.renderCh15KernelSection = function (options) {
    const plotId = options.plotId;
    const kernelSelect = document.getElementById(options.kernelId);
    const paramSlider = document.getElementById(options.paramId);
    const paramValue = document.getElementById(options.paramValueId);
    const summary = document.getElementById(options.summaryId);
    if (!kernelSelect || !paramSlider) return;
    const xs = Array.from({ length: 240 }, (_, i) => -4 + (8 * i) / 239);
    const x0 = 0.75;
    function draw() {
      const kernel = kernelSelect.value;
      let param = parseFloat(paramSlider.value);
      if (kernel === "poly") param = Math.max(1, Math.round(param));
      if (paramValue) paramValue.textContent = kernel === "poly" ? String(param) : param.toFixed(2);
      const ys = xs.map((x) => ML2.ch15KernelSectionValue(kernel, x0, x, param));
      const title = kernel === "poly" ? "Polynomial kernel section" : (kernel === "laplace" ? "Laplace kernel section" : "Gaussian RBF kernel section");
      ML2.safePlot(
        plotId,
        [
          { x: xs, y: ys, mode: "lines", name: "K(x₀, x)", line: { width: 3 } },
          { x: [x0], y: [ML2.ch15KernelSectionValue(kernel, x0, x0, param)], mode: "markers", name: "x₀", marker: { size: 10 } }
        ],
        {
          title: title,
          xaxis: { title: "x" },
          yaxis: { title: "similarity to x₀ = 0.75" },
          legend: { orientation: "h", y: -0.18 }
        }
      );
      if (summary) {
        if (kernel === "poly") summary.innerHTML = "The polynomial degree is <strong>" + param + "</strong>. Polynomial kernels encode global algebraic interactions rather than local neighborhoods.";
        else summary.innerHTML = "Length scale is <strong>" + param.toFixed(2) + "</strong>. Smaller length scales make the kernel more local; larger length scales make the model smoother and more global.";
      }
    }
    kernelSelect.addEventListener("change", draw);
    paramSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh15KRR = function (options) {
    const plotId = options.plotId;
    const lambdaSlider = document.getElementById(options.lambdaId);
    const lambdaValue = document.getElementById(options.lambdaValueId);
    const ellSlider = document.getElementById(options.ellId);
    const ellValue = document.getElementById(options.ellValueId);
    const summary = document.getElementById(options.summaryId);
    if (!lambdaSlider || !ellSlider) return;
    const trainX = [-3.0, -2.65, -2.3, -1.9, -1.45, -1.05, -0.65, -0.25, 0.15, 0.55, 0.95, 1.3, 1.75, 2.15, 2.55, 2.95];
    const trainY = trainX.map((x, i) => Math.sin(1.55 * x) + 0.25 * x + 0.22 * Math.sin(2.1 * i));
    const grid = Array.from({ length: 260 }, (_, i) => -3.25 + (6.5 * i) / 259);
    function rbf1(x, z, ell) { return Math.exp(-Math.pow(x - z, 2) / (2 * ell * ell)); }
    function draw() {
      const logLam = parseFloat(lambdaSlider.value);
      const lambda = Math.pow(10, logLam);
      const ell = parseFloat(ellSlider.value);
      if (lambdaValue) lambdaValue.textContent = logLam.toFixed(1);
      if (ellValue) ellValue.textContent = ell.toFixed(2);
      const n = trainX.length;
      const K = trainX.map((x, i) => trainX.map((z, j) => rbf1(x, z, ell) + (i === j ? lambda : 0)));
      const alpha = ML2.ch14SolveLinear(K, trainY);
      const fit = grid.map((x) => trainX.reduce((s, z, j) => s + alpha[j] * rbf1(z, x, ell), 0));
      const trainFit = trainX.map((x) => trainX.reduce((s, z, j) => s + alpha[j] * rbf1(z, x, ell), 0));
      const mse = trainY.reduce((s, y, i) => s + Math.pow(y - trainFit[i], 2), 0) / n;
      ML2.safePlot(
        plotId,
        [
          { x: trainX, y: trainY, mode: "markers", name: "training data", marker: { size: 8 } },
          { x: grid, y: fit, mode: "lines", name: "kernel ridge fit", line: { width: 3 } }
        ],
        {
          title: "Kernel ridge regression with an RBF kernel",
          xaxis: { title: "x" },
          yaxis: { title: "prediction" },
          legend: { orientation: "h", y: -0.18 }
        }
      );
      if (summary) summary.innerHTML = "λ = <strong>" + lambda.toExponential(2) + "</strong>, ℓ = <strong>" + ell.toFixed(2) + "</strong>, training MSE = <strong>" + mse.toFixed(3) + "</strong>. Small ℓ and small λ can interpolate; large ℓ or large λ smooths.";
    }
    lambdaSlider.addEventListener("input", draw);
    ellSlider.addEventListener("input", draw);
    draw();
  };

  ML2.ch15Moons = function () {
    const X = [];
    const y = [];
    const n = 48;
    for (let i = 0; i < n; i++) {
      const t = Math.PI * i / (n - 1);
      const wiggle = 0.08 * Math.sin(5 * t);
      X.push([Math.cos(t) + wiggle, Math.sin(t) + 0.05 * Math.cos(3 * t)]);
      y.push(-1);
      X.push([1 - Math.cos(t) + wiggle, 0.55 - Math.sin(t) + 0.05 * Math.sin(4 * t)]);
      y.push(1);
    }
    return { X: X, y: y };
  };

  ML2.renderCh15Boundary = function (options) {
    const plotId = options.plotId;
    const lambdaSlider = document.getElementById(options.lambdaId);
    const lambdaValue = document.getElementById(options.lambdaValueId);
    const ellSlider = document.getElementById(options.ellId);
    const ellValue = document.getElementById(options.ellValueId);
    const summary = document.getElementById(options.summaryId);
    if (!lambdaSlider || !ellSlider) return;
    const data = ML2.ch15Moons();
    const X = data.X;
    const y = data.y;
    function draw() {
      const logLam = parseFloat(lambdaSlider.value);
      const lambda = Math.pow(10, logLam);
      const ell = parseFloat(ellSlider.value);
      if (lambdaValue) lambdaValue.textContent = logLam.toFixed(1);
      if (ellValue) ellValue.textContent = ell.toFixed(2);
      const n = X.length;
      const K = X.map((xi, i) => X.map((xj, j) => ML2.ch15RBF(xi, xj, ell) + (i === j ? lambda : 0)));
      const alpha = ML2.ch14SolveLinear(K, y);
      const gx = Array.from({ length: 55 }, (_, i) => -1.35 + (3.7 * i) / 54);
      const gy = Array.from({ length: 55 }, (_, i) => -0.95 + (2.45 * i) / 54);
      const z = gy.map((yy) => gx.map((xx) => X.reduce((s, xi, j) => s + alpha[j] * ML2.ch15RBF(xi, [xx, yy], ell), 0)));
      const xNeg = X.filter((_, i) => y[i] < 0).map((p) => p[0]);
      const yNeg = X.filter((_, i) => y[i] < 0).map((p) => p[1]);
      const xPos = X.filter((_, i) => y[i] > 0).map((p) => p[0]);
      const yPos = X.filter((_, i) => y[i] > 0).map((p) => p[1]);
      ML2.safePlot(
        plotId,
        [
          { x: gx, y: gy, z: z, type: "contour", contours: { coloring: "heatmap", showlabels: false }, showscale: false, name: "score" },
          { x: gx, y: gy, z: z, type: "contour", contours: { start: 0, end: 0, size: 1, coloring: "lines" }, line: { width: 3 }, showscale: false, name: "boundary" },
          { x: xNeg, y: yNeg, mode: "markers", type: "scatter", name: "class -1", marker: { size: 7, line: { width: 1 } } },
          { x: xPos, y: yPos, mode: "markers", type: "scatter", name: "class +1", marker: { size: 7, symbol: "diamond", line: { width: 1 } } }
        ],
        {
          title: "Kernel classifier boundary from RBF kernel ridge classification",
          xaxis: { title: "x₁" },
          yaxis: { title: "x₂", scaleanchor: "x", scaleratio: 1 },
          legend: { orientation: "h", y: -0.15 }
        }
      );
      if (summary) summary.innerHTML = "The black zero-contour is the decision boundary. ℓ = <strong>" + ell.toFixed(2) + "</strong> controls locality; λ = <strong>" + lambda.toExponential(2) + "</strong> controls shrinkage.";
    }
    lambdaSlider.addEventListener("input", draw);
    ellSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh15GramDF = function (options) {
    const plotId = options.plotId;
    const ellSlider = document.getElementById(options.ellId);
    const ellValue = document.getElementById(options.ellValueId);
    const lambdaSlider = document.getElementById(options.lambdaId);
    const lambdaValue = document.getElementById(options.lambdaValueId);
    const summary = document.getElementById(options.summaryId);
    if (!ellSlider || !lambdaSlider) return;
    const xs = Array.from({ length: 22 }, (_, i) => -3 + (6 * i) / 21);
    function rbf1(x, z, ell) { return Math.exp(-Math.pow(x - z, 2) / (2 * ell * ell)); }
    function draw() {
      const ell = parseFloat(ellSlider.value);
      const logLam = parseFloat(lambdaSlider.value);
      const lambda = Math.pow(10, logLam);
      if (ellValue) ellValue.textContent = ell.toFixed(2);
      if (lambdaValue) lambdaValue.textContent = logLam.toFixed(1);
      const K = xs.map((x) => xs.map((z) => rbf1(x, z, ell)));
      const eig = ML2.ch14JacobiEigenvalues(K).slice().reverse();
      const df = eig.reduce((s, mu) => s + mu / (mu + lambda), 0);
      const labels = xs.map((x) => x.toFixed(1));
      ML2.safePlot(
        plotId,
        [
          { z: K, x: labels, y: labels, type: "heatmap", colorbar: { title: "K" }, name: "Gram matrix", xaxis: "x", yaxis: "y" },
          { x: eig.map((_, i) => String(i + 1)), y: eig, type: "bar", name: "eigenvalues", xaxis: "x2", yaxis: "y2" }
        ],
        {
          title: "RBF Gram matrix and spectrum",
          grid: { rows: 1, columns: 2, pattern: "independent" },
          xaxis: { title: "xⱼ", domain: [0, 0.46] },
          yaxis: { title: "xᵢ", autorange: "reversed" },
          xaxis2: { title: "eigenvalue index", domain: [0.58, 1] },
          yaxis2: { title: "eigenvalue", type: "log", autorange: true },
          legend: { orientation: "h", y: -0.2 }
        }
      );
      if (summary) summary.innerHTML = "Effective degrees of freedom tr(K(K+λI)⁻¹) ≈ <strong>" + df.toFixed(2) + "</strong>. λ = <strong>" + lambda.toExponential(2) + "</strong>. Larger λ reduces df; changing ℓ changes the Gram spectrum.";
    }
    ellSlider.addEventListener("input", draw);
    lambdaSlider.addEventListener("input", draw);
    draw();
  };
  // === End Chapter 15 interactives ===


  // === Chapter 16 interactives: Gaussian Processes ===
  ML2.ch16Rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  ML2.ch16Normal = function (rand) {
    const u1 = Math.max(rand(), 1e-12);
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  ML2.ch16RBF = function (x, z, ell, signal) {
    const d = x - z;
    return signal * signal * Math.exp(-(d * d) / (2 * ell * ell));
  };

  ML2.ch16Periodic = function (x, z, ell, signal, period) {
    const s = Math.sin(Math.PI * Math.abs(x - z) / period);
    return signal * signal * Math.exp(-2 * s * s / (ell * ell));
  };

  ML2.ch16Cholesky = function (A) {
    const n = A.length;
    const L = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        let sum = A[i][j];
        for (let k = 0; k < j; k++) sum -= L[i][k] * L[j][k];
        if (i === j) L[i][j] = Math.sqrt(Math.max(sum, 1e-12));
        else L[i][j] = sum / L[j][j];
      }
    }
    return L;
  };

  ML2.ch16ForwardSolve = function (L, b) {
    const n = L.length;
    const x = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let s = b[i];
      for (let j = 0; j < i; j++) s -= L[i][j] * x[j];
      x[i] = s / L[i][i];
    }
    return x;
  };

  ML2.ch16BackSolveTransposed = function (L, b) {
    const n = L.length;
    const x = Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let s = b[i];
      for (let j = i + 1; j < n; j++) s -= L[j][i] * x[j];
      x[i] = s / L[i][i];
    }
    return x;
  };

  ML2.ch16CholeskySolve = function (A, b) {
    const L = ML2.ch16Cholesky(A);
    const v = ML2.ch16ForwardSolve(L, b);
    return ML2.ch16BackSolveTransposed(L, v);
  };

  ML2.ch16LogDetFromCholesky = function (L) {
    return 2 * L.reduce((s, row, i) => s + Math.log(Math.max(row[i], 1e-12)), 0);
  };

  ML2.ch16KernelMatrix = function (xs, zs, ell, signal, noise) {
    const K = xs.map((x, i) => zs.map((z, j) => ML2.ch16RBF(x, z, ell, signal) + (noise && xs === zs && i === j ? noise * noise + 1e-8 : 0)));
    return K;
  };

  ML2.ch16Data = function () {
    const trainXFull = [-3.2, -2.45, -1.8, -1.1, -0.45, 0.25, 0.85, 1.35, 1.85, 2.35, 2.85, 3.35, 3.75, 4.05];
    const trainYFull = trainXFull.map((x, i) => Math.sin(1.45 * x) + 0.22 * Math.cos(3.6 * x) + 0.10 * Math.sin(5 * i));
    return { x: trainXFull, y: trainYFull };
  };

  ML2.ch16Truth = function (x) {
    return Math.sin(1.45 * x) + 0.22 * Math.cos(3.6 * x);
  };

  ML2.ch16PosteriorValues = function (trainX, trainY, testX, ell, signal, noise) {
    const n = trainX.length;
    const Ky = trainX.map((xi, i) => trainX.map((xj, j) => ML2.ch16RBF(xi, xj, ell, signal) + (i === j ? noise * noise + 1e-8 : 0)));
    const alpha = ML2.ch16CholeskySolve(Ky, trainY);
    const means = [];
    const sds = [];
    for (let t = 0; t < testX.length; t++) {
      const k = trainX.map((xi) => ML2.ch16RBF(xi, testX[t], ell, signal));
      const mean = k.reduce((s, kv, i) => s + kv * alpha[i], 0);
      const v = ML2.ch16CholeskySolve(Ky, k);
      const reduction = k.reduce((s, kv, i) => s + kv * v[i], 0);
      const variance = Math.max(signal * signal - reduction, 1e-8);
      means.push(mean);
      sds.push(Math.sqrt(variance));
    }
    return { mean: means, sd: sds };
  };

  ML2.renderCh16PriorSamples = function (options) {
    const plotId = options.plotId;
    const kernelSelect = document.getElementById(options.kernelId);
    const ellSlider = document.getElementById(options.ellId);
    const ellValue = document.getElementById(options.ellValueId);
    const varSlider = document.getElementById(options.varId);
    const varValue = document.getElementById(options.varValueId);
    const summary = document.getElementById(options.summaryId);
    if (!kernelSelect || !ellSlider || !varSlider) return;
    const xs = Array.from({ length: 180 }, (_, i) => -5 + (10 * i) / 179);
    const coeffs = Array.from({ length: 5 }, (_, sample) => {
      const rand = ML2.ch16Rng(1000 + sample * 31);
      return Array.from({ length: 36 }, () => ({ a: ML2.ch16Normal(rand), b: 2 * Math.PI * rand(), w: Math.abs(ML2.ch16Normal(rand)) + 0.05 }));
    });
    function draw() {
      const kernel = kernelSelect.value;
      const ell = parseFloat(ellSlider.value);
      const signal = parseFloat(varSlider.value);
      if (ellValue) ellValue.textContent = ell.toFixed(2);
      if (varValue) varValue.textContent = signal.toFixed(2);
      const traces = coeffs.map((cs, sample) => {
        const y = xs.map((x) => {
          if (kernel === "linear") {
            const c = cs[0];
            return signal * (0.35 * c.a + 0.25 * cs[1].a * x);
          }
          if (kernel === "periodic") {
            let s = 0;
            for (let k = 1; k <= 10; k++) s += cs[k].a * Math.sin(k * x + cs[k].b) * Math.exp(-0.11 * k * ell);
            return signal * s / Math.sqrt(4.0);
          }
          let s = 0;
          cs.forEach((c) => { s += c.a * Math.cos((c.w / ell) * x + c.b); });
          return signal * Math.sqrt(2 / cs.length) * s;
        });
        return { x: xs, y: y, mode: "lines", type: "scatter", name: "sample " + (sample + 1), line: { width: 2 } };
      });
      ML2.safePlot(plotId, traces, {
        title: "Prior samples from a Gaussian process model",
        xaxis: { title: "input x" },
        yaxis: { title: "function value f(x)", range: [-3.5 * signal, 3.5 * signal] },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "The kernel controls prior function shape. Smaller length scale gives more rapid variation; larger signal scale increases amplitude.";
    }
    kernelSelect.addEventListener("change", draw);
    ellSlider.addEventListener("input", draw);
    varSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh16Posterior = function (options) {
    const plotId = options.plotId;
    const ellSlider = document.getElementById(options.ellId);
    const ellValue = document.getElementById(options.ellValueId);
    const noiseSlider = document.getElementById(options.noiseId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const nSlider = document.getElementById(options.nId);
    const nValue = document.getElementById(options.nValueId);
    const summary = document.getElementById(options.summaryId);
    if (!ellSlider || !noiseSlider || !nSlider) return;
    const grid = Array.from({ length: 200 }, (_, i) => -4.5 + (9 * i) / 199);
    const full = ML2.ch16Data();
    function draw() {
      const ell = parseFloat(ellSlider.value);
      const noise = parseFloat(noiseSlider.value);
      const n = parseInt(nSlider.value, 10);
      const trainX = full.x.slice(0, n);
      const trainY = full.y.slice(0, n);
      if (ellValue) ellValue.textContent = ell.toFixed(2);
      if (noiseValue) noiseValue.textContent = noise.toFixed(2);
      if (nValue) nValue.textContent = String(n);
      const post = ML2.ch16PosteriorValues(trainX, trainY, grid, ell, 1.0, noise);
      const upper = post.mean.map((m, i) => m + 1.96 * post.sd[i]);
      const lower = post.mean.map((m, i) => m - 1.96 * post.sd[i]);
      ML2.safePlot(plotId, [
        { x: grid, y: upper, mode: "lines", type: "scatter", name: "upper 95%", line: { width: 0 }, showlegend: false },
        { x: grid, y: lower, mode: "lines", type: "scatter", name: "95% credible band", fill: "tonexty", line: { width: 0 } },
        { x: grid, y: post.mean, mode: "lines", type: "scatter", name: "posterior mean", line: { width: 3 } },
        { x: grid, y: grid.map(ML2.ch16Truth), mode: "lines", type: "scatter", name: "true function", line: { dash: "dash" } },
        { x: trainX, y: trainY, mode: "markers", type: "scatter", name: "observations", marker: { size: 8, line: { width: 1 } } }
      ], {
        title: "Gaussian process posterior regression",
        xaxis: { title: "input x" },
        yaxis: { title: "y" },
        legend: { orientation: "h", y: -0.2 }
      });
      if (summary) summary.innerHTML = "Posterior uncertainty shrinks near observed inputs. ℓ = <strong>" + ell.toFixed(2) + "</strong>, noise = <strong>" + noise.toFixed(2) + "</strong>.";
    }
    ellSlider.addEventListener("input", draw);
    noiseSlider.addEventListener("input", draw);
    nSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh16MarginalLikelihood = function (options) {
    const plotId = options.plotId;
    const noiseSlider = document.getElementById(options.noiseId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const signalSlider = document.getElementById(options.signalId);
    const signalValue = document.getElementById(options.signalValueId);
    const summary = document.getElementById(options.summaryId);
    if (!noiseSlider || !signalSlider) return;
    const full = ML2.ch16Data();
    const trainX = full.x.slice(0, 10);
    const trainY = full.y.slice(0, 10);
    function lml(ell, signal, noise) {
      const n = trainX.length;
      const Ky = trainX.map((xi, i) => trainX.map((xj, j) => ML2.ch16RBF(xi, xj, ell, signal) + (i === j ? noise * noise + 1e-8 : 0)));
      const L = ML2.ch16Cholesky(Ky);
      const alpha = ML2.ch16BackSolveTransposed(L, ML2.ch16ForwardSolve(L, trainY));
      const fit = -0.5 * trainY.reduce((s, yi, i) => s + yi * alpha[i], 0);
      const complexity = -0.5 * ML2.ch16LogDetFromCholesky(L);
      const constant = -0.5 * n * Math.log(2 * Math.PI);
      return fit + complexity + constant;
    }
    function draw() {
      const noise = parseFloat(noiseSlider.value);
      const signal = parseFloat(signalSlider.value);
      if (noiseValue) noiseValue.textContent = noise.toFixed(2);
      if (signalValue) signalValue.textContent = signal.toFixed(2);
      const ells = Array.from({ length: 120 }, (_, i) => 0.15 + (3.0 - 0.15) * i / 119);
      const vals = ells.map((ell) => lml(ell, signal, noise));
      let bestIdx = 0;
      for (let i = 1; i < vals.length; i++) if (vals[i] > vals[bestIdx]) bestIdx = i;
      const bestEll = ells[bestIdx];
      ML2.safePlot(plotId, [
        { x: ells, y: vals, mode: "lines", type: "scatter", name: "log marginal likelihood" },
        { x: [bestEll], y: [vals[bestIdx]], mode: "markers", type: "scatter", name: "maximum", marker: { size: 10, symbol: "diamond" } }
      ], {
        title: "Log marginal likelihood for GP length scale",
        xaxis: { title: "length scale ℓ" },
        yaxis: { title: "log p(y | X, θ)" },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "Evidence is maximized near ℓ ≈ <strong>" + bestEll.toFixed(2) + "</strong>. The maximum balances data fit and the log-determinant complexity penalty.";
    }
    noiseSlider.addEventListener("input", draw);
    signalSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh16ActiveLearning = function (options) {
    const plotId = options.plotId;
    const nSlider = document.getElementById(options.nId);
    const nValue = document.getElementById(options.nValueId);
    const ellSlider = document.getElementById(options.ellId);
    const ellValue = document.getElementById(options.ellValueId);
    const summary = document.getElementById(options.summaryId);
    if (!nSlider || !ellSlider) return;
    const grid = Array.from({ length: 220 }, (_, i) => -4.5 + (9 * i) / 219);
    const order = [-3.8, 0.0, 3.8, -1.4, 1.5, -2.6, 2.7, -0.65, 0.75, -3.25, 3.25, 2.05];
    function draw() {
      const n = parseInt(nSlider.value, 10);
      const ell = parseFloat(ellSlider.value);
      if (nValue) nValue.textContent = String(n);
      if (ellValue) ellValue.textContent = ell.toFixed(2);
      const trainX = order.slice(0, n);
      const trainY = trainX.map((x, i) => ML2.ch16Truth(x) + 0.04 * Math.sin(7 * i));
      const post = ML2.ch16PosteriorValues(trainX, trainY, grid, ell, 1.0, 0.10);
      let idx = 0;
      for (let i = 1; i < post.sd.length; i++) if (post.sd[i] > post.sd[idx]) idx = i;
      const nextX = grid[idx];
      const upper = post.mean.map((m, i) => m + 1.96 * post.sd[i]);
      const lower = post.mean.map((m, i) => m - 1.96 * post.sd[i]);
      ML2.safePlot(plotId, [
        { x: grid, y: upper, mode: "lines", type: "scatter", line: { width: 0 }, showlegend: false },
        { x: grid, y: lower, mode: "lines", type: "scatter", fill: "tonexty", name: "95% credible band", line: { width: 0 } },
        { x: grid, y: post.mean, mode: "lines", type: "scatter", name: "posterior mean", line: { width: 3 } },
        { x: grid, y: grid.map(ML2.ch16Truth), mode: "lines", type: "scatter", name: "true function", line: { dash: "dash" } },
        { x: trainX, y: trainY, mode: "markers", type: "scatter", name: "observed", marker: { size: 8 } },
        { x: [nextX], y: [ML2.ch16Truth(nextX)], mode: "markers", type: "scatter", name: "next by max uncertainty", marker: { size: 13, symbol: "star" } }
      ], {
        title: "Uncertainty-guided sampling with a GP posterior",
        xaxis: { title: "input x" },
        yaxis: { title: "y" },
        legend: { orientation: "h", y: -0.22 }
      });
      if (summary) summary.innerHTML = "The suggested next input is x ≈ <strong>" + nextX.toFixed(2) + "</strong>, where posterior standard deviation is largest on the grid.";
    }
    nSlider.addEventListener("input", draw);
    ellSlider.addEventListener("input", draw);
    draw();
  };
  // === End Chapter 16 interactives ===


  // === Chapter 17 interactives: PCA, LDA, and SVD ===
  ML2.ch17Rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  ML2.ch17Normal = function (rng) {
    const u1 = Math.max(rng(), 1e-12);
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  ML2.ch17Mean2 = function (pts) {
    const n = pts.length;
    return [pts.reduce((s, p) => s + p[0], 0) / n, pts.reduce((s, p) => s + p[1], 0) / n];
  };

  ML2.ch17Cov2 = function (pts) {
    const m = ML2.ch17Mean2(pts);
    let a = 0, b = 0, c = 0;
    pts.forEach((p) => {
      const x = p[0] - m[0];
      const y = p[1] - m[1];
      a += x * x;
      b += x * y;
      c += y * y;
    });
    const den = Math.max(pts.length - 1, 1);
    return [[a / den, b / den], [b / den, c / den]];
  };

  ML2.ch17Eigen2 = function (S) {
    const a = S[0][0], b = S[0][1], c = S[1][1];
    const tr = a + c;
    const disc = Math.sqrt(Math.max((a - c) * (a - c) + 4 * b * b, 0));
    const l1 = 0.5 * (tr + disc);
    const l2 = 0.5 * (tr - disc);
    function vec(lambda) {
      let x, y;
      if (Math.abs(b) > 1e-10) { x = b; y = lambda - a; }
      else if (a >= c) { x = 1; y = 0; }
      else { x = 0; y = 1; }
      const norm = Math.sqrt(x * x + y * y) || 1;
      return [x / norm, y / norm];
    }
    const v1 = vec(l1);
    const v2 = [-v1[1], v1[0]];
    return { values: [l1, l2], vectors: [v1, v2] };
  };

  ML2.ch17LineTrace = function (center, direction, length, name, dash) {
    return {
      x: [center[0] - length * direction[0], center[0] + length * direction[0]],
      y: [center[1] - length * direction[1], center[1] + length * direction[1]],
      mode: "lines",
      type: "scatter",
      name: name,
      line: { width: 4, dash: dash || "solid" }
    };
  };

  ML2.renderCh17PCAGeometry = function (options) {
    const rhoSlider = document.getElementById(options.rhoId);
    const rhoValue = document.getElementById(options.rhoValueId);
    const summary = document.getElementById(options.summaryId);
    if (!rhoSlider) return;
    const rng = ML2.ch17Rng(1701);
    const base = Array.from({ length: 180 }, () => [ML2.ch17Normal(rng), ML2.ch17Normal(rng)]);
    function draw() {
      const rho = parseFloat(rhoSlider.value);
      if (rhoValue) rhoValue.textContent = rho.toFixed(2);
      const pts = base.map((z) => [z[0], rho * z[0] + Math.sqrt(Math.max(1 - rho * rho, 0.001)) * z[1]]);
      const m = ML2.ch17Mean2(pts);
      const S = ML2.ch17Cov2(pts);
      const eig = ML2.ch17Eigen2(S);
      const x = pts.map((p) => p[0]);
      const y = pts.map((p) => p[1]);
      const l1 = Math.max(eig.values[0], 0);
      const l2 = Math.max(eig.values[1], 0);
      const tracePts = { x: x, y: y, mode: "markers", type: "scatter", name: "centered data", marker: { size: 6, opacity: 0.65 } };
      const pc1 = ML2.ch17LineTrace(m, eig.vectors[0], 2.4 * Math.sqrt(l1), "PC1", "solid");
      const pc2 = ML2.ch17LineTrace(m, eig.vectors[1], 2.4 * Math.sqrt(l2), "PC2", "dash");
      ML2.safePlot(options.plotId, [tracePts, pc1, pc2], {
        title: "PCA directions are covariance eigenvectors",
        xaxis: { title: "feature 1", range: [-3.8, 3.8], zeroline: true },
        yaxis: { title: "feature 2", range: [-3.8, 3.8], zeroline: true, scaleanchor: "x", scaleratio: 1 },
        legend: { orientation: "h", y: -0.16 }
      });
      const cev = l1 / Math.max(l1 + l2, 1e-12);
      if (summary) summary.innerHTML = "The first component explains about <strong>" + (100 * cev).toFixed(1) + "%</strong> of the sample variance. Changing correlation rotates and stretches the covariance ellipse.";
    }
    rhoSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh17ExplainedVariance = function (options) {
    const decaySlider = document.getElementById(options.decayId);
    const decayValue = document.getElementById(options.decayValueId);
    const kSlider = document.getElementById(options.kId);
    const kValue = document.getElementById(options.kValueId);
    const summary = document.getElementById(options.summaryId);
    if (!decaySlider || !kSlider) return;
    function draw() {
      const decay = parseFloat(decaySlider.value);
      const k = parseInt(kSlider.value, 10);
      if (decayValue) decayValue.textContent = decay.toFixed(2);
      if (kValue) kValue.textContent = String(k);
      const d = 12;
      const comps = Array.from({ length: d }, (_, i) => i + 1);
      const eig = comps.map((j) => Math.pow(decay, j - 1) + 0.035);
      const total = eig.reduce((a, b) => a + b, 0);
      const evr = eig.map((v) => v / total);
      let run = 0;
      const cev = evr.map((v) => { run += v; return run; });
      const barColors = comps.map((j) => j <= k ? 1 : 0.35);
      ML2.safePlot(options.plotId, [
        { x: comps, y: evr.map((v) => 100 * v), type: "bar", name: "individual EVR (%)", marker: { opacity: barColors } },
        { x: comps, y: cev.map((v) => 100 * v), mode: "lines+markers", type: "scatter", name: "cumulative EVR (%)", yaxis: "y2" }
      ], {
        title: "Explained variance by principal components",
        xaxis: { title: "component" },
        yaxis: { title: "individual explained variance (%)" },
        yaxis2: { title: "cumulative (%)", overlaying: "y", side: "right", range: [0, 105] },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "Using k = <strong>" + k + "</strong> components keeps <strong>" + (100 * cev[k - 1]).toFixed(1) + "%</strong> of total variance for this spectrum.";
    }
    decaySlider.addEventListener("input", draw);
    kSlider.addEventListener("input", draw);
    draw();
  };

  ML2.ch17Outer = function (a, b, scale) {
    return a.map((ai) => b.map((bj) => scale * ai * bj));
  };

  ML2.ch17AddMatrices = function (mats) {
    const n = mats[0].length, d = mats[0][0].length;
    const out = Array.from({ length: n }, () => Array(d).fill(0));
    mats.forEach((M) => {
      for (let i = 0; i < n; i++) for (let j = 0; j < d; j++) out[i][j] += M[i][j];
    });
    return out;
  };

  ML2.renderCh17SVDApprox = function (options) {
    const rankSlider = document.getElementById(options.rankId);
    const rankValue = document.getElementById(options.rankValueId);
    const summary = document.getElementById(options.summaryId);
    if (!rankSlider) return;
    const n = 34;
    const grid = Array.from({ length: n }, (_, i) => i / (n - 1));
    const left = [
      grid.map((t) => Math.sin(Math.PI * t)),
      grid.map((t) => Math.cos(2 * Math.PI * t)),
      grid.map((t) => Math.sin(3 * Math.PI * t)),
      grid.map((t) => Math.cos(4 * Math.PI * t)),
      grid.map((t) => Math.sin(5 * Math.PI * t)),
      grid.map((t) => Math.cos(6 * Math.PI * t))
    ];
    const right = [
      grid.map((t) => Math.cos(Math.PI * t)),
      grid.map((t) => Math.sin(2 * Math.PI * t)),
      grid.map((t) => Math.cos(3 * Math.PI * t)),
      grid.map((t) => Math.sin(4 * Math.PI * t)),
      grid.map((t) => Math.cos(5 * Math.PI * t)),
      grid.map((t) => Math.sin(6 * Math.PI * t))
    ];
    const sigma = [9.0, 5.2, 3.0, 1.7, 0.9, 0.45];
    const terms = sigma.map((s, i) => ML2.ch17Outer(left[i], right[i], s));
    const totalEnergy = sigma.reduce((s, v) => s + v * v, 0);
    function draw() {
      const k = parseInt(rankSlider.value, 10);
      if (rankValue) rankValue.textContent = String(k);
      const M = ML2.ch17AddMatrices(terms.slice(0, k));
      const captured = sigma.slice(0, k).reduce((s, v) => s + v * v, 0) / totalEnergy;
      ML2.safePlot(options.plotId, [
        { z: M, type: "heatmap", colorbar: { title: "value", len: 0.75 }, name: "rank-k reconstruction", xaxis: "x", yaxis: "y" },
        { x: sigma.map((_, i) => i + 1), y: sigma, type: "bar", name: "singular values", xaxis: "x2", yaxis: "y2", marker: { opacity: sigma.map((_, i) => i < k ? 1 : 0.35) } }
      ], {
        title: "Rank-k reconstruction and singular values",
        xaxis: { domain: [0.0, 0.54], title: "column" },
        yaxis: { domain: [0.0, 1.0], title: "row", autorange: "reversed" },
        xaxis2: { domain: [0.66, 1.0], title: "component" },
        yaxis2: { domain: [0.0, 1.0], title: "singular value" },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "The rank-" + k + " approximation captures about <strong>" + (100 * captured).toFixed(1) + "%</strong> of the squared singular-value energy.";
    }
    rankSlider.addEventListener("input", draw);
    draw();
  };

  ML2.ch17ClassData = function (sep, noise) {
    const rng = ML2.ch17Rng(1776);
    const pts0 = [], pts1 = [];
    for (let i = 0; i < 100; i++) {
      const z1 = ML2.ch17Normal(rng), z2 = ML2.ch17Normal(rng);
      pts0.push([-sep / 2 + 0.35 * z1, noise * z2 + 0.15 * z1]);
    }
    for (let i = 0; i < 100; i++) {
      const z1 = ML2.ch17Normal(rng), z2 = ML2.ch17Normal(rng);
      pts1.push([ sep / 2 + 0.35 * z1, noise * z2 + 0.15 * z1]);
    }
    return { pts0: pts0, pts1: pts1 };
  };

  ML2.ch17Inv2Mul = function (S, v) {
    const a = S[0][0], b = S[0][1], c = S[1][0], d = S[1][1];
    const det = a * d - b * c;
    const den = Math.abs(det) < 1e-8 ? (det >= 0 ? 1e-8 : -1e-8) : det;
    return [(d * v[0] - b * v[1]) / den, (-c * v[0] + a * v[1]) / den];
  };

  ML2.ch17Norm2 = function (v) {
    const n = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1;
    return [v[0] / n, v[1] / n];
  };

  ML2.renderCh17PCAvsLDA = function (options) {
    const sepSlider = document.getElementById(options.separationId);
    const sepValue = document.getElementById(options.separationValueId);
    const noiseSlider = document.getElementById(options.noiseId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const summary = document.getElementById(options.summaryId);
    if (!sepSlider || !noiseSlider) return;
    function draw() {
      const sep = parseFloat(sepSlider.value);
      const noise = parseFloat(noiseSlider.value);
      if (sepValue) sepValue.textContent = sep.toFixed(2);
      if (noiseValue) noiseValue.textContent = noise.toFixed(2);
      const data = ML2.ch17ClassData(sep, noise);
      const all = data.pts0.concat(data.pts1);
      const overall = ML2.ch17Mean2(all);
      const eig = ML2.ch17Eigen2(ML2.ch17Cov2(all));
      const pca = eig.vectors[0];
      const m0 = ML2.ch17Mean2(data.pts0), m1 = ML2.ch17Mean2(data.pts1);
      const S0 = ML2.ch17Cov2(data.pts0), S1 = ML2.ch17Cov2(data.pts1);
      const Sw = [[S0[0][0] + S1[0][0], S0[0][1] + S1[0][1]], [S0[1][0] + S1[1][0], S0[1][1] + S1[1][1]]];
      const diff = [m1[0] - m0[0], m1[1] - m0[1]];
      const lda = ML2.ch17Norm2(ML2.ch17Inv2Mul(Sw, diff));
      const dot = Math.min(1, Math.max(-1, Math.abs(pca[0] * lda[0] + pca[1] * lda[1])));
      const angle = Math.acos(dot) * 180 / Math.PI;
      ML2.safePlot(options.plotId, [
        { x: data.pts0.map((p) => p[0]), y: data.pts0.map((p) => p[1]), mode: "markers", type: "scatter", name: "class 0", marker: { size: 6, opacity: 0.65 } },
        { x: data.pts1.map((p) => p[0]), y: data.pts1.map((p) => p[1]), mode: "markers", type: "scatter", name: "class 1", marker: { size: 6, opacity: 0.65 } },
        ML2.ch17LineTrace(overall, pca, 3.4, "PCA direction", "dash"),
        ML2.ch17LineTrace(overall, lda, 3.4, "LDA direction", "solid")
      ], {
        title: "PCA follows total variance; LDA follows class separation",
        xaxis: { title: "feature 1", range: [-3.2, 3.2], zeroline: true },
        yaxis: { title: "feature 2", range: [-5.0, 5.0], zeroline: true },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "The PCA and LDA directions differ by about <strong>" + angle.toFixed(1) + "°</strong>. Larger vertical noise makes PCA chase variation that may not help classification.";
    }
    sepSlider.addEventListener("input", draw);
    noiseSlider.addEventListener("input", draw);
    draw();
  };
  // === End Chapter 17 interactives ===




  // === Chapter 18 interactives: PPCA, Factor Analysis, and ICA ===
  ML2.ch18Rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  ML2.ch18Normal = function (rng) {
    const u1 = Math.max(rng(), 1e-12);
    const u2 = Math.max(rng(), 1e-12);
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  ML2.ch18Laplace = function (rng) {
    const u = rng() - 0.5;
    return -Math.sign(u || 1e-12) * Math.log(1 - 2 * Math.abs(u));
  };

  ML2.ch18ArrowTrace = function (start, end, name) {
    return {
      x: [start[0], end[0]],
      y: [start[1], end[1]],
      mode: "lines+markers",
      type: "scatter",
      name: name,
      marker: { size: [1, 8] },
      line: { width: 4 }
    };
  };

  ML2.renderCh18LatentPPCA = function (options) {
    const signalSlider = document.getElementById(options.signalId);
    const signalValue = document.getElementById(options.signalValueId);
    const noiseSlider = document.getElementById(options.noiseId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const summary = document.getElementById(options.summaryId);
    if (!signalSlider || !noiseSlider) return;

    function draw() {
      const signal = parseFloat(signalSlider.value);
      const sigma = parseFloat(noiseSlider.value);
      if (signalValue) signalValue.textContent = signal.toFixed(2);
      if (noiseValue) noiseValue.textContent = sigma.toFixed(2);
      const rng = ML2.ch18Rng(1801);
      const theta = Math.PI / 5;
      const w = [signal * Math.cos(theta), signal * Math.sin(theta)];
      const xs = [], ys = [], zs = [];
      for (let i = 0; i < 260; i++) {
        const z = ML2.ch18Normal(rng);
        const e1 = sigma * ML2.ch18Normal(rng);
        const e2 = sigma * ML2.ch18Normal(rng);
        xs.push(w[0] * z + e1);
        ys.push(w[1] * z + e2);
        zs.push(z);
      }
      const signalVar = signal * signal;
      const totalVar = signalVar + 2 * sigma * sigma;
      const explained = signalVar / totalVar;
      ML2.safePlot(options.plotId, [
        { x: xs, y: ys, mode: "markers", type: "scatter", name: "observed x", marker: { size: 6, opacity: 0.65 } },
        ML2.ch18ArrowTrace([0, 0], [w[0], w[1]], "loading vector W"),
        { x: [-3 * w[0], 3 * w[0]], y: [-3 * w[1], 3 * w[1]], mode: "lines", type: "scatter", name: "latent subspace", line: { dash: "dash" } }
      ], {
        title: "PPCA: x = μ + Wz + ε",
        xaxis: { title: "observed coordinate 1", range: [-5, 5], zeroline: true },
        yaxis: { title: "observed coordinate 2", range: [-4, 4], scaleanchor: "x", scaleratio: 1, zeroline: true },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "Approximate structured-variance fraction: <strong>" + (100 * explained).toFixed(1) + "%</strong>. Larger isotropic noise thickens the cloud around the latent line.";
    }
    signalSlider.addEventListener("input", draw);
    noiseSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh18PPCAShrinkage = function (options) {
    const noiseSlider = document.getElementById(options.noiseId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const summary = document.getElementById(options.summaryId);
    if (!noiseSlider) return;

    function draw() {
      const sigma = parseFloat(noiseSlider.value);
      if (noiseValue) noiseValue.textContent = sigma.toFixed(2);
      const rng = ML2.ch18Rng(1802);
      const theta = Math.PI / 4.8;
      const w = [2.0 * Math.cos(theta), 2.0 * Math.sin(theta)];
      const wtW = w[0] * w[0] + w[1] * w[1];
      const shrink = wtW / (wtW + sigma * sigma);
      const xs = [], ys = [], xh = [], yh = [];
      for (let i = 0; i < 90; i++) {
        const z = ML2.ch18Normal(rng);
        const x = w[0] * z + 0.75 * ML2.ch18Normal(rng);
        const y = w[1] * z + 0.75 * ML2.ch18Normal(rng);
        const scoreMean = (w[0] * x + w[1] * y) / (wtW + sigma * sigma);
        xs.push(x);
        ys.push(y);
        xh.push(w[0] * scoreMean);
        yh.push(w[1] * scoreMean);
      }
      ML2.safePlot(options.plotId, [
        { x: xs, y: ys, mode: "markers", type: "scatter", name: "observed x", marker: { size: 7, opacity: 0.55 } },
        { x: xh, y: yh, mode: "markers", type: "scatter", name: "posterior mean reconstruction", marker: { size: 7, symbol: "x" } },
        { x: [-3 * w[0], 3 * w[0]], y: [-3 * w[1], 3 * w[1]], mode: "lines", type: "scatter", name: "principal subspace", line: { dash: "dash" } }
      ], {
        title: "PPCA posterior mean reconstruction shrinks toward μ",
        xaxis: { title: "coordinate 1", range: [-6, 6], zeroline: true },
        yaxis: { title: "coordinate 2", range: [-5, 5], scaleanchor: "x", scaleratio: 1, zeroline: true },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "The latent-score shrinkage factor is approximately <strong>" + shrink.toFixed(3) + "</strong>. Large σ means the model trusts each noisy observation less.";
    }
    noiseSlider.addEventListener("input", draw);
    draw();
  };

  ML2.ch18MatrixMultiply = function (A, B) {
    const m = A.length, n = B[0].length, p = B.length;
    const C = Array.from({ length: m }, () => Array(n).fill(0));
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        let s = 0;
        for (let r = 0; r < p; r++) s += A[i][r] * B[r][j];
        C[i][j] = s;
      }
    }
    return C;
  };

  ML2.ch18Transpose = function (A) {
    return A[0].map((_, j) => A.map((row) => row[j]));
  };

  ML2.renderCh18FactorCovariance = function (options) {
    const factorSlider = document.getElementById(options.factorId);
    const factorValue = document.getElementById(options.factorValueId);
    const uniqueSlider = document.getElementById(options.uniqueId);
    const uniqueValue = document.getElementById(options.uniqueValueId);
    const summary = document.getElementById(options.summaryId);
    if (!factorSlider || !uniqueSlider) return;

    function draw() {
      const a = parseFloat(factorSlider.value);
      const u = parseFloat(uniqueSlider.value);
      if (factorValue) factorValue.textContent = a.toFixed(2);
      if (uniqueValue) uniqueValue.textContent = u.toFixed(2);
      const base = [
        [1.4, 0.1], [1.2, 0.3], [0.8, 0.7],
        [0.1, 1.5], [0.3, 1.2], [-0.4, 0.9]
      ];
      const Lambda = base.map((row) => row.map((v) => a * v));
      const common = ML2.ch18MatrixMultiply(Lambda, ML2.ch18Transpose(Lambda));
      const psiBase = [0.25, 0.35, 0.55, 0.25, 0.40, 0.75];
      const cov = common.map((row, i) => row.map((v, j) => v + (i === j ? u * psiBase[i] : 0)));
      const communality = common.map((row, i) => row[i]);
      const uniqueness = psiBase.map((v) => u * v);
      const labels = ["x1", "x2", "x3", "x4", "x5", "x6"];
      const commonTotal = communality.reduce((s, v) => s + v, 0);
      const uniqueTotal = uniqueness.reduce((s, v) => s + v, 0);
      ML2.safePlot(options.plotId, [
        { z: cov, x: labels, y: labels, type: "heatmap", name: "covariance", colorbar: { title: "cov", len: 0.75 }, xaxis: "x", yaxis: "y" },
        { x: labels, y: communality, type: "bar", name: "communality", xaxis: "x2", yaxis: "y2" },
        { x: labels, y: uniqueness, type: "bar", name: "uniqueness", xaxis: "x2", yaxis: "y2" }
      ], {
        title: "Factor analysis covariance: ΛΛᵀ + Ψ",
        xaxis: { domain: [0.0, 0.52], title: "variable" },
        yaxis: { domain: [0.0, 1.0], title: "variable", autorange: "reversed" },
        xaxis2: { domain: [0.64, 1.0], title: "variable" },
        yaxis2: { domain: [0.0, 1.0], title: "variance part" },
        barmode: "stack",
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "Shared-factor variance is <strong>" + commonTotal.toFixed(2) + "</strong>; uniqueness variance is <strong>" + uniqueTotal.toFixed(2) + "</strong>. Off-diagonal covariance is produced only by common factors.";
    }
    factorSlider.addEventListener("input", draw);
    uniqueSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh18ICAMixing = function (options) {
    const angleSlider = document.getElementById(options.angleId);
    const angleValue = document.getElementById(options.angleValueId);
    const shapeSlider = document.getElementById(options.shapeId);
    const shapeValue = document.getElementById(options.shapeValueId);
    const summary = document.getElementById(options.summaryId);
    if (!angleSlider || !shapeSlider) return;

    function draw() {
      const angle = parseFloat(angleSlider.value);
      const shape = parseFloat(shapeSlider.value);
      if (angleValue) angleValue.textContent = angle.toFixed(0);
      if (shapeValue) shapeValue.textContent = shape.toFixed(2);
      const rng = ML2.ch18Rng(1804);
      const s1 = [], s2 = [], x1 = [], x2 = [];
      const rad = angle * Math.PI / 180;
      const c = Math.cos(rad), s = Math.sin(rad);
      const shear = 0.55;
      for (let i = 0; i < 420; i++) {
        const u = 2 * rng() - 1;
        const v = ML2.ch18Laplace(rng) / Math.SQRT2;
        const a = Math.sign(u) * Math.pow(Math.abs(u), 1 / Math.max(shape, 0.05));
        const b = v / Math.sqrt(1 + 0.3 * shape);
        const m1 = c * a - s * b + shear * b;
        const m2 = s * a + c * b;
        s1.push(a); s2.push(b); x1.push(m1); x2.push(m2);
      }
      ML2.safePlot(options.plotId, [
        { x: x1, y: x2, mode: "markers", type: "scatter", name: "mixed observations x", marker: { size: 5, opacity: 0.55 }, xaxis: "x", yaxis: "y" },
        { x: s1, y: s2, mode: "markers", type: "scatter", name: "independent sources s", marker: { size: 5, opacity: 0.55 }, xaxis: "x2", yaxis: "y2" }
      ], {
        title: "ICA separates independent non-Gaussian sources from mixtures",
        xaxis: { domain: [0.0, 0.46], title: "mixed coordinate 1", range: [-3.2, 3.2], zeroline: true },
        yaxis: { domain: [0.0, 1.0], title: "mixed coordinate 2", range: [-3.2, 3.2], scaleanchor: "x", scaleratio: 1, zeroline: true },
        xaxis2: { domain: [0.56, 1.0], title: "source 1", range: [-3.2, 3.2], zeroline: true },
        yaxis2: { domain: [0.0, 1.0], title: "source 2", range: [-3.2, 3.2], scaleanchor: "x2", scaleratio: 1, zeroline: true },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "ICA uses non-Gaussianity and independence, not just variance. The source coordinates are identifiable only up to sign, scale, and permutation.";
    }
    angleSlider.addEventListener("input", draw);
    shapeSlider.addEventListener("input", draw);
    draw();
  };
  // === End Chapter 18 interactives ===



  // === Chapter 19 interactives ===
  ML2.ch19Rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  ML2.ch19Normal = function (rng) {
    const u1 = Math.max(rng(), 1e-12);
    const u2 = Math.max(rng(), 1e-12);
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  ML2.ch19PairwiseSquared = function (X) {
    const n = X.length;
    const D2 = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let s = 0;
        for (let a = 0; a < X[i].length; a++) {
          const d = X[i][a] - X[j][a];
          s += d * d;
        }
        D2[i][j] = s;
        D2[j][i] = s;
      }
    }
    return D2;
  };

  ML2.ch19RbfFromD2 = function (D2, gamma) {
    return D2.map((row) => row.map((d) => Math.exp(-gamma * Math.max(d, 0))));
  };

  ML2.ch19CenterMatrix = function (K) {
    const n = K.length;
    const rowMeans = Array(n).fill(0);
    const colMeans = Array(n).fill(0);
    let total = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        rowMeans[i] += K[i][j];
        colMeans[j] += K[i][j];
        total += K[i][j];
      }
    }
    for (let i = 0; i < n; i++) rowMeans[i] /= n;
    for (let j = 0; j < n; j++) colMeans[j] /= n;
    total /= (n * n);
    const C = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) C[i][j] = K[i][j] - rowMeans[i] - colMeans[j] + total;
    }
    return C;
  };

  ML2.ch19MatVec = function (A, v) {
    const n = A.length;
    const out = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = 0; j < n; j++) s += A[i][j] * v[j];
      out[i] = s;
    }
    return out;
  };

  ML2.ch19Dot = function (a, b) {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  };

  ML2.ch19Normalize = function (v) {
    const norm = Math.sqrt(Math.max(ML2.ch19Dot(v, v), 1e-24));
    return v.map((x) => x / norm);
  };

  ML2.ch19TopEigenSym = function (A, num, seed) {
    const n = A.length;
    const B = A.map((row) => row.slice());
    const rng = ML2.ch19Rng(seed || 1901);
    const values = [];
    const vectors = [];
    for (let c = 0; c < num; c++) {
      let v = Array.from({ length: n }, () => rng() - 0.5);
      for (const old of vectors) {
        const proj = ML2.ch19Dot(v, old);
        v = v.map((x, i) => x - proj * old[i]);
      }
      v = ML2.ch19Normalize(v);
      for (let it = 0; it < 90; it++) {
        let w = ML2.ch19MatVec(B, v);
        for (const old of vectors) {
          const proj = ML2.ch19Dot(w, old);
          w = w.map((x, i) => x - proj * old[i]);
        }
        v = ML2.ch19Normalize(w);
      }
      const Av = ML2.ch19MatVec(B, v);
      let lambda = ML2.ch19Dot(v, Av);
      if (!Number.isFinite(lambda)) lambda = 0;
      values.push(lambda);
      vectors.push(v.slice());
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) B[i][j] -= lambda * v[i] * v[j];
      }
    }
    return { values: values, vectors: vectors };
  };

  ML2.ch19KPCA = function (X, gamma, comps) {
    const D2 = ML2.ch19PairwiseSquared(X);
    const K = ML2.ch19RbfFromD2(D2, gamma);
    const Kc = ML2.ch19CenterMatrix(K);
    const eig = ML2.ch19TopEigenSym(Kc, comps, 1919);
    const coords = X.map((_, i) => {
      const row = [];
      for (let c = 0; c < comps; c++) row.push(eig.vectors[c][i] * Math.sqrt(Math.max(eig.values[c], 0)));
      return row;
    });
    return { coords: coords, values: eig.values };
  };

  ML2.renderCh19KernelCentering = function (options) {
    const ellSlider = document.getElementById(options.ellId);
    const ellValue = document.getElementById(options.ellValueId);
    const summary = document.getElementById(options.summaryId);
    if (!ellSlider) return;
    const X = [];
    for (let i = 0; i < 42; i++) {
      const t = -1.2 + 2.4 * i / 41;
      X.push([t, 0.35 * Math.sin(3 * t)]);
    }
    const D2 = ML2.ch19PairwiseSquared(X);
    function draw() {
      const ell = parseFloat(ellSlider.value);
      if (ellValue) ellValue.textContent = ell.toFixed(2);
      const gamma = 1 / (2 * ell * ell);
      const K = ML2.ch19RbfFromD2(D2, gamma);
      const Kc = ML2.ch19CenterMatrix(K);
      const rawRowMean = K.map((r) => r.reduce((s, v) => s + v, 0) / r.length);
      const centeredRowMean = Kc.map((r) => r.reduce((s, v) => s + v, 0) / r.length);
      const maxCentered = Math.max.apply(null, centeredRowMean.map((v) => Math.abs(v)));
      ML2.safePlot(options.plotId, [
        { z: K, type: "heatmap", colorbar: { title: "K", len: 0.65 }, name: "raw K", xaxis: "x", yaxis: "y" },
        { z: Kc, type: "heatmap", colorbar: { title: "HKH", len: 0.65, x: 1.0 }, name: "centered K", xaxis: "x2", yaxis: "y2" }
      ], {
        title: "Raw RBF Gram matrix versus centered Gram matrix",
        xaxis: { domain: [0.0, 0.46], title: "index j" },
        yaxis: { domain: [0, 1], title: "index i", autorange: "reversed" },
        xaxis2: { domain: [0.56, 1.0], title: "index j" },
        yaxis2: { domain: [0, 1], title: "index i", autorange: "reversed" }
      });
      if (summary) summary.innerHTML = "Raw row means range from <strong>" + Math.min.apply(null, rawRowMean).toFixed(3) + "</strong> to <strong>" + Math.max.apply(null, rawRowMean).toFixed(3) + "</strong>. After centering, the largest absolute row mean is about <strong>" + maxCentered.toExponential(2) + "</strong>.";
    }
    ellSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh19KPCAConcentric = function (options) {
    const gammaSlider = document.getElementById(options.gammaId);
    const gammaValue = document.getElementById(options.gammaValueId);
    const noiseSlider = document.getElementById(options.noiseId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const summary = document.getElementById(options.summaryId);
    if (!gammaSlider || !noiseSlider) return;
    function makeData(noise) {
      const rng = ML2.ch19Rng(1902);
      const X = [], y = [];
      const nEach = 44;
      for (let group = 0; group < 2; group++) {
        const radius = group === 0 ? 0.7 : 1.55;
        for (let i = 0; i < nEach; i++) {
          const a = 2 * Math.PI * (i / nEach) + 0.08 * ML2.ch19Normal(rng);
          const r = radius + noise * ML2.ch19Normal(rng);
          X.push([r * Math.cos(a), r * Math.sin(a)]);
          y.push(group);
        }
      }
      return { X: X, y: y };
    }
    function draw() {
      const gamma = parseFloat(gammaSlider.value);
      const noise = parseFloat(noiseSlider.value);
      if (gammaValue) gammaValue.textContent = gamma.toFixed(2);
      if (noiseValue) noiseValue.textContent = noise.toFixed(2);
      const data = makeData(noise);
      const kpca = ML2.ch19KPCA(data.X, gamma, 2);
      const x0 = data.X.map((p) => p[0]), x1 = data.X.map((p) => p[1]);
      const z0 = kpca.coords.map((p) => p[0]), z1 = kpca.coords.map((p) => p[1]);
      ML2.safePlot(options.plotId, [
        { x: x0, y: x1, mode: "markers", type: "scatter", name: "original data", marker: { size: 7, color: data.y, colorscale: "Viridis", showscale: false }, xaxis: "x", yaxis: "y" },
        { x: z0, y: z1, mode: "markers", type: "scatter", name: "kernel PCA", marker: { size: 7, color: data.y, colorscale: "Viridis", showscale: false }, xaxis: "x2", yaxis: "y2" }
      ], {
        title: "RBF kernel PCA on concentric circles",
        xaxis: { domain: [0.0, 0.46], title: "x1", scaleanchor: "y", scaleratio: 1, zeroline: true },
        yaxis: { domain: [0.0, 1.0], title: "x2", zeroline: true },
        xaxis2: { domain: [0.56, 1.0], title: "kernel PC 1", zeroline: true },
        yaxis2: { domain: [0.0, 1.0], title: "kernel PC 2", scaleanchor: "x2", scaleratio: 1, zeroline: true },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = "Top centered-kernel eigenvalues: <strong>" + kpca.values.slice(0, 2).map((v) => Math.max(v, 0).toFixed(2)).join(", ") + "</strong>. Very small or very large γ can make the embedding less informative.";
    }
    gammaSlider.addEventListener("input", draw);
    noiseSlider.addEventListener("input", draw);
    draw();
  };

  ML2.ch19PCAFromGram = function (X) {
    const n = X.length, d = X[0].length;
    const means = Array(d).fill(0);
    for (const row of X) for (let j = 0; j < d; j++) means[j] += row[j] / n;
    const Xc = X.map((row) => row.map((v, j) => v - means[j]));
    const G = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = i; j < n; j++) {
        let s = 0;
        for (let a = 0; a < d; a++) s += Xc[i][a] * Xc[j][a];
        G[i][j] = s; G[j][i] = s;
      }
    }
    const eig = ML2.ch19TopEigenSym(G, 2, 1951);
    return X.map((_, i) => [eig.vectors[0][i] * Math.sqrt(Math.max(eig.values[0], 0)), eig.vectors[1][i] * Math.sqrt(Math.max(eig.values[1], 0))]);
  };

  ML2.ch19ShortestPaths = function (D, k) {
    const n = D.length;
    const G = Array.from({ length: n }, () => Array(n).fill(Infinity));
    for (let i = 0; i < n; i++) G[i][i] = 0;
    for (let i = 0; i < n; i++) {
      const order = Array.from({ length: n }, (_, j) => j).filter((j) => j !== i).sort((a, b) => D[i][a] - D[i][b]);
      for (let r = 0; r < Math.min(k, order.length); r++) {
        const j = order[r];
        G[i][j] = D[i][j];
        G[j][i] = D[i][j];
      }
    }
    for (let m = 0; m < n; m++) {
      for (let i = 0; i < n; i++) {
        const Gim = G[i][m];
        if (!Number.isFinite(Gim)) continue;
        for (let j = 0; j < n; j++) {
          const alt = Gim + G[m][j];
          if (alt < G[i][j]) G[i][j] = alt;
        }
      }
    }
    return G;
  };

  ML2.ch19ClassicalMDS = function (D) {
    const n = D.length;
    let maxFinite = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (Number.isFinite(D[i][j])) maxFinite = Math.max(maxFinite, D[i][j]);
    const D2 = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D2[i][j] = Math.pow(Number.isFinite(D[i][j]) ? D[i][j] : 2 * maxFinite, 2);
    const rowMeans = D2.map((r) => r.reduce((s, v) => s + v, 0) / n);
    const colMeans = Array(n).fill(0);
    let total = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { colMeans[j] += D2[i][j] / n; total += D2[i][j] / (n * n); }
    const B = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) B[i][j] = -0.5 * (D2[i][j] - rowMeans[i] - colMeans[j] + total);
    const eig = ML2.ch19TopEigenSym(B, 2, 1977);
    return { coords: Array.from({ length: n }, (_, i) => [eig.vectors[0][i] * Math.sqrt(Math.max(eig.values[0], 0)), eig.vectors[1][i] * Math.sqrt(Math.max(eig.values[1], 0))]), values: eig.values };
  };

  ML2.renderCh19SwissRollIsomap = function (options) {
    const kSlider = document.getElementById(options.kId);
    const kValue = document.getElementById(options.kValueId);
    const summary = document.getElementById(options.summaryId);
    if (!kSlider) return;
    const rng = ML2.ch19Rng(1903);
    const X = [], color = [];
    const n = 90;
    for (let i = 0; i < n; i++) {
      const t = 1.55 * Math.PI * (1 + 2 * rng());
      const h = 2.2 * (rng() - 0.5);
      X.push([t * Math.cos(t), h, t * Math.sin(t)]);
      color.push(t);
    }
    const D2 = ML2.ch19PairwiseSquared(X);
    const D = D2.map((r) => r.map((v) => Math.sqrt(v)));
    const pcaCoords = ML2.ch19PCAFromGram(X);
    function draw() {
      const k = parseInt(kSlider.value, 10);
      if (kValue) kValue.textContent = String(k);
      const sp = ML2.ch19ShortestPaths(D, k);
      let disconnected = 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!Number.isFinite(sp[i][j])) disconnected++;
      const mds = ML2.ch19ClassicalMDS(sp).coords;
      ML2.safePlot(options.plotId, [
        { x: pcaCoords.map((p) => p[0]), y: pcaCoords.map((p) => p[1]), mode: "markers", type: "scatter", name: "PCA", marker: { size: 7, color: color, colorscale: "Viridis", colorbar: { title: "roll t", len: 0.65 }, showscale: false }, xaxis: "x", yaxis: "y" },
        { x: mds.map((p) => p[0]), y: mds.map((p) => p[1]), mode: "markers", type: "scatter", name: "ISOMAP-style", marker: { size: 7, color: color, colorscale: "Viridis", colorbar: { title: "roll t", len: 0.65 }, showscale: true }, xaxis: "x2", yaxis: "y2" }
      ], {
        title: "Swiss roll: linear PCA versus graph-geodesic MDS",
        xaxis: { domain: [0.0, 0.46], title: "PCA 1", zeroline: true },
        yaxis: { domain: [0.0, 1.0], title: "PCA 2", zeroline: true },
        xaxis2: { domain: [0.56, 1.0], title: "Isomap 1", zeroline: true },
        yaxis2: { domain: [0.0, 1.0], title: "Isomap 2", zeroline: true },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = disconnected > 0 ? "The neighborhood graph is partly disconnected. Increase k to make geodesic distances finite." : "The graph is connected. ISOMAP replaces ambient Euclidean distances with shortest-path distances before applying MDS.";
    }
    kSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh19MethodMap = function (options) {
    const select = document.getElementById(options.focusId);
    const summary = document.getElementById(options.summaryId);
    if (!select) return;
    const methods = [
      { name: "PCA", x: 0.10, y: 0.85, group: "linear", note: "global linear variance" },
      { name: "MDS", x: 0.35, y: 0.78, group: "linear", note: "global distances" },
      { name: "Kernel PCA", x: 0.52, y: 0.70, group: "kernel", note: "feature-space variance" },
      { name: "Spectral embedding", x: 0.58, y: 0.55, group: "kernel", note: "graph eigenvectors" },
      { name: "ISOMAP", x: 0.68, y: 0.72, group: "geodesic", note: "graph geodesic distances" },
      { name: "LLE", x: 0.72, y: 0.42, group: "geodesic", note: "local linear reconstruction" },
      { name: "t-SNE", x: 0.88, y: 0.28, group: "local", note: "local probability neighborhoods" },
      { name: "UMAP", x: 0.84, y: 0.38, group: "local", note: "local fuzzy graph" }
    ];
    function draw() {
      const focus = select.value;
      const sizes = methods.map((m) => focus === "all" || m.group === focus ? 18 : 9);
      const opacity = methods.map((m) => focus === "all" || m.group === focus ? 0.95 : 0.25);
      ML2.safePlot(options.plotId, [{
        x: methods.map((m) => m.x),
        y: methods.map((m) => m.y),
        text: methods.map((m) => m.name + "<br>" + m.note),
        mode: "markers+text",
        type: "scatter",
        textposition: "top center",
        marker: { size: sizes, opacity: opacity, line: { width: 1 } },
        name: "methods"
      }], {
        title: "Dimension-reduction methods by geometry preserved",
        xaxis: { title: "More nonlinear / more neighborhood based", range: [0, 1], zeroline: false },
        yaxis: { title: "More global structure preserved", range: [0, 1], zeroline: false }
      });
      const text = {
        all: "All methods create low-dimensional coordinates, but they optimize different notions of preservation.",
        linear: "PCA and classical MDS are stable global spectral baselines. Use them first.",
        kernel: "Kernel and graph spectral methods diagonalize similarity matrices, so kernel choice or graph construction matters.",
        geodesic: "Manifold methods use local neighborhoods to approximate curved geometry; neighborhood size is critical.",
        local: "t-SNE and UMAP emphasize local visualization. Global distances and cluster sizes require caution."
      };
      if (summary) summary.innerHTML = text[focus];
    }
    select.addEventListener("change", draw);
    draw();
  };
  // === End Chapter 19 interactives ===


  // === Chapter 20 interactives: Topological Data Analysis ===
  ML2.ch20Rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  ML2.ch20CirclePoints = function (n, noise, seed) {
    const rng = ML2.ch20Rng(seed || 2020);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = (2 * Math.PI * i) / n;
      const r = 1 + noise * (2 * rng() - 1);
      pts.push([r * Math.cos(t) + 0.5 * noise * (2 * rng() - 1), r * Math.sin(t) + 0.5 * noise * (2 * rng() - 1)]);
    }
    return pts;
  };

  ML2.ch20ClusterPoints = function () {
    const rng = ML2.ch20Rng(2040);
    const pts = [];
    for (let i = 0; i < 15; i++) pts.push([-0.75 + 0.22 * (2 * rng() - 1), 0.05 + 0.22 * (2 * rng() - 1)]);
    for (let i = 0; i < 15; i++) pts.push([0.85 + 0.22 * (2 * rng() - 1), 0.05 + 0.22 * (2 * rng() - 1)]);
    return pts;
  };

  ML2.ch20Distances = function (pts) {
    const n = pts.length;
    const D = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pts[i][0] - pts[j][0];
        const dy = pts[i][1] - pts[j][1];
        const d = Math.sqrt(dx * dx + dy * dy);
        D[i][j] = d;
        D[j][i] = d;
      }
    }
    return D;
  };

  ML2.ch20Components = function (n, edges) {
    const parent = Array.from({ length: n }, (_, i) => i);
    const find = function (a) {
      while (parent[a] !== a) {
        parent[a] = parent[parent[a]];
        a = parent[a];
      }
      return a;
    };
    const unite = function (a, b) {
      const ra = find(a), rb = find(b);
      if (ra !== rb) parent[rb] = ra;
    };
    edges.forEach((e) => unite(e[0], e[1]));
    const roots = Array.from({ length: n }, (_, i) => find(i));
    const unique = [];
    roots.forEach((r) => { if (!unique.includes(r)) unique.push(r); });
    const compIndex = roots.map((r) => unique.indexOf(r));
    return { count: unique.length, labels: compIndex };
  };

  ML2.renderCh20RipsFiltration = function (options) {
    const epsSlider = document.getElementById(options.epsId);
    const noiseSlider = document.getElementById(options.noiseId);
    const epsValue = document.getElementById(options.epsValueId);
    const noiseValue = document.getElementById(options.noiseValueId);
    const summary = document.getElementById(options.summaryId);
    if (!epsSlider || !noiseSlider) return;
    function draw() {
      const eps = parseFloat(epsSlider.value);
      const noise = parseFloat(noiseSlider.value);
      if (epsValue) epsValue.textContent = eps.toFixed(2);
      if (noiseValue) noiseValue.textContent = noise.toFixed(2);
      const pts = ML2.ch20CirclePoints(34, noise, 7339);
      const D = ML2.ch20Distances(pts);
      const edges = [];
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (D[i][j] <= eps) edges.push([i, j]);
      const comp = ML2.ch20Components(pts.length, edges);
      const graphBeta1 = edges.length - pts.length + comp.count;
      const ex = [], ey = [];
      edges.forEach(([i, j]) => { ex.push(pts[i][0], pts[j][0], null); ey.push(pts[i][1], pts[j][1], null); });
      const traces = [
        { x: ex, y: ey, mode: "lines", type: "scatter", name: "Rips edges", line: { width: 1 }, hoverinfo: "skip" },
        { x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), mode: "markers", type: "scatter", name: "points", marker: { size: 9, color: comp.labels, colorscale: "Viridis", showscale: false, line: { width: 1 } } }
      ];
      ML2.safePlot(options.plotId, traces, {
        title: "Vietoris--Rips one-skeleton on a noisy circle",
        xaxis: { title: "x1", range: [-1.45, 1.45], scaleanchor: "y", scaleratio: 1 },
        yaxis: { title: "x2", range: [-1.45, 1.45] },
        showlegend: true
      });
      if (summary) summary.innerHTML = `<strong>Graph summary:</strong> vertices = ${pts.length}, edges = ${edges.length}, β<sub>0</sub> = ${comp.count}, graph cycle rank β<sub>1</sub><sup>graph</sup> = ${graphBeta1}. In the full Rips complex, triangles can fill some graph cycles.`;
    }
    epsSlider.addEventListener("input", draw);
    noiseSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh20SquareHomology = function (options) {
    const slider = document.getElementById(options.thresholdId);
    const value = document.getElementById(options.thresholdValueId);
    const summary = document.getElementById(options.summaryId);
    if (!slider) return;
    const pts = [[0,0],[1,0],[1,1],[0,1]];
    function draw() {
      const t = parseFloat(slider.value);
      if (value) value.textContent = t.toFixed(2);
      const diag = Math.sqrt(2);
      let beta0 = 4, beta1 = 0, phase = "four isolated vertices";
      if (t >= 1 && t < diag) { beta0 = 1; beta1 = 1; phase = "square loop appears"; }
      if (t >= diag) { beta0 = 1; beta1 = 0; phase = "filled simplex kills the loop"; }
      const edgePairs = [];
      const d = (i,j) => Math.hypot(pts[i][0]-pts[j][0], pts[i][1]-pts[j][1]);
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (d(i,j) <= t + 1e-9) edgePairs.push([i,j]);
      const ex = [], ey = [];
      edgePairs.forEach(([i,j]) => { ex.push(pts[i][0], pts[j][0], null); ey.push(pts[i][1], pts[j][1], null); });
      const traces = [];
      if (t >= diag) {
        traces.push({ x: [0,1,1,0], y: [0,0,1,0], mode: "lines", fill: "toself", type: "scatter", name: "filled 2-simplex", opacity: 0.22, hoverinfo: "skip" });
        traces.push({ x: [0,1,0,0], y: [0,1,1,0], mode: "lines", fill: "toself", type: "scatter", name: "filled 2-simplex", opacity: 0.22, hoverinfo: "skip" });
      }
      traces.push({ x: ex, y: ey, mode: "lines", type: "scatter", name: "edges", line: { width: 4 }, hoverinfo: "skip" });
      traces.push({ x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), mode: "markers+text", type: "scatter", name: "vertices", text: ["0","1","2","3"], textposition: "top center", marker: { size: 14 } });
      ML2.safePlot(options.plotId, traces, {
        title: "Four-point Vietoris--Rips complex: exact Betti numbers",
        xaxis: { range: [-0.25, 1.25], scaleanchor: "y", scaleratio: 1, title: "x1" },
        yaxis: { range: [-0.25, 1.25], title: "x2" },
        showlegend: true
      });
      if (summary) summary.innerHTML = `<strong>${phase}.</strong> β<sub>0</sub> = ${beta0}, β<sub>1</sub> = ${beta1}. Thresholds: side length = 1, diagonal length = √2 ≈ ${diag.toFixed(3)}.`;
    }
    slider.addEventListener("input", draw);
    draw();
  };

  ML2.ch20H0Deaths = function (pts) {
    const n = pts.length;
    const D = ML2.ch20Distances(pts);
    const edges = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) edges.push([D[i][j], i, j]);
    edges.sort((a,b) => a[0]-b[0]);
    const parent = Array.from({ length: n }, (_, i) => i);
    const size = Array(n).fill(1);
    const find = function (a) { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
    const deaths = [];
    edges.forEach(([dist, i, j]) => {
      let ri = find(i), rj = find(j);
      if (ri !== rj) {
        if (size[ri] < size[rj]) { const tmp = ri; ri = rj; rj = tmp; }
        parent[rj] = ri;
        size[ri] += size[rj];
        deaths.push(dist);
      }
    });
    return deaths;
  };

  ML2.renderCh20Barcode = function (options) {
    const epsSlider = document.getElementById(options.epsId);
    const epsValue = document.getElementById(options.epsValueId);
    const dataset = document.getElementById(options.datasetId);
    const summary = document.getElementById(options.summaryId);
    if (!epsSlider || !dataset) return;
    function draw() {
      const eps = parseFloat(epsSlider.value);
      if (epsValue) epsValue.textContent = eps.toFixed(2);
      const pts = dataset.value === "circle" ? ML2.ch20CirclePoints(30, 0.06, 910) : ML2.ch20ClusterPoints();
      const deaths = ML2.ch20H0Deaths(pts).sort((a,b) => a-b);
      const maxD = Math.max(2.5, deaths[deaths.length - 1] * 1.15);
      const traces = [];
      deaths.forEach((death, i) => {
        traces.push({ x: [0, death], y: [i, i], mode: "lines", type: "scatter", line: { width: 3 }, showlegend: false, hovertemplate: `death = ${death.toFixed(3)}<extra></extra>` });
      });
      traces.push({ x: [0, maxD], y: [deaths.length, deaths.length], mode: "lines", type: "scatter", name: "infinite component", line: { width: 3, dash: "dash" } });
      traces.push({ x: [eps, eps], y: [-1, deaths.length + 1], mode: "lines", type: "scatter", name: "current ε", line: { width: 2, dash: "dot" } });
      const alive = 1 + deaths.filter((d) => d > eps).length;
      ML2.safePlot(options.plotId, traces, {
        title: "H0 persistence barcode",
        xaxis: { title: "epsilon", range: [0, maxD] },
        yaxis: { title: "component bar", showticklabels: false, range: [-1, deaths.length + 2] },
        showlegend: true
      });
      if (summary) summary.innerHTML = `<strong>At ε = ${eps.toFixed(2)}</strong>, the filtration has ${alive} connected component(s). Finite death times are MST edge lengths.`;
    }
    epsSlider.addEventListener("input", draw);
    dataset.addEventListener("change", draw);
    draw();
  };

  ML2.ch20MapperPoints = function () {
    const pts = [];
    const rng = ML2.ch20Rng(2021);
    const arms = [Math.PI / 2, 7 * Math.PI / 6, -Math.PI / 6];
    arms.forEach((a) => {
      for (let i = 0; i < 36; i++) {
        const r = 0.05 + 0.95 * i / 35;
        pts.push([r * Math.cos(a) + 0.035 * (2 * rng() - 1), r * Math.sin(a) + 0.035 * (2 * rng() - 1)]);
      }
    });
    return pts;
  };

  ML2.renderCh20Mapper = function (options) {
    const intervalsSlider = document.getElementById(options.intervalsId);
    const intervalsValue = document.getElementById(options.intervalsValueId);
    const overlapSlider = document.getElementById(options.overlapId);
    const overlapValue = document.getElementById(options.overlapValueId);
    const summary = document.getElementById(options.summaryId);
    if (!intervalsSlider || !overlapSlider) return;
    const pts = ML2.ch20MapperPoints();
    const f = pts.map((p) => p[0]);
    const dist = function (i,j) { return Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); };
    function draw() {
      const m = parseInt(intervalsSlider.value, 10);
      const overlap = parseInt(overlapSlider.value, 10) / 100;
      if (intervalsValue) intervalsValue.textContent = String(m);
      if (overlapValue) overlapValue.textContent = Math.round(100 * overlap) + "%";
      const fmin = Math.min(...f), fmax = Math.max(...f);
      const width = (fmax - fmin) / (m - (m - 1) * overlap);
      const step = width * (1 - overlap);
      const nodes = [];
      const pointNodes = Array.from({ length: pts.length }, () => []);
      const clusterRadius = 0.17;
      for (let ell = 0; ell < m; ell++) {
        const a = fmin + ell * step;
        const b = a + width;
        const idx = [];
        for (let i = 0; i < pts.length; i++) if (f[i] >= a && f[i] <= b) idx.push(i);
        const seen = new Set();
        idx.forEach((start) => {
          if (seen.has(start)) return;
          const stack = [start], comp = [];
          seen.add(start);
          while (stack.length) {
            const u = stack.pop();
            comp.push(u);
            idx.forEach((v) => {
              if (!seen.has(v) && dist(u, v) <= clusterRadius) { seen.add(v); stack.push(v); }
            });
          }
          const cx = comp.reduce((s, i) => s + pts[i][0], 0) / comp.length;
          const cy = comp.reduce((s, i) => s + pts[i][1], 0) / comp.length;
          const id = nodes.length;
          nodes.push({ id, points: comp, x: ell, y: cy, cx, cy });
          comp.forEach((p) => pointNodes[p].push(id));
        });
      }
      const edgeSet = new Set();
      pointNodes.forEach((arr) => {
        for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) edgeSet.add([arr[i], arr[j]].sort((a,b)=>a-b).join("-"));
      });
      const mapperEdges = Array.from(edgeSet).map((s) => s.split("-").map(Number));
      const mx = [], my = [];
      mapperEdges.forEach(([i,j]) => { mx.push(nodes[i].x, nodes[j].x, null); my.push(nodes[i].y, nodes[j].y, null); });
      const traces = [
        { x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), mode: "markers", type: "scatter", name: "data", marker: { color: f, colorscale: "Viridis", size: 7, colorbar: { title: "filter", len: 0.55 }, showscale: false }, xaxis: "x", yaxis: "y" },
        { x: mx, y: my, mode: "lines", type: "scatter", name: "Mapper edges", line: { width: 1.5 }, xaxis: "x2", yaxis: "y2", hoverinfo: "skip" },
        { x: nodes.map((n) => n.x), y: nodes.map((n) => n.y), mode: "markers+text", type: "scatter", name: "Mapper nodes", text: nodes.map((n) => String(n.points.length)), textposition: "middle center", marker: { size: nodes.map((n) => 12 + 1.4 * Math.sqrt(n.points.length)), color: nodes.map((n) => n.x), colorscale: "Viridis", showscale: true, colorbar: { title: "interval", len: 0.55 } }, xaxis: "x2", yaxis: "y2" }
      ];
      ML2.safePlot(options.plotId, traces, {
        title: "Mapper: cover the filter axis, cluster pullbacks, connect overlaps",
        xaxis: { domain: [0, 0.45], title: "data x1", scaleanchor: "y" },
        yaxis: { domain: [0, 1], title: "data x2" },
        xaxis2: { domain: [0.55, 1.0], title: "cover interval index" },
        yaxis2: { domain: [0, 1], title: "average data y" },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) summary.innerHTML = `<strong>Mapper graph:</strong> ${nodes.length} nodes and ${mapperEdges.length} edges. Node labels show the number of data points in each local cluster.`;
    }
    intervalsSlider.addEventListener("input", draw);
    overlapSlider.addEventListener("input", draw);
    draw();
  };
  // === End Chapter 20 interactives ===


  // === Chapter 21 interactives: Graphical Models ===
  ML2.ch21BinaryProb = function (x, p) { return x === 1 ? p : 1 - p; };

  ML2.renderCh21SprinklerBN = function (options) {
    const ids = [options.pcId, options.pscId, options.psncId, options.prcId, options.prncId, options.evidenceId];
    const controls = ids.map((id) => document.getElementById(id));
    const summary = document.getElementById(options.summaryId);
    if (controls.some((x) => !x)) return;
    const wetProb = function (w, s, r) {
      const table = { "11": 0.99, "10": 0.90, "01": 0.90, "00": 0.05 };
      const p = table[String(s) + String(r)];
      return ML2.ch21BinaryProb(w, p);
    };
    const fmt = (x) => x.toFixed(2);
    function draw() {
      const pC = parseFloat(controls[0].value);
      const pSc = parseFloat(controls[1].value);
      const pSnc = parseFloat(controls[2].value);
      const pRc = parseFloat(controls[3].value);
      const pRnc = parseFloat(controls[4].value);
      const evidence = controls[5].value;
      const valuePairs = [
        [options.pcValueId, pC], [options.pscValueId, pSc], [options.psncValueId, pSnc],
        [options.prcValueId, pRc], [options.prncValueId, pRnc]
      ];
      valuePairs.forEach(([id, val]) => { const el = document.getElementById(id); if (el) el.textContent = fmt(val); });
      const states = [];
      let z = 0;
      for (let c = 0; c <= 1; c++) for (let s = 0; s <= 1; s++) for (let r = 0; r <= 1; r++) for (let w = 0; w <= 1; w++) {
        const ps = c ? pSc : pSnc;
        const pr = c ? pRc : pRnc;
        let prob = ML2.ch21BinaryProb(c, pC) * ML2.ch21BinaryProb(s, ps) * ML2.ch21BinaryProb(r, pr) * wetProb(w, s, r);
        if (evidence !== "none" && w !== parseInt(evidence, 10)) prob = 0;
        states.push({ c, s, r, w, prob });
        z += prob;
      }
      const marg = { C: 0, S: 0, R: 0, W: 0 };
      states.forEach((st) => {
        const q = z > 0 ? st.prob / z : 0;
        marg.C += st.c * q; marg.S += st.s * q; marg.R += st.r * q; marg.W += st.w * q;
      });
      const nodeX = [0.12, 0.02, 0.22, 0.12], nodeY = [0.85, 0.52, 0.52, 0.18];
      const nodeText = ["C<br>cloudy", "S<br>sprinkler", "R<br>rain", "W<br>wet grass"];
      const edgeX = [0.12,0.02,null, 0.12,0.22,null, 0.02,0.12,null, 0.22,0.12,null];
      const edgeY = [0.82,0.56,null, 0.82,0.56,null, 0.48,0.23,null, 0.48,0.23,null];
      const traces = [
        { x: edgeX, y: edgeY, mode: "lines", type: "scatter", name: "DAG edges", hoverinfo: "skip", line: { width: 2 }, xaxis: "x", yaxis: "y" },
        { x: nodeX, y: nodeY, mode: "markers+text", type: "scatter", name: "variables", text: nodeText, textposition: "middle center", marker: { size: 54, line: { width: 2 } }, xaxis: "x", yaxis: "y" },
        { x: ["C", "S", "R", "W"], y: [marg.C, marg.S, marg.R, marg.W], type: "bar", name: "posterior P(variable=1)", xaxis: "x2", yaxis: "y2", hovertemplate: "%{x}: %{y:.3f}<extra></extra>" }
      ];
      ML2.safePlot(options.plotId, traces, {
        title: "Sprinkler Bayesian network: graph and posterior marginals",
        xaxis: { domain: [0.00, 0.42], range: [-0.08, 0.32], visible: false },
        yaxis: { domain: [0, 1], range: [0, 1], visible: false },
        xaxis2: { domain: [0.56, 1.00], title: "variable" },
        yaxis2: { domain: [0, 1], title: "posterior probability", range: [0, 1] },
        annotations: [
          { x: 0.06, y: 0.69, text: "C→S", showarrow: false, xref: "x", yref: "y" },
          { x: 0.18, y: 0.69, text: "C→R", showarrow: false, xref: "x", yref: "y" },
          { x: 0.06, y: 0.35, text: "S→W", showarrow: false, xref: "x", yref: "y" },
          { x: 0.18, y: 0.35, text: "R→W", showarrow: false, xref: "x", yref: "y" }
        ],
        legend: { orientation: "h", y: -0.15 }
      });
      if (summary) {
        const evText = evidence === "none" ? "no evidence" : `evidence W=${evidence}`;
        summary.innerHTML = `<strong>Exact enumeration:</strong> ${evText}. Normalizing constant for evidence = ${z.toFixed(4)}. Posterior P(R=1)=${marg.R.toFixed(3)}, P(S=1)=${marg.S.toFixed(3)}, P(C=1)=${marg.C.toFixed(3)}.`;
      }
    }
    controls.forEach((el) => el.addEventListener("input", draw));
    controls[5].addEventListener("change", draw);
    draw();
  };

  ML2.renderCh21MarkovBlanket = function (options) {
    const select = document.getElementById(options.nodeId);
    const summary = document.getElementById(options.summaryId);
    if (!select) return;
    const nodes = {
      A: { x: 0.15, y: 0.82 },
      B: { x: 0.05, y: 0.55 },
      C: { x: 0.27, y: 0.55 },
      D: { x: 0.16, y: 0.30 },
      E: { x: 0.40, y: 0.30 },
      F: { x: 0.28, y: 0.08 }
    };
    const edges = [["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]];
    function parents(v) { return edges.filter((e) => e[1] === v).map((e) => e[0]); }
    function children(v) { return edges.filter((e) => e[0] === v).map((e) => e[1]); }
    function blanket(v) {
      const set = new Set([...parents(v), ...children(v)]);
      children(v).forEach((ch) => parents(ch).forEach((p) => { if (p !== v) set.add(p); }));
      return set;
    }
    function draw() {
      const selected = select.value;
      const mb = blanket(selected);
      const ex = [], ey = [];
      edges.forEach(([u,v]) => { ex.push(nodes[u].x, nodes[v].x, null); ey.push(nodes[u].y, nodes[v].y, null); });
      const names = Object.keys(nodes);
      const color = names.map((n) => n === selected ? 2 : (mb.has(n) ? 1 : 0));
      const size = names.map((n) => n === selected ? 62 : (mb.has(n) ? 52 : 42));
      const traces = [
        { x: ex, y: ey, mode: "lines", type: "scatter", name: "directed edges", hoverinfo: "skip", line: { width: 2 } },
        { x: names.map((n) => nodes[n].x), y: names.map((n) => nodes[n].y), mode: "markers+text", type: "scatter", name: "nodes", text: names, textposition: "middle center", marker: { size, color, colorscale: [[0,"#c9c9c9"],[0.5,"#7fb3d5"],[1,"#e67e22"]], cmin: 0, cmax: 2, line: { width: 2 } } }
      ];
      ML2.safePlot(options.plotId, traces, {
        title: `Markov blanket of ${selected}`,
        xaxis: { range: [-0.05, 0.50], visible: false },
        yaxis: { range: [0, 0.95], visible: false },
        annotations: edges.map(([u,v]) => ({ x: nodes[v].x, y: nodes[v].y, ax: nodes[u].x, ay: nodes[u].y, xref: "x", yref: "y", axref: "x", ayref: "y", showarrow: true, arrowhead: 3, arrowsize: 1.2, opacity: 0.7 })).concat([
          { x: 0.05, y: -0.05, text: "gray: outside blanket · blue: Markov blanket · orange: selected", showarrow: false, xref: "paper", yref: "paper" }
        ])
      });
      if (summary) {
        summary.innerHTML = `<strong>Selected:</strong> ${selected}. <strong>Parents:</strong> ${parents(selected).join(", ") || "none"}. <strong>Children:</strong> ${children(selected).join(", ") || "none"}. <strong>Markov blanket:</strong> ${Array.from(mb).sort().join(", ") || "empty"}.`;
      }
    }
    select.addEventListener("change", draw);
    draw();
  };

  ML2.renderCh21IsingMRF = function (options) {
    const betaSlider = document.getElementById(options.betaId);
    const hSlider = document.getElementById(options.hId);
    const betaValue = document.getElementById(options.betaValueId);
    const hValue = document.getElementById(options.hValueId);
    const summary = document.getElementById(options.summaryId);
    if (!betaSlider || !hSlider) return;
    const edges = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const u = i * 3 + j;
      if (i + 1 < 3) edges.push([u, (i + 1) * 3 + j]);
      if (j + 1 < 3) edges.push([u, i * 3 + j + 1]);
    }
    const states = [];
    for (let mask = 0; mask < 512; mask++) {
      const s = [];
      for (let k = 0; k < 9; k++) s.push((mask & (1 << k)) ? 1 : -1);
      states.push(s);
    }
    function draw() {
      const beta = parseFloat(betaSlider.value);
      const h = parseFloat(hSlider.value);
      if (betaValue) betaValue.textContent = beta.toFixed(2);
      if (hValue) hValue.textContent = h.toFixed(2);
      const scores = states.map((s) => beta * edges.reduce((acc, [u,v]) => acc + s[u] * s[v], 0) + h * s.reduce((a,b) => a + b, 0));
      const maxScore = Math.max(...scores);
      const weights = scores.map((u) => Math.exp(u - maxScore));
      const zScaled = weights.reduce((a,b) => a + b, 0);
      const probs = weights.map((w) => w / zScaled);
      const means = Array(9).fill(0);
      states.forEach((s, idx) => { for (let k = 0; k < 9; k++) means[k] += probs[idx] * s[k]; });
      const grid = [[means[0], means[1], means[2]], [means[3], means[4], means[5]], [means[6], means[7], means[8]]];
      ML2.safePlot(options.plotId, [{ z: grid, type: "heatmap", zmin: -1, zmax: 1, colorscale: "RdBu", reversescale: true, colorbar: { title: "E[sᵢ]" }, hovertemplate: "row %{y}, col %{x}<br>E[s]=%{z:.3f}<extra></extra>" }], {
        title: "Exact node marginals in a 3×3 Ising MRF",
        xaxis: { title: "column", tickvals: [0,1,2] },
        yaxis: { title: "row", tickvals: [0,1,2], autorange: "reversed" }
      });
      const avgMag = means.reduce((a,b)=>a+b,0)/9;
      const logZ = Math.log(zScaled) + maxScore;
      if (summary) summary.innerHTML = `<strong>Exact enumeration:</strong> 512 states. Average magnetization = ${avgMag.toFixed(3)}. log partition function = ${logZ.toFixed(3)}.`;
    }
    betaSlider.addEventListener("input", draw);
    hSlider.addEventListener("input", draw);
    draw();
  };

  ML2.renderCh21VariableElimination = function (options) {
    const lamSlider = document.getElementById(options.lambdaId);
    const lamValue = document.getElementById(options.lambdaValueId);
    const evidence = document.getElementById(options.evidenceId);
    const summary = document.getElementById(options.summaryId);
    if (!lamSlider || !evidence) return;
    const psi = function (x, y, lam) { return Math.exp(x === y ? lam : -lam); };
    function draw() {
      const lam = parseFloat(lamSlider.value);
      if (lamValue) lamValue.textContent = lam.toFixed(2);
      const ev = evidence.value;
      const marg = { A: [0,0], B: [0,0], C: [0,0], D: [0,0] };
      let z = 0;
      for (let a = 0; a <= 1; a++) for (let b = 0; b <= 1; b++) for (let c = 0; c <= 1; c++) for (let d = 0; d <= 1; d++) {
        if (ev !== "none" && d !== parseInt(ev, 10)) continue;
        const priorA = a === 0 ? 0.55 : 0.45;
        const w = priorA * psi(a,b,lam) * psi(b,c,lam) * psi(c,d,lam);
        z += w;
        marg.A[a] += w; marg.B[b] += w; marg.C[c] += w; marg.D[d] += w;
      }
      Object.keys(marg).forEach((k) => { marg[k] = marg[k].map((v) => v / z); });
      const variables = ["A", "B", "C", "D"];
      const x0 = [], y0 = [], x1 = [], y1 = [];
      variables.forEach((v) => { x0.push(v); y0.push(marg[v][0]); x1.push(v); y1.push(marg[v][1]); });
      // Compute true VE messages for A when evidence is D=0/1 or no evidence.
      const msgD = [0,0];
      for (let c = 0; c <= 1; c++) {
        let total = 0;
        for (let d = 0; d <= 1; d++) if (ev === "none" || d === parseInt(ev, 10)) total += psi(c,d,lam);
        msgD[c] = total;
      }
      const msgC = [0,0];
      for (let b = 0; b <= 1; b++) msgC[b] = [0,1].reduce((acc,c) => acc + psi(b,c,lam) * msgD[c], 0);
      const msgB = [0,0];
      for (let a = 0; a <= 1; a++) msgB[a] = [0,1].reduce((acc,b) => acc + psi(a,b,lam) * msgC[b], 0);
      ML2.safePlot(options.plotId, [
        { x: x0, y: y0, type: "bar", name: "P(variable=0)" },
        { x: x1, y: y1, type: "bar", name: "P(variable=1)" }
      ], {
        title: "Posterior marginals in binary chain A–B–C–D",
        barmode: "group",
        yaxis: { title: "probability", range: [0,1] },
        xaxis: { title: "variable" },
        legend: { orientation: "h", y: -0.18 }
      });
      if (summary) {
        const evText = ev === "none" ? "no evidence" : `D=${ev}`;
        summary.innerHTML = `<strong>Evidence:</strong> ${evText}. VE messages toward A: m<sub>D→C</sub>=[${msgD.map(v=>v.toFixed(2)).join(", ")}], m<sub>C→B</sub>=[${msgC.map(v=>v.toFixed(2)).join(", ")}], m<sub>B→A</sub>=[${msgB.map(v=>v.toFixed(2)).join(", ")}]. Normalized P(A=1 | evidence)=${marg.A[1].toFixed(3)}.`;
      }
    }
    lamSlider.addEventListener("input", draw);
    evidence.addEventListener("change", draw);
    draw();
  };
  // === End Chapter 21 interactives ===

  // === Chapter 22 interactives ===

  ML2.renderCh22TwoStateBellman = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Discount γ: <span id="${containerId}-gamma-val">0.90</span></label>
        <input id="${containerId}-gamma" type="range" min="0.00" max="0.99" step="0.01" value="0.90">
        <label>P(0→0): <span id="${containerId}-p00-val">0.80</span></label>
        <input id="${containerId}-p00" type="range" min="0.00" max="1.00" step="0.01" value="0.80">
        <label>P(1→1): <span id="${containerId}-p11-val">0.65</span></label>
        <input id="${containerId}-p11" type="range" min="0.00" max="1.00" step="0.01" value="0.65">
        <label>Reward r(0): <span id="${containerId}-r0-val">1.0</span></label>
        <input id="${containerId}-r0" type="range" min="-3" max="3" step="0.1" value="1.0">
        <label>Reward r(1): <span id="${containerId}-r1-val">-0.2</span></label>
        <input id="${containerId}-r1" type="range" min="-3" max="3" step="0.1" value="-0.2">
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    const ids = ["gamma","p00","p11","r0","r1"];
    const get = (name) => parseFloat(document.getElementById(`${containerId}-${name}`).value);
    function draw() {
      const gamma = get("gamma"), p00 = get("p00"), p11 = get("p11"), r0 = get("r0"), r1 = get("r1");
      ids.forEach((name) => {
        const el = document.getElementById(`${containerId}-${name}-val`);
        if (el) el.textContent = get(name).toFixed(name.startsWith('r') ? 1 : 2);
      });
      const p01 = 1 - p00, p10 = 1 - p11;
      const a = 1 - gamma * p00;
      const b = -gamma * p01;
      const c = -gamma * p10;
      const d = 1 - gamma * p11;
      const det = a * d - b * c;
      const v0 = (r0 * d - b * r1) / det;
      const v1 = (a * r1 - c * r0) / det;
      const oneStep0 = r0 + gamma * (p00 * v0 + p01 * v1);
      const oneStep1 = r1 + gamma * (p10 * v0 + p11 * v1);
      ML2.safePlot(`${containerId}-plot`, [
        {type:"bar", x:["state 0","state 1"], y:[v0, v1], name:"value v", hovertemplate:"%{x}<br>v=%{y:.3f}<extra></extra>"},
        {type:"scatter", mode:"markers", x:["state 0","state 1"], y:[oneStep0, oneStep1], name:"Bellman RHS", marker:{size:12}, hovertemplate:"%{x}<br>Bellman RHS=%{y:.3f}<extra></extra>"}
      ], {
        title:"Exact solution of v = r + γPv",
        yaxis:{title:"value"},
        xaxis:{title:"state"},
        legend:{orientation:"h", y:-0.18}
      });
      document.getElementById(`${containerId}-summary`).innerHTML =
        `<strong>Transition matrix:</strong> [[${p00.toFixed(2)}, ${p01.toFixed(2)}], [${p10.toFixed(2)}, ${p11.toFixed(2)}]]. ` +
        `<strong>Values:</strong> v(0)=${v0.toFixed(3)}, v(1)=${v1.toFixed(3)}. Bellman residuals are approximately zero.`;
    }
    ids.forEach((name) => document.getElementById(`${containerId}-${name}`).addEventListener("input", draw));
    draw();
  };

  ML2.renderCh22GridworldValueIteration = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Discount γ: <span id="${containerId}-gamma-val">0.95</span></label>
        <input id="${containerId}-gamma" type="range" min="0.10" max="0.99" step="0.01" value="0.95">
        <label>Bellman updates: <span id="${containerId}-iter-val">20</span></label>
        <input id="${containerId}-iter" type="range" min="0" max="60" step="1" value="20">
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    const n = 4;
    const terminals = {"0,0":true, "3,3":true};
    const acts = [[-1,0,"↑"],[1,0,"↓"],[0,-1,"←"],[0,1,"→"]];
    function isTerminal(i,j){ return terminals[`${i},${j}`] === true; }
    function next(i,j,a){
      if (isTerminal(i,j)) return [i,j,0];
      const ni = Math.max(0, Math.min(n-1, i + a[0]));
      const nj = Math.max(0, Math.min(n-1, j + a[1]));
      return [ni,nj,-1];
    }
    function compute(gamma, iterations){
      let V = Array.from({length:n}, () => Array(n).fill(0));
      for (let k=0; k<iterations; k++) {
        const W = V.map(row => row.slice());
        for (let i=0; i<n; i++) for (let j=0; j<n; j++) {
          if (isTerminal(i,j)) { W[i][j] = 0; continue; }
          const vals = acts.map(a => { const [ni,nj,r] = next(i,j,a); return r + gamma * V[ni][nj]; });
          W[i][j] = Math.max.apply(null, vals);
        }
        V = W;
      }
      const arrows = Array.from({length:n}, () => Array(n).fill(""));
      for (let i=0; i<n; i++) for (let j=0; j<n; j++) {
        if (isTerminal(i,j)) { arrows[i][j] = "T"; continue; }
        const vals = acts.map(a => { const [ni,nj,r] = next(i,j,a); return r + gamma * V[ni][nj]; });
        const m = vals.indexOf(Math.max.apply(null, vals));
        arrows[i][j] = acts[m][2] + "<br>" + V[i][j].toFixed(1);
      }
      return {V, arrows};
    }
    function draw(){
      const gamma = parseFloat(document.getElementById(`${containerId}-gamma`).value);
      const iter = parseInt(document.getElementById(`${containerId}-iter`).value, 10);
      document.getElementById(`${containerId}-gamma-val`).textContent = gamma.toFixed(2);
      document.getElementById(`${containerId}-iter-val`).textContent = iter;
      const out = compute(gamma, iter);
      ML2.safePlot(`${containerId}-plot`, [{
        type:"heatmap", z:out.V, text:out.arrows, texttemplate:"%{text}", hovertemplate:"row %{y}, col %{x}<br>V=%{z:.3f}<extra></extra>", colorscale:"Viridis", reversescale:false
      }], {
        title:"Value iteration: terminal states T, greedy arrows inside cells",
        xaxis:{title:"column", dtick:1, side:"top"},
        yaxis:{title:"row", autorange:"reversed", dtick:1},
      });
      document.getElementById(`${containerId}-summary`).innerHTML =
        `<strong>Update:</strong> V<sub>k+1</sub>(s)=max<sub>a</sub>{-1+γV<sub>k</sub>(s')}. With ${iter} updates and γ=${gamma.toFixed(2)}, values approximate the negative discounted distance to the nearest terminal.`;
    }
    document.getElementById(`${containerId}-gamma`).addEventListener("input", draw);
    document.getElementById(`${containerId}-iter`).addEventListener("input", draw);
    draw();
  };

  ML2.renderCh22PolicyIterationDemo = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Policy-improvement rounds: <span id="${containerId}-round-val">3</span></label>
        <input id="${containerId}-round" type="range" min="0" max="8" step="1" value="3">
        <label>Discount γ: <span id="${containerId}-gamma-val">0.95</span></label>
        <input id="${containerId}-gamma" type="range" min="0.50" max="0.99" step="0.01" value="0.95">
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    const rows = 3, cols = 4;
    const wall = "1,1";
    const terminal = {"0,3":1.0, "1,3":-1.0};
    const acts = [[-1,0,"↑"],[1,0,"↓"],[0,-1,"←"],[0,1,"→"]];
    function valid(i,j){ return i>=0 && i<rows && j>=0 && j<cols && `${i},${j}` !== wall; }
    function isTerm(i,j){ return Object.prototype.hasOwnProperty.call(terminal, `${i},${j}`); }
    function step(i,j,a){
      if (isTerm(i,j)) return [i,j,0];
      let ni = i + acts[a][0], nj = j + acts[a][1];
      if (!valid(ni,nj)) { ni=i; nj=j; }
      const key = `${ni},${nj}`;
      const r = Object.prototype.hasOwnProperty.call(terminal, key) ? terminal[key] : -0.04;
      return [ni,nj,r];
    }
    function run(rounds, gamma){
      let policy = Array.from({length:rows}, () => Array(cols).fill(3));
      let V = Array.from({length:rows}, () => Array(cols).fill(0));
      for (let i=0;i<rows;i++) for (let j=0;j<cols;j++) if (!valid(i,j) || isTerm(i,j)) policy[i][j] = -1;
      for (let r=0; r<rounds; r++) {
        for (let sweep=0; sweep<80; sweep++) {
          const W = V.map(row => row.slice());
          for (let i=0;i<rows;i++) for (let j=0;j<cols;j++) {
            if (!valid(i,j) || isTerm(i,j)) { W[i][j] = 0; continue; }
            const [ni,nj,reward] = step(i,j,policy[i][j]);
            W[i][j] = reward + gamma * V[ni][nj];
          }
          V = W;
        }
        for (let i=0;i<rows;i++) for (let j=0;j<cols;j++) {
          if (!valid(i,j) || isTerm(i,j)) continue;
          const qs = acts.map((a, idx) => { const [ni,nj,reward] = step(i,j,idx); return reward + gamma * V[ni][nj]; });
          policy[i][j] = qs.indexOf(Math.max.apply(null, qs));
        }
      }
      return {V, policy};
    }
    function draw(){
      const rounds = parseInt(document.getElementById(`${containerId}-round`).value, 10);
      const gamma = parseFloat(document.getElementById(`${containerId}-gamma`).value);
      document.getElementById(`${containerId}-round-val`).textContent = rounds;
      document.getElementById(`${containerId}-gamma-val`).textContent = gamma.toFixed(2);
      const out = run(rounds, gamma);
      const z = Array.from({length:rows}, (_,i)=>Array.from({length:cols},(_,j)=> valid(i,j) ? out.V[i][j] : null));
      const text = Array.from({length:rows}, (_,i)=>Array.from({length:cols},(_,j)=>{
        if (`${i},${j}` === wall) return "#";
        if (isTerm(i,j)) return terminal[`${i},${j}`] > 0 ? "+" : "−";
        return acts[out.policy[i][j]][2] + "<br>" + out.V[i][j].toFixed(2);
      }));
      ML2.safePlot(`${containerId}-plot`, [{
        type:"heatmap", z:z, text:text, texttemplate:"%{text}", hovertemplate:"row %{y}, col %{x}<br>V=%{z:.3f}<extra></extra>", colorscale:"RdBu", zmid:0
      }], {
        title:"Policy iteration: wall #, terminal rewards + and −",
        xaxis:{title:"column", dtick:1, side:"top"},
        yaxis:{title:"row", autorange:"reversed", dtick:1}
      });
      document.getElementById(`${containerId}-summary`).innerHTML =
        `<strong>Policy iteration:</strong> each round performs iterative policy evaluation and greedy improvement. Round 0 is the initial policy that moves right; later rounds improve toward the positive terminal while avoiding the negative terminal.`;
    }
    document.getElementById(`${containerId}-round`).addEventListener("input", draw);
    document.getElementById(`${containerId}-gamma`).addEventListener("input", draw);
    draw();
  };

  ML2.renderCh22QLearningGrid = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Episodes: <span id="${containerId}-episodes-val">150</span></label>
        <input id="${containerId}-episodes" type="range" min="20" max="400" step="10" value="150">
        <label>Exploration ε: <span id="${containerId}-eps-val">0.15</span></label>
        <input id="${containerId}-eps" type="range" min="0.00" max="0.80" step="0.01" value="0.15">
        <label>Learning rate α: <span id="${containerId}-alpha-val">0.25</span></label>
        <input id="${containerId}-alpha" type="range" min="0.05" max="0.80" step="0.01" value="0.25">
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    const n = 4, start = [3,0], goal = [0,3];
    const acts = [[-1,0],[1,0],[0,-1],[0,1]];
    function lcg(seed){ let s = seed; return function(){ s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
    function step(s, a){
      if (s[0]===goal[0] && s[1]===goal[1]) return [s,0,true];
      const ni = Math.max(0, Math.min(n-1, s[0] + acts[a][0]));
      const nj = Math.max(0, Math.min(n-1, s[1] + acts[a][1]));
      const done = (ni===goal[0] && nj===goal[1]);
      return [[ni,nj], done ? 10 : -1, done];
    }
    function argmax(arr){ let best=0; for (let i=1;i<arr.length;i++) if (arr[i]>arr[best]) best=i; return best; }
    function run(episodes, eps, alpha){
      const rand = lcg(7339);
      const Q = Array.from({length:n}, () => Array.from({length:n}, () => Array(4).fill(0)));
      const returns = [];
      const gamma = 0.95;
      for (let ep=0; ep<episodes; ep++) {
        let s = start.slice();
        let total = 0;
        for (let t=0; t<60; t++) {
          let a;
          if (rand() < eps) a = Math.floor(rand()*4);
          else a = argmax(Q[s[0]][s[1]]);
          const out = step(s,a), ns = out[0], reward = out[1], done = out[2];
          const nextMax = done ? 0 : Math.max.apply(null, Q[ns[0]][ns[1]]);
          Q[s[0]][s[1]][a] += alpha * (reward + gamma * nextMax - Q[s[0]][s[1]][a]);
          total += reward;
          s = ns;
          if (done) break;
        }
        returns.push(total);
      }
      const values = Array.from({length:n}, (_,i)=>Array.from({length:n}, (_,j)=> i===goal[0]&&j===goal[1] ? 0 : Math.max.apply(null,Q[i][j])));
      return {returns, values};
    }
    function smooth(arr, w){
      return arr.map((_,i)=>{ const lo=Math.max(0,i-w+1); const vals=arr.slice(lo,i+1); return vals.reduce((a,b)=>a+b,0)/vals.length; });
    }
    function draw(){
      const episodes = parseInt(document.getElementById(`${containerId}-episodes`).value, 10);
      const eps = parseFloat(document.getElementById(`${containerId}-eps`).value);
      const alpha = parseFloat(document.getElementById(`${containerId}-alpha`).value);
      document.getElementById(`${containerId}-episodes-val`).textContent = episodes;
      document.getElementById(`${containerId}-eps-val`).textContent = eps.toFixed(2);
      document.getElementById(`${containerId}-alpha-val`).textContent = alpha.toFixed(2);
      const out = run(episodes, eps, alpha);
      const xs = out.returns.map((_,i)=>i+1);
      ML2.safePlot(`${containerId}-plot`, [
        {type:"scatter", mode:"lines", x:xs, y:out.returns, name:"episode return", opacity:0.35, hovertemplate:"episode %{x}<br>return %{y:.1f}<extra></extra>"},
        {type:"scatter", mode:"lines", x:xs, y:smooth(out.returns, 20), name:"20-episode moving average", hovertemplate:"episode %{x}<br>moving average %{y:.2f}<extra></extra>"}
      ], {
        title:"Q-learning learning curve",
        xaxis:{title:"episode"},
        yaxis:{title:"return"},
        legend:{orientation:"h", y:-0.18}
      });
      const first = out.returns.slice(0, Math.min(20, out.returns.length)).reduce((a,b)=>a+b,0)/Math.min(20,out.returns.length);
      const lastVals = out.returns.slice(Math.max(0,out.returns.length-20));
      const last = lastVals.reduce((a,b)=>a+b,0)/lastVals.length;
      document.getElementById(`${containerId}-summary`).innerHTML =
        `<strong>Q-learning:</strong> first-window average return ${first.toFixed(2)}, last-window average return ${last.toFixed(2)}. The update uses R + γ max<sub>a'</sub> Q(S',a') as its target.`;
    }
    ["episodes","eps","alpha"].forEach(name => document.getElementById(`${containerId}-${name}`).addEventListener("input", draw));
    draw();
  };

  // === End Chapter 22 interactives ===


  // === Chapter 23 interactives: causal inference and A/B testing ===

  ML2.renderCh23Simpson = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Group imbalance: <span id="${containerId}-imbalance-val">0.70</span></label>
        <input id="${containerId}-imbalance" type="range" min="0.10" max="0.90" step="0.01" value="0.70">
        <label>Within-subgroup treatment effect: <span id="${containerId}-tau-val">0.20</span></label>
        <input id="${containerId}-tau" type="range" min="-0.50" max="0.80" step="0.01" value="0.20">
        <label>Baseline subgroup gap: <span id="${containerId}-gap-val">2.00</span></label>
        <input id="${containerId}-gap" type="range" min="0.00" max="4.00" step="0.10" value="2.00">
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;

    function draw() {
      const imbalance = parseFloat(document.getElementById(`${containerId}-imbalance`).value);
      const tau = parseFloat(document.getElementById(`${containerId}-tau`).value);
      const gap = parseFloat(document.getElementById(`${containerId}-gap`).value);
      document.getElementById(`${containerId}-imbalance-val`).textContent = imbalance.toFixed(2);
      document.getElementById(`${containerId}-tau-val`).textContent = tau.toFixed(2);
      document.getElementById(`${containerId}-gap-val`).textContent = gap.toFixed(1);

      const n = 1000;
      const highT = Math.round(n * imbalance);
      const lowT = n - highT;
      const highC = n - highT;
      const lowC = n - lowT;
      const means = {
        "Low risk control": 1,
        "Low risk treated": 1 + tau,
        "High risk control": 1 + gap,
        "High risk treated": 1 + gap + tau
      };
      const treatedOverall = (lowT * means["Low risk treated"] + highT * means["High risk treated"]) / n;
      const controlOverall = (lowC * means["Low risk control"] + highC * means["High risk control"]) / n;
      const subgroupX = ["Low-risk subgroup", "High-risk subgroup", "Overall"];
      const controlY = [means["Low risk control"], means["High risk control"], controlOverall];
      const treatedY = [means["Low risk treated"], means["High risk treated"], treatedOverall];

      ML2.safePlot(`${containerId}-plot`, [
        {type:"bar", x:subgroupX, y:controlY, name:"Control", text:controlY.map(v=>v.toFixed(2)), textposition:"auto", hovertemplate:"%{x}<br>control mean %{y:.2f}<extra></extra>"},
        {type:"bar", x:subgroupX, y:treatedY, name:"Treatment", text:treatedY.map(v=>v.toFixed(2)), textposition:"auto", hovertemplate:"%{x}<br>treated mean %{y:.2f}<extra></extra>"}
      ], {
        title:"Confounding and Simpson's paradox",
        barmode:"group",
        yaxis:{title:"mean outcome"},
        legend:{orientation:"h", y:-0.18}
      });
      const naive = treatedOverall - controlOverall;
      document.getElementById(`${containerId}-summary`).innerHTML =
        `<strong>Within each subgroup:</strong> treatment effect = ${tau.toFixed(2)}. ` +
        `<strong>Naive overall difference:</strong> ${naive.toFixed(2)}. ` +
        `The overall contrast changes because treatment is assigned to different subgroup mixtures.`;
    }
    ["imbalance","tau","gap"].forEach(name => document.getElementById(`${containerId}-${name}`).addEventListener("input", draw));
    draw();
  };

  ML2.renderCh23Randomization = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Sample size: <span id="${containerId}-n-val">80</span></label>
        <input id="${containerId}-n" type="range" min="30" max="180" step="10" value="80">
        <label>True treatment effect: <span id="${containerId}-tau-val">0.50</span></label>
        <input id="${containerId}-tau" type="range" min="0.00" max="1.50" step="0.05" value="0.50">
        <label>Noise SD: <span id="${containerId}-sd-val">1.00</span></label>
        <input id="${containerId}-sd" type="range" min="0.30" max="2.50" step="0.05" value="1.00">
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    function randn(seed) {
      let s = seed >>> 0;
      return function () {
        s = (1664525 * s + 1013904223) >>> 0;
        const u1 = Math.max(s / 4294967296, 1e-12);
        s = (1664525 * s + 1013904223) >>> 0;
        const u2 = Math.max(s / 4294967296, 1e-12);
        return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      };
    }
    function draw() {
      const n = parseInt(document.getElementById(`${containerId}-n`).value, 10);
      const tau = parseFloat(document.getElementById(`${containerId}-tau`).value);
      const sd = parseFloat(document.getElementById(`${containerId}-sd`).value);
      document.getElementById(`${containerId}-n-val`).textContent = n;
      document.getElementById(`${containerId}-tau-val`).textContent = tau.toFixed(2);
      document.getElementById(`${containerId}-sd-val`).textContent = sd.toFixed(2);
      const r = randn(5000 + n);
      const x = Array.from({length:n}, () => r());
      const y0 = x.map(v => 0.5 * v + sd * r());
      const idx = Array.from({length:n}, (_,i)=>i);
      const treated = new Set(idx.filter(i => i % 2 === 0));
      const yObs = idx.map(i => y0[i] + (treated.has(i) ? tau : 0));
      const obsTreatMean = idx.filter(i=>treated.has(i)).reduce((a,i)=>a+yObs[i],0)/(n/2);
      const obsCtrlMean = idx.filter(i=>!treated.has(i)).reduce((a,i)=>a+yObs[i],0)/(n/2);
      const obs = obsTreatMean - obsCtrlMean;
      const reps = 500;
      const diffs = [];
      for (let b=0; b<reps; b++) {
        const permTreat = new Set(idx.filter(i => ((i*37 + b*17) % n) < n/2));
        let st=0, sc=0, nt=0, nc=0;
        idx.forEach(i => { if (permTreat.has(i)) { st += yObs[i]; nt += 1; } else { sc += yObs[i]; nc += 1; } });
        diffs.push(st/nt - sc/nc);
      }
      ML2.safePlot(`${containerId}-plot`, [
        {type:"histogram", x:diffs, nbinsx:35, name:"randomization null", opacity:0.75, hovertemplate:"difference %{x:.2f}<br>count %{y}<extra></extra>"},
        {type:"scatter", mode:"lines", x:[obs, obs], y:[0, 60], name:"observed", line:{width:3}, hovertemplate:"observed difference %{x:.2f}<extra></extra>"}
      ], {
        title:"Randomization distribution under the sharp null",
        xaxis:{title:"difference in means under reassignment"},
        yaxis:{title:"count"},
        legend:{orientation:"h", y:-0.18}
      });
      const extreme = diffs.filter(d => Math.abs(d) >= Math.abs(obs)).length / reps;
      document.getElementById(`${containerId}-summary`).innerHTML =
        `<strong>Observed difference:</strong> ${obs.toFixed(3)}. Approximate randomization p-value: ${extreme.toFixed(3)}.`;
    }
    ["n","tau","sd"].forEach(name => document.getElementById(`${containerId}-${name}`).addEventListener("input", draw));
    draw();
  };

  ML2.renderCh23Power = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Baseline conversion p: <span id="${containerId}-p-val">0.100</span></label>
        <input id="${containerId}-p" type="range" min="0.01" max="0.50" step="0.005" value="0.10">
        <label>Minimum detectable lift δ: <span id="${containerId}-delta-val">0.015</span></label>
        <input id="${containerId}-delta" type="range" min="0.002" max="0.080" step="0.001" value="0.015">
        <label>Power: <span id="${containerId}-power-val">0.80</span></label>
        <input id="${containerId}-power" type="range" min="0.60" max="0.95" step="0.01" value="0.80">
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    function normInv(p) {
      // Peter John Acklam approximation
      const a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00];
      const b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01];
      const c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00];
      const d=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00];
      const plow=0.02425, phigh=1-plow;
      let q, r;
      if (p < plow) { q=Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
      if (p > phigh) { q=Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
      q=p-0.5; r=q*q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
    }
    function sampleSize(p, delta, power) {
      const zAlpha = 1.96;
      const zPower = normInv(power);
      return 2 * p * (1-p) * Math.pow(zAlpha + zPower, 2) / (delta * delta);
    }
    function draw() {
      const p = parseFloat(document.getElementById(`${containerId}-p`).value);
      const delta = parseFloat(document.getElementById(`${containerId}-delta`).value);
      const power = parseFloat(document.getElementById(`${containerId}-power`).value);
      document.getElementById(`${containerId}-p-val`).textContent = p.toFixed(3);
      document.getElementById(`${containerId}-delta-val`).textContent = delta.toFixed(3);
      document.getElementById(`${containerId}-power-val`).textContent = power.toFixed(2);
      const ds = Array.from({length:50}, (_,i)=>0.003+i*0.0015);
      const ns = ds.map(d => sampleSize(p, d, power));
      const currentN = sampleSize(p, delta, power);
      ML2.safePlot(`${containerId}-plot`, [
        {type:"scatter", mode:"lines", x:ds.map(v=>100*v), y:ns, name:"required n per group", hovertemplate:"MDE %{x:.2f} pp<br>n per group %{y:.0f}<extra></extra>"},
        {type:"scatter", mode:"markers", x:[100*delta], y:[currentN], name:"current design", marker:{size:12}, hovertemplate:"current MDE %{x:.2f} pp<br>n per group %{y:.0f}<extra></extra>"}
      ], {
        title:"A/B test sample size for binary conversion",
        xaxis:{title:"minimum detectable effect, percentage points"},
        yaxis:{title:"approximate sample size per group"},
        legend:{orientation:"h", y:-0.18}
      });
      document.getElementById(`${containerId}-summary`).innerHTML =
        `<strong>Approximate requirement:</strong> ${Math.ceil(currentN).toLocaleString()} users per group. ` +
        `Because n scales like 1/δ², small lifts are expensive to detect.`;
    }
    ["p","delta","power"].forEach(name => document.getElementById(`${containerId}-${name}`).addEventListener("input", draw));
    draw();
  };

  ML2.renderCh23Workflow = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Workflow emphasis:
          <select id="${containerId}-mode">
            <option value="experiment">Randomized A/B test</option>
            <option value="observational">Observational adjustment</option>
            <option value="ml">Causal ML evaluation</option>
          </select>
        </label>
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    const nodes = [
      {name:"Question", x:0, y:2}, {name:"Estimand", x:1.2, y:2}, {name:"Design", x:2.4, y:2}, {name:"Estimator", x:3.6, y:2}, {name:"Diagnostics", x:4.8, y:2}, {name:"Decision", x:6, y:2},
      {name:"Prediction model", x:2.4, y:0.8}, {name:"Causal assumptions", x:3.6, y:0.8}, {name:"Uncertainty", x:4.8, y:0.8}
    ];
    const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[6,3],[1,7],[7,3],[3,8],[8,5]];
    function draw() {
      const mode = document.getElementById(`${containerId}-mode`).value;
      const highlight = mode === "experiment" ? new Set([0,1,2,3,4,5,8]) : mode === "observational" ? new Set([0,1,6,7,3,4,5,8]) : new Set([0,1,2,6,7,3,4,5,8]);
      const edgeTraces = edges.map(e => ({
        type:"scatter", mode:"lines", x:[nodes[e[0]].x,nodes[e[1]].x], y:[nodes[e[0]].y,nodes[e[1]].y],
        line:{width:2}, hoverinfo:"skip", showlegend:false
      }));
      const nodeTrace = {
        type:"scatter", mode:"markers+text", x:nodes.map(d=>d.x), y:nodes.map(d=>d.y), text:nodes.map(d=>d.name),
        textposition:"bottom center", marker:{size:nodes.map((_,i)=>highlight.has(i)?22:15), opacity:nodes.map((_,i)=>highlight.has(i)?1:0.35)},
        hovertemplate:"%{text}<extra></extra>", name:"workflow"
      };
      ML2.safePlot(`${containerId}-plot`, edgeTraces.concat([nodeTrace]), {
        title:"Causal ML workflow: from question to decision",
        xaxis:{visible:false, range:[-0.4,6.4]}, yaxis:{visible:false, range:[0.2,2.6]}, showlegend:false
      });
      const text = mode === "experiment" ?
        "Randomized experiments identify effects by design. Focus on estimand, randomization, power, guardrails, and decision relevance." :
        mode === "observational" ?
        "Observational studies require explicit assumptions. Focus on confounders, overlap, adjustment sets, and sensitivity analysis." :
        "Causal ML uses prediction models as components, but the target remains an intervention effect and must be validated by design and diagnostics.";
      document.getElementById(`${containerId}-summary`).innerHTML = `<strong>${document.getElementById(`${containerId}-mode`).selectedOptions[0].text}:</strong> ${text}`;
    }
    document.getElementById(`${containerId}-mode`).addEventListener("change", draw);
    draw();
  };

  // === End Chapter 23 interactives ===


  // === Chapter 24 interactives ===

  ML2.renderCh24ProjectPipeline = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Project emphasis:
          <select id="${containerId}-mode">
            <option value="theory">Theory-driven project</option>
            <option value="applied">Applied modeling project</option>
            <option value="paper">Paper-reading project</option>
            <option value="ai">AI-assisted reproducibility project</option>
          </select>
        </label>
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;

    const nodes = [
      {name:"Question", x:0, y:2}, {name:"Target", x:1.2, y:2}, {name:"Data", x:2.4, y:2},
      {name:"Baseline", x:3.6, y:2}, {name:"Advanced method", x:4.8, y:2}, {name:"Evaluation", x:6.0, y:2},
      {name:"Diagnostics", x:7.2, y:2}, {name:"Uncertainty", x:8.4, y:2}, {name:"Report", x:9.6, y:2},
      {name:"Theory", x:3.6, y:0.85}, {name:"Ablation", x:6.0, y:0.85}, {name:"Reproducibility", x:8.4, y:0.85}
    ];
    const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[1,9],[9,4],[4,10],[10,5],[2,11],[11,8],[6,2]];
    function draw() {
      const mode = document.getElementById(`${containerId}-mode`).value;
      const sets = {
        theory: new Set([0,1,3,4,5,6,7,8,9,10]),
        applied: new Set([0,1,2,3,4,5,6,7,8,10,11]),
        paper: new Set([0,1,3,4,5,8,9,10]),
        ai: new Set([0,1,2,3,4,5,6,7,8,10,11])
      };
      const highlight = sets[mode];
      const edgeTraces = edges.map(e => ({
        type:"scatter", mode:"lines",
        x:[nodes[e[0]].x, nodes[e[1]].x], y:[nodes[e[0]].y, nodes[e[1]].y],
        line:{width:2}, hoverinfo:"skip", showlegend:false
      }));
      const nodeTrace = {
        type:"scatter", mode:"markers+text",
        x:nodes.map(d=>d.x), y:nodes.map(d=>d.y), text:nodes.map(d=>d.name),
        textposition:"bottom center",
        marker:{size:nodes.map((_,i)=>highlight.has(i)?24:15), opacity:nodes.map((_,i)=>highlight.has(i)?1:0.35)},
        hovertemplate:"%{text}<extra></extra>", name:"pipeline"
      };
      ML2.safePlot(`${containerId}-plot`, edgeTraces.concat([nodeTrace]), {
        title:"Advanced ML project pipeline",
        xaxis:{visible:false, range:[-0.5,10.1]},
        yaxis:{visible:false, range:[0.25,2.55]},
        showlegend:false
      });
      const summaries = {
        theory:"Emphasize mathematical target, assumptions, derivation, guarantees, and a small experiment validating the theory.",
        applied:"Emphasize data provenance, fair baselines, leakage-free evaluation, ablations, diagnostics, and uncertainty.",
        paper:"Translate the paper into problem, model, objective, algorithm, theory, evidence, and limitations.",
        ai:"Use AI for drafting, debugging, tests, and critique, but verify every formula, code path, citation, and result."
      };
      document.getElementById(`${containerId}-summary`).innerHTML = `<strong>${document.getElementById(`${containerId}-mode`).selectedOptions[0].text}:</strong> ${summaries[mode]}`;
    }
    document.getElementById(`${containerId}-mode`).addEventListener("change", draw);
    draw();
  };

  ML2.renderCh24Ablation = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Noise level:
          <input id="${containerId}-noise" type="range" min="0" max="0.20" step="0.01" value="0.05">
        </label>
        <label>Effect size:
          <input id="${containerId}-effect" type="range" min="0.02" max="0.20" step="0.01" value="0.10">
        </label>
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    function draw() {
      const noise = Number(document.getElementById(`${containerId}-noise`).value);
      const effect = Number(document.getElementById(`${containerId}-effect`).value);
      const labels = ["Baseline", "Full model", "No regularization", "No features", "No tuning", "No calibration"];
      const losses = [0.42, 0.42 - 1.75*effect, 0.42 - 1.15*effect + noise, 0.42 - 0.60*effect + 0.4*noise, 0.42 - 0.85*effect + 0.7*noise, 0.42 - 1.05*effect + 0.5*noise];
      const improvements = losses.map(v => 0.42 - v);
      ML2.safePlot(`${containerId}-plot`, [
        {type:"bar", x:labels, y:losses, name:"test loss", hovertemplate:"%{x}<br>loss=%{y:.3f}<extra></extra>"},
        {type:"scatter", x:labels, y:improvements, mode:"lines+markers", name:"improvement over baseline", yaxis:"y2", hovertemplate:"%{x}<br>improvement=%{y:.3f}<extra></extra>"}
      ], {
        title:"Ablation study: which components matter?",
        xaxis:{title:"model variant"},
        yaxis:{title:"loss", rangemode:"tozero"},
        yaxis2:{title:"improvement", overlaying:"y", side:"right", rangemode:"tozero"},
        legend:{orientation:"h", y:-0.25}
      });
      const full = losses[1];
      const worstAblation = labels.slice(2).map((name,i)=>({name, gap:losses[i+2]-full})).sort((a,b)=>b.gap-a.gap)[0];
      document.getElementById(`${containerId}-summary`).innerHTML = `<strong>Largest ablation gap:</strong> ${worstAblation.name} increases loss by about ${worstAblation.gap.toFixed(3)} compared with the full model. This component deserves explanation in the report.`;
    }
    ["noise","effect"].forEach(name => document.getElementById(`${containerId}-${name}`).addEventListener("input", draw));
    draw();
  };

  ML2.renderCh24Uncertainty = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Test size:
          <input id="${containerId}-n" type="range" min="40" max="600" step="20" value="160">
        </label>
        <label>Observed paired improvement:
          <input id="${containerId}-delta" type="range" min="0.00" max="0.15" step="0.01" value="0.06">
        </label>
        <label>SD of paired differences:
          <input id="${containerId}-sd" type="range" min="0.10" max="0.60" step="0.02" value="0.30">
        </label>
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    function normalPdf(x, mu, s) { return Math.exp(-0.5*Math.pow((x-mu)/s,2))/(s*Math.sqrt(2*Math.PI)); }
    function draw() {
      const n = Number(document.getElementById(`${containerId}-n`).value);
      const delta = Number(document.getElementById(`${containerId}-delta`).value);
      const sd = Number(document.getElementById(`${containerId}-sd`).value);
      const se = sd / Math.sqrt(n);
      const lo = delta - 1.96*se;
      const hi = delta + 1.96*se;
      const xs = Array.from({length:180}, (_,i)=>delta-4*se + 8*se*i/179);
      const ys = xs.map(x=>normalPdf(x, delta, se));
      ML2.safePlot(`${containerId}-plot`, [
        {type:"scatter", mode:"lines", x:xs, y:ys, fill:"tozeroy", name:"sampling distribution"},
        {type:"scatter", mode:"lines", x:[0,0], y:[0, Math.max(...ys)], name:"no improvement", line:{dash:"dash"}},
        {type:"scatter", mode:"lines", x:[lo,lo], y:[0, Math.max(...ys)*0.75], name:"95% lower"},
        {type:"scatter", mode:"lines", x:[hi,hi], y:[0, Math.max(...ys)*0.75], name:"95% upper"}
      ], {
        title:"Uncertainty for paired model improvement",
        xaxis:{title:"improvement in loss"},
        yaxis:{title:"approximate density"},
        legend:{orientation:"h", y:-0.22}
      });
      const verdict = lo > 0 ? "The interval is above zero, so the improvement is statistically stable under this approximation." : "The interval overlaps zero, so the evidence is not yet stable.";
      document.getElementById(`${containerId}-summary`).innerHTML = `<strong>Approximate 95% interval:</strong> [${lo.toFixed(3)}, ${hi.toFixed(3)}]. ${verdict}`;
    }
    ["n","delta","sd"].forEach(name => document.getElementById(`${containerId}-${name}`).addEventListener("input", draw));
    draw();
  };

  ML2.renderCh24Rubric = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `
      <div class="ml2-control-panel">
        <label>Project profile:
          <select id="${containerId}-profile">
            <option value="balanced">Balanced strong project</option>
            <option value="modelheavy">Strong model, weak evaluation</option>
            <option value="reportheavy">Polished report, weak theory</option>
            <option value="prototype">Early prototype</option>
          </select>
        </label>
      </div>
      <div id="${containerId}-plot" class="plotly-demo"></div>
      <div id="${containerId}-summary" class="ai-box"></div>`;
    const categories = ["Question", "Theory", "Baseline", "Method", "Evaluation", "Reproducibility", "Communication"];
    const values = {
      balanced:[4.5,4.3,4.4,4.4,4.2,4.1,4.4],
      modelheavy:[3.5,4.2,2.4,4.8,2.1,2.8,3.2],
      reportheavy:[4.1,2.2,2.8,3.0,3.0,3.5,4.8],
      prototype:[3.0,2.8,2.2,3.4,2.0,2.1,2.6]
    };
    function draw() {
      const profile = document.getElementById(`${containerId}-profile`).value;
      const r = values[profile];
      ML2.safePlot(`${containerId}-plot`, [{
        type:"scatterpolar",
        r:r.concat([r[0]]),
        theta:categories.concat([categories[0]]),
        fill:"toself",
        name:"score"
      }], {
        title:"Project quality rubric",
        polar:{radialaxis:{visible:true, range:[0,5]}},
        showlegend:false
      });
      const minIndex = r.indexOf(Math.min(...r));
      document.getElementById(`${containerId}-summary`).innerHTML = `<strong>Weakest dimension:</strong> ${categories[minIndex]}. The next revision should improve this dimension before adding more model complexity.`;
    }
    document.getElementById(`${containerId}-profile`).addEventListener("change", draw);
    draw();
  };

  // === End Chapter 24 interactives ===


})();
