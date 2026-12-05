/* Labs of the training forge (world 6), same pattern as 57-labs-order.js (DOM, keyboard and screen-reader accessible):
     lossBet       — bet the chips: 100 chips over candidate next words; on reveal, the real cross-entropy
                     loss of the share on the word that came (illustrative sentences)
     weightDescent — walk down the mountain: one weight, a real loss over three illustrative examples,
                     its real gradient and gradient-descent steps at four learning rates; SVG curve with
                     every number also written as text
   The maths is in 40-descent.js (HZ.descent); every word and number of the examples comes from
   data/ui/labs/training.<lang>.json. */
HZ.labState.lossBet = { lang: null, round: 0, chips: null, revealed: false, history: [] };
HZ.labState.descent = { lang: null, rate: 1, path: null };

(function () {
  var el = HZ.dom.el;
  var SVG = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, text) {
    var n = document.createElementNS(SVG, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function badge(key) { return el('p', { class: 'hz-badge-illustrative', text: HZ.t(key) }); }
  // numbers in the reader's language, with a real minus sign
  function fmt(v, min, max) {
    var s;
    try { s = v.toLocaleString(HZ.prefs.lang === 'pt' ? 'pt-BR' : 'en', { minimumFractionDigits: min, maximumFractionDigits: max === undefined ? min : max }); }
    catch (e) { s = v.toFixed(max === undefined ? min : max); }
    return s.replace('-', '−');
  }
  function signed(v, d) { return (v > 0 ? '+' : '') + fmt(v, d); }
  function fmtLoss(l) { return l < 0.1 ? fmt(l, 3) : l < 1000 ? fmt(l, 2) : fmt(l, 0); }
  function step(key) { return el('h4', { class: 'hz-train-step', text: HZ.t(key) }); }

  // ---------- the loss meter: bet the chips ----------
  function lossBet(root) {
    var D = HZ.tData('hzDemoLossBet');
    if (!D || !Array.isArray(D.rounds) || !D.rounds.length) return null;
    var M = HZ.descent, S = HZ.labState.lossBet, min = D.min || 1, total = D.total || 100;
    function fresh() { S.chips = M.even(D.rounds[S.round].words.length, total); S.revealed = false; S.history = []; }
    if (S.lang !== HZ.prefs.lang || !S.chips || S.round >= D.rounds.length) { S.lang = HZ.prefs.lang; S.round = 0; fresh(); }
    var maxLoss = M.crossEntropy(min / total), bands = HZ.tData('hzLossBands') || [];
    var timer = 0, lastLoss = null;

    var roundLine = el('p', { class: 'hz-lab-count' });
    var sentence = el('p', { class: 'hz-loss-sentence' });
    var rows = el('ul', { class: 'hz-loss-rows' });
    var sumLine = el('p', { class: 'hz-lab-count' });
    var main = el('button', { type: 'button', class: 'hz-btn hz-btn-primary hz-btn-small' });
    var evenBtn = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzLossEven') });
    var fill = el('span', { class: 'hz-loss-fill' });
    var meterText = el('span', { class: 'hz-loss-meter-text' });
    var flag = el('span', { class: 'hz-train-flag', text: HZ.t('hzLossChanged') });
    var meter = el('div', { class: 'hz-loss-meter' }, [
      el('span', { class: 'hz-loss-track', 'aria-hidden': 'true' }, [fill]), meterText, flag]);
    var out = el('p', { class: 'hz-lab-count hz-train-out', 'aria-live': 'polite' });
    var afterHint = el('p', { class: 'hz-note', text: HZ.t('hzLossAfterHint') });
    var compareLabel = el('p', { class: 'hz-field-label', text: HZ.t('hzLossCompare') });
    var compare = el('ol', { class: 'hz-loss-compare', 'aria-label': HZ.t('hzLossCompare') });
    var inputs = [];

    function round() { return D.rounds[S.round]; }
    function result() { return M.betLoss(S.chips, round().answer); }
    function chipsText(n) { return n === 1 ? HZ.t('hzLossChipsOne') : HZ.t('hzLossChipsValue', { n: n }); }
    function resultText() {
      var r = round(), b = result();
      return HZ.t('hzLossResult', { w: r.words[r.answer], c: S.chips[r.answer], p: fmt(b.p, 2), l: fmtLoss(b.loss), band: bands[M.band(b.loss, D.bands)] || '' });
    }
    // one row per candidate word: label, slider, chips written as text, a bar that only repeats the number
    function buildRows() {
      HZ.dom.clear(rows);
      inputs = [];
      var r = round(), n = r.words.length;
      r.words.forEach(function (w, i) {
        var id = 'hz-loss-chip-' + i;
        var range = el('input', { type: 'range', id: id, class: 'hz-range', min: String(min), max: String(total - min * (n - 1)), step: '1' });
        range.addEventListener('input', function () { move(i, parseInt(range.value, 10)); });
        range.addEventListener('change', function () { if (S.revealed) remember(); });
        inputs.push(range);
        rows.appendChild(el('li', { class: 'hz-loss-row' }, [
          el('label', { for: id, class: 'hz-loss-word' }, [el('span', { text: w }), el('span', { class: 'hz-loss-came', text: ' ← ' + HZ.t('hzLossCame') })]),
          range,
          el('span', { class: 'hz-loss-val' }),
          el('span', { class: 'hz-loss-bar', 'aria-hidden': 'true' }, [el('span', { class: 'hz-loss-bar-fill' })])
        ]));
      });
    }
    function remember() {
      var r = round(), c = S.chips[r.answer], last = S.history[S.history.length - 1];
      if (last && last.c === c) return;
      S.history.push({ c: c, l: result().loss });
      renderCompare();
    }
    function renderCompare() {
      HZ.dom.clear(compare);
      var r = round(), shown = S.history.slice(-5);
      shown.forEach(function (h, k) {
        var latest = k === shown.length - 1;
        compare.appendChild(el('li', { class: latest ? 'is-new' : '' }, [
          HZ.t('hzLossCompareItem', { c: h.c, w: r.words[r.answer], l: fmtLoss(h.l) }) + (latest ? ' ' + HZ.t('hzLossCompareNew') : '')
        ]));
      });
      compareLabel.hidden = compare.hidden = !shown.length;
    }
    function render(changed) {
      var r = round();
      roundLine.textContent = HZ.t('hzLossRound', { n: S.round + 1, total: D.rounds.length });
      HZ.dom.clear(sentence);
      sentence.appendChild(document.createTextNode(r.context + ' '));
      sentence.appendChild(S.revealed
        ? el('mark', { class: 'hz-loss-answer', text: r.words[r.answer] })
        : el('span', { class: 'hz-loss-blank' }, [el('span', { 'aria-hidden': 'true', text: HZ.t('hzLossBlank') }), el('span', { class: 'hz-sr', text: HZ.t('hzLossHidden') })]));
      Array.prototype.forEach.call(rows.children, function (li, i) {
        var c = S.chips[i];
        inputs[i].value = String(c);
        inputs[i].setAttribute('aria-valuetext', chipsText(c));
        li.querySelector('.hz-loss-val').textContent = chipsText(c);
        li.querySelector('.hz-loss-bar-fill').style.width = (100 * c / total) + '%';
        li.classList.toggle('is-answer', S.revealed && i === r.answer);
      });
      sumLine.textContent = HZ.t('hzLossSum', { n: S.chips.reduce(function (a, b) { return a + b; }, 0) }) + ' · '
        + HZ.t('hzLossChipsNow', { list: r.words.map(function (w, i) { return w + ' ' + S.chips[i]; }).join(', ') });
      main.textContent = HZ.t(S.revealed ? 'hzLossNext' : 'hzLossReveal');
      meter.hidden = !S.revealed;
      afterHint.hidden = !S.revealed;
      if (S.revealed) {
        var b = result();
        fill.style.width = Math.min(100, 100 * b.loss / maxLoss) + '%';
        meterText.textContent = HZ.t('hzLossMeterLabel', { l: fmtLoss(b.loss), max: fmt(maxLoss, 2) }) + ' · ' + (bands[M.band(b.loss, D.bands)] || '');
        var moved = changed && lastLoss !== null && Math.abs(b.loss - lastLoss) > 1e-9;
        flag.hidden = !moved;
        meter.classList.toggle('is-changed', !!moved);
        lastLoss = b.loss;
      } else { lastLoss = null; flag.hidden = true; }
      renderCompare();
    }
    function say(text, later) {
      clearTimeout(timer);
      if (!later) { out.textContent = text; return; }
      timer = setTimeout(function () { out.textContent = text; }, 450);
    }
    function move(i, v) {
      S.chips = M.rebalance(S.chips, i, v, min);
      render(true);
      if (S.revealed) say(resultText(), true);
      HZ.emit('lab:lossBet', { what: 'chips', revealed: S.revealed });
    }
    main.addEventListener('click', function () {
      if (!S.revealed) {
        S.revealed = true;
        lastLoss = null;
        render(false);
        remember();
        say(resultText());
        HZ.emit('lab:lossBet', { what: 'reveal', loss: result().loss });
      } else {
        S.round = (S.round + 1) % D.rounds.length;
        fresh();
        buildRows(); render(false);
        say(HZ.t('hzLossRound', { n: S.round + 1, total: D.rounds.length }) + ': ' + round().context + ' ' + HZ.t('hzLossBlank') + '. ' + HZ.t('hzLossBeforeReveal'));
        HZ.emit('lab:lossBet', { what: 'round', round: S.round });
      }
    });
    evenBtn.addEventListener('click', function () {
      S.chips = M.even(round().words.length, total);
      render(true);
      if (S.revealed) { remember(); say(resultText()); }
      else say(HZ.t('hzLossChipsNow', { list: round().words.map(function (w, i) { return w + ' ' + S.chips[i]; }).join(', ') }));
      HZ.emit('lab:lossBet', { what: 'even', revealed: S.revealed });
    });

    root.appendChild(el('section', { class: 'hz-lab-box hz-train hz-loss', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabLossTitle') }),
      badge('hzBadgeLossBet'),
      el('p', { text: HZ.t('hzLossIntro') }),
      step('hzLossStep1'), roundLine, sentence,
      step('hzLossStep2'),
      el('p', { class: 'hz-note', text: HZ.t('hzLossChipsHint') }),
      rows, sumLine,
      el('div', { class: 'hz-lab-actions' }, [main, evenBtn]),
      step('hzLossStep3'),
      meter, out, afterHint,
      compareLabel, compare,
      el('p', { class: 'hz-note', text: HZ.t('hzLossOnlyRight') }),
      el('p', { class: 'hz-note', text: HZ.t('hzLossNote') })
    ]));
    buildRows();
    render(false);
    if (S.revealed) out.textContent = resultText(); else out.textContent = HZ.t('hzLossBeforeReveal');
    return function () { clearTimeout(timer); };
  }

  // ---------- the optimizer's tap: walk down the mountain ----------
  function weightDescent(root) {
    var D = HZ.tData('hzDemoDescent');
    if (!D || !Array.isArray(D.points) || !Array.isArray(D.rates) || !D.rates.length) return null;
    var M = HZ.descent, S = HZ.labState.descent, pts = D.points;
    var LIMIT = 1e4, maxSteps = D.maxSteps || 40;
    if (S.lang !== HZ.prefs.lang || !S.path || S.rate >= D.rates.length) { S.lang = HZ.prefs.lang; S.rate = 1; S.path = [D.start]; }
    var bestW = M.best(pts), bestL = M.lossAt(bestW, pts);
    var timer = 0, lastW = null;

    // 1. the examples and the weight
    var caption = el('caption', { class: 'hz-field-label' });
    var tbody = el('tbody');
    var table = el('table', { class: 'hz-wd-table' }, [caption,
      el('thead', {}, [el('tr', {}, ['hzWdColX', 'hzWdColY', 'hzWdColOut', 'hzWdColErr'].map(function (k) { return el('th', { scope: 'col', text: HZ.t(k) }); }))]),
      tbody]);
    var wOut = el('output', { for: 'hz-wd-weight', class: 'hz-temp-out' });
    var wRange = el('input', { type: 'range', id: 'hz-wd-weight', class: 'hz-range', min: String(D.min), max: String(D.max), step: '0.05' });
    // 2. the size of the step
    var rateGroup = el('div', { class: 'hz-pick' });
    var rateBtns = D.rates.map(function (rt, i) {
      var b = el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false', text: HZ.t('hzWdRateBtn', { label: rt.label, r: fmt(rt.r, 0, 2) }) });
      b.addEventListener('click', function () { pickRate(i); });
      rateGroup.appendChild(b);
      return b;
    });
    var one = el('button', { type: 'button', class: 'hz-btn hz-btn-primary hz-btn-small', text: HZ.t('hzWdStepOne') });
    var five = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzWdStepFive') });
    var reset = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzWdReset') });
    // 3. the path on the curve
    var W = 320, H = 200, PL = 40, PR = 12, PT = 12, PB = 34;
    var yMax = Math.max(M.lossAt(D.min, pts), M.lossAt(D.max, pts));
    var plot = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'hz-wd-svg', role: 'img', 'aria-label': HZ.t('hzWdSvgLabel') });
    var nowText = el('span');
    var flag = el('span', { class: 'hz-train-flag', text: HZ.t('hzWdChanged') });
    var now = el('p', { class: 'hz-wd-now' }, [nowText, ' ', flag]);
    var gradLine = el('p', { class: 'hz-wd-grad' });
    var nextLine = el('p', { class: 'hz-wd-next' });
    var stateLine = el('p', { class: 'hz-wd-state' });
    var out = el('p', { class: 'hz-lab-count hz-train-out', 'aria-live': 'polite' });
    var hist = el('ol', { class: 'hz-wd-hist', 'aria-label': HZ.t('hzWdHistLabel') });

    function w() { return S.path[S.path.length - 1]; }
    function rate() { return D.rates[S.rate].r; }
    function stopped() { return Math.abs(w()) > LIMIT; }
    function sx(v) { return PL + (Math.max(D.min, Math.min(D.max, v)) - D.min) / (D.max - D.min) * (W - PL - PR); }
    function sy(l) { return PT + (1 - Math.min(l, yMax) / yMax) * (H - PT - PB); }
    function gradText(v) {
      var g = M.gradAt(v, pts);
      return HZ.t(Math.abs(g) < 0.05 ? 'hzWdGradZero' : g < 0 ? 'hzWdGradNeg' : 'hzWdGradPos', { g: fmt(g, 2) });
    }
    function nextText(v) {
      var g = M.gradAt(v, pts), r = rate(), d = -r * g;
      return HZ.t('hzWdNext', { r: fmt(r, 0, 2), g: fmt(g, 2), d: signed(d, 2), w: fmt(v, 2), w2: fmt(v + d, 2) });
    }
    function stateText() {
      var s = M.describe(S.path, pts);
      var key = { start: 'hzWdStateStart', slow: 'hzWdStateSlow', descending: 'hzWdStateDescending', arrived: 'hzWdStateArrived', oscillate: 'hzWdStateOscillate', diverge: 'hzWdStateDiverge' }[s];
      var t = HZ.t(key);
      if (w() < D.min || w() > D.max) t += ' ' + HZ.t('hzWdOffChart', { w: fmt(w(), 2) });
      if (stopped()) t += ' ' + HZ.t('hzWdStopped');
      else if (S.path.length - 1 >= maxSteps) t += ' ' + HZ.t('hzWdMaxSteps', { n: maxSteps });
      return t;
    }
    function draw() {
      while (plot.firstChild) plot.removeChild(plot.firstChild);
      var defs = svg('defs');
      var mk = svg('marker', { id: 'hz-wd-head', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' });
      mk.appendChild(svg('path', { d: 'M0,0 L10,5 L0,10 z', class: 'hz-wd-head' }));
      defs.appendChild(mk); plot.appendChild(defs);
      // axes, ticks and names
      plot.appendChild(svg('line', { x1: PL, y1: H - PB, x2: W - PR, y2: H - PB, class: 'hz-wd-axis' }));
      plot.appendChild(svg('line', { x1: PL, y1: PT, x2: PL, y2: H - PB, class: 'hz-wd-axis' }));
      for (var t = Math.ceil(D.min); t <= D.max; t++) {
        plot.appendChild(svg('line', { x1: sx(t), y1: H - PB, x2: sx(t), y2: H - PB + 4, class: 'hz-wd-axis' }));
        plot.appendChild(svg('text', { x: sx(t), y: H - PB + 14, 'text-anchor': 'middle' }, fmt(t, 0)));
      }
      [0, Math.round(yMax / 2), Math.floor(yMax)].forEach(function (l) {
        plot.appendChild(svg('text', { x: PL - 5, y: sy(l) + 3, 'text-anchor': 'end' }, fmt(l, 0)));
      });
      plot.appendChild(svg('text', { x: W - PR, y: H - 4, 'text-anchor': 'end', class: 'is-name' }, HZ.t('hzWdAxisW')));
      plot.appendChild(svg('text', { x: PL + 4, y: PT + 8, class: 'is-name' }, HZ.t('hzWdAxisL')));
      // the valley, and its bottom
      var pts2 = [];
      for (var i = 0; i <= 80; i++) { var v = D.min + (D.max - D.min) * i / 80; pts2.push(sx(v).toFixed(1) + ',' + sy(M.lossAt(v, pts)).toFixed(1)); }
      plot.appendChild(svg('polyline', { points: pts2.join(' '), class: 'hz-wd-curve' }));
      plot.appendChild(svg('line', { x1: sx(bestW), y1: sy(bestL), x2: sx(bestW), y2: H - PB, class: 'hz-wd-bottom' }));
      // the steps taken: a zigzag over the curve, a dot per step, the current one larger
      var seen = S.path.slice(-(maxSteps + 1));
      for (var k = 1; k < seen.length; k++) {
        plot.appendChild(svg('line', { x1: sx(seen[k - 1]), y1: sy(M.lossAt(seen[k - 1], pts)), x2: sx(seen[k]), y2: sy(M.lossAt(seen[k], pts)), class: 'hz-wd-walk' }));
      }
      seen.forEach(function (v, j) {
        var last = j === seen.length - 1;
        plot.appendChild(svg('circle', { cx: sx(v), cy: sy(M.lossAt(v, pts)), r: last ? 5 : 2.5, class: last ? 'hz-wd-dot is-now' : 'hz-wd-dot' }));
      });
      if (stopped()) return;
      // the gradient at the current point (the slope, pointing uphill) and the next step (the other way)
      var cw = w(), cl = M.lossAt(cw, pts), g = M.gradAt(cw, pts), h = 0.35;
      plot.appendChild(svg('line', { x1: sx(cw - h), y1: sy(Math.max(0, cl - g * h)), x2: sx(cw + h), y2: sy(Math.max(0, cl + g * h)), class: 'hz-wd-slope' }));
      var to = cw - rate() * g;
      if (Math.abs(sx(to) - sx(cw)) > 2) {
        plot.appendChild(svg('line', { x1: sx(cw), y1: H - PB - 7, x2: sx(to), y2: H - PB - 7, class: 'hz-wd-step', 'marker-end': 'url(#hz-wd-head)' }));
      }
    }
    function render(changed) {
      var cw = w(), cl = M.lossAt(cw, pts);
      caption.textContent = HZ.t('hzWdTableCaption', { w: fmt(cw, 2) });
      HZ.dom.clear(tbody);
      pts.forEach(function (p) {
        var o = cw * p.x;
        tbody.appendChild(el('tr', {}, [fmt(p.x, 0, 2), fmt(p.y, 0, 2), fmt(o, 2), signed(o - p.y, 2)].map(function (s) { return el('td', { text: s }); })));
      });
      var shown = Math.max(D.min, Math.min(D.max, cw));
      wRange.value = String(shown);
      wOut.textContent = fmt(cw, 2);
      wRange.setAttribute('aria-valuetext', HZ.t('hzWdWeightValue', { w: fmt(cw, 2) }));
      rateBtns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === S.rate ? 'true' : 'false'); });
      nowText.textContent = HZ.t('hzWdNow', { w: fmt(cw, 2), l: fmtLoss(cl) });
      var moved = changed && lastW !== null && cw !== lastW;
      flag.hidden = !moved;
      now.classList.toggle('is-changed', !!moved);
      lastW = cw;
      gradLine.textContent = stopped() ? '' : gradText(cw);
      nextLine.textContent = stopped() ? '' : nextText(cw);
      stateLine.textContent = stateText();
      HZ.dom.clear(hist);
      var from = Math.max(0, S.path.length - 8);
      if (from > 0) hist.appendChild(el('li', { class: 'hz-wd-more', text: HZ.t('hzWdHistMore', { n: from }) }));
      S.path.slice(from).forEach(function (v, j) {
        var n = from + j, l = M.lossAt(v, pts);
        hist.appendChild(el('li', { class: n === S.path.length - 1 ? 'is-now' : '', text: n === 0
          ? HZ.t('hzWdHistStart', { w: fmt(v, 2), l: fmtLoss(l) })
          : HZ.t('hzWdHistItem', { n: n, w: fmt(v, 2), l: fmtLoss(l) }) }));
      });
      draw();
    }
    function say(text, later) {
      clearTimeout(timer);
      if (!later) { out.textContent = text; return; }
      timer = setTimeout(function () { out.textContent = text; }, 450);
    }
    function walk(k) {
      var taken = 0;
      for (var i = 0; i < k; i++) {
        if (stopped() || S.path.length - 1 >= maxSteps) break;
        S.path.push(M.step(w(), rate(), pts));
        taken++;
      }
      render(taken > 0);
      say(taken
        ? HZ.t('hzWdStepped', { n: S.path.length - 1, r: fmt(rate(), 0, 2), w: fmt(w(), 2), l: fmtLoss(M.lossAt(w(), pts)), state: stateText() })
        : stateText());
      HZ.emit('lab:weightDescent', { what: 'step', rate: rate(), steps: S.path.length - 1 });
    }
    function pickRate(i) {
      S.rate = i;
      render(false);
      say(HZ.t('hzWdRatePicked', { r: fmt(rate(), 0, 2), next: stopped() ? HZ.t('hzWdStopped') : nextText(w()) }));
      HZ.emit('lab:weightDescent', { what: 'rate', rate: rate() });
    }
    wRange.addEventListener('input', function () {
      var v = parseFloat(wRange.value);
      if (isNaN(v)) return;
      S.path = [v];
      render(true);
      say(HZ.t('hzWdMoved', { w: fmt(v, 2), l: fmtLoss(M.lossAt(v, pts)), grad: gradText(v) }), true);
      HZ.emit('lab:weightDescent', { what: 'weight', weight: v });
    });
    one.addEventListener('click', function () { walk(1); });
    five.addEventListener('click', function () { walk(5); });
    reset.addEventListener('click', function () {
      S.path = [D.start];
      render(true);
      say(HZ.t('hzWdResetDone', { w: fmt(D.start, 2), l: fmtLoss(M.lossAt(D.start, pts)) }));
      HZ.emit('lab:weightDescent', { what: 'reset' });
    });

    root.appendChild(el('section', { class: 'hz-lab-box hz-train hz-wd', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabWdTitle') }),
      badge('hzBadgeWdToy'),
      el('p', { text: HZ.t('hzWdIntro') }),
      step('hzWdStep1'),
      el('div', { class: 'hz-wd-table-wrap' }, [table]),
      el('label', { for: 'hz-wd-weight', class: 'hz-field-label' }, [HZ.t('hzWdWeightLabel') + ' ', wOut]),
      wRange,
      step('hzWdStep2'),
      el('fieldset', { class: 'hz-wd-rates' }, [el('legend', { class: 'hz-field-label', text: HZ.t('hzWdRateLegend') }), rateGroup]),
      el('div', { class: 'hz-lab-actions' }, [one, five, reset]),
      step('hzWdStep3'),
      plot,
      now, gradLine,
      el('p', { class: 'hz-note', text: HZ.t('hzWdRule') }),
      nextLine, stateLine, out,
      el('p', { class: 'hz-field-label', text: HZ.t('hzWdHistLabel') }), hist,
      el('p', { class: 'hz-note', text: HZ.t('hzWdBottom', { w: fmt(bestW, 2), l: fmtLoss(bestL) }) }),
      el('p', { class: 'hz-note', text: HZ.t('hzWdNote') })
    ]));
    render(false);
    out.textContent = stateText();
    return function () { clearTimeout(timer); };
  }

  HZ.labs.lossBet = lossBet;
  HZ.labs.weightDescent = weightDescent;
})();
