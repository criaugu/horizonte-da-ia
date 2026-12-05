/* Shared maths of "Rules or examples?" (rulesVsExamples, the model fair): the same fixed test messages
   are sorted two ways.
     rules    — symbolic AI: hand-written rules (lists of words or pieces of text); a message is marked as a
                scam when at least one rule that is switched on matches it.
     examples — machine learning: a word-counting Naive Bayes classifier (multinomial, with add-one
                smoothing) learns from the training examples the person keeps and is tested on the same messages.
   The messages are invented (data/ui/labs/rules.<lang>.json); the matching, the counting and the
   probabilities are real. Pure (no DOM): tested in scripts/lab-checks/rules.js. */
HZ.rules = (function () {
  // lower case, no accents: "Prêmio" and "premio" are the same word for both systems
  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function alnum(c) { return !!c && /[a-z0-9]/.test(c); }

  // ---------- rules ----------
  // the terms of a rule that appear in the text; a term that starts or ends with a letter must stand as a
  // whole word there ("pix" does not match "pixel"); "https://" matches wherever it appears
  function matches(text, terms) {
    var t = fold(text);
    return (terms || []).filter(function (term) {
      var f = fold(term), from = 0, i;
      if (!f) return false;
      while ((i = t.indexOf(f, from)) !== -1) {
        var okStart = !alnum(f[0]) || !alnum(t[i - 1]), okEnd = !alnum(f[f.length - 1]) || !alnum(t[i + f.length]);
        if (okStart && okEnd) return true;
        from = i + 1;
      }
      return false;
    });
  }
  // every message with the rules (switched on) that fired on it; flagged when at least one fired
  function applyRules(messages, rules, on) {
    return messages.map(function (m) {
      var hits = rules.filter(function (r) { return on[r.id] && matches(m.text, r.terms).length > 0; }).map(function (r) { return r.id; });
      return { id: m.id, flagged: hits.length > 0, hits: hits };
    });
  }
  // how many messages each rule matches (scams and normal ones), switched on or not
  function ruleReach(messages, rule) {
    var out = { scam: 0, normal: 0 };
    messages.forEach(function (m) { if (matches(m.text, rule.terms).length) out[m.scam ? 'scam' : 'normal']++; });
    return out;
  }

  // ---------- examples: a word-counting Naive Bayes ----------
  // the words of a text (letters only, at least two), without the very common ones in "stop";
  // k is the folded form used for counting, s the form shown on screen
  function words(text, stop) {
    var skip = {};
    (stop || []).forEach(function (w) { skip[fold(w)] = true; });
    return String(text || '').toLowerCase().split(/[^\p{L}]+/u).filter(Boolean).map(function (s) { return { k: fold(s), s: s }; })
      .filter(function (w) { return w.k.length >= 2 && !skip[w.k]; });
  }
  function train(examples, stop) {
    var m = { docs: { scam: 0, normal: 0 }, counts: { scam: {}, normal: {} }, totals: { scam: 0, normal: 0 }, vocab: [], shown: {}, stop: stop || [] };
    var seen = {};
    examples.forEach(function (ex) {
      var c = ex.scam ? 'scam' : 'normal';
      m.docs[c]++;
      words(ex.text, stop).forEach(function (w) {
        m.counts[c][w.k] = (m.counts[c][w.k] || 0) + 1;
        m.totals[c]++;
        if (!seen[w.k]) { seen[w.k] = true; m.vocab.push(w.k); m.shown[w.k] = w.s; }
      });
    });
    return m;
  }
  // P(word | class) with add-one smoothing
  function pWord(m, c, k) { return ((m.counts[c][k] || 0) + 1) / (m.totals[c] + m.vocab.length); }
  // P(class) with add-one smoothing, so a class with no examples is very unlikely but not impossible
  function prior(m, c) { return (m.docs[c] + 1) / (m.docs.scam + m.docs.normal + 2); }
  // chance of "scam" for a text: words never seen in training are ignored; flagged above 50%
  function classify(m, text) {
    var ls = Math.log(prior(m, 'scam')), ln = Math.log(prior(m, 'normal')), push = {}, known = {}, seen = 0;
    m.vocab.forEach(function (k) { known[k] = true; });
    words(text, m.stop).forEach(function (w) {
      if (!known[w.k]) return;
      seen++;
      var a = Math.log(pWord(m, 'scam', w.k)), b = Math.log(pWord(m, 'normal', w.k));
      ls += a; ln += b;
      push[w.k] = (push[w.k] || 0) + (a - b);
    });
    var p = 1 / (1 + Math.exp(ln - ls));
    var flagged = p > 0.5;
    // the words that pushed most towards the verdict
    var top = Object.keys(push).filter(function (k) { return flagged ? push[k] > 0 : push[k] < 0; })
      .sort(function (x, y) { return Math.abs(push[y]) - Math.abs(push[x]) || (x < y ? -1 : 1); })
      .map(function (k) { return { k: k, s: m.shown[k], push: push[k] }; });
    return { p: p, flagged: flagged, top: top, known: seen };
  }
  function classifyAll(m, messages) {
    return messages.map(function (msg) { var r = classify(m, msg.text); return { id: msg.id, flagged: r.flagged, p: r.p, top: r.top, known: r.known }; });
  }
  // what the model learned: the words most typical of each kind of training message, as "n times more
  // frequent" (ratio of the smoothed frequencies); words seen at least twice first, when there are enough
  function learned(m, n) {
    var list = m.vocab.map(function (k) {
      var count = (m.counts.scam[k] || 0) + (m.counts.normal[k] || 0);
      return { k: k, s: m.shown[k], count: count, ratio: pWord(m, 'scam', k) / pWord(m, 'normal', k) };
    });
    function side(dir) {
      var all = list.filter(function (w) { return dir > 0 ? w.ratio > 1 : w.ratio < 1; });
      var often = all.filter(function (w) { return w.count >= 2; });
      var pool = often.length >= n ? often : all;
      return pool.sort(function (a, b) {
        var ra = dir > 0 ? a.ratio : 1 / a.ratio, rb = dir > 0 ? b.ratio : 1 / b.ratio;
        return rb - ra || b.count - a.count || (a.k < b.k ? -1 : 1);
      }).slice(0, n).map(function (w) { return { k: w.k, s: w.s, count: w.count, times: dir > 0 ? w.ratio : 1 / w.ratio }; });
    }
    return { scam: side(1), normal: side(-1) };
  }

  // ---------- the score, the same for both ----------
  function score(messages, rows) {
    var by = {}, out = { scams: 0, caught: 0, normals: 0, falseAlarms: 0, missed: [], wrong: [] };
    rows.forEach(function (r) { by[r.id] = r; });
    messages.forEach(function (m) {
      var f = !!(by[m.id] && by[m.id].flagged);
      if (m.scam) { out.scams++; if (f) out.caught++; else out.missed.push(m.id); }
      else { out.normals++; if (f) { out.falseAlarms++; out.wrong.push(m.id); } }
    });
    return out;
  }
  // the outcome of one message: caught, missed (a scam that got through), false (a normal one marked), passed
  function outcome(msg, flagged) { return msg.scam ? (flagged ? 'caught' : 'missed') : (flagged ? 'false' : 'passed'); }
  // the messages whose verdict changed between two runs
  function changed(before, after) {
    if (!before) return [];
    var b = {};
    before.forEach(function (r) { b[r.id] = r.flagged; });
    return after.filter(function (r) { return r.id in b && b[r.id] !== r.flagged; }).map(function (r) { return r.id; });
  }

  return { fold: fold, matches: matches, applyRules: applyRules, ruleReach: ruleReach, words: words, train: train, pWord: pWord, prior: prior,
    classify: classify, classifyAll: classifyAll, learned: learned, score: score, outcome: outcome, changed: changed };
})();
