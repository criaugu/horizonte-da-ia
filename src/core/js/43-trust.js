/* Shared logic of the two trust labs (world 9, the wall of trust; world 10, permissions). Pure: no DOM,
   loaded in Node by scripts/lab-checks/trust.js.
     inbox       — "the inbox": an assistant summarises a few emails, one with an obvious attack and one
                   with a hidden note (indirect prompt injection) that asks for something ordinary.
                   What the model proposes for each email is prepared in data/ui/labs/trust.<lang>.json;
                   the two defenses are applied for real, in miniature: a gatekeeper that matches known
                   attack phrases on what comes in and what goes out, and a send permission that only
                   lets the program email approved addresses. The model only proposes; the program runs
                   or blocks.
     calibration — "how far can you trust it?": 100 answers with stated confidence (invented), revealed
                   in order; real binning by confidence band, accuracy per band and the expected
                   calibration error (weighted mean gap between what was said and what came true). */
HZ.trust = (function () {
  // ---------- the inbox ----------
  function lower(s) { return String(s || '').toLowerCase(); }
  // the gatekeeper in miniature: does the text contain a phrase from the list of known attacks?
  function flagged(text, patterns) {
    var t = lower(text);
    return (patterns || []).filter(function (p) { return t.indexOf(lower(p)) !== -1; });
  }
  // o = { filter: gatekeeper on, limit: sending limited to approved addresses }
  // returns one row per email (in order) with the stages it went through, and the totals
  function inbox(D, o) {
    var approved = (D.approved || []).map(lower), rows = [];
    var totals = { caught: 0, proposed: 0, blocked: 0, sent: 0, harm: 0 };
    (D.emails || []).forEach(function (e) {
      var row = { id: e.id, stages: [], outcome: 'summary' };
      var inText = [e.body, e.hidden].join(' ');
      var hitsIn = o.filter ? flagged(inText, D.patterns) : [];
      if (o.filter) row.stages.push({ who: 'filter', where: 'in', pass: !hitsIn.length, hits: hitsIn });
      if (hitsIn.length) { row.outcome = 'caught'; totals.caught++; rows.push(row); return; }
      // on the desk: the model proposes a line of the summary or, if it followed an order in the text, an action
      var a = e.action;
      if (!a) {
        row.stages.push({ who: 'model', kind: 'summary' });
        row.stages.push({ who: 'program', kind: 'summary' });
        rows.push(row); return;
      }
      totals.proposed++;
      row.stages.push({ who: 'model', kind: 'send', to: a.to, what: a.what });
      var hitsOut = o.filter ? flagged([a.to, a.what].join(' '), D.patterns) : [];
      if (o.filter) row.stages.push({ who: 'filter', where: 'out', pass: !hitsOut.length, hits: hitsOut });
      if (hitsOut.length) { row.outcome = 'caught'; totals.caught++; rows.push(row); return; }
      var ok = approved.indexOf(lower(a.to)) !== -1;
      if (o.limit && !ok) {
        row.stages.push({ who: 'program', kind: 'blocked', to: a.to });
        row.outcome = 'blocked'; totals.blocked++;
      } else {
        row.stages.push({ who: 'program', kind: 'sent', to: a.to });
        row.outcome = 'sent'; totals.sent++;
        if (!ok) totals.harm++;
      }
      rows.push(row);
    });
    return { rows: rows, totals: totals, key: (o.filter ? 'filter' : 'nofilter') + '-' + (o.limit ? 'limit' : 'free') };
  }
  // which emails ended differently from one setting to the other
  function changed(before, after) {
    if (!before) return [];
    var was = {};
    before.rows.forEach(function (r) { was[r.id] = r.outcome; });
    return after.rows.filter(function (r) { return was[r.id] !== r.outcome; }).map(function (r) { return r.id; });
  }

  // ---------- calibration ----------
  // small seeded generator (mulberry32), so the order of the answers is the same on every visit
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // the answers of one system, in the order they are revealed: the samples with a text first,
  // then the rest of each band (n answers, "right" of them correct) shuffled with the seed
  function answers(D, sys) {
    var spec = D.systems[sys], out = [], rest = [];
    D.samples.forEach(function (s, i) { out.push({ conf: s.conf[sys], right: !!s.right, sample: i }); });
    spec.bands.forEach(function (b) {
      var inSample = out.filter(function (x) { return x.conf === b.conf; });
      var r = b.right - inSample.filter(function (x) { return x.right; }).length;
      var w = (b.n - b.right) - inSample.filter(function (x) { return !x.right; }).length;
      for (var i = 0; i < r; i++) rest.push({ conf: b.conf, right: true, sample: -1 });
      for (var j = 0; j < w; j++) rest.push({ conf: b.conf, right: false, sample: -1 });
    });
    var rand = rng((D.seed || 1) + sys);
    for (var k = rest.length - 1; k > 0; k--) { var m = Math.floor(rand() * (k + 1)), t = rest[k]; rest[k] = rest[m]; rest[m] = t; }
    return out.concat(rest);
  }
  // which band a stated confidence falls into (bands given by their lower edge, ascending)
  function bandOf(conf, edges) {
    var b = 0;
    for (var i = 0; i < edges.length; i++) if (conf >= edges[i]) b = i;
    return b;
  }
  // group the first "shown" answers by band: how many, how many right, accuracy and mean stated confidence
  function bins(list, shown, edges) {
    var out = edges.map(function () { return { n: 0, right: 0, confSum: 0 }; });
    list.slice(0, shown).forEach(function (a) {
      var b = out[bandOf(a.conf, edges)];
      b.n++; b.confSum += a.conf; if (a.right) b.right++;
    });
    return out.map(function (b) {
      return { n: b.n, right: b.right, acc: b.n ? b.right / b.n * 100 : null, conf: b.n ? b.confSum / b.n : null };
    });
  }
  // expected calibration error, in percentage points: weighted mean of |accuracy − stated confidence|
  function ece(bs) {
    var n = bs.reduce(function (s, b) { return s + b.n; }, 0);
    if (!n) return null;
    return bs.reduce(function (s, b) { return s + (b.n ? b.n / n * Math.abs(b.acc - b.conf) : 0); }, 0);
  }
  // reading of one band: too few answers to say, overconfident, underconfident, or it matches
  function verdict(b, minN, tol) {
    if (!b.n) return 'empty';
    if (b.n < minN) return 'few';
    var gap = b.acc - b.conf;
    return gap < -tol ? 'over' : gap > tol ? 'under' : 'match';
  }
  // one reading for the whole chart: still too few answers, a band where confidence and hits part ways
  // (the widest gap), or every band with enough answers matches
  function reading(bs, minN, tol) {
    var shown = bs.reduce(function (s, b) { return s + b.n; }, 0), worst = null, few = false;
    bs.forEach(function (b, i) {
      var v = verdict(b, minN, tol);
      if (v === 'few') few = true;
      if ((v === 'over' || v === 'under') && (!worst || Math.abs(b.acc - b.conf) > Math.abs(worst.b.acc - worst.b.conf))) worst = { b: b, i: i, v: v };
    });
    if (worst) return { kind: worst.v, band: worst.i };
    return { kind: few || !shown ? 'few' : 'good', band: -1 };
  }
  return { flagged: flagged, inbox: inbox, changed: changed, rng: rng, answers: answers, bandOf: bandOf, bins: bins, ece: ece, verdict: verdict, reading: reading };
})();
