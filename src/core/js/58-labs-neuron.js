/* Labs of world 5 (the neuron workshop), same pattern as 57-labs-order.js (DOM, keyboard and screen-reader accessible):
     neuronUnit — the neuron: three fixed inputs; turn the three weights and the bias, switch the activation
                  between the hard cut (ReLU) and the smooth curve (GELU); every product, the sum and the
                  output are written out, and what changed is marked with the word "changed"
     layerNorm  — normalization: multiply a 4-number vector by 2, 10 or 100; LayerNorm and RMSNorm outputs
                  stay the same (scale invariance)
   Real maths in 39-neuron.js; all words and example numbers come from data/ui/labs/neuron.<lang>.json. */
HZ.labState.neuron = { lang: null, w: null, b: 0, act: 'relu' };
HZ.labState.layerNorm = { lang: null, k: 1 };

(function () {
  var el = HZ.dom.el;
  var N = HZ.neuron;
  function badge(key) { return el('p', { class: 'hz-badge-illustrative', text: HZ.t(key) }); }
  // a number written the local way, "−0" shown as 0
  function num(v, min, max) {
    v = N.round(v, max);
    try { return v.toLocaleString(HZ.prefs.lang === 'pt' ? 'pt-BR' : 'en', { minimumFractionDigits: min, maximumFractionDigits: max }); }
    catch (e) { return v.toFixed(max); }
  }
  function n2(v) { return num(v, 2, 2); }
  function n1(v) { return num(v, 1, 1); }
  function nAny(v) { return num(v, 0, 2); }
  function changedTag(key) { return el('span', { class: 'hz-neu-tag', text: HZ.t(key) }); }
  // a signed bar (aria-hidden): the number itself is always written next to it
  function bar(v, max) {
    var w = v === 0 ? 0 : Math.max(1, Math.round(Math.min(1, Math.abs(v) / max) * 50));
    return el('span', { class: 'hz-neu-track', 'aria-hidden': 'true' }, [
      el('span', { class: 'hz-neu-fill' + (v < 0 ? ' is-neg' : ''), style: (v < 0 ? 'right' : 'left') + ':50%;width:' + w + '%' })]);
  }

  // ---------- the neuron: weights, bias and activation of one unit ----------
  function neuronUnit(root) {
    var D = HZ.tData('hzDemoNeuron'), acts = HZ.tData('hzNeuActs');
    if (!D || !Array.isArray(D.inputs) || !Array.isArray(D.weights) || !Array.isArray(acts)) return null;
    var S = HZ.labState.neuron;
    function reset() { S.w = D.weights.slice(); S.b = D.bias; S.act = acts[0].id; }
    if (S.lang !== HZ.prefs.lang || !S.w || S.w.length !== D.inputs.length) { S.lang = HZ.prefs.lang; reset(); }
    // the largest sum the controls can reach: scale of the bars
    var maxAbs = Math.max(Math.abs(D.min), Math.abs(D.max));
    var reach = D.inputs.reduce(function (a, x) { return a + Math.abs(x) * maxAbs; }, 0) + maxAbs;
    var prev = null;
    function calc() { return N.unit(D.inputs, S.w, S.b, S.act); }
    function actOf(id) { return acts.filter(function (a) { return a.id === id; })[0] || acts[0]; }

    // 1. what goes in
    var inputs = el('ol', { class: 'hz-neu-inputs', 'aria-label': HZ.t('hzNeuInputsLabel') }, D.inputs.map(function (x, i) {
      return el('li', { class: 'hz-neu-input', text: HZ.t('hzNeuInput', { i: i + 1, v: nAny(x) }) });
    }));

    // 2. the controls: one range per weight, one for the bias, the activation pick
    function slider(id, labelKey, valueKey, value, index) {
      var out = el('output', { for: id, class: 'hz-neu-val' });
      var r = el('input', { type: 'range', id: id, class: 'hz-range', min: String(D.min), max: String(D.max), step: String(D.step) });
      r.value = String(value);
      function show(v) {
        out.textContent = n1(v);
        r.setAttribute('aria-valuetext', HZ.t(valueKey, { i: index + 1, v: n1(v) }));
      }
      show(value);
      return { input: r, show: show, box: el('div', { class: 'hz-neu-control' }, [
        el('label', { for: id, class: 'hz-field-label' }, [HZ.t(labelKey, { i: index + 1 }) + ': ', out]), r]) };
    }
    var wSliders = S.w.map(function (w, i) { return slider('hz-neu-w' + (i + 1), 'hzNeuWeight', 'hzNeuWeightValue', w, i); });
    var bSlider = slider('hz-neu-b', 'hzNeuBias', 'hzNeuBiasValue', S.b, -1);
    var actGroup = el('div', { class: 'hz-pick', role: 'group', 'aria-label': HZ.t('hzNeuActPick') });
    var actRule = el('p', { class: 'hz-note' });

    // 3. what comes out
    var calcList = el('ol', { class: 'hz-neu-calc', 'aria-label': HZ.t('hzNeuCalcLabel') });
    var verdict = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });

    function render(msg) {
      var c = calc(), act = actOf(S.act);
      HZ.dom.clear(calcList);
      c.products.forEach(function (p, i) {
        var moved = prev && Math.abs(prev.products[i] - p) > 1e-9;
        calcList.appendChild(el('li', { class: 'hz-neu-row' + (moved ? ' is-changed' : '') }, [
          el('span', { class: 'hz-neu-expr', text: HZ.t('hzNeuProduct', { i: i + 1, x: nAny(D.inputs[i]), w: S.w[i] < 0 ? '(' + n1(S.w[i]) + ')' : n1(S.w[i]), p: n2(p) }) }),
          moved ? changedTag('hzNeuChanged') : null]));
      });
      var expr = c.products.concat([S.b]).map(function (v) { return v < 0 ? '(' + n2(v) + ')' : n2(v); }).join(' + ');
      var sumMoved = prev && Math.abs(prev.sum - c.sum) > 1e-9, outMoved = prev && Math.abs(prev.out - c.out) > 1e-9;
      calcList.appendChild(el('li', { class: 'hz-neu-row hz-neu-total' + (sumMoved ? ' is-changed' : '') }, [
        el('span', { class: 'hz-neu-expr', text: HZ.t('hzNeuSum', { expr: expr, s: n2(c.sum) }) }),
        sumMoved ? changedTag('hzNeuChanged') : null, bar(c.sum, reach)]));
      calcList.appendChild(el('li', { class: 'hz-neu-row hz-neu-total hz-neu-result' + (outMoved ? ' is-changed' : '') }, [
        el('span', { class: 'hz-neu-expr', text: HZ.t('hzNeuOut', { o: n2(c.out) }) }),
        outMoved ? changedTag('hzNeuChanged') : null, bar(c.out, reach)]));
      actGroup.querySelectorAll('.hz-pick-btn').forEach(function (btn, j) { btn.setAttribute('aria-pressed', acts[j].id === S.act ? 'true' : 'false'); });
      actRule.textContent = act.rule;
      var extra = c.sum < 0 ? ' ' + HZ.t(S.act === 'relu' ? 'hzNeuQuiet' : 'hzNeuNegSmooth') : '';
      verdict.textContent = (msg ? msg(c) : HZ.t('hzNeuNow', { s: n2(c.sum), o: n2(c.out), act: act.name })) + extra;
      verdict.classList.toggle('is-changed', !!outMoved);
      return c;
    }
    // every change: remember the numbers before, redraw with "changed" marks, say what happened
    function change(what, apply, sentence) {
      var before = calc();
      apply();
      prev = before;
      render(function (c) { return sentence(before, c); });
      HZ.emit('lab:neuronUnit', { what: what, act: S.act, sum: N.round(calc().sum, 2) });
    }
    function moved(before, c) { return { s0: n2(before.sum), s1: n2(c.sum), o0: n2(before.out), o1: n2(c.out) }; }
    wSliders.forEach(function (sl, i) {
      sl.input.addEventListener('input', function () {
        var from = S.w[i], to = N.round(parseFloat(sl.input.value) || 0, 2);
        if (to === from) return;
        change('weight', function () { S.w[i] = to; sl.show(to); }, function (b, c) {
          var v = moved(b, c); v.i = i + 1; v.from = n1(from); v.to = n1(to);
          return HZ.t('hzNeuWeightMoved', v);
        });
      });
    });
    bSlider.input.addEventListener('input', function () {
      var from = S.b, to = N.round(parseFloat(bSlider.input.value) || 0, 2);
      if (to === from) return;
      change('bias', function () { S.b = to; bSlider.show(to); }, function (b, c) {
        var v = moved(b, c); v.from = n1(from); v.to = n1(to);
        return HZ.t('hzNeuBiasMoved', v);
      });
    });
    acts.forEach(function (a) {
      actGroup.appendChild(el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false', text: a.name, onclick: function () {
        if (S.act === a.id) return;
        change('activation', function () { S.act = a.id; }, function (b, c) {
          var v = moved(b, c); v.act = a.name;
          return HZ.t('hzNeuActMoved', v);
        });
      } }));
    });
    var resetBtn = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzNeuReset'), onclick: function () {
      change('reset', function () {
        reset();
        wSliders.forEach(function (sl, i) { sl.input.value = String(S.w[i]); sl.show(S.w[i]); });
        bSlider.input.value = String(S.b); bSlider.show(S.b);
      }, function (b, c) { return HZ.t('hzNeuResetDone', { s: n2(c.sum), o: n2(c.out) }); });
    } });
    var tryLine = D.try && D.weights[D.try.i - 1] !== undefined
      ? el('p', { class: 'hz-note', text: HZ.t('hzNeuTry', { i: D.try.i, from: n1(D.weights[D.try.i - 1]), to: n1(D.try.to) }) }) : null;

    root.appendChild(el('section', { class: 'hz-lab-box hz-neu', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabNeuTitle') }),
      badge('hzBadgeNeuToy'),
      el('p', { text: HZ.t('hzNeuIntro') }),
      el('h4', { class: 'hz-neu-step', text: HZ.t('hzNeuStepIn') }), inputs,
      el('h4', { class: 'hz-neu-step', text: HZ.t('hzNeuStepControls') }),
      el('div', { class: 'hz-neu-controls' }, wSliders.map(function (s) { return s.box; }).concat([bSlider.box])),
      el('p', { class: 'hz-note', text: HZ.t('hzNeuControlsHint') }), tryLine,
      el('p', { class: 'hz-field-label', text: HZ.t('hzNeuActPick') }), actGroup, actRule,
      el('h4', { class: 'hz-neu-step', text: HZ.t('hzNeuStepOut') }), calcList, verdict,
      el('div', { class: 'hz-lab-actions' }, [resetBtn]),
      el('p', { class: 'hz-note', text: HZ.t('hzNeuNote') })
    ]));
    render();
    return null;
  }

  // ---------- normalization: the size goes, the output stays ----------
  function layerNorm(root) {
    var D = HZ.tData('hzDemoLayerNorm'), outs = HZ.tData('hzLnOuts');
    if (!D || !Array.isArray(D.vector) || !Array.isArray(D.scales) || !Array.isArray(outs)) return null;
    var S = HZ.labState.layerNorm;
    if (S.lang !== HZ.prefs.lang || D.scales.indexOf(S.k) < 0) { S.lang = HZ.prefs.lang; S.k = D.scales[0]; }
    var sep = HZ.t('hzLnSep');
    var biggest = Math.max.apply(null, D.vector.map(Math.abs).concat([1e-9])) * Math.max.apply(null, D.scales);
    var prevK = null;
    function results(k) {
      var v = N.scale(D.vector, k);
      return { v: v, ln: N.layerNorm(v), rms: N.rmsNorm(v) };
    }
    function list(vec, fmt, max, label) {
      return el('ol', { class: 'hz-neu-vec', 'aria-label': label }, vec.map(function (x) {
        return el('li', { class: 'hz-neu-num' }, [bar(x, max), el('span', { class: 'hz-neu-numval', text: fmt(x) })]);
      }));
    }
    var inBox = el('div', { class: 'hz-neu-panel' });
    var outBox = el('div', { class: 'hz-neu-outs' });
    var verdict = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var scaleGroup = el('div', { class: 'hz-pick', role: 'group', 'aria-label': HZ.t('hzLnScalePick') });
    function join(vec, fmt) { return vec.map(fmt).join(sep); }
    function render(sentenceKey) {
      var r = results(S.k), moved = prevK !== null && prevK !== S.k;
      HZ.dom.clear(inBox);
      var inLabel = HZ.t('hzLnInLabel', { k: nAny(S.k) });
      inBox.className = 'hz-neu-panel' + (moved ? ' is-changed' : '');
      inBox.appendChild(el('p', { class: 'hz-field-label' }, [inLabel, moved ? ' ' : null, moved ? changedTag('hzLnChanged') : null]));
      inBox.appendChild(list(r.v, nAny, biggest, inLabel));
      inBox.appendChild(el('p', { class: 'hz-note', text: HZ.t('hzLnInStats', { m: nAny(r.ln.mean), d: nAny(r.ln.std), r: nAny(r.rms.rms) }) }));
      HZ.dom.clear(outBox);
      outs.forEach(function (o) {
        var vec = o.id === 'rms' ? r.rms.out : r.ln.out;
        outBox.appendChild(el('div', { class: 'hz-neu-panel' + (prevK !== null ? ' is-same' : '') }, [
          el('p', { class: 'hz-field-label' }, [o.name, prevK !== null ? ' ' : null, prevK !== null ? changedTag('hzLnSame') : null]),
          el('p', { class: 'hz-note', text: o.how }),
          list(vec, n2, 2, o.name)
        ]));
      });
      scaleGroup.querySelectorAll('.hz-pick-btn').forEach(function (btn, j) { btn.setAttribute('aria-pressed', D.scales[j] === S.k ? 'true' : 'false'); });
      verdict.textContent = HZ.t(sentenceKey || 'hzLnNow', { k: nAny(S.k), 'in': join(r.v, nAny), a: join(r.ln.out, n2), b: join(r.rms.out, n2) });
    }
    D.scales.forEach(function (k) {
      scaleGroup.appendChild(el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false',
        'aria-label': HZ.t('hzLnScaleName', { k: nAny(k) }), text: HZ.t('hzLnScaleBtn', { k: nAny(k) }), onclick: function () {
          if (S.k === k) return;
          prevK = S.k; S.k = k;
          render(k === D.scales[0] ? 'hzLnBack' : 'hzLnMoved');
          HZ.emit('lab:layerNorm', { scale: k });
        } }));
    });
    root.appendChild(el('section', { class: 'hz-lab-box hz-neu', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabLnTitle') }),
      badge('hzBadgeLnToy'),
      el('p', { text: HZ.t('hzLnIntro') }),
      el('h4', { class: 'hz-neu-step', text: HZ.t('hzLnStepIn') }), inBox,
      el('h4', { class: 'hz-neu-step', text: HZ.t('hzLnStepControls') }), scaleGroup,
      el('h4', { class: 'hz-neu-step', text: HZ.t('hzLnStepOut') }), outBox, verdict,
      el('p', { class: 'hz-note', text: HZ.t('hzLnNote') })
    ]));
    render();
    return null;
  }

  HZ.labs.neuronUnit = neuronUnit;
  HZ.labs.layerNorm = layerNorm;
})();
