/* Softmax with temperature and sampling, for the inference-line demo. The scores (logits) come
   from data/ui/<lang>.json and are illustrative; the maths is the real one:
   p_i = exp(z_i / T) / sum_j exp(z_j / T). Lower T sharpens the distribution, higher T flattens it. */
HZ.sampling = (function () {
  var T_MIN = 0.05;
  function softmax(logits, temperature) {
    var T = Math.max(T_MIN, Number(temperature) || 1);
    var scaled = logits.map(function (z) { return z / T; });
    var max = Math.max.apply(null, scaled);
    var exps = scaled.map(function (z) { return Math.exp(z - max); });
    var sum = exps.reduce(function (a, b) { return a + b; }, 0);
    return exps.map(function (e) { return e / sum; });
  }
  // r in [0, 1): inverse-CDF draw, so a fixed r gives a reproducible pick
  function sample(probs, r) {
    var acc = 0;
    for (var i = 0; i < probs.length; i++) { acc += probs[i]; if (r < acc) return i; }
    return probs.length - 1;
  }
  function argmax(probs) {
    var best = 0;
    for (var i = 1; i < probs.length; i++) if (probs[i] > probs[best]) best = i;
    return best;
  }
  // percentages that add up to exactly 100 (largest-remainder rounding) for display
  function percents(probs) {
    var raw = probs.map(function (p) { return p * 100; });
    var floor = raw.map(Math.floor);
    var left = 100 - floor.reduce(function (a, b) { return a + b; }, 0);
    raw.map(function (v, i) { return { i: i, r: v - floor[i] }; })
      .sort(function (a, b) { return b.r - a.r; })
      .slice(0, left).forEach(function (o) { floor[o.i]++; });
    return floor;
  }
  return { softmax: softmax, sample: sample, argmax: argmax, percents: percents, T_MIN: T_MIN };
})();
