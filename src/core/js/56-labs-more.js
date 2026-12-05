/* More scene labs, same pattern as 55-labs.js: the visitor changes an input or a control and the
   mechanism answers at once, in the page (keyboard and screen-reader accessible, works without WebGL).
   Each lab says whether it really works in miniature or is an illustrative simulation.
     semanticField    — map of neighbours (real distances over illustrative positions)
     transformerTower — what does this word depend on (illustrative weights, real weighted mix)
     trainingForge    — complete the sentence (a real toy word model, trained in the browser)
     agentBridge      — with and without the bookshelf (illustrative RAG answers)
   All words and demo data come from data/ui/<lang>.json. */
HZ.labState.words = { lang: null, added: [], prompt: null };
HZ.labState.meaning = { selected: null };
HZ.labState.attention = { sentence: 0 };
HZ.labState.rag = { docs: {}, strict: false, asked: false };
HZ.labState.sieve = { lang: null, filters: {} };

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
  function pct(p) { return Math.round(p * 100); }
  // toggle-style choice buttons (one pressed at a time)
  function picker(labelKey, items, current, onPick) {
    var group = el('div', { class: 'hz-pick', role: 'group', 'aria-label': HZ.t(labelKey) });
    items.forEach(function (it, i) {
      group.appendChild(el('button', {
        type: 'button', class: 'hz-pick-btn', 'aria-pressed': i === current ? 'true' : 'false',
        onclick: function () {
          group.querySelectorAll('.hz-pick-btn').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
          onPick(i);
        }
      }, [it]));
    });
    return group;
  }
  function meaningData() {
    var d = HZ.tData('hzDemoMeaning');
    return d && Array.isArray(d.words) ? d : { words: [], groups: {}, ambiguous: '' };
  }

  // ---------- semantic field: map of neighbours ----------
  function drawMap(words, groups, highlight, extra) {
    var s = svg('svg', { viewBox: '0 0 100 100', class: 'hz-map-svg', role: 'img', 'aria-label': HZ.t('hzMeaningMapLabel') });
    // group names near the centre of each cluster: the clusters are named, not only coloured
    Object.keys(groups).forEach(function (g) {
      var ms = words.filter(function (w) { return w.g === g; });
      if (!ms.length) return;
      var cx = ms.reduce(function (a, w) { return a + w.x; }, 0) / ms.length;
      var top = Math.min.apply(null, ms.map(function (w) { return w.y; }));
      s.appendChild(svg('text', { x: cx, y: Math.max(5, top - 6), class: 'is-group', 'text-anchor': 'middle' }, groups[g]));
    });
    (extra && extra.lines || []).forEach(function (l) {
      s.appendChild(svg('line', { x1: l.a.x, y1: l.a.y, x2: l.b.x, y2: l.b.y, class: 'is-link' }));
    });
    words.forEach(function (w) {
      var on = highlight && highlight.indexOf(w.w) !== -1;
      var g = svg('g', { class: on ? 'is-on' : '' });
      g.appendChild(svg('circle', { cx: w.x, cy: w.y, r: on ? 2.2 : 1.5, class: w.g ? '' : 'is-ambiguous' }));
      // labels on the right half are written towards the left, so none runs off the map
      var right = w.x > 60;
      g.appendChild(svg('text', { x: right ? w.x - 2.6 : w.x + 2.6, y: w.y + 1.2, 'text-anchor': right ? 'end' : 'start' }, w.w));
      s.appendChild(g);
    });
    (extra && extra.points || []).forEach(function (p) {
      var g = svg('g', { class: 'is-point' + (p.hollow ? ' is-hollow' : '') });
      g.appendChild(svg('circle', { cx: p.x, cy: p.y, r: 2.6 }));
      // the moved point is labelled below it and the original one above, so the two never collide
      g.appendChild(svg('text', { x: p.x, y: p.hollow ? p.y - 4.4 : p.y + 6.8, 'text-anchor': 'middle' }, p.label));
      s.appendChild(g);
    });
    return s;
  }

  function semanticField(root) {
    var S = HZ.labState.meaning, D = meaningData();
    var names = D.words.map(function (w) { return w.w; });
    var current = Math.max(0, names.indexOf(S.selected || D.ambiguous));
    var mapBox = el('div', { class: 'hz-map-box' });
    var out = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var bank = el('div', { class: 'hz-lab-actions' });
    function render(i) {
      var me = D.words[i];
      S.selected = me.w;
      var near = HZ.meaning.nearest(D.words, me.w, 3);
      HZ.dom.clear(mapBox).appendChild(drawMap(D.words, D.groups, [me.w].concat(near.map(function (n) { return n.w; })),
        { lines: near.map(function (n) { return { a: me, b: n }; }) }));
      out.textContent = HZ.t('hzMeaningNear', { w: me.w, list: near.map(function (n) { return n.w; }).join(', ') });
      HZ.dom.clear(bank);
      if (me.w === D.ambiguous) {
        bank.appendChild(el('p', { class: 'hz-note', text: HZ.t('hzMeaningBank', { w: me.w }) }));
        // the screen that hosts the lab decides where 'see attention sort it out' leads, if anywhere
        if (typeof HZ.onLabGoto === 'function') bank.appendChild(el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzMeaningGoAttention'), onclick: function () { HZ.onLabGoto('atencao'); } }));
      }
      HZ.emit('lab:meaning', { word: me.w });
    }
    root.appendChild(el('section', { class: 'hz-lab-box', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabMeaningTitle') }),
      badge('hzBadgeSim'),
      el('p', { class: 'hz-field-label', text: HZ.t('hzMeaningPick') }),
      picker('hzMeaningPick', names, current, render),
      mapBox, out, bank,
      el('p', { class: 'hz-note', text: HZ.t('hzMeaningNote') })
    ]));
    render(current);
    return null;
  }

  // ---------- transformer tower: what does this word depend on ----------
  function transformerTower(root) {
    var S = HZ.labState.attention;
    var data = HZ.tData('hzDemoAttention') || { sentences: [] };
    var sentences = data.sentences || [];
    if (!sentences.length) return null;
    var M = meaningData();
    var focusLine = el('p', { class: 'hz-field-label' });
    var row = el('ol', { class: 'hz-att-words' });
    var top = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var mapBox = el('div', { class: 'hz-map-box' });
    function render(i) {
      S.sentence = i;
      var s = sentences[i], f = s.words[s.focus];
      focusLine.textContent = HZ.t('hzAttFocus', { w: f });
      row.setAttribute('aria-label', HZ.t('hzAttListLabel', { w: f }));
      HZ.dom.clear(row);
      s.words.forEach(function (w, j) {
        var p = pct(s.weights[j]), isFocus = j === s.focus;
        row.appendChild(el('li', { class: 'hz-att-word' + (isFocus ? ' is-focus' : '') }, [
          el('span', { class: 'hz-att-bar', 'aria-hidden': 'true' }, [el('span', { class: 'hz-att-fill', style: 'height:' + Math.max(4, p * 2) + '%' })]),
          el('span', { class: 'hz-att-text', text: w }),
          el('span', { class: 'hz-att-pct', text: p + '%' }),
          isFocus ? el('span', { class: 'hz-sr', text: ' (' + HZ.t('hzAttFocus', { w: f }) + ')' }) : null
        ]));
      });
      var others = s.words.map(function (w, j) { return { w: w, p: s.weights[j], j: j }; })
        .filter(function (o) { return o.j !== s.focus; })
        .sort(function (a, b) { return b.p - a.p; }).slice(0, 3);
      top.textContent = HZ.t('hzAttTop', { w: f, list: others.map(function (o) { return o.w + ' (' + pct(o.p) + '%)'; }).join(', ') });
      // the ambiguous word moves on the map of neighbours: attention as a weighted mix
      HZ.dom.clear(mapBox);
      var moved = HZ.meaning.mix(M.words, s.words, s.weights, s.focus);
      if (moved) {
        var alone = M.words.filter(function (w) { return w.w.toLowerCase() === f.toLowerCase(); })[0];
        var group = HZ.meaning.closestGroup(M.words, moved);
        var faint = M.words.filter(function (w) { return w !== alone; });
        mapBox.appendChild(el('p', { class: 'hz-field-label', text: HZ.t('hzAttMapLabel', { w: f }) }));
        mapBox.appendChild(drawMap(faint, M.groups, [], {
          lines: [{ a: alone, b: moved }],
          points: [{ x: alone.x, y: alone.y, label: f + ' (' + HZ.t('hzAttAlone') + ')', hollow: true },
            { x: moved.x, y: moved.y, label: f + ' (' + HZ.t('hzAttInContext') + ')' }]
        }));
        if (group) mapBox.appendChild(el('p', { class: 'hz-lab-count', text: HZ.t('hzAttMoved', { w: f, group: M.groups[group] }) }));
      }
      HZ.emit('lab:attention', { sentence: i });
    }
    root.appendChild(el('section', { class: 'hz-lab-box', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabAttTitle') }),
      badge('hzBadgeSim'),
      el('p', { class: 'hz-field-label', text: HZ.t('hzAttPick') }),
      picker('hzAttPick', sentences.map(function (s) { return s.words.join(' '); }), Math.min(S.sentence, sentences.length - 1), render),
      focusLine, row, top, mapBox,
      el('p', { class: 'hz-note', text: HZ.t('hzAttNote') })
    ]));
    render(Math.min(S.sentence, sentences.length - 1));
    return null;
  }

  // ---------- training forge: complete the sentence ----------
  function trainingForge(root) {
    var S = HZ.labState.words;
    if (S.lang !== HZ.prefs.lang) { S.lang = HZ.prefs.lang; S.added = []; S.prompt = null; } // added sentences belong to a language
    var demo = HZ.tData('hzDemoWords') || { prompts: [], corpus: [] };
    var model = null;
    function retrain() { model = HZ.wordModel.train(demo.corpus.concat(S.added)); }
    var prompt = el('input', { type: 'text', id: 'hz-word-prompt', class: 'hz-input', maxlength: '60', autocomplete: 'off', spellcheck: 'false' });
    prompt.value = S.prompt !== null ? S.prompt : (demo.prompts[0] || '');
    var guess = el('input', { type: 'text', id: 'hz-word-guess', class: 'hz-input', maxlength: '30', autocomplete: 'off', spellcheck: 'false' });
    var ctxLine = el('p', { class: 'hz-note' });
    var dist = el('ul', { class: 'hz-dist', 'aria-label': HZ.t('hzWordDistLabel') });
    var guessLine = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var add = el('input', { type: 'text', id: 'hz-word-add', class: 'hz-input', maxlength: '80', autocomplete: 'off', placeholder: HZ.t('hzWordAddPlaceholder') });
    var status = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var count = el('p', { class: 'hz-lab-count' });
    var corpus = el('ol', { class: 'hz-corpus' });
    var timer = 0;
    function render() {
      S.prompt = prompt.value;
      var r = HZ.wordModel.predict(model, prompt.value, 6);
      HZ.dom.clear(dist);
      if (r.context < 0) { ctxLine.textContent = HZ.t('hzWordEmpty'); guessLine.textContent = ''; }
      else {
        ctxLine.textContent = r.context === 2 ? HZ.t('hzWordCtx2', { a: r.words[0], b: r.words[1] })
          : HZ.t(r.context === 1 ? 'hzWordCtx1' : 'hzWordCtx0', { a: r.words[0] });
        var shown = 0;
        r.cands.forEach(function (c) {
          var p = pct(c.p);
          shown += c.p;
          dist.appendChild(el('li', { class: 'hz-dist-row' }, [
            el('span', { class: 'hz-dist-word', text: c.w }),
            el('span', { class: 'hz-dist-bar', 'aria-hidden': 'true' }, [el('span', { class: 'hz-dist-fill', style: 'width:' + p + '%' })]),
            el('span', { class: 'hz-dist-pct', text: p + '%' })
          ]));
        });
        if (1 - shown > 0.005) {
          var rest = pct(1 - shown);
          dist.appendChild(el('li', { class: 'hz-dist-row is-rest' }, [
            el('span', { class: 'hz-dist-word', text: HZ.t('hzWordOthers') }),
            el('span', { class: 'hz-dist-bar', 'aria-hidden': 'true' }, [el('span', { class: 'hz-dist-fill', style: 'width:' + rest + '%' })]),
            el('span', { class: 'hz-dist-pct', text: rest + '%' })
          ]));
        }
        var g = guess.value.trim() ? HZ.wordModel.chanceOf(model, prompt.value, guess.value) : null;
        guessLine.textContent = !g ? '' : g.p > 0 ? HZ.t('hzWordGuessHit', { w: g.word, pct: pct(g.p) }) : HZ.t('hzWordGuessMiss', { w: g.word });
      }
      count.textContent = HZ.t('hzWordTrainCount', { n: model.sentences, w: model.tokens });
      HZ.dom.clear(corpus);
      demo.corpus.concat(S.added).forEach(function (s, i) {
        corpus.appendChild(el('li', { class: i >= demo.corpus.length ? 'is-added' : null }, [s,
          i >= demo.corpus.length ? el('span', { class: 'hz-chip-flag', text: ' ' + HZ.t('hzWordNewTag') }) : null]));
      });
    }
    function later() { clearTimeout(timer); timer = setTimeout(render, 180); }
    prompt.addEventListener('input', later);
    guess.addEventListener('input', later);
    function train() {
      var s = add.value.trim();
      if (!HZ.wordModel.words(s).length) return;
      if (S.added.length >= 30) S.added.shift();
      S.added.push(s);
      add.value = '';
      retrain(); render();
      status.textContent = HZ.t('hzWordAdded');
      HZ.emit('lab:words', { type: 'train' });
    }
    add.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); train(); } });
    var prompts = el('div', { class: 'hz-lab-actions' }, demo.prompts.map(function (p) {
      return el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: p, onclick: function () { prompt.value = p; render(); prompt.focus(); } });
    }));
    root.appendChild(el('section', { class: 'hz-lab-box', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabWordTitle') }),
      badge('hzBadgeReal'),
      el('label', { for: 'hz-word-prompt', class: 'hz-field-label', text: HZ.t('hzWordPromptLabel') }),
      prompt,
      el('p', { class: 'hz-note', text: HZ.t('hzWordPromptsLabel') }),
      prompts,
      el('label', { for: 'hz-word-guess', class: 'hz-field-label', text: HZ.t('hzWordGuessLabel') }),
      guess,
      ctxLine,
      el('h4', { class: 'hz-field-label', text: HZ.t('hzWordDistLabel') }),
      dist, guessLine,
      el('label', { for: 'hz-word-add', class: 'hz-field-label', text: HZ.t('hzWordAddLabel') }),
      add,
      el('div', { class: 'hz-lab-actions' }, [
        el('button', { type: 'button', class: 'hz-btn hz-btn-primary hz-btn-small', text: HZ.t('hzWordAdd'), onclick: train }),
        el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzWordReset'), onclick: function () {
          S.added = []; retrain(); render(); status.textContent = HZ.t('hzWordResetDone'); HZ.emit('lab:words', { type: 'reset' });
        } })
      ]),
      status, count,
      el('details', { class: 'hz-card-details' }, [el('summary', { text: HZ.t('hzWordShowCorpus') }), corpus]),
      el('p', { class: 'hz-note', text: HZ.t('hzWordNote') })
    ]));
    retrain(); render();
    return function () { clearTimeout(timer); };
  }

  // ---------- agent bridge: with and without the bookshelf ----------
  function agentBridge(root) {
    var S = HZ.labState.rag;
    var D = HZ.tData('hzDemoRag');
    if (!D || !Array.isArray(D.docs)) return null;
    var table = el('p', { class: 'hz-lab-count' });
    var result = el('div', { class: 'hz-rag-result', 'aria-live': 'polite' });
    var checks = D.docs.map(function (d) {
      var id = 'hz-rag-' + d.id;
      var box = el('input', { type: 'checkbox', id: id });
      box.checked = !!S.docs[d.id];
      box.addEventListener('change', function () { S.docs[d.id] = box.checked; renderTable(); });
      return el('label', { class: 'hz-rag-doc', for: id }, [box, el('span', null, [el('strong', { text: d.title }), el('span', { class: 'hz-rag-doc-text', text: d.text })])]);
    });
    var strict = el('input', { type: 'checkbox', id: 'hz-rag-strict' });
    strict.checked = !!S.strict;
    strict.addEventListener('change', function () { S.strict = strict.checked; });
    function chosen() { return D.docs.filter(function (d) { return S.docs[d.id]; }); }
    function renderTable() {
      var c = chosen();
      table.textContent = c.length ? HZ.t('hzRagTable', { list: c.map(function (d) { return d.title; }).join('; ') }) : HZ.t('hzRagTableEmpty');
    }
    function ask() {
      var has = function (id) { return !!S.docs[id]; };
      var key = has('d1') && has('d3') ? 'both' : has('d1') ? 'right' : has('d3') ? 'outdated' : S.strict ? 'strict' : 'free';
      var cites = { both: ['d1', 'd3'], right: ['d1'], outdated: ['d3'], strict: [], free: [] }[key];
      var a = D.answers[key];
      var title = function (id) { return (D.docs.filter(function (d) { return d.id === id; })[0] || {}).title; };
      S.asked = true;
      HZ.dom.clear(result);
      result.appendChild(el('p', { class: 'hz-field-label', text: HZ.t('hzRagAnswerLabel') }));
      result.appendChild(el('blockquote', { class: 'hz-rag-answer is-' + key, text: a.text }));
      result.appendChild(el('p', { class: 'hz-lab-count', text: cites.length ? HZ.t('hzRagCites', { list: cites.map(title).join('; ') }) : HZ.t('hzRagNoCites') }));
      result.appendChild(el('p', { class: 'hz-field-label', text: HZ.t('hzRagWhat') }));
      result.appendChild(el('p', { class: 'hz-rag-verdict', text: a.verdict }));
      if (has(D.irrelevant)) result.appendChild(el('p', { class: 'hz-note', text: HZ.t('hzRagIrrelevant') }));
      HZ.emit('lab:rag', { outcome: key });
    }
    root.appendChild(el('section', { class: 'hz-lab-box', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabRagTitle') }),
      badge('hzBadgeSim'),
      el('p', { class: 'hz-field-label', text: HZ.t('hzRagQuestionLabel') }),
      el('p', { class: 'hz-rag-question', text: D.question }),
      el('fieldset', { class: 'hz-fieldset' }, [el('legend', { text: HZ.t('hzRagDocsLabel') })].concat(checks)),
      el('label', { class: 'hz-check', for: 'hz-rag-strict' }, [strict, ' ', el('span', { text: HZ.t('hzRagStrict') })]),
      table,
      el('div', { class: 'hz-lab-actions' }, [el('button', { type: 'button', class: 'hz-btn hz-btn-primary hz-btn-small', text: HZ.t('hzRagAsk'), onclick: ask })]),
      result,
      el('p', { class: 'hz-note', text: HZ.t('hzRagNote') })
    ]));
    renderTable();
    if (S.asked) ask(); else result.appendChild(el('p', { class: 'hz-note', text: HZ.t('hzRagPending') }));
    return null;
  }

  // ---------- the same sentence in three languages (toy tokenizer, really runs) ----------
  function compareLanguages(root) {
    var D = HZ.tData('hzDemoCompare');
    if (!D || !Array.isArray(D.rows)) return null;
    var rows = D.rows.map(function (r, i) {
      var id = 'hz-cmp-' + i;
      var input = el('input', { type: 'text', id: id, class: 'hz-input', maxlength: '80', autocomplete: 'off', spellcheck: 'false' });
      input.value = r.text;
      var count = el('span', { class: 'hz-cmp-count' });
      var bar = el('span', { class: 'hz-cmp-fill' });
      var chips = el('ol', { class: 'hz-chips hz-cmp-chips', 'aria-hidden': 'true' });
      return { r: r, input: input, count: count, bar: bar, chips: chips, id: id };
    });
    var summary = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var timer = 0;
    function render() {
      var counts = rows.map(function (row) { return HZ.toyTokenizer.encode(row.input.value); });
      var max = Math.max.apply(null, counts.map(function (c) { return c.length; }).concat([1]));
      rows.forEach(function (row, i) {
        var toks = counts[i];
        row.count.textContent = HZ.t('hzCompareCount', { n: toks.length });
        row.bar.style.width = Math.round(toks.length / max * 100) + '%';
        HZ.dom.clear(row.chips);
        toks.forEach(function (tk) { row.chips.appendChild(el('li', { class: 'hz-chip' + (tk.kind === 'byte' ? ' is-byte' : '') }, [el('span', { class: 'hz-chip-text', text: tk.text })])); });
      });
      summary.textContent = rows.map(function (row, i) { return row.r.lang + ': ' + HZ.t('hzCompareCount', { n: counts[i].length }); }).join(' · ');
    }
    rows.forEach(function (row) {
      row.input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { render(); HZ.emit('lab:compare'); }, 200); });
    });
    root.appendChild(el('section', { class: 'hz-lab-box', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabCompareTitle') }),
      el('p', { class: 'hz-badge-illustrative', text: HZ.t('hzToyTokenizerBadge') })
    ].concat(rows.map(function (row) {
      return el('div', { class: 'hz-cmp-row' }, [
        el('label', { for: row.id, class: 'hz-field-label', lang: row.r.lang === 'English' ? 'en' : row.r.lang === 'Kiswahili' ? 'sw' : 'pt-BR', text: row.r.lang }),
        row.input,
        el('div', { class: 'hz-cmp-meter' }, [el('span', { class: 'hz-dist-bar', 'aria-hidden': 'true' }, [row.bar]), row.count]),
        row.chips
      ]);
    })).concat([summary, el('p', { class: 'hz-note', text: HZ.t('hzCompareNote') })])));
    render();
    return function () { clearTimeout(timer); };
  }

  // ---------- the data valley: build your corpus through the sieve (a real toy model, trained on what passes) ----------
  // In order: what to do, 1. the texts that arrived (problems marked), 2. the filters, 3. what the model completes,
  // each answer next to what it was with no sieve, so the effect of a filter is visible where you look.
  function sieve(root) {
    var D = HZ.tData('hzDemoSieve');
    if (!D || !Array.isArray(D.texts)) return null;
    var S = HZ.labState.sieve;
    if (S.lang !== HZ.prefs.lang) { S.lang = HZ.prefs.lang; S.filters = {}; }
    var tagOf = {};
    D.filters.forEach(function (f) { tagOf[f.kind] = f.tag; });
    var count = el('p', { class: 'hz-lab-count', 'aria-live': 'polite' });
    var probes = el('ul', { class: 'hz-sieve-probes', 'aria-live': 'polite' });
    var texts = el('ol', { class: 'hz-corpus hz-sieve-texts' });
    var boxes = D.filters.map(function (f) {
      var id = 'hz-sv-' + f.kind, box = el('input', { type: 'checkbox', id: id, 'aria-describedby': id + '-d' });
      box.checked = !!S.filters[f.kind];
      box.addEventListener('change', function () { S.filters[f.kind] = box.checked; render(); HZ.emit('lab:sieve', { kind: f.kind, on: box.checked }); });
      return el('div', { class: 'hz-sieve-filter' }, [
        el('label', { class: 'hz-check', for: id }, [box, ' ', el('span', { text: f.label })]),
        el('p', { class: 'hz-note', id: id + '-d', text: f.desc })
      ]);
    });
    function trained(filters) {
      var sentences = [];
      D.texts.filter(function (t) { return !filters[t.kind]; }).forEach(function (t) { for (var i = 0; i < (t.times || 1); i++) sentences.push(t.text); });
      return { model: HZ.wordModel.train(sentences), n: sentences.length };
    }
    var base = trained({}).model;
    function render() {
      var now = trained(S.filters), model = now.model;
      count.textContent = HZ.t('hzSieveCount', { n: now.n, w: model.tokens });
      HZ.dom.clear(texts);
      D.texts.forEach(function (t) {
        var out = !!S.filters[t.kind], flag = t.kind !== 'ok' ? el('span', { class: 'hz-sieve-tag', text: t.times > 1 ? HZ.t('hzSieveTimes', { n: t.times }) : tagOf[t.kind] }) : null;
        texts.appendChild(el('li', { class: out ? 'is-out' : null }, [
          out ? el('del', { text: t.text }) : el('span', { text: t.text }), flag,
          out ? el('span', { class: 'hz-sr', text: ' (' + HZ.t('hzSieveRemoved') + ')' }) : null
        ]));
      });
      HZ.dom.clear(probes);
      D.probes.forEach(function (p) {
        var r = HZ.wordModel.predict(model, p.text, 1), top = r.cands[0];
        var b0 = HZ.wordModel.predict(base, p.text, 1).cands[0], changed = top && b0 && top.w !== b0.w;
        probes.appendChild(el('li', { class: 'hz-sieve-probe' + (r.context === 0 ? ' is-unseen' : '') + (changed ? ' is-changed' : '') }, [
          el('span', { class: 'hz-label hz-sieve-about', text: p.about }),
          el('span', { class: 'hz-sieve-line' }, [el('span', { class: 'hz-sieve-start', text: p.text + ' …' }), ' → ',
            el('strong', { text: top ? top.w : '—' }), top ? ' (' + Math.round(top.p * 100) + '%)' : '',
            changed ? el('span', { class: 'hz-sieve-changed', text: ' ' + HZ.t('hzSieveChanged') }) : null]),
          changed ? el('span', { class: 'hz-note', text: HZ.t('hzSieveBefore', { w: b0.w }) }) : null,
          r.context === 0 ? el('span', { class: 'hz-note', text: HZ.t('hzSieveUnseen') }) : null
        ]));
      });
    }
    root.appendChild(el('section', { class: 'hz-lab-box hz-sieve', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabSieveTitle') }),
      el('p', { class: 'hz-badge-illustrative', text: HZ.t('hzBadgeReal') }),
      el('p', { class: 'hz-sieve-intro', text: HZ.t('hzSieveIntro') }),
      el('h4', { class: 'hz-sieve-step', text: HZ.t('hzSieveStep1') }),
      el('p', { class: 'hz-note', text: HZ.t('hzSieveStep1Hint') }),
      texts,
      el('fieldset', { class: 'hz-fieldset' }, [el('legend', { class: 'hz-sieve-step', text: HZ.t('hzSieveStep2') })].concat(boxes)),
      count,
      el('h4', { class: 'hz-sieve-step', text: HZ.t('hzSieveStep3') }),
      probes,
      el('p', { class: 'hz-note', text: HZ.t('hzSieveNote') })
    ]));
    render();
    return null;
  }

  HZ.labs.sieve = sieve;
  HZ.labs.compareLanguages = compareLanguages;
  HZ.labs.semanticField = semanticField;
  HZ.labs.transformerTower = transformerTower;
  HZ.labs.trainingForge = trainingForge;
  HZ.labs.agentBridge = agentBridge;
})();
