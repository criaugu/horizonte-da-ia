/* Toy word model for the "complete the sentence" lab (training forge). It really works, in
   miniature: it counts which words followed which in the training text and turns the counts into
   chances. It looks at the last two words when it has seen them together (trigram), falls back to
   the last word (bigram), and to plain word frequency when the word is new — so the lab shows that a
   model only knows what was in its data. The training sentences come from data/ui/<lang>.json.
   Pure (no DOM): scripts/smoke-test.js runs it in a Node vm. */
HZ.wordModel = (function () {
  // words = runs of letters (any script) or digits, lower-cased; punctuation is dropped
  function words(text) {
    return (String(text || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
  }
  function bump(map, key, w) {
    var m = map[key] || (map[key] = {});
    m[w] = (m[w] || 0) + 1;
  }
  function train(sentences) {
    var model = { uni: {}, bi: {}, tri: {}, sentences: 0, tokens: 0 };
    (sentences || []).forEach(function (s) {
      var ws = words(s);
      if (!ws.length) return;
      model.sentences++;
      model.tokens += ws.length;
      ws.forEach(function (w, i) {
        model.uni[w] = (model.uni[w] || 0) + 1;
        if (i >= 1) bump(model.bi, ws[i - 1], w);
        if (i >= 2) bump(model.tri, ws[i - 2] + ' ' + ws[i - 1], w);
      });
    });
    return model;
  }
  // most frequent first; ties in alphabetical order so the display is stable
  function ranked(counts, limit) {
    var total = 0;
    var list = Object.keys(counts).map(function (w) { total += counts[w]; return { w: w, n: counts[w] }; });
    list.sort(function (a, b) { return b.n - a.n || (a.w < b.w ? -1 : a.w > b.w ? 1 : 0); });
    return { total: total, cands: list.slice(0, limit || 6).map(function (c) { return { w: c.w, n: c.n, p: c.n / total }; }) };
  }
  // context: 2 = last two words seen together, 1 = only the last word, 0 = word never seen
  function predict(model, prefix, limit) {
    var ws = words(prefix);
    if (!ws.length) return { context: -1, words: [], cands: [], total: 0 };
    var a = ws[ws.length - 2], b = ws[ws.length - 1];
    var r;
    if (a && model.tri[a + ' ' + b]) { r = ranked(model.tri[a + ' ' + b], limit); r.context = 2; r.words = [a, b]; }
    else if (model.bi[b]) { r = ranked(model.bi[b], limit); r.context = 1; r.words = [b]; }
    else { r = ranked(model.uni, limit); r.context = 0; r.words = [b]; }
    return r;
  }
  // chance of one specific next word in the same context (0 when never seen there)
  function chanceOf(model, prefix, word) {
    var w = words(word)[0];
    if (!w) return null;
    var r = predict(model, prefix, Infinity);
    var hit = r.cands.filter(function (c) { return c.w === w; })[0];
    return { word: w, p: hit ? hit.p : 0 };
  }
  return { words: words, train: train, predict: predict, chanceOf: chanceOf };
})();
