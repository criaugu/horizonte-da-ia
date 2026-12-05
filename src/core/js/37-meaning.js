/* Shared maths of the "map of neighbours" (semantic field) and "who does this word depend on"
   (transformer tower) labs. The word positions and the attention weights are illustrative and come
   from data/ui/<lang>.json; the calculations are real: nearest neighbours by distance, and the word's
   position in context as an attention-weighted mix of the words it attends to — which is what
   attention does with vectors, here in two dimensions. Pure (no DOM): tested in scripts/smoke-test.js. */
HZ.meaning = (function () {
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function byWord(list) {
    var m = {};
    (list || []).forEach(function (it) { m[it.w.toLowerCase()] = it; });
    return m;
  }
  function nearest(list, word, k) {
    var me = byWord(list)[String(word).toLowerCase()];
    if (!me) return [];
    return list.filter(function (it) { return it !== me; })
      .map(function (it) { return { item: it, d: dist(me, it) }; })
      .sort(function (a, b) { return a.d - b.d || (a.item.w < b.item.w ? -1 : 1); })
      .slice(0, k || 3).map(function (o) { return o.item; });
  }
  // position of words[focus] after attending: base + alpha * (weighted mean of the other mapped words - base).
  // Words with no position on the map (articles, prepositions) take part in attention but not in the move.
  function mix(list, words, weights, focus, alpha) {
    var pos = byWord(list), base = pos[String(words[focus]).toLowerCase()];
    if (!base) return null;
    var sx = 0, sy = 0, sw = 0;
    words.forEach(function (w, i) {
      var p = pos[String(w).toLowerCase()];
      if (i === focus || !p) return;
      sx += weights[i] * p.x; sy += weights[i] * p.y; sw += weights[i];
    });
    if (!sw) return { x: base.x, y: base.y };
    var a = alpha === undefined ? 0.8 : alpha;
    return { x: base.x + a * (sx / sw - base.x), y: base.y + a * (sy / sw - base.y) };
  }
  // the group a point now sits closest to (by its nearest mapped word)
  function closestGroup(list, point) {
    var best = null;
    list.forEach(function (it) { if (it.g && (!best || dist(point, it) < dist(point, best))) best = it; });
    return best ? best.g : null;
  }
  return { dist: dist, nearest: nearest, mix: mix, closestGroup: closestGroup };
})();
