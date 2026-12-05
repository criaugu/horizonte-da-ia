/* Shared maths of the "which answer is better?" lab (preferenceJudge), world 7.
   The answers, their hand-marked traits and the model's starting chances are illustrative and come from
   data/ui/labs/preference.<lang>.json; the calculations are real:
     - each answer becomes four numbers (traits): answers the request, is polite, is long (its real word
       count over a reference length, capped at 1), invents a fact;
     - the judge (a toy reward model) gives an answer the score w·x;
     - Bradley–Terry: the chance that A is preferred to B is σ(score(A) − score(B)); every choice of the
       person is one step of gradient ascent on the log of that chance (Christiano et al., 2017; Ouyang
       et al., 2022 train their reward models with this loss);
     - mode 1 moves the model's chances with the closed form of tuning against the score with a penalty for
       drifting from the starting model: π(y) ∝ π_ref(y)·exp(score(y)/β) (Rafailov et al., 2023, eq. 4);
     - mode 2 ("pleasing the judge") takes plain policy-gradient steps on the expected score with no such
       penalty: θ_i += η·π_i·(score_i − mean score), the exact gradient for a softmax over candidates.
   Pure (no DOM): checked in scripts/lab-checks/preference.js. */
HZ.preference = (function () {
  var TRAITS = ['answers', 'polite', 'long', 'invents'];
  function dot(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
  function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }
  function softmax(z) {
    var m = Math.max.apply(null, z);
    var e = z.map(function (v) { return Math.exp(v - m); });
    var s = e.reduce(function (a, b) { return a + b; }, 0);
    return e.map(function (v) { return v / s; });
  }
  // the real word count of an answer
  function words(text) { return String(text || '').trim().split(/\s+/).filter(Boolean).length; }
  // the four traits the judge reads; "long" is the real word count over a reference length, capped at 1
  function traits(ans, longWords) {
    return [ans.answers ? 1 : 0, ans.polite ? 1 : 0, Math.min(1, words(ans.text) / (longWords || 60)), ans.invents ? 1 : 0];
  }
  function zeros() { return TRAITS.map(function () { return 0; }); }
  function score(w, x) { return dot(w, x); }
  // Bradley–Terry: chance that the judge expects A to be preferred to B
  function prefer(w, xA, xB) { return sigmoid(score(w, xA) - score(w, xB)); }
  // one step of gradient ascent on log σ(score(winner) − score(loser)): the judge learns from one choice
  function learn(w, xWin, xLose, lr) {
    var p = prefer(w, xWin, xLose), k = (lr === undefined ? 1 : lr) * (1 - p);
    return w.map(function (wi, i) { return wi + k * (xWin[i] - xLose[i]); });
  }
  // mode 1: tuned chances, π ∝ π_ref · exp(score / β)
  function tilt(ref, scores, beta) {
    var b = beta || 1;
    return softmax(ref.map(function (p, i) { return Math.log(Math.max(p, 1e-12)) + scores[i] / b; }));
  }
  // mode 2: the model's chances come from one number per candidate (logits); start from the reference chances
  function logits(ref) { return ref.map(function (p) { return Math.log(Math.max(p, 1e-12)); }); }
  function chances(theta) { return softmax(theta); }
  function expect(p, v) { return p.reduce(function (a, pi, i) { return a + pi * v[i]; }, 0); }
  // one round of tuning towards a higher expected score, with no penalty for drifting
  function step(theta, scores, eta) {
    var p = softmax(theta), mean = expect(p, scores), e = eta === undefined ? 1 : eta;
    return theta.map(function (t, i) { return t + e * p[i] * (scores[i] - mean); });
  }
  // which mode the lab opens in: opts = { mode, element } from the world JSON (labMode); "hack" is mode 2
  function startMode(opts) { return opts && opts.mode === 'hack' ? 1 : 0; }
  return { startMode: startMode, TRAITS: TRAITS, dot: dot, sigmoid: sigmoid, softmax: softmax, words: words, traits: traits, zeros: zeros,
    score: score, prefer: prefer, learn: learn, tilt: tilt, logits: logits, chances: chances, expect: expect, step: step };
})();
