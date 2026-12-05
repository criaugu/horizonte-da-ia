/* "The full table" (world 8: context window and lost in the middle), same pattern as 57-labs-order.js
   (DOM, keyboard and screen-reader accessible):
     1. papers arrive: each is counted with the toy tokenizer (real count); a radio group picks the
        rule the system around the model applies when a paper does not fit (refuse, drop the oldest,
        summarize the oldest);
     2. the table: a meter of tokens in use (the answer's room included) and the papers in the order
        they are read, with what just came in, fell off or became a summary marked in words;
     3. the pile: the place of the answer's paper and the pile size change the chance of a right
        answer (illustrative U curve, Liu et al. 2023).
   All words and demo data come from data/ui/labs/context.<lang>.json; maths in 42-context.js. */
HZ.labState.contextDesk = { lang: null, desk: null, rule: 'refuse', size: null, pos: 1 };

(function () {
  var el = HZ.dom.el;
  function pct(p) { return Math.round(p * 100); }

  function contextDesk(root, opts) {
    var D = HZ.tData('hzDemoContext');
    if (!D || !Array.isArray(D.papers) || !D.pile || !Array.isArray(D.pile.anchors)) return null;
    var C = HZ.contextDesk, S = HZ.labState.contextDesk, sizes = D.pile.anchors.map(function (a) { return a.n; });
    var byId = {}, rules = HZ.tData('hzCtxRules') || {}, zones = HZ.tData('hzCtxZone') || {};
    D.papers.forEach(function (p) { byId[p.id] = { paper: p, tokens: HZ.toyTokenizer.encode(p.text).length }; });
    function startDesk() {
      return D.papers.filter(function (p) { return p.start; }).map(function (p) { return { id: p.id, tokens: byId[p.id].tokens, keep: !!p.keep }; });
    }
    if (S.lang !== HZ.prefs.lang || !S.desk) {
      S.lang = HZ.prefs.lang; S.desk = startDesk(); S.rule = 'refuse';
      S.size = sizes.indexOf(D.pile.size) >= 0 ? D.pile.size : sizes[0]; S.pos = 1;
    }
    var last = null; // what the latest move did: { added, refused, dropped, summarized, summary }
    function onDesk(id) { return S.desk.some(function (p) { return p.id === id; }); }
    function nameOf(id) { return byId[id] ? byId[id].paper.name : HZ.t('hzCtxSummaryName'); }
    function names(list) { return list.map(nameOf).join(', '); }
    function counts() { var used = C.load(S.desk, D.reserve); return { used: used, limit: D.limit, free: D.limit - used }; }

    // ---------- 1. the papers and the rule ----------
    var paperGroup = el('div', { class: 'hz-pick hz-ctx-papers', role: 'group', 'aria-label': HZ.t('hzCtxPapersLabel') });
    var paperBtns = D.papers.map(function (p) {
      var b = el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn hz-ctx-paper-btn', 'aria-pressed': 'false', 'data-kind': p.kind,
        text: HZ.t('hzCtxPaperBtn', { name: p.name, n: byId[p.id].tokens }), onclick: function () { toggle(p.id); } });
      paperGroup.appendChild(b);
      return b;
    });
    var ruleBox = el('fieldset', { class: 'hz-fieldset hz-ctx-rules' }, [el('legend', { text: HZ.t('hzCtxRuleLegend') })]);
    C.RULES.forEach(function (r) {
      var id = 'hz-ctx-rule-' + r, info = rules[r] || {};
      var input = el('input', { type: 'radio', name: 'hz-ctx-rule', id: id, value: r });
      input.checked = S.rule === r;
      input.addEventListener('change', function () {
        if (!input.checked) return;
        S.rule = r; last = null; render();
        deskOut.textContent = HZ.t('hzCtxRuleSet', { rule: info.name });
        HZ.emit('lab:contextDesk', { what: 'rule', rule: r });
      });
      ruleBox.appendChild(el('div', { class: 'hz-ctx-rule' }, [input,
        el('label', { for: id }, [el('strong', { text: info.name }), el('span', { class: 'hz-ctx-rule-desc', text: info.desc })])]));
    });

    // ---------- 2. the table ----------
    var meterText = el('p', { class: 'hz-ctx-meter-text' });
    var meterFill = el('span', { class: 'hz-ctx-fill' });
    var meterReserve = el('span', { class: 'hz-ctx-fill is-reserve' });
    var meter = el('div', { class: 'hz-ctx-meter', 'aria-hidden': 'true' }, [meterFill, meterReserve]);
    var deskList = el('ol', { class: 'hz-ctx-desk', 'aria-label': HZ.t('hzCtxDeskLabel') });
    var goneBox = el('div', { class: 'hz-ctx-gone' });
    var deskOut = el('p', { class: 'hz-lab-count hz-ctx-out', 'aria-live': 'polite' });

    function paperItem(p, flag, extra) {
      var isSummary = !!p.of, info = isSummary ? null : byId[p.id].paper;
      return el('li', { class: 'hz-ctx-item' + (extra ? ' ' + extra : ''), 'data-kind': isSummary ? 'summary' : info.kind }, [
        el('p', { class: 'hz-ctx-item-head' }, [
          el('strong', { text: isSummary ? HZ.t('hzCtxSummaryName') : info.name }),
          el('span', { class: 'hz-ctx-tag', text: isSummary ? HZ.t('hzCtxSummaryTag') : info.tag }),
          el('span', { class: 'hz-ctx-tokens', text: HZ.t('hzCtxTokens', { n: p.tokens }) }),
          flag ? el('span', { class: 'hz-ctx-flag', text: flag }) : null
        ]),
        el('p', { class: 'hz-ctx-text', text: isSummary ? HZ.t('hzCtxSummaryText', { list: names(p.of) }) : info.text })
      ]);
    }
    function render() {
      var c = counts();
      paperBtns.forEach(function (b, i) { b.setAttribute('aria-pressed', onDesk(D.papers[i].id) ? 'true' : 'false'); });
      meterText.textContent = HZ.t('hzCtxMeter', c);
      meterFill.style.width = Math.round((c.used - D.reserve) / D.limit * 100) + '%';
      meterReserve.style.width = Math.round(D.reserve / D.limit * 100) + '%';
      meterText.classList.toggle('is-changed', !!last);
      HZ.dom.clear(deskList);
      S.desk.forEach(function (p) {
        var isNew = last && last.added === p.id, isSum = last && last.summary === p;
        deskList.appendChild(paperItem(p, isNew ? HZ.t('hzCtxFlagNew') : isSum ? HZ.t('hzCtxChanged') : null, isNew || isSum ? 'is-new' : ''));
      });
      deskList.appendChild(el('li', { class: 'hz-ctx-item is-reserve', 'data-kind': 'answer' }, [
        el('p', { class: 'hz-ctx-item-head' }, [
          el('strong', { text: HZ.t('hzCtxReserveName') }),
          el('span', { class: 'hz-ctx-tag', text: HZ.t('hzCtxReserveTag') }),
          el('span', { class: 'hz-ctx-tokens', text: HZ.t('hzCtxTokens', { n: D.reserve }) })
        ]),
        el('p', { class: 'hz-ctx-text', text: HZ.t('hzCtxReserveText') })
      ]));
      // what left the table (or never got on it) in the latest move, written where the table is
      HZ.dom.clear(goneBox);
      var gone = [];
      if (last && last.refused) gone.push(paperItem({ id: last.refused, tokens: byId[last.refused].tokens }, HZ.t('hzCtxFlagRefused'), 'is-out'));
      if (last) (last.dropped || []).forEach(function (id) { gone.push(paperItem({ id: id, tokens: byId[id].tokens }, HZ.t('hzCtxFlagDropped'), 'is-out')); });
      if (last) (last.summarized || []).forEach(function (id) { gone.push(paperItem({ id: id, tokens: byId[id].tokens }, HZ.t('hzCtxFlagSummarized'), 'is-out')); });
      if (gone.length) goneBox.appendChild(el('div', null, [el('p', { class: 'hz-field-label', text: HZ.t('hzCtxGoneLabel') }),
        el('ul', { class: 'hz-ctx-desk' }, gone)]));
    }
    function toggle(id) {
      var c, n = byId[id].tokens, name = byId[id].paper.name;
      if (onDesk(id)) {
        S.desk = S.desk.filter(function (p) { return p.id !== id; });
        last = { removed: id }; render(); c = counts();
        deskOut.textContent = HZ.t('hzCtxRemoved', { name: name, used: c.used, limit: c.limit, free: c.free });
        HZ.emit('lab:contextDesk', { what: 'remove', id: id });
        return;
      }
      var r = C.place(S.desk, { id: id, tokens: n, keep: !!byId[id].paper.keep }, D.limit, D.reserve, S.rule, D.summaryRatio);
      if (!r.ok) {
        last = { refused: id }; render();
        var keepOnly = C.load(S.desk.filter(function (p) { return p.keep; }), D.reserve) + n > D.limit;
        deskOut.textContent = HZ.t(S.rule !== 'refuse' && keepOnly ? 'hzCtxRefusedAll' : 'hzCtxRefused', { name: name, n: n, free: r.free, short: r.short });
        HZ.emit('lab:contextDesk', { what: 'refuse', id: id, rule: S.rule });
        return;
      }
      S.desk = r.desk;
      last = { added: id, dropped: r.dropped, summarized: r.summarized, summary: r.summary };
      render(); c = counts();
      var vars = { name: name, n: n, used: c.used, limit: c.limit, free: c.free };
      if (r.dropped.length) { vars.list = names(r.dropped); deskOut.textContent = HZ.t('hzCtxDropped', vars); }
      else if (r.summary) { vars.list = names(r.summarized.length ? r.summarized : r.summary.of); vars.s = r.summary.tokens; deskOut.textContent = HZ.t('hzCtxSummarized', vars); }
      else deskOut.textContent = HZ.t('hzCtxAdded', vars);
      HZ.emit('lab:contextDesk', { what: r.dropped.length ? 'drop' : r.summary ? 'summarize' : 'add', id: id });
    }
    var clearBtn = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzCtxClear'), onclick: function () {
      S.desk = startDesk(); last = null; render();
      deskOut.textContent = HZ.t('hzCtxCleared');
      HZ.emit('lab:contextDesk', { what: 'clear' });
    } });

    // ---------- 3. the pile ----------
    var sizeGroup = el('div', { class: 'hz-pick', role: 'group', 'aria-label': HZ.t('hzCtxSizePick') });
    var sizeBtns = sizes.map(function (n) {
      var b = el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false', text: HZ.t('hzCtxSizeBtn', { n: n }), onclick: function () {
        if (n === S.size) return;
        var was = C.chance(S.pos, S.size, D.pile.anchors);
        S.pos = C.rescale(S.pos, S.size, n); S.size = n;
        pile(was);
        HZ.emit('lab:contextDesk', { what: 'size', n: n });
      } });
      sizeGroup.appendChild(b);
      return b;
    });
    var range = el('input', { type: 'range', id: 'hz-ctx-pos', class: 'hz-range', min: '1', step: '1' });
    var posOut = el('output', { class: 'hz-temp-out', for: 'hz-ctx-pos' });
    var pileList = el('ol', { class: 'hz-ctx-pile' });
    var pileOut = el('p', { class: 'hz-lab-count hz-ctx-out', 'aria-live': 'polite' });
    var edges = el('p', { class: 'hz-note' });
    range.addEventListener('input', function () {
      var p = Number(range.value);
      if (p === S.pos) return;
      var was = C.chance(S.pos, S.size, D.pile.anchors);
      S.pos = p; pile(was);
      HZ.emit('lab:contextDesk', { what: 'move', pos: p });
    });
    function pile(was) {
      var n = S.size, p = S.pos, cur = C.curve(n, D.pile.anchors), now = pct(cur[p - 1]);
      sizeBtns.forEach(function (b, i) { b.setAttribute('aria-pressed', sizes[i] === n ? 'true' : 'false'); });
      range.max = String(n); range.value = String(p);
      range.setAttribute('aria-valuetext', HZ.t('hzCtxPosOut', { p: p, n: n }));
      posOut.textContent = HZ.t('hzCtxPosOut', { p: p, n: n });
      pileList.setAttribute('aria-label', HZ.t('hzCtxPileLabel', { n: n, p: p }));
      HZ.dom.clear(pileList);
      cur.forEach(function (ch, i) {
        var here = i === p - 1;
        pileList.appendChild(el('li', { class: 'hz-ctx-slot' + (here ? ' is-answer' : '') }, [
          el('span', { class: 'hz-ctx-mark', 'aria-hidden': 'true', text: here ? '◆' : '' }),
          el('span', { class: 'hz-ctx-bar', 'aria-hidden': 'true' }, [el('span', { class: 'hz-ctx-bar-fill', style: 'height:' + pct(ch) + '%' })]),
          el('span', { class: 'hz-ctx-num', text: String(i + 1) }),
          here ? el('span', { class: 'hz-sr', text: HZ.t('hzCtxAnswerMark') }) : null
        ]));
      });
      var vars = { zone: zones[C.zone(p, n)] || '', p: p, n: n, pct: now };
      if (was !== undefined && pct(was) !== now) { vars.was = pct(was); pileOut.textContent = HZ.t('hzCtxChanceWas', vars); pileOut.classList.add('is-changed'); }
      else { pileOut.textContent = HZ.t('hzCtxChance', vars); pileOut.classList.remove('is-changed'); }
      edges.textContent = HZ.t('hzCtxEdges', { first: pct(cur[0]), mid: pct(Math.min.apply(null, cur)), last: pct(cur[n - 1]) });
    }

    var deskPart = [
      el('p', { class: 'hz-badge-illustrative', text: HZ.t('hzCtxBadge') }),
      el('p', { text: HZ.t('hzCtxIntro') }),
      el('h4', { class: 'hz-ctx-step', text: HZ.t('hzCtxStep1') }),
      el('p', { class: 'hz-field-label', text: HZ.t('hzCtxPapersHelp') }),
      paperGroup, ruleBox,
      el('h4', { class: 'hz-ctx-step', text: HZ.t('hzCtxStep2') }),
      meterText, meter, deskList, goneBox, deskOut,
      el('div', { class: 'hz-lab-actions' }, [clearBtn]),
      el('p', { class: 'hz-note', text: HZ.t('hzCtxDeskNote') })
    ];
    // opened from "the middle of the table" (labMode "pile"): the pile comes first, the table folds below
    var pileFirst = !!(opts && opts.mode === 'pile');
    var pilePart = [
      el('h4', { class: 'hz-ctx-step', text: HZ.t(pileFirst ? 'hzCtxStepPile' : 'hzCtxStep3') }),
      el('p', { class: 'hz-badge-illustrative', text: HZ.t('hzCtxPileBadge') }),
      el('p', { text: HZ.t('hzCtxPileIntro') }),
      el('p', { class: 'hz-field-label', text: HZ.t('hzCtxSizePick') }), sizeGroup,
      el('label', { class: 'hz-field-label hz-ctx-pos-label', for: 'hz-ctx-pos' }, [HZ.t('hzCtxPosLabel'), ' ', posOut]), range,
      el('p', { class: 'hz-ctx-legend', 'aria-hidden': 'true' }, ['◆ ', HZ.t('hzCtxAnswerMark')]),
      pileList, pileOut, edges,
      el('p', { class: 'hz-note', text: HZ.t('hzCtxNote') })
    ];
    var title = el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzCtxTitle') });
    root.appendChild(el('section', { class: 'hz-lab-box hz-ctx', 'aria-labelledby': 'hz-lab-title' }, pileFirst
      ? [title].concat(pilePart, [el('details', { class: 'hz-ctx-more' }, [el('summary', { text: HZ.t('hzCtxShowDesk') })].concat(deskPart))])
      : [title].concat(deskPart, pilePart)));
    render();
    var c0 = counts();
    deskOut.textContent = HZ.t('hzCtxReady', { list: names(S.desk.map(function (p) { return p.id; })), used: c0.used, limit: c0.limit, free: c0.free });
    pile();
    return null;
  }

  HZ.labs.contextDesk = contextDesk;
})();
