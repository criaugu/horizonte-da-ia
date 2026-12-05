/* Scene labs: the interactive part of a scene lives in the page (DOM), not in the canvas, so it
   is keyboard- and screen-reader-accessible and keeps working without WebGL. The lab owns the
   state (HZ.labState) and announces changes with events the 3D visuals listen to:
     'lab:tokenGate'  — the sentence changed (or replay requested)
     'lab:inference'  — { type: 'temperature' | 'generate' | 'reset', pick, token }
   All words shown here come from data/ui/<lang>.json. */
HZ.labState = {
  tokenGate: {
    userText: null,
    text: function () { return this.userText !== null ? this.userText : HZ.t('hzTokDefault'); }
  },
  inference: {
    T: 1, history: [], step: 0, finished: false,
    data: function () {
      var d = HZ.tData('hzDemoInference');
      return d && Array.isArray(d.context) && Array.isArray(d.steps) ? d : { context: [], steps: [] };
    },
    words: function () { return this.data().context.concat(this.history.map(function (h) { return h.t; })); },
    cands: function () { return this.finished ? [] : (this.data().steps[this.step] || []); },
    probs: function () { return HZ.sampling.softmax(this.cands().map(function (c) { return c.z; }), this.T); },
    generate: function (r) {
      var c = this.cands();
      if (!c.length) return null;
      var p = this.probs();
      var i = HZ.sampling.sample(p, r === undefined ? Math.random() : r);
      var pct = HZ.sampling.percents(p)[i];
      this.history.push({ t: c[i].t, pct: pct, T: this.T, step: this.step });
      this.step++;
      if (c[i].end || this.step >= this.data().steps.length) this.finished = true;
      return { pick: i, token: c[i].t, pct: pct };
    },
    reset: function () { this.history = []; this.step = 0; this.finished = false; }
  }
};

