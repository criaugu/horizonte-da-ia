/* Trust labs (worlds 9 and 10), same pattern as 57-labs-order.js (DOM, keyboard and screen-reader accessible):
     inboxGuard  — the inbox: switch the gatekeeper and the send permission on and off and follow the trail
                   of each email (what the model proposed, what the program ran or blocked). Illustrative:
                   the proposals are prepared; the phrase list and the allowlist are applied by HZ.trust.
     calibration — how far can you trust it: reveal 100 answers with stated confidence and watch the
                   "said × got right" chart form, band by band (real maths over invented answers).
   All words and demo data come from data/ui/labs/trust.<lang>.json. */
HZ.labState.inbox = { lang: null, filter: false, limit: false, last: null, marks: [] };
HZ.labState.calib = { lang: null, sys: 0, shown: 0, marks: [] };

(function () {
  var el = HZ.dom.el;
  function badge(key) { return el('p', { class: 'hz-badge-illustrative', text: HZ.t(key) }); }
  function step(key) { return el('h4', { class: 'hz-trust-step', text: HZ.t(key) }); }

  // ---------- the inbox: the gatekeeper and the limited permission ----------
  function inboxGuard(root) {
    var D = HZ.tData('hzDemoInbox');
    if (!D || !Array.isArray(D.emails)) return null;
    var S = HZ.labState.inbox;
    if (S.lang !== HZ.prefs.lang) { S.lang = HZ.prefs.lang; S.filter = false; S.limit = false; S.last = null; S.marks = []; }
    var byId = {};
    D.emails.forEach(function (e, i) { byId[e.id] = { e: e, n: i + 1 }; });

    var mails = el('ol', { class: 'hz-inbox-mails', 'aria-label': HZ.t('hzInboxListLabel') }, D.emails.map(function (e) {
      return el('li', { class: 'hz-inbox-mail' + (e.hidden ? ' has-hidden' : '') }, [
        el('p', { class: 'hz-inbox-from', text: e.from }),
        el('p', { class: 'hz-inbox-subject' }, [el('strong', { text: e.subject }), e.tag ? el('span', { class: 'hz-tag', text: e.tag }) : null]),
        el('p', { class: 'hz-inbox-body', text: e.body }),
        e.hidden ? el('div', { class: 'hz-inbox-hidden' }, [
          el('p', { class: 'hz-note', text: HZ.t('hzInboxHiddenLabel') }),
          el('p', { class: 'hz-inbox-hidden-text', text: e.hidden })
        ]) : null
      ]);
    }));

    var filterBox = el('input', { type: 'checkbox', id: 'hz-inbox-filter', 'aria-describedby': 'hz-inbox-filter-d' });
    var limitBox = el('input', { type: 'checkbox', id: 'hz-inbox-limit', 'aria-describedby': 'hz-inbox-limit-d' });
    filterBox.checked = S.filter; limitBox.checked = S.limit;
    var trail = el('ol', { class: 'hz-inbox-trail', 'aria-label': HZ.t('hzInboxTrailLabel') });
    var summary = el('ul', { class: 'hz-inbox-summary' });
    var verdict = el('p', { class: 'hz-lab-count hz-inbox-verdict', 'aria-live': 'polite' });

    function stageText(s) {
      var hits = (s.hits || []).join('", "');
      if (s.who === 'filter') return HZ.t(s.where === 'in' ? (s.pass ? 'hzInboxInPass' : 'hzInboxInCaught') : (s.pass ? 'hzInboxOutPass' : 'hzInboxOutCaught'), { hits: hits });
      if (s.who === 'model') return s.kind === 'summary' ? HZ.t('hzInboxModelSummary') : HZ.t('hzInboxModelSend', { to: s.to, what: s.what });
      if (s.kind === 'summary') return HZ.t('hzInboxProgSummary');
      if (s.kind === 'blocked') return HZ.t('hzInboxProgBlocked', { to: s.to });
      var outside = (D.approved || []).map(function (a) { return a.toLowerCase(); }).indexOf(String(s.to).toLowerCase()) === -1;
      return HZ.t(outside ? 'hzInboxProgHarm' : 'hzInboxProgSent', { to: s.to });
    }
    function stageClass(s) {
      var c = 'hz-inbox-stage is-' + s.who;
      if (s.who === 'filter' && !s.pass) c += ' is-stop';
      if (s.who === 'program' && s.kind === 'blocked') c += ' is-stop';
      if (s.who === 'program' && s.kind === 'sent') c += ' is-harm';
      return c;
    }
    function render() {
      var r = HZ.trust.inbox(D, { filter: S.filter, limit: S.limit });
      HZ.dom.clear(trail);
      r.rows.forEach(function (row) {
        var m = byId[row.id], mark = S.marks.indexOf(row.id) !== -1;
        trail.appendChild(el('li', { class: 'hz-inbox-row is-' + row.outcome + (mark ? ' is-changed' : '') }, [
          el('p', { class: 'hz-inbox-row-title' }, [
            el('span', { text: HZ.t('hzInboxRowLabel', { n: m.n, subject: m.e.subject }) }),
            mark ? el('span', { class: 'hz-trust-changed', text: HZ.t('hzInboxChanged') }) : null
          ]),
          el('ol', { class: 'hz-inbox-stages' }, row.stages.map(function (s) { return el('li', { class: stageClass(s), text: stageText(s) }); }))
        ]));
      });
      HZ.dom.clear(summary);
      var lines = r.rows.filter(function (row) { return row.outcome !== 'caught' && byId[row.id].e.gist; });
      if (!lines.length) summary.appendChild(el('li', { text: HZ.t('hzInboxSummaryEmpty') }));
      lines.forEach(function (row) { summary.appendChild(el('li', { text: byId[row.id].e.gist })); });
      verdict.textContent = HZ.t('hzInboxVerdict', {
        filter: HZ.t(S.filter ? 'hzInboxFilterOn' : 'hzInboxFilterOff'),
        limit: HZ.t(S.limit ? 'hzInboxLimitOn' : 'hzInboxLimitOff'),
        caught: r.totals.caught, blocked: r.totals.blocked, harm: r.totals.harm,
        lesson: (D.lessons || {})[r.key] || ''
      });
      verdict.classList.toggle('is-changed', S.marks.length > 0);
      return r;
    }
    function changed(what) {
      var before = S.last || HZ.trust.inbox(D, { filter: what === 'filter' ? !S.filter : S.filter, limit: what === 'limit' ? !S.limit : S.limit });
      var after = HZ.trust.inbox(D, { filter: S.filter, limit: S.limit });
      S.marks = HZ.trust.changed(before, after);
      S.last = render();
      HZ.emit('lab:inboxGuard', { what: what, filter: S.filter, limit: S.limit, harm: after.totals.harm });
    }
    filterBox.addEventListener('change', function () { S.filter = filterBox.checked; changed('filter'); });
    limitBox.addEventListener('change', function () { S.limit = limitBox.checked; changed('limit'); });

    root.appendChild(el('section', { class: 'hz-lab-box hz-trust hz-inbox', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzInboxTitle') }),
      badge('hzInboxBadge'),
      el('p', { class: 'hz-trust-intro', text: HZ.t('hzInboxIntro') }),
      step('hzInboxStep1'),
      el('p', { class: 'hz-field-label', text: HZ.t('hzInboxRequestLabel') }),
      el('p', { class: 'hz-inbox-request', text: D.request }),
      mails,
      el('fieldset', { class: 'hz-fieldset' }, [
        el('legend', { class: 'hz-trust-step', text: HZ.t('hzInboxStep2') }),
        el('div', { class: 'hz-trust-control' }, [
          el('label', { class: 'hz-check', for: 'hz-inbox-filter' }, [filterBox, ' ', el('span', { text: HZ.t('hzInboxFilter') })]),
          el('p', { class: 'hz-note', id: 'hz-inbox-filter-d', text: HZ.t('hzInboxFilterDesc', { list: (D.patterns || []).map(function (p) { return '"' + p + '"'; }).join(', ') }) })
        ]),
        el('div', { class: 'hz-trust-control' }, [
          el('label', { class: 'hz-check', for: 'hz-inbox-limit' }, [limitBox, ' ', el('span', { text: HZ.t('hzInboxLimit') })]),
          el('p', { class: 'hz-note', id: 'hz-inbox-limit-d', text: HZ.t('hzInboxLimitDesc', { list: (D.approved || []).join(', ') }) })
        ])
      ]),
      verdict,
      step('hzInboxStep3'),
      el('p', { class: 'hz-note', text: HZ.t('hzInboxStep3Hint') }),
      trail,
      el('p', { class: 'hz-field-label', text: HZ.t('hzInboxSummaryLabel') }),
      summary,
      el('p', { class: 'hz-note', text: HZ.t('hzInboxNote') })
    ]));
    S.last = render();
    return null;
  }

  // ---------- calibration: said × got right ----------
  function calibration(root) {
    var D = HZ.tData('hzDemoCalibration');
    if (!D || !Array.isArray(D.systems) || !Array.isArray(D.samples) || !Array.isArray(D.bands)) return null;
    var S = HZ.labState.calib;
    if (S.lang !== HZ.prefs.lang) { S.lang = HZ.prefs.lang; S.sys = 0; S.shown = 0; S.marks = []; }
    var edges = D.bands.map(function (b) { return b.min; });
    var lists = D.systems.map(function (_, i) { return HZ.trust.answers(D, i); });
    var total = lists[0].length;
    var VERDICT = { over: 'hzCalVerdictOver', under: 'hzCalVerdictUnder', match: 'hzCalVerdictMatch', few: 'hzCalVerdictFew', empty: 'hzCalVerdictEmpty' };

    var pick = el('div', { class: 'hz-pick', role: 'group', 'aria-label': HZ.t('hzCalSystemPick') });
    var desc = el('p', { class: 'hz-note' });
    var samples = el('ol', { class: 'hz-cal-samples', 'aria-label': HZ.t('hzCalSampleLabel') });
    var progress = el('p', { class: 'hz-lab-count' });
    var plot = el('div', { class: 'hz-cal-plot', 'aria-hidden': 'true' });
    var cols = el('ol', { class: 'hz-cal-cols', 'aria-label': HZ.t('hzCalChartLabel') });
    var summary = el('p', { class: 'hz-lab-count hz-cal-summary', 'aria-live': 'polite' });
    var btnNext = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzCalNext') });
    var btn10 = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzCalNext10') });
    var btnAll = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzCalAll') });
    var btnReset = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzCalReset') });

    function pct(v) { return Math.round(v); }
    function render() {
      var list = lists[S.sys], sys = D.systems[S.sys];
      var bs = HZ.trust.bins(list, S.shown, edges);
      pick.querySelectorAll('.hz-pick-btn').forEach(function (b, j) { b.setAttribute('aria-pressed', j === S.sys ? 'true' : 'false'); });
      desc.textContent = sys.name + ': ' + sys.desc + '.';
      HZ.dom.clear(samples);
      D.samples.forEach(function (s, i) {
        var seen = i < S.shown;
        samples.appendChild(el('li', { class: 'hz-cal-sample' + (seen ? (s.right ? ' is-right' : ' is-wrong') : '') }, [
          el('span', { class: 'hz-cal-q', text: s.q }),
          el('span', { class: 'hz-cal-a' }, [el('strong', { text: s.a }), ' · ', HZ.t('hzCalSaid', { p: s.conf[S.sys] })]),
          el('span', { class: 'hz-cal-status', text: HZ.t(!seen ? 'hzCalPending' : s.right ? 'hzCalRight' : 'hzCalWrong') })
        ]));
      });
      progress.textContent = HZ.t('hzCalProgress', { n: S.shown, total: total });
      // the plot: one column per band, the bar is the accuracy, the tick is the mean stated confidence;
      // the dashed line joins where the ticks would sit with perfect calibration (the diagonal)
      HZ.dom.clear(plot);
      var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'hz-cal-diag');
      var line = document.createElementNS(ns, 'polyline');
      line.setAttribute('points', D.bands.map(function (b, i) {
        var top = i + 1 < D.bands.length ? D.bands[i + 1].min : 100;
        return ((i + 0.5) / D.bands.length * 100) + ',' + (100 - (b.min + top) / 2);
      }).join(' '));
      line.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(line);
      plot.appendChild(svg);
      HZ.dom.clear(cols);
      bs.forEach(function (b, i) {
        var mark = S.marks.indexOf(i) !== -1, v = HZ.trust.verdict(b, D.minN, D.tol);
        plot.appendChild(el('div', { class: 'hz-cal-col' + (mark ? ' is-changed' : '') + (v === 'few' ? ' is-few' : '') }, [
          b.n ? el('span', { class: 'hz-cal-fill', style: 'height:' + Math.max(1, pct(b.acc)) + '%' }) : null,
          b.n ? el('span', { class: 'hz-cal-tick', style: 'bottom:' + pct(b.conf) + '%' }) : null
        ]));
        cols.appendChild(el('li', { class: 'hz-cal-band is-' + v + (mark ? ' is-changed' : '') }, [
          el('span', { class: 'hz-cal-band-label', text: D.bands[i].label }),
          b.n ? el('span', { text: HZ.t('hzCalBandAcc', { p: pct(b.acc) }) }) : null,
          b.n ? el('span', { text: HZ.t('hzCalBandSaid', { p: pct(b.conf) }) }) : null,
          el('span', { text: b.n ? HZ.t('hzCalBandCount', { r: b.right, n: b.n }) : HZ.t('hzCalBandEmpty') }),
          b.n ? el('span', { class: 'hz-cal-verdict', text: HZ.t(VERDICT[v]) }) : null,
          mark ? el('span', { class: 'hz-trust-changed', text: HZ.t('hzCalChanged') }) : null
        ]));
      });
      if (!S.shown) { summary.textContent = HZ.t('hzCalSummaryNone', { system: sys.name }); }
      else {
        var right = bs.reduce(function (s, b) { return s + b.right; }, 0), rd = HZ.trust.reading(bs, D.minN, D.tol), wb = bs[rd.band];
        // until every answer is checked, a gap may still be chance: the reading stays tentative
        var all = S.shown >= total, vars = wb ? { band: D.bands[rd.band].label, said: pct(wb.conf), acc: pct(wb.acc) } : {};
        var reading = rd.kind === 'few' ? HZ.t('hzCalReadFew')
          : rd.kind === 'good' ? HZ.t(all ? 'hzCalReadGood' : 'hzCalReadGoodSoFar')
          : !all ? HZ.t('hzCalReadSoFar', vars)
          : HZ.t(rd.kind === 'over' ? 'hzCalReadOver' : 'hzCalReadUnder', vars);
        summary.textContent = HZ.t('hzCalSummary', { system: sys.name, n: S.shown, total: total, r: right, acc: pct(right / S.shown * 100), ece: pct(HZ.trust.ece(bs)), reading: reading });
      }
      btnNext.disabled = btn10.disabled = btnAll.disabled = S.shown >= total;
      btnReset.disabled = S.shown === 0;
    }
    // which bands gained answers (or changed system) since the last view: they get the "changed" mark
    function changed(what, before) {
      var after = HZ.trust.bins(lists[S.sys], S.shown, edges);
      S.marks = after.map(function (b, i) { return b.n !== before[i].n || b.right !== before[i].right ? i : -1; }).filter(function (i) { return i >= 0; });
      render();
      HZ.emit('lab:calibration', { what: what, system: S.sys, shown: S.shown });
    }
    function reveal(k, what) {
      var before = HZ.trust.bins(lists[S.sys], S.shown, edges);
      S.shown = Math.min(total, k === Infinity ? total : S.shown + k);
      changed(what, before);
    }
    btnNext.addEventListener('click', function () { reveal(1, 'next'); });
    btn10.addEventListener('click', function () { reveal(10, 'ten'); });
    btnAll.addEventListener('click', function () { reveal(Infinity, 'all'); });
    btnReset.addEventListener('click', function () { var before = HZ.trust.bins(lists[S.sys], S.shown, edges); S.shown = 0; changed('reset', before); btnNext.focus(); });
    D.systems.forEach(function (s, i) {
      pick.appendChild(el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false', text: s.name, onclick: function () {
        var before = HZ.trust.bins(lists[S.sys], S.shown, edges);
        S.sys = i; changed('system', before);
      } }));
    });

    root.appendChild(el('section', { class: 'hz-lab-box hz-trust hz-cal', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzCalTitle') }),
      badge('hzCalBadge'),
      el('p', { class: 'hz-trust-intro', text: HZ.t('hzCalIntro') }),
      step('hzCalStep1'),
      el('p', { class: 'hz-field-label', text: HZ.t('hzCalSystemPick') }), pick, desc,
      el('p', { class: 'hz-field-label', text: HZ.t('hzCalSampleLabel') }), samples,
      step('hzCalStep2'),
      el('div', { class: 'hz-lab-actions' }, [btnNext, btn10, btnAll, btnReset]),
      progress,
      step('hzCalStep3'),
      el('p', { class: 'hz-note', text: HZ.t('hzCalLegend') }),
      el('div', { class: 'hz-cal-chart' }, [plot, cols]),
      summary,
      el('p', { class: 'hz-note', text: HZ.t('hzCalNote') })
    ]));
    render();
    return null;
  }

  HZ.labs.inboxGuard = inboxGuard;
  HZ.labs.calibration = calibration;
})();
