/* Shared maths of the training-forge labs (world 6). Pure (no DOM): tested in scripts/lab-checks/training.js.
     lossBet       — "bet the chips": 100 chips spread over candidate next words; when the word is revealed,
                     the loss is the real cross-entropy, −ln(share of chips on the word that came).
                     Every word keeps at least 1 chip: with 0 the loss would be infinite, and a real model's
                     softmax never gives exactly 0%.
     weightDescent — "walk down the mountain": a one-weight model (output = weight × input), a real
                     half-mean-squared-error loss over a few illustrative points, its real gradient
                     and plain gradient-descent steps (new weight = weight − rate × gradient).
   The sentences and the points come from data/ui/labs/training.<lang>.json; the calculations are real. */
HZ.descent = (function () {
  // ---------- the loss of a bet ----------
  function crossEntropy(p) { return -Math.log(p); }
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  // the share of chips on the word that came, and its loss
  function betLoss(chips, answer) {
    var total = sum(chips), p = total > 0 ? chips[answer] / total : 0;
    return { p: p, loss: p > 0 ? crossEntropy(p) : Infinity };
  }
  // the same number of chips on every word (the remainder goes to the first ones)
  function even(n, total) {
    var base = Math.floor(total / n), out = [];
    for (var i = 0; i < n; i++) out.push(base + (i < total - base * n ? 1 : 0));
    return out;
  }
  // set word i to v chips and spread the rest over the other words in proportion to what each one had
  // above the minimum; whole chips only (largest remainder), the total never changes, nobody goes below min
  function rebalance(chips, i, v, min) {
    var n = chips.length, total = sum(chips);
    min = min || 0;
    var hi = total - min * (n - 1);
    v = Math.max(min, Math.min(hi, Math.round(v)));
    var rest = total - v - min * (n - 1);           // chips to share above the minimum
    var others = [], weights = [];
    for (var j = 0; j < n; j++) if (j !== i) { others.push(j); weights.push(Math.max(0, chips[j] - min)); }
    var wsum = sum(weights);
    if (wsum <= 0) { weights = weights.map(function () { return 1; }); wsum = weights.length; }
    var exact = weights.map(function (w) { return rest * w / wsum; });
    var floor = exact.map(Math.floor), left = rest - sum(floor);
    var order = exact.map(function (x, k) { return { k: k, r: x - floor[k] }; }).sort(function (a, b) { return b.r - a.r || a.k - b.k; });
    for (var q = 0; q < left; q++) floor[order[q].k]++;
    var out = chips.slice();
    out[i] = v;
    others.forEach(function (j, k) { out[j] = min + floor[k]; });
    return out;
  }
  // which band of the meter a loss falls in: bands = upper limits, ascending
  function band(loss, limits) {
    for (var i = 0; i < limits.length; i++) if (loss < limits[i]) return i;
    return limits.length;
  }

  // ---------- one weight, a valley-shaped loss ----------
  // points: [{x, y}]; the model's output is weight × x
  function lossAt(w, pts) {
    return pts.reduce(function (s, p) { var e = w * p.x - p.y; return s + 0.5 * e * e; }, 0) / pts.length;
  }
  // the real derivative of that loss with respect to the weight: how much the loss would change if the
  // weight grew a little; positive means growing the weight makes the loss go up
  function gradAt(w, pts) {
    return pts.reduce(function (s, p) { return s + p.x * (w * p.x - p.y); }, 0) / pts.length;
  }
  function step(w, rate, pts) { return w - rate * gradAt(w, pts); }
  // the bottom of the valley (least squares through the origin) and its curvature
  function best(pts) {
    var xy = pts.reduce(function (s, p) { return s + p.x * p.y; }, 0), xx = pts.reduce(function (s, p) { return s + p.x * p.x; }, 0);
    return xy / xx;
  }
  function curvature(pts) { return pts.reduce(function (s, p) { return s + p.x * p.x; }, 0) / pts.length; }
  function run(w0, rate, n, pts) {
    var path = [w0];
    for (var i = 0; i < n; i++) path.push(step(path[path.length - 1], rate, pts));
    return path;
  }
  // what the walk is doing, read from the real path (no preset answer):
  // 'start' no step yet; 'diverge' each step lands farther from the bottom; 'oscillate' it jumped over the
  // bottom; 'arrived' close to the bottom; 'descending' same side, going down well; 'slow' same side, each
  // step covering less than a fifth of what is left
  function describe(path, pts, near) {
    var n = path.length - 1, b = best(pts);
    near = near || 0.05;
    if (n < 1) return 'start';
    var d = path[n] - b, prev = path[n - 1] - b;
    if (Math.abs(d) > Math.abs(prev) * 1.0001 && Math.abs(d) > near) return 'diverge';
    if (Math.abs(d) <= near) return 'arrived';
    if (d * prev < 0) return 'oscillate';
    return Math.abs(d) > Math.abs(prev) * 0.8 ? 'slow' : 'descending';
  }

  return {
    crossEntropy: crossEntropy, betLoss: betLoss, even: even, rebalance: rebalance, band: band,
    lossAt: lossAt, gradAt: gradAt, step: step, best: best, curvature: curvature, run: run, describe: describe
  };
})();