HZ.labs = (function () {
  var el = HZ.dom.el;
  function fmt(n, digits) {
    try { return n.toLocaleString(HZ.prefs.lang === 'pt' ? 'pt-BR' : 'en', { minimumFractionDigits: digits, maximumFractionDigits: digits }); }
    catch (e) { return n.toFixed(digits); }
  }
  function badge() { return el('p', { class: 'hz-badge-illustrative', text: HZ.t('hzIllustrativeValues') }); }

  // ---------- segmentation gate: edit a word, watch the split change ----------
  function tokenGate(root) {
    var S = HZ.labState.tokenGate;
    var prev = null, timer = 0;
    var input = el('input', { type: 'text', id: 'hz-tok-input', class: 'hz-input', maxlength: '80', autocomplete: 'off', spellcheck: 'false' });
    input.value = S.text();
    var count = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var list = el('ol', { class: 'hz-chips', 'aria-label': HZ.t('hzTokListLabel') });
    function render() {
      var toks = HZ.toyTokenizer.encode(input.value);
      HZ.dom.clear(list);
      // what changed = what is left after the common start and the common end of the two splits
      var head = 0, tail = 0;
      if (prev) {
        while (head < toks.length && head < prev.length && toks[head].text === prev[head].text) head++;
        while (tail < toks.length - head && tail < prev.length - head && toks[toks.length - 1 - tail].text === prev[prev.length - 1 - tail].text) tail++;
      }
      toks.forEach(function (tk, i) {
        var changed = prev && i >= head && i < toks.length - tail;
        list.appendChild(el('li', { class: 'hz-chip' + (tk.kind === 'byte' ? ' is-byte' : '') + (changed ? ' is-new' : '') }, [
          el('span', { class: 'hz-sr', text: HZ.t('hzTokPieceN', { n: i + 1 }) + ' ' }),
          el('span', { class: 'hz-chip-text', text: tk.text }),
          el('span', { class: 'hz-chip-id', text: '#' + tk.id }),
          tk.kind === 'byte' ? el('span', { class: 'hz-chip-flag', text: HZ.t('hzTokByte') }) : null,
          changed ? el('span', { class: 'hz-chip-flag', text: HZ.t('hzTokNew') }) : null
        ]));
      });
      count.textContent = input.value.trim()
        ? HZ.t('hzTokCount', { tokens: toks.length, chars: Array.from(input.value).length })
        : HZ.t('hzTokEmpty');
      prev = toks;
    }
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { S.userText = input.value; render(); HZ.emit('lab:tokenGate'); }, 220);
    });
    root.appendChild(el('section', { class: 'hz-lab-box', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabTokTitle') }),
      el('p', { class: 'hz-badge-illustrative', text: HZ.t('hzToyTokenizerBadge') }),
      el('label', { for: 'hz-tok-input', class: 'hz-field-label', text: HZ.t('hzTokInputLabel') }),
      input,
      el('div', { class: 'hz-lab-actions' }, [
        el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzTokReplay'), onclick: function () { HZ.emit('lab:tokenGate'); } }),
        el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzTokReset'), onclick: function () {
          S.userText = null; input.value = S.text(); prev = null; render(); HZ.emit('lab:tokenGate');
        } })
      ]),
      count,
      list,
      el('p', { class: 'hz-note', text: HZ.t('hzTokLegend') }),
      el('p', { class: 'hz-note', text: HZ.t('hzTokToyNote', { merges: HZ.toyTokenizer.mergeCount, vocab: HZ.toyTokenizer.vocabSize }) })
    ]));
    render();
    return function () { clearTimeout(timer); };
  }

  // ---------- inference line: temperature reshapes the distribution; one step at a time ----------
  function inferenceLine(root) {
    var S = HZ.labState.inference;
    var text = el('p', { class: 'hz-inf-text' });
    var out = el('output', { for: 'hz-temp', class: 'hz-temp-out' });
    var range = el('input', { type: 'range', id: 'hz-temp', min: '0.1', max: '2', step: '0.1', class: 'hz-range' });
    range.value = String(S.T);
    var dist = el('ul', { class: 'hz-dist', 'aria-label': HZ.t('hzInfDistLabel') });
    var status = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var gen = el('button', { type: 'button', class: 'hz-btn hz-btn-primary hz-btn-small', text: HZ.t('hzInfGenerate') });
    var reset = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzInfReset') });
    function renderText() {
      HZ.dom.clear(text);
      var d = S.data();
      text.appendChild(el('span', { class: 'hz-inf-ctx', text: d.context.join(' ') }));
      S.history.forEach(function (h) {
        text.appendChild(document.createTextNode(' '));
        text.appendChild(el('mark', { class: 'hz-inf-new', title: HZ.t('hzInfGeneratedTitle') }, [h.t]));
      });
    }
    function renderDist() {
      HZ.dom.clear(dist);
      var c = S.cands();
      out.textContent = fmt(S.T, 1);
      range.setAttribute('aria-valuetext', HZ.t('hzInfTempValue', { t: fmt(S.T, 1) }));
      if (!c.length) {
        dist.appendChild(el('li', { class: 'hz-dist-done', text: HZ.t('hzInfDone') }));
        gen.disabled = true;
        return;
      }
      gen.disabled = false;
      var pct = HZ.sampling.percents(S.probs());
      c.forEach(function (cand, i) {
        dist.appendChild(el('li', { class: 'hz-dist-row' }, [
          el('span', { class: 'hz-dist-word', text: cand.t }),
          el('span', { class: 'hz-dist-bar', 'aria-hidden': 'true' }, [el('span', { class: 'hz-dist-fill', style: 'width:' + pct[i] + '%' })]),
          el('span', { class: 'hz-dist-pct', text: pct[i] + '%' })
        ]));
      });
    }
    range.addEventListener('input', function () {
      S.T = Math.max(HZ.sampling.T_MIN, parseFloat(range.value) || 1);
      renderDist();
      HZ.emit('lab:inference', { type: 'temperature' });
    });
    gen.addEventListener('click', function () {
      var r = S.generate();
      if (!r) return;
      renderText(); renderDist();
      status.textContent = HZ.t('hzInfPicked', { token: r.token, pct: r.pct }) + (S.finished ? ' ' + HZ.t('hzInfDone') : '');
      HZ.emit('lab:inference', { type: 'generate', pick: r.pick, token: r.token });
    });
    reset.addEventListener('click', function () {
      S.reset(); renderText(); renderDist();
      status.textContent = HZ.t('hzInfResetDone');
      HZ.emit('lab:inference', { type: 'reset' });
    });
    root.appendChild(el('section', { class: 'hz-lab-box', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabInfTitle') }),
      badge(),
      el('p', { class: 'hz-field-label', text: HZ.t('hzInfTextLabel') }),
      text,
      el('label', { for: 'hz-temp', class: 'hz-field-label' }, [HZ.t('hzInfTemp') + ' ', out]),
      range,
      el('p', { class: 'hz-note', text: HZ.t('hzInfTempHint') }),
      el('h4', { class: 'hz-field-label', text: HZ.t('hzInfDistLabel') }),
      dist,
      el('div', { class: 'hz-lab-actions' }, [gen, reset]),
      status
    ]));
    renderText(); renderDist();
    return null;
  }

  return { tokenGate: tokenGate, inferenceLine: inferenceLine };
})();
