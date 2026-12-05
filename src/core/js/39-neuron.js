/* Shared maths of the world 5 labs (the neuron workshop):
     neuronUnit — one unit: each input times its weight, plus the bias, then the activation
                  (ReLU, the hard cut, or GELU, the smooth curve). Real calculation.
     layerNorm  — layer normalization: subtract the mean of the vector, divide by its standard deviation
                  (Ba et al., 2016, without the learned gain and offset), side by side with RMSNorm, which
                  only divides by the root mean square (Zhang & Sennrich, 2019). Real calculation: multiplying
                  the input by any positive number leaves both outputs unchanged (scale invariance).
   The example numbers are illustrative and come from data/ui/labs/neuron.<lang>.json.
   Pure (no DOM): tested in scripts/lab-checks/neuron.js. */
HZ.neuron = (function () {
  // error function, Abramowitz & Stegun 7.1.26 (absolute error below 1.5e-7): enough for two decimals
  function erf(x) {
    var s = x < 0 ? -1 : 1, a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
    return s * y;
  }
  // the hard cut: negatives become zero, positives pass as they are
  function relu(z) { return z > 0 ? z : 0; }
  // the smooth curve: z times the chance that a standard normal number is below z (GELU, Hendrycks & Gimpel, 2016)
  function gelu(z) { return 0.5 * z * (1 + erf(z / Math.SQRT2)); }
  var ACTIVATIONS = { relu: relu, gelu: gelu };
  function activate(z, kind) { return (ACTIVATIONS[kind] || relu)(z); }
  // one unit: products input × weight, the weighted sum plus the bias, the output after the activation
  function unit(x, w, b, kind) {
    var products = x.map(function (v, i) { return v * w[i]; });
    var sum = products.reduce(function (a, p) { return a + p; }, 0) + b;
    return { products: products, sum: sum, out: activate(sum, kind) };
  }

  function mean(v) { return v.reduce(function (a, x) { return a + x; }, 0) / v.length; }
  // population variance (divides by n), as in layer normalization
  function variance(v) { var m = mean(v); return mean(v.map(function (x) { return (x - m) * (x - m); })); }
  function scale(v, k) { return v.map(function (x) { return x * k; }); }
  // layer normalization: (x − mean) / √(variance + eps); eps keeps the division away from zero
  function layerNorm(v, eps) {
    var m = mean(v), va = variance(v), sd = Math.sqrt(va + (eps === undefined ? 1e-5 : eps));
    return { mean: m, std: Math.sqrt(va), out: v.map(function (x) { return (x - m) / sd; }) };
  }
  // RMSNorm (Zhang & Sennrich, 2019): no mean subtraction, divide by the root of the mean of the squares
  function rmsNorm(v, eps) {
    var rms = Math.sqrt(mean(v.map(function (x) { return x * x; }))), d = Math.sqrt(rms * rms + (eps === undefined ? 1e-5 : eps));
    return { rms: rms, out: v.map(function (x) { return x / d; }) };
  }
  // the same numbers, rounded to "d" decimals (what the person sees)
  function round(x, d) { var k = Math.pow(10, d || 0), r = Math.round(x * k) / k; return r === 0 ? 0 : r; }
  function same(a, b, eps) { return a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) < (eps || 1e-9); }); }

  return { erf: erf, relu: relu, gelu: gelu, activate: activate, unit: unit, mean: mean, variance: variance, scale: scale, layerNorm: layerNorm, rmsNorm: rmsNorm, round: round, same: same, kinds: Object.keys(ACTIVATIONS) };
})();
