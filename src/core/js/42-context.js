/* Shared maths of "the full table" (context window). Two parts:
     1. the table: a fixed limit of tokens; the answer you will generate also takes room (a fixed
        reserve). When a new paper does not fit, the system around the model (not the model) applies
        one of three rules: refuse the request (error), drop the oldest papers, or replace the oldest
        papers with a shorter summary. Papers marked "keep" (the system prompt) stay. The token counts
        arrive ready (the interface counts them with HZ.toyTokenizer); sums and rules are real; the
        summary's size is a ratio of the summarized tokens, set in data/ui/<lang>.json (illustrative).
     2. lost in the middle: the chance of the answer being used, by the place of the paper that holds
        it in a pile. The anchors (first, middle, last, per pile size) are illustrative numbers in
        data/ui/<lang>.json, shaped like the U curve of Liu et al. (2023); between them the curve is
        the parabola through the three anchors.
   Pure (no DOM): tested in scripts/lab-checks/context.js. */
HZ.contextDesk = (function () {
  var RULES = ['refuse', 'drop', 'summarize'];
  function sum(list) { return (list || []).reduce(function (a, b) { return a + (Number(b) || 0); }, 0); }
  function tokensOf(desk) { return (desk || []).map(function (p) { return p.tokens; }); }
  // tokens in use: the papers on the table plus the room kept for the answer
  function load(desk, reserve) { return sum(tokensOf(desk)) + (Number(reserve) || 0); }
  function ids(list) {
    var out = [];
    list.forEach(function (p) { if (p.of) out = out.concat(p.of); else out.push(p.id); });
    return out;
  }
  /* put paper "add" ({ id, tokens }) on the table "desk" (list of { id, tokens, keep?, of? }, oldest
     first). Returns { ok, desk, used, after, free, short, dropped: [ids], summarized: [ids],
     summary: { id: 'summary', tokens, of } | null }. The desk passed in is never changed. */
  function place(desk, add, limit, reserve, rule, ratio) {
    desk = (desk || []).slice();
    var used = load(desk, reserve), after = used + (Number(add.tokens) || 0);
    var out = { ok: false, desk: desk, used: used, after: after, free: Math.max(0, limit - used), short: Math.max(0, after - limit),
      rule: rule, dropped: [], summarized: [], summary: null };
    if (after <= limit) { out.ok = true; out.desk = desk.concat([add]); out.used = after; out.free = limit - after; return out; }
    var movable = desk.filter(function (p) { return !p.keep; });
    var fixed = load(desk.filter(function (p) { return p.keep; }), reserve) + add.tokens;
    if (rule === 'drop') {
      // the oldest papers leave whole, one by one, until the new one fits
      for (var k = 1; k <= movable.length; k++) {
        var rest = movable.slice(k);
        if (fixed + sum(tokensOf(rest)) <= limit) {
          var gone = movable.slice(0, k);
          out.ok = true; out.dropped = ids(gone);
          out.desk = desk.filter(function (p) { return gone.indexOf(p) < 0; }).concat([add]);
          break;
        }
      }
    } else if (rule === 'summarize') {
      // the oldest papers (an earlier summary included) become one shorter summary, in their place
      for (var j = 1; j <= movable.length; j++) {
        var old = movable.slice(0, j), s = Math.max(1, Math.ceil(sum(tokensOf(old)) * ratio));
        if (fixed + s + sum(tokensOf(movable.slice(j))) <= limit) {
          var summary = { id: 'summary', tokens: s, of: ids(old) };
          var first = desk.indexOf(old[0]);
          out.ok = true; out.summary = summary;
          out.summarized = ids(old.filter(function (p) { return !p.of; }));
          out.desk = desk.map(function (p, i) { return i === first ? summary : p; })
            .filter(function (p) { return old.indexOf(p) < 0; }).concat([add]);
          break;
        }
      }
    }
    if (out.ok) { out.used = load(out.desk, reserve); out.free = limit - out.used; }
    return out;
  }
  // the parabola through (0, a), (0.5, m), (1, b): Lagrange interpolation of the three anchors
  function quad(a, m, b, x) {
    return a * 2 * (x - 0.5) * (x - 1) - m * 4 * x * (x - 1) + b * 2 * x * (x - 0.5);
  }
  // the anchors of a pile size (the closest one if the size is not listed)
  function anchor(n, anchors) {
    var best = null;
    (anchors || []).forEach(function (a) { if (!best || Math.abs(a.n - n) < Math.abs(best.n - n)) best = a; });
    return best;
  }
  // chance (0 to 1) of the answer being used when its paper is at place pos (1 = first read) of a pile of n
  function chance(pos, n, anchors) {
    var a = anchor(n, anchors);
    if (!a) return 0;
    var x = n > 1 ? (Math.min(Math.max(pos, 1), n) - 1) / (n - 1) : 0;
    return Math.min(100, Math.max(0, quad(a.start, a.middle, a.end, x))) / 100;
  }
  function curve(n, anchors) {
    var out = [];
    for (var p = 1; p <= n; p++) out.push(chance(p, n, anchors));
    return out;
  }
  // where in the pile a place is: the first fifth, the last fifth, or the middle
  function zone(pos, n) {
    var x = n > 1 ? (pos - 1) / (n - 1) : 0;
    return x <= 0.2 ? 'start' : x >= 0.8 ? 'end' : 'middle';
  }
  // the same relative place in a pile of another size
  function rescale(pos, from, to) {
    if (from <= 1 || to <= 1) return 1;
    return Math.round((pos - 1) / (from - 1) * (to - 1)) + 1;
  }
  return { RULES: RULES, sum: sum, load: load, place: place, quad: quad, anchor: anchor, chance: chance, curve: curve, zone: zone, rescale: rescale };
})();
