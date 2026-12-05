/* Shared maths of the "shuffle the sentence" (position mark) and "the mask" (causal mask) labs.
   The word vectors and the compatibility scores are illustrative and come from data/ui/<lang>.json;
   the calculations are real: scaled dot-product attention with softmax, the sinusoidal position mark
   of the original Transformer added to each vector, and the causal mask that gives every later word
   a weight of zero. Pure (no DOM): tested in scripts/smoke-test.js. */
HZ.order = (function () {
  function dot(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
  function softmax(z) {
    var m = Math.max.apply(null, z.filter(function (v) { return v !== -Infinity; }));
    var e = z.map(function (v) { return v === -Infinity ? 0 : Math.exp(v - m); });
    var s = e.reduce(function (a, b) { return a + b; }, 0);
    return e.map(function (v) { return v / s; });
  }
  // the position mark: sin and cos waves of different lengths, one pair per two numbers of the vector
  function mark(pos, d) {
    var out = [];
    for (var i = 0; i < d; i++) {
      var k = Math.pow(10000, (2 * Math.floor(i / 2)) / d);
      out.push(i % 2 === 0 ? Math.sin(pos / k) : Math.cos(pos / k));
    }
    return out;
  }
  // the vectors of a sentence, with or without the mark of each word's place in the line
  function vectors(table, words, withMark) {
    return words.map(function (w, p) {
      var v = table[String(w).toLowerCase()];
      if (!v) return null;
      if (!withMark) return v.slice();
      var m = mark(p, v.length);
      return v.map(function (x, i) { return x + m[i]; });
    });
  }
  // what the word at "focus" receives from the others: weights by softmax of q·k / √d, then the weighted mix
  function attend(vecs, focus, masked) {
    var q = vecs[focus], d = q.length;
    var z = vecs.map(function (k, j) { return masked && j > focus ? -Infinity : dot(q, k) / Math.sqrt(d); });
    var w = softmax(z);
    var mix = q.map(function (_, i) { return vecs.reduce(function (a, v, j) { return a + w[j] * v[i]; }, 0); });
    return { weights: w, mix: mix };
  }
  function same(a, b, eps) { return a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) < (eps || 1e-9); }); }
  // the mask lab: illustrative compatibility scores, real softmax, later words get -∞ (weight zero)
  function masked(scores, focus, on) {
    return softmax(scores[focus].map(function (v, j) { return on && j > focus ? -Infinity : v; }));
  }
  return { dot: dot, softmax: softmax, mark: mark, vectors: vectors, attend: attend, same: same, masked: masked };
})();
