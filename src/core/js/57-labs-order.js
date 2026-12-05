/* Labs about order, same pattern as 56-labs-more.js (DOM, keyboard and screen-reader accessible):
     positionShuffle — shuffle the sentence: with no position mark, what a word receives from the
                       others is the same in any order (real attention maths over illustrative vectors)
     causalMask      — the mask: every word only looks back; later words weigh 0% (real softmax over
                       illustrative compatibility scores)
   All words and demo data come from data/ui/<lang>.json. */
HZ.labState.position = { lang: null, mark: false, order: 0, focus: 0, table: null };
HZ.labState.mask = { lang: null, focus: 1, on: true };

(function () {
  var el = HZ.dom.el;
  function badge(key) { return el('p', { class: 'hz-badge-illustrative', text: HZ.t(key) }); }
  function num(v) {
    try { return v.toLocaleString(HZ.prefs.lang === 'pt' ? 'pt-BR' : 'en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    catch (e) { return v.toFixed(2); }
  }
  function pct(p) { return Math.round(p * 100); }
  // the words of a sentence, each with the attention weight the focus word gives it
  function words(list, focusWord, label, weights) {
    return el('ol', { class: 'hz-ord-words', 'aria-label': label }, list.map(function (w, j) {
      return el('li', { class: 'hz-ord-word' + (w.toLowerCase() === focusWord.toLowerCase() ? ' is-focus' : '') }, [
        el('span', { text: w }), el('span', { class: 'hz-ord-w', text: pct(weights[j]) + '%' })]);
    }));
  }
  // a vector as a row of signed bars, each number also written as text
  function signature(vec, title, max) {
    return el('div', { class: 'hz-ord-sig' }, [el('p', { class: 'hz-field-label', text: title }),
      el('ol', { class: 'hz-ord-nums' }, vec.map(function (v) {
        var w = Math.round(Math.min(1, Math.abs(v) / max) * 50);
        return el('li', { class: 'hz-ord-num' }, [
          el('span', { class: 'hz-ord-track', 'aria-hidden': 'true' }, [el('span', { class: 'hz-ord-fill' + (v < 0 ? ' is-neg' : ''), style: (v < 0 ? 'right' : 'left') + ':50%;width:' + w + '%' })]),
          el('span', { class: 'hz-ord-val', text: num(v) })
        ]);
      }))]);
  }

  // ---------- the field of meanings: shuffle the sentence ----------
  function positionShuffle(root) {
    var D = HZ.tData('hzDemoPosition');
    if (!D || !Array.isArray(D.vectors) || !Array.isArray(D.orders)) return null;
    var S = HZ.labState.position;
    if (S.lang !== HZ.prefs.lang) { S.lang = HZ.prefs.lang; S.mark = false; S.order = 0; S.focus = 0; S.table = null; }
    var example = {};
    D.vectors.forEach(function (it) { example[it.w.toLowerCase()] = it.v; });
    var markBox = el('input', { type: 'checkbox', id: 'hz-pos-mark' });
    markBox.checked = S.mark;
    var rows = el('div', { class: 'hz-ord-rows' });
    var verdict = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var focusGroup = el('div', { class: 'hz-pick', role: 'group', 'aria-label': HZ.t('hzPosFocusPick') });
    function received(list, withMark) {
      var f = list.map(function (w) { return w.toLowerCase(); }).indexOf(D.focus[S.focus].toLowerCase());
      return HZ.order.attend(HZ.order.vectors(S.table || example, list, withMark), f, false);
    }
    function render() {
      var a = D.base, b = D.orders[S.order], w = D.focus[S.focus];
      var ra = received(a, S.mark), rb = received(b, S.mark), ma = ra.mix, mb = rb.mix;
      var max = Math.max.apply(null, ma.concat(mb).map(Math.abs).concat([0.01]));
      var equal = HZ.order.same(ma, mb, 0.005);
      HZ.dom.clear(rows);
      [[a, ra, 'hzPosSentenceA'], [b, rb, 'hzPosSentenceB']].forEach(function (r) {
        var text = r[0].join(' ');
        rows.appendChild(el('div', { class: 'hz-ord-row' + (equal ? '' : ' is-changed') }, [
          el('p', { class: 'hz-field-label', text: HZ.t(r[2]) }),
          words(r[0], w, HZ.t('hzPosWeights', { w: w, s: text }), r[1].weights),
          signature(r[1].mix, HZ.t('hzPosReceived', { w: w }), max)
        ]));
      });
      verdict.textContent = HZ.t(equal ? 'hzPosSame' : 'hzPosDifferent', { w: w });
      verdict.classList.toggle('is-changed', !equal);
      focusGroup.querySelectorAll('.hz-pick-btn').forEach(function (btn, j) { btn.setAttribute('aria-pressed', j === S.focus ? 'true' : 'false'); });
    }
    function changed(what) { render(); HZ.emit('lab:position', { what: what, mark: S.mark }); }
    D.focus.forEach(function (w, i) {
      focusGroup.appendChild(el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false', text: w, onclick: function () { S.focus = i; changed('focus'); } }));
    });
    markBox.addEventListener('change', function () { S.mark = markBox.checked; changed('mark'); });
    var shuffle = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzPosShuffle'), onclick: function () { S.order = (S.order + 1) % D.orders.length; changed('order'); } });
    // the effect holds for any numbers, including the random ones of a model nobody has trained yet
    var draw = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzPosRandom'), onclick: function () {
      S.table = {};
      Object.keys(example).forEach(function (k) { S.table[k] = example[k].map(function () { return Math.round((Math.random() * 2 - 1) * 100) / 100; }); });
      changed('numbers');
    } });
    root.appendChild(el('section', { class: 'hz-lab-box hz-ord', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabPosTitle') }),
      badge('hzBadgePosToy'),
      el('p', { text: HZ.t('hzPosIntro') }),
      el('div', { class: 'hz-lab-actions' }, [shuffle, draw]),
      el('p', { class: 'hz-field-label', text: HZ.t('hzPosFocusPick') }), focusGroup,
      el('label', { class: 'hz-check', for: 'hz-pos-mark' }, [markBox, ' ', el('span', { text: HZ.t('hzPosMark') })]),
      rows, verdict,
      el('p', { class: 'hz-note', text: HZ.t('hzPosNote') })
    ]));
    render();
    return null;
  }

  // ---------- the attention tower: the mask ----------
  function causalMask(root) {
    var D = HZ.tData('hzDemoMask');
    if (!D || !Array.isArray(D.words) || !Array.isArray(D.scores)) return null;
    var S = HZ.labState.mask;
    if (S.lang !== HZ.prefs.lang) { S.lang = HZ.prefs.lang; S.focus = 1; S.on = true; }
    var row = el('ol', { class: 'hz-att-words' });
    var out = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var focusLine = el('p', { class: 'hz-field-label' });
    var onBox = el('input', { type: 'checkbox', id: 'hz-mask-on' });
    onBox.checked = S.on;
    var prev = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzMaskPrev') });
    var next = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzMaskNext') });
    function render() {
      var f = S.focus, w = D.words[f], weights = HZ.order.masked(D.scores, f, S.on);
      focusLine.textContent = HZ.t('hzAttFocus', { w: w });
      row.setAttribute('aria-label', HZ.t('hzAttListLabel', { w: w }));
      HZ.dom.clear(row);
      D.words.forEach(function (word, j) {
        var hidden = S.on && j > f, p = pct(weights[j]);
        row.appendChild(el('li', { class: 'hz-att-word' + (j === f ? ' is-focus' : '') + (hidden ? ' is-masked' : '') }, [
          el('span', { class: 'hz-att-bar', 'aria-hidden': 'true' }, [el('span', { class: 'hz-att-fill', style: 'height:' + (hidden ? 0 : Math.max(4, p)) + '%' })]),
          el('span', { class: 'hz-att-text', text: word }),
          el('span', { class: 'hz-att-pct', text: hidden ? HZ.t('hzMaskCovered') : p + '%' })
        ]));
      });
      var seen = D.words.filter(function (_, j) { return !S.on || j <= f; }).map(function (x, j) { return x + ' (' + pct(weights[j]) + '%)'; });
      var later = D.words.slice(f + 1);
      out.textContent = S.on
        ? HZ.t(later.length ? 'hzMaskOn' : 'hzMaskOnLast', { w: w, list: seen.join(', '), later: later.join(', ') })
        : HZ.t(later.length ? 'hzMaskOff' : 'hzMaskOnLast', { w: w, list: seen.join(', '), later: later.join(', ') });
      prev.disabled = f === 0; next.disabled = f === D.words.length - 1;
    }
    function changed(what) { render(); HZ.emit('lab:mask', { what: what, focus: S.focus, on: S.on }); }
    prev.addEventListener('click', function () { if (S.focus > 0) { S.focus--; changed('focus'); } });
    next.addEventListener('click', function () { if (S.focus < D.words.length - 1) { S.focus++; changed('focus'); } });
    onBox.addEventListener('change', function () { S.on = onBox.checked; changed('mask'); });
    root.appendChild(el('section', { class: 'hz-lab-box hz-mask', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabMaskTitle') }),
      badge('hzBadgeMaskToy'),
      el('p', { text: HZ.t('hzMaskIntro') }),
      el('div', { class: 'hz-lab-actions' }, [prev, next]),
      el('label', { class: 'hz-check', for: 'hz-mask-on' }, [onBox, ' ', el('span', { text: HZ.t('hzMaskToggle') })]),
      focusLine, row, out,
      el('p', { class: 'hz-note', text: HZ.t('hzMaskNote') })
    ]));
    render();
    return null;
  }

  HZ.labs.positionShuffle = positionShuffle;
  HZ.labs.causalMask = causalMask;
})();
