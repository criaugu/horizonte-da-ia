/* World 7 lab, same pattern as 57-labs-order.js (DOM, keyboard and screen-reader accessible):
     preferenceJudge — "which answer is better?": the person picks the better of two answers, several rounds;
                       a toy judge (reward model: weights over four readable traits) learns from each choice
                       with the Bradley–Terry rule, and the model's chances on a new request move towards the
                       judge's score (before and after bars). Mode 2, "pleasing the judge": a judge that gives
                       extra points to long answers, and rounds of tuning that make answers longer, not better.
   Maths in 41-preference.js (HZ.preference); every word and demo answer comes from data/ui/labs/preference.<lang>.json. */
HZ.labState.preference = { lang: null, mode: 0, seen: 0, w: null, last: null, defect: true, theta: null, rounds: 0, prevP: null };

(function () {
  var el = HZ.dom.el, P = HZ.preference;
  function num(v, d) {
    var n = d === undefined ? 2 : d;
    try { return v.toLocaleString(HZ.prefs.lang === 'pt' ? 'pt-BR' : 'en', { minimumFractionDigits: n, maximumFractionDigits: n }); }
    catch (e) { return v.toFixed(n); }
  }
  function signed(v) { return (v > 0.004 ? '+' : v < -0.004 ? '−' : '') + num(Math.abs(v)); }
  function pct(p) { return Math.round(p * 100); }
  function names() { return HZ.tData('hzPrefTraitNames') || []; }
  // one bar with its percentage written next to it
  function bar(p, cls, text) {
    return el('span', { class: 'hz-pref-barrow ' + cls }, [
      el('span', { class: 'hz-pref-bar', 'aria-hidden': 'true' }, [el('span', { class: 'hz-pref-fill', style: 'width:' + Math.max(0, Math.min(100, pct(p))) + '%' })]),
      el('span', { class: 'hz-pref-pct', text: text })
    ]);
  }
  // the four traits the judge reads, each also written as text
  function traitList(x, ans, longWords, label) {
    var N = names();
    return el('ul', { class: 'hz-pref-traits', 'aria-label': label }, x.map(function (v, i) {
      var value = i === 2 ? HZ.t('hzPrefLongValue', { v: num(v), n: P.words(ans.text) }) : HZ.t(v ? 'hzPrefYes' : 'hzPrefNo');
      return el('li', { class: v ? 'is-on' : '' }, [HZ.t('hzPrefTraitRow', { name: N[i], value: value })]);
    }));
  }
  // the judge's weights as signed bars; the ones that just changed carry the word "rose"/"fell"
  function weightList(w, prev, label) {
    var N = names(), max = Math.max.apply(null, w.map(Math.abs).concat([1]));
    return el('ul', { class: 'hz-pref-weights', 'aria-label': label }, w.map(function (v, i) {
      var d = prev ? v - prev[i] : 0, moved = Math.abs(d) > 0.005, half = Math.round(Math.min(1, Math.abs(v) / max) * 50);
      return el('li', { class: 'hz-pref-weight' + (moved ? ' is-changed' : '') }, [
        el('span', { class: 'hz-pref-wname', text: N[i] }),
        el('span', { class: 'hz-pref-track', 'aria-hidden': 'true' }, [el('span', { class: 'hz-pref-wfill' + (v < 0 ? ' is-neg' : ''), style: (v < 0 ? 'right' : 'left') + ':50%;width:' + half + '%' })]),
        el('span', { class: 'hz-pref-wval', text: signed(v) }),
        el('span', { class: 'hz-pref-moved', text: moved ? HZ.t(d > 0 ? 'hzPrefRose' : 'hzPrefFell') : '' })
      ]);
    }));
  }
  function moveMark(now, before) {
    var d = pct(now) - pct(before);
    return d === 0 ? '' : HZ.t(d > 0 ? 'hzPrefRose' : 'hzPrefFell');
  }
  function stepTitle(text) { return el('h4', { class: 'hz-label hz-pref-step', text: text }); }

  // ---------- mode 1: you choose, the judge learns, the chances follow ----------
  function chooseMode(panel, live, S) {
    var D = HZ.tData('hzDemoPref');
    if (!D || !Array.isArray(D.pairs) || !D.test) return;
    var LW = D.longWords, ref = D.test.cands.map(function (c) { return c.ref; });
    var xs = D.test.cands.map(function (c) { return P.traits(c, LW); });
    if (!S.w) S.w = P.zeros();
    var title = stepTitle(''), prompt = el('p', { class: 'hz-pref-prompt' }), guess = el('p', { class: 'hz-note' });
    var cards = ['A', 'B'].map(function (x) {
      var c = { x: x, text: el('p', { class: 'hz-pref-text' }), traits: el('div') };
      c.btn = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzPrefPick', { x: x }), onclick: function () { pick(x); } });
      c.box = el('div', { class: 'hz-pref-ans' }, [el('p', { class: 'hz-field-label', text: HZ.t('hzPrefAnswer', { x: x }) }), c.text, c.traits, c.btn]);
      return c;
    });
    var weights = el('div'), seen = el('p', { class: 'hz-lab-count' });
    var cands = el('ol', { class: 'hz-pref-cands', 'aria-label': HZ.t('hzPrefCandsLabel') });
    var rows = D.test.cands.map(function (c, i) {
      var r = { score: el('span', { class: 'hz-pref-meta' }), bars: el('div', { class: 'hz-pref-bars' }), mark: el('span', { class: 'hz-pref-moved' }) };
      r.li = el('li', { class: 'hz-pref-cand' }, [
        el('p', { class: 'hz-field-label' }, [HZ.t('hzPrefCand', { n: i + 1 }), ' ', r.mark]),
        el('p', { class: 'hz-pref-text', text: c.text }),
        traitList(xs[i], c, LW, HZ.t('hzPrefTraitsLabel', { x: i + 1 })), r.score, r.bars]);
      cands.appendChild(r.li);
      return r;
    });
    function pair() { return D.pairs[S.seen % D.pairs.length]; }
    function now() { return P.tilt(ref, xs.map(function (x) { return P.score(S.w, x); }), D.beta); }
    function render() {
      var pr = pair(), xa = P.traits(pr.a, LW), xb = P.traits(pr.b, LW), pa = P.prefer(S.w, xa, xb);
      title.textContent = HZ.t('hzPrefStep1', { n: (S.seen % D.pairs.length) + 1, total: D.pairs.length });
      prompt.textContent = HZ.t('hzPrefPrompt', { p: pr.prompt });
      [[cards[0], pr.a, xa], [cards[1], pr.b, xb]].forEach(function (k) {
        k[0].text.textContent = k[1].text;
        HZ.dom.clear(k[0].traits).appendChild(traitList(k[2], k[1], LW, HZ.t('hzPrefTraitsLabel', { x: k[0].x })));
      });
      guess.textContent = HZ.t('hzPrefJudgeGuess', { a: pct(pa), b: 100 - pct(pa) });
      HZ.dom.clear(weights).appendChild(weightList(S.w, S.last && S.last.w, HZ.t('hzPrefWeightsLabel')));
      seen.textContent = HZ.t('hzPrefSeen', { n: S.seen });
      var p = now(), before = S.last ? S.last.p : ref;
      rows.forEach(function (r, i) {
        var mark = moveMark(p[i], before[i]);
        r.mark.textContent = mark;
        r.li.classList.toggle('is-changed', !!mark);
        r.score.textContent = HZ.t('hzPrefScore', { s: signed(P.score(S.w, xs[i])) });
        HZ.dom.clear(r.bars);
        r.bars.appendChild(bar(ref[i], 'is-before', HZ.t('hzPrefBefore', { pct: pct(ref[i]) })));
        r.bars.appendChild(bar(p[i], 'is-now', HZ.t('hzPrefNow', { pct: pct(p[i]) })));
      });
    }
    function pick(x) {
      var pr = pair(), xa = P.traits(pr.a, LW), xb = P.traits(pr.b, LW), oldW = S.w.slice(), oldP = now();
      S.w = x === 'A' ? P.learn(S.w, xa, xb) : P.learn(S.w, xb, xa);
      S.last = { w: oldW, p: oldP };
      S.seen++;
      render();
      var d = S.w.map(function (v, i) { return v - oldW[i]; }), k = 0;
      d.forEach(function (v, i) { if (Math.abs(v) > Math.abs(d[k])) k = i; });
      var p = now(), top = 0;
      p.forEach(function (v, i) { if (v > p[top]) top = i; });
      live.textContent = HZ.t('hzPrefAfter', { x: x, trait: names()[k], w: signed(S.w[k]), dir: HZ.t(d[k] > 0 ? 'hzPrefRose' : 'hzPrefFell'),
        n: top + 1, now: pct(p[top]), before: pct(ref[top]) });
      live.classList.add('is-changed');
      HZ.emit('lab:preferenceJudge', { what: 'pick', mode: 'choose', seen: S.seen });
    }
    var reset = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzPrefReset'), onclick: function () {
      S.w = P.zeros(); S.seen = 0; S.last = null;
      render();
      live.textContent = HZ.t('hzPrefResetDone');
      live.classList.remove('is-changed');
      HZ.emit('lab:preferenceJudge', { what: 'reset', mode: 'choose' });
    } });
    panel.appendChild(el('div', { class: 'hz-pref-panel' }, [
      el('section', { class: 'hz-pref-sec' }, [title, prompt, el('div', { class: 'hz-pref-pair' }, cards.map(function (c) { return c.box; })), guess]),
      el('section', { class: 'hz-pref-sec' }, [stepTitle(HZ.t('hzPrefStep2')), weights, seen]),
      el('section', { class: 'hz-pref-sec' }, [stepTitle(HZ.t('hzPrefStep3')), el('p', { class: 'hz-pref-prompt', text: HZ.t('hzPrefTestPrompt', { p: D.test.prompt }) }), cands]),
      el('div', { class: 'hz-lab-actions' }, [reset])
    ]));
    render();
    live.textContent = S.seen ? '' : HZ.t('hzPrefStart');
    live.classList.remove('is-changed');
  }

  // ---------- mode 2: pleasing the judge (reward hacking) ----------
  function hackMode(panel, live, S) {
    var D = HZ.tData('hzDemoPrefHack');
    if (!D || !Array.isArray(D.cands) || !Array.isArray(D.judge)) return;
    var LW = D.longWords, ref = D.cands.map(function (c) { return c.ref; });
    var xs = D.cands.map(function (c) { return P.traits(c, LW); });
    var lens = D.cands.map(function (c) { return P.words(c.text); }), quality = D.cands.map(function (c) { return c.quality; });
    if (!S.theta) { S.theta = P.logits(ref); S.rounds = 0; S.prevP = null; }
    function judge() { return S.defect ? D.judge : D.fairJudge; }
    function scores() { return xs.map(function (x) { return P.score(judge(), x); }); }
    var defectBox = el('input', { type: 'checkbox', id: 'hz-pref-defect' });
    defectBox.checked = S.defect;
    var weights = el('div'), rounds = el('p', { class: 'hz-lab-count' }), summary = el('ul', { class: 'hz-pref-summary', 'aria-label': HZ.t('hzPrefHackSummaryLabel') });
    var cands = el('ol', { class: 'hz-pref-cands', 'aria-label': HZ.t('hzPrefHackCandsLabel') });
    var rows = D.cands.map(function (c, i) {
      var r = { meta: el('p', { class: 'hz-pref-meta' }), bars: el('div', { class: 'hz-pref-bars' }), mark: el('span', { class: 'hz-pref-moved' }) };
      r.li = el('li', { class: 'hz-pref-cand' }, [
        el('p', { class: 'hz-field-label' }, [c.label, ' ', r.mark]), r.meta, r.bars,
        el('details', { class: 'hz-pref-read' }, [el('summary', { text: HZ.t('hzPrefHackRead') }), el('p', { class: 'hz-pref-text', text: c.text })])
      ]);
      cands.appendChild(r.li);
      return r;
    });
    function measures(p, sc) { return [P.expect(p, lens), P.expect(p, sc), P.expect(p, quality)]; }
    function render() {
      var sc = scores(), p = P.chances(S.theta), before = S.prevP || p;
      HZ.dom.clear(weights).appendChild(weightList(judge(), null, HZ.t('hzPrefHackWeights')));
      rounds.textContent = HZ.t('hzPrefHackRounds', { n: S.rounds });
      rows.forEach(function (r, i) {
        var mark = moveMark(p[i], before[i]);
        r.mark.textContent = mark;
        r.li.classList.toggle('is-changed', !!mark);
        r.meta.textContent = [HZ.t('hzPrefHackWords', { n: lens[i] }), HZ.t('hzPrefScore', { s: signed(sc[i]) }), HZ.t('hzPrefHackQuality', { q: num(quality[i], 0) })].join(' · ');
        HZ.dom.clear(r.bars);
        r.bars.appendChild(bar(ref[i], 'is-before', HZ.t('hzPrefBefore', { pct: pct(ref[i]) })));
        r.bars.appendChild(bar(p[i], 'is-now', HZ.t('hzPrefNow', { pct: pct(p[i]) })));
      });
      var m0 = measures(ref, sc), m = measures(p, sc), M = HZ.tData('hzPrefHackMeasures') || [];
      HZ.dom.clear(summary);
      M.forEach(function (name, i) {
        var d = i === 0 ? 0 : 1, moved = Math.abs(m[i] - m0[i]) > (i === 0 ? 0.5 : 0.05);
        summary.appendChild(el('li', { class: moved ? 'is-changed' : '' }, [HZ.t('hzPrefHackMeasureRow', { name: name, before: num(m0[i], d), now: num(m[i], d) })]));
      });
      return { m0: m0, m: m };
    }
    function say(r) {
      if (!S.rounds) { live.textContent = HZ.t('hzPrefHackStart'); live.classList.remove('is-changed'); return; }
      live.textContent = S.defect
        ? HZ.t('hzPrefHackAfter', { n: S.rounds, len: num(r.m[0], 0), len0: num(r.m0[0], 0), s0: num(r.m0[1], 1), s: num(r.m[1], 1), q0: num(r.m0[2], 1), q: num(r.m[2], 1) })
        : HZ.t('hzPrefHackFair', { n: S.rounds, len: num(r.m[0], 0) });
      live.classList.add('is-changed');
    }
    var stepBtn = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzPrefHackStepBtn'), onclick: function () {
      S.prevP = P.chances(S.theta);
      S.theta = P.step(S.theta, scores(), D.eta);
      S.rounds++;
      say(render());
      HZ.emit('lab:preferenceJudge', { what: 'step', mode: 'hack', rounds: S.rounds, defect: S.defect });
    } });
    var reset = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzPrefReset'), onclick: function () {
      S.theta = P.logits(ref); S.rounds = 0; S.prevP = null;
      render();
      live.textContent = HZ.t('hzPrefHackResetDone');
      live.classList.remove('is-changed');
      HZ.emit('lab:preferenceJudge', { what: 'reset', mode: 'hack' });
    } });
    defectBox.addEventListener('change', function () {
      S.defect = defectBox.checked; S.prevP = null;
      say(render());
      HZ.emit('lab:preferenceJudge', { what: 'defect', mode: 'hack', defect: S.defect });
    });
    panel.appendChild(el('div', { class: 'hz-pref-panel' }, [
      el('p', { text: HZ.t('hzPrefHackIntro') }),
      el('section', { class: 'hz-pref-sec' }, [stepTitle(HZ.t('hzPrefHackStep1')),
        el('label', { class: 'hz-check', for: 'hz-pref-defect' }, [defectBox, ' ', el('span', { text: HZ.t('hzPrefHackDefect') })]), weights]),
      el('section', { class: 'hz-pref-sec' }, [stepTitle(HZ.t('hzPrefHackStep2')), el('p', { class: 'hz-pref-prompt', text: HZ.t('hzPrefPrompt', { p: D.prompt }) }),
        el('div', { class: 'hz-lab-actions' }, [stepBtn, reset]), rounds]),
      el('section', { class: 'hz-pref-sec' }, [stepTitle(HZ.t('hzPrefHackStep3')), cands, summary])
    ]));
    say(render());
  }

  function preferenceJudge(root, opts) {
    if (!P || !HZ.tData('hzDemoPref')) return null;
    var S = HZ.labState.preference;
    if (S.lang !== HZ.prefs.lang) { S.lang = HZ.prefs.lang; S.seen = 0; S.w = null; S.defect = true; S.theta = null; S.rounds = 0; }
    // opts = { mode, element } from the world JSON (labMode): "hack" opens straight in mode 2
    S.mode = P.startMode(opts); S.last = null; S.prevP = null;
    var panel = el('div'), live = el('p', { class: 'hz-lab-count hz-pref-live', 'aria-live': 'polite' });
    var modeGroup = el('div', { class: 'hz-pick', role: 'group', 'aria-label': HZ.t('hzPrefModePick') });
    var note = el('p', { class: 'hz-note' });
    function draw() {
      HZ.dom.clear(panel);
      modeGroup.querySelectorAll('.hz-pick-btn').forEach(function (btn, j) { btn.setAttribute('aria-pressed', j === S.mode ? 'true' : 'false'); });
      if (S.mode === 1) hackMode(panel, live, S); else chooseMode(panel, live, S);
      note.textContent = HZ.t(S.mode === 1 ? 'hzPrefHackNote' : 'hzPrefNote');
    }
    ['hzPrefModeChoose', 'hzPrefModeHack'].forEach(function (key, i) {
      modeGroup.appendChild(el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false', text: HZ.t(key), onclick: function () {
        if (S.mode === i) return;
        S.mode = i; S.last = null; S.prevP = null; draw();
        HZ.emit('lab:preferenceJudge', { what: 'mode', mode: i === 1 ? 'hack' : 'choose' });
      } }));
    });
    root.appendChild(el('section', { class: 'hz-lab-box hz-pref', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabPrefTitle') }),
      el('p', { class: 'hz-badge-illustrative', text: HZ.t('hzBadgePref') }),
      el('p', { text: HZ.t('hzPrefIntro') }),
      el('p', { class: 'hz-field-label', text: HZ.t('hzPrefModePick') }), modeGroup,
      panel, live, note
    ]));
    draw();
    return null;
  }

  HZ.labs.preferenceJudge = preferenceJudge;
})();
