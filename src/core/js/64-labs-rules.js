/* The model fair lab, same pattern as 57-labs-order.js (DOM, keyboard and screen-reader accessible):
     rulesVsExamples — "rules or examples?": the same 12 invented test messages are sorted two ways.
                       1. hand-written rules (symbolic AI): switch rules on and off; a message is a scam when
                          at least one rule that is on matches, and each message says which rule fired.
                       2. learning from examples (machine learning): tick the training examples; a word-counting
                          Naive Bayes learns from them and is scored on the same test messages.
                       opts.mode ('rules' or 'examples', from labMode) chooses the part it opens in.
   Maths in 47-rules.js (HZ.rules); every word and message comes from data/ui/labs/rules.<lang>.json. */
HZ.labState.rules = { lang: null, mode: 0, on: null, use: null, lastRules: null, lastModel: null, marksRules: [], marksModel: [], said: null };

(function () {
  var el = HZ.dom.el, R = HZ.rules;
  var OUT = { caught: 'hzRulesOutCaught', missed: 'hzRulesOutMissed', 'false': 'hzRulesOutFalse', passed: 'hzRulesOutPassed' };
  function num(v) {
    try { return v.toLocaleString(HZ.prefs.lang === 'pt' ? 'pt-BR' : 'en', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
    catch (e) { return v.toFixed(1); }
  }
  function quoted(list) { return list.map(function (w) { return '“' + w + '”'; }).join(', '); }
  function step(key) { return el('h4', { class: 'hz-rules-step', text: HZ.t(key) }); }

  function defaults(D, S) {
    S.on = {}; D.rules.forEach(function (r) { S.on[r.id] = !!r.on; });
    S.use = {}; D.train.forEach(function (e) { S.use[e.id] = true; });
  }
  function rulesRows(D, S) { return R.applyRules(D.test, D.rules, S.on); }
  function trained(D, S) { return R.train(D.train.filter(function (e) { return S.use[e.id]; }), D.stop); }
  function modelRows(D, S) { return R.classifyAll(trained(D, S), D.test); }
  function numbers(D, ids) { return ids.map(function (id) { return D.test.map(function (m) { return m.id; }).indexOf(id) + 1; }).join(', '); }

  // the 12 test messages, each with its answer key, the decision and why, and "changed" when it switched sides
  function testList(D, rows, marks, why) {
    return el('ol', { class: 'hz-rules-msgs', 'aria-label': HZ.t('hzRulesTestLabel') }, D.test.map(function (m, i) {
      var r = rows[i], o = R.outcome(m, r.flagged), mark = marks.indexOf(m.id) !== -1;
      return el('li', { class: 'hz-rules-msg is-' + o + (mark ? ' is-changed' : '') }, [
        el('p', { class: 'hz-rules-msg-head' }, [
          el('strong', { text: HZ.t('hzRulesMsg', { n: i + 1 }) }),
          el('span', { class: 'hz-tag', text: HZ.t(m.scam ? 'hzRulesTruthScam' : 'hzRulesTruthNormal') }),
          mark ? el('span', { class: 'hz-rules-changed', text: HZ.t('hzRulesChanged') }) : null
        ]),
        el('p', { class: 'hz-rules-msg-text', text: m.text }),
        el('p', { class: 'hz-rules-why', text: why(r) }),
        el('p', { class: 'hz-rules-out', text: HZ.t(OUT[o]) })
      ]);
    }));
  }
  // the comparison on the same test, always under both parts
  function comparison(D, S, box) {
    var a = rulesRows(D, S), b = modelRows(D, S), sa = R.score(D.test, a), sb = R.score(D.test, b);
    var onlyRules = D.test.filter(function (m, i) { return m.scam && a[i].flagged && !b[i].flagged; }).map(function (m) { return m.id; });
    var onlyModel = D.test.filter(function (m, i) { return m.scam && b[i].flagged && !a[i].flagged; }).map(function (m) { return m.id; });
    HZ.dom.clear(box);
    box.appendChild(el('h4', { class: 'hz-rules-step', text: HZ.t('hzRulesCompareTitle') }));
    box.appendChild(el('ul', { class: 'hz-rules-compare-list' }, [
      el('li', { text: HZ.t('hzRulesCompareRules', { caught: sa.caught, scams: sa.scams, fa: sa.falseAlarms, normals: sa.normals }) }),
      el('li', { text: HZ.t('hzRulesCompareModel', { caught: sb.caught, scams: sb.scams, fa: sb.falseAlarms, normals: sb.normals }) }),
      el('li', { text: HZ.t('hzRulesOnlyRules', { list: onlyRules.length ? numbers(D, onlyRules) : HZ.t('hzRulesNone') }) }),
      el('li', { text: HZ.t('hzRulesOnlyModel', { list: onlyModel.length ? numbers(D, onlyModel) : HZ.t('hzRulesNone') }) })
    ]));
  }
  function moved(D, marks, changedNow) {
    if (!changedNow) return '';
    return ' ' + (marks.length ? HZ.t('hzRulesMoved', { list: numbers(D, marks) }) : HZ.t('hzRulesNoMove'));
  }

  // ---------- part 1: hand-written rules ----------
  function rulesPart(panel, live, D, S, after) {
    var names = {};
    D.rules.forEach(function (r) { names[r.id] = r.name; });
    var results = el('div');
    var boxes = {};
    function render(changedNow) {
      var rows = rulesRows(D, S), sc = R.score(D.test, rows);
      S.marksRules = changedNow ? R.changed(S.lastRules, rows) : [];
      S.lastRules = rows;
      HZ.dom.clear(results);
      results.appendChild(testList(D, rows, S.marksRules, function (r) {
        if (!r.flagged) return HZ.t('hzRulesNoHit');
        return HZ.t(r.hits.length > 1 ? 'hzRulesHitMany' : 'hzRulesHitOne', { list: r.hits.map(function (id) { return names[id]; }).join('; ') });
      }));
      var on = D.rules.filter(function (r) { return S.on[r.id]; }).length;
      live.textContent = HZ.t('hzRulesScoreRules', { on: on, total: D.rules.length, caught: sc.caught, scams: sc.scams, fa: sc.falseAlarms, normals: sc.normals }) + moved(D, S.marksRules, changedNow);
      live.classList.toggle('is-changed', S.marksRules.length > 0);
      after();
    }
    var controls = D.rules.map(function (r, i) {
      var id = 'hz-rules-r' + i, reach = R.ruleReach(D.test, r);
      var box = el('input', { type: 'checkbox', id: id, 'aria-describedby': id + '-d' });
      box.checked = !!S.on[r.id];
      boxes[r.id] = box;
      box.addEventListener('change', function () {
        S.on[r.id] = box.checked; render(true);
        HZ.emit('lab:rulesVsExamples', { what: 'rule', rule: r.id, on: box.checked });
      });
      return el('div', { class: 'hz-rules-control' }, [
        el('label', { class: 'hz-check', for: id }, [box, ' ', el('span', { text: r.name })]),
        el('p', { class: 'hz-note', id: id + '-d', text: HZ.t('hzRulesRuleDesc', { terms: quoted(r.terms), s: reach.scam, n: reach.normal }) })
      ]);
    });
    var reset = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzRulesReset'), onclick: function () {
      D.rules.forEach(function (r) { S.on[r.id] = !!r.on; boxes[r.id].checked = S.on[r.id]; });
      render(true);
      HZ.emit('lab:rulesVsExamples', { what: 'reset', mode: 'rules' });
    } });
    panel.appendChild(el('fieldset', { class: 'hz-fieldset hz-rules-sec' }, [el('legend', { class: 'hz-rules-step', text: HZ.t('hzRulesStep1') })].concat(controls)));
    panel.appendChild(el('section', { class: 'hz-rules-sec' }, [step('hzRulesStep2'), el('p', { class: 'hz-rules-how', text: HZ.t('hzRulesHow') })]));
    panel.appendChild(live);
    panel.appendChild(el('section', { class: 'hz-rules-sec' }, [step('hzRulesStep3'), results, el('div', { class: 'hz-lab-actions' }, [reset])]));
    render(false);
  }

  // ---------- part 2: learning from examples ----------
  function examplesPart(panel, live, D, S, after) {
    var results = el('div'), learnedBox = el('div', { class: 'hz-rules-learned' });
    var count = el('p', { class: 'hz-note' });
    var boxes = {};
    function wordList(list, labelKey) {
      return el('div', null, [
        el('p', { class: 'hz-field-label', text: HZ.t(labelKey) }),
        list.length ? el('ul', { class: 'hz-rules-words', 'aria-label': HZ.t(labelKey) }, list.map(function (w) {
          return el('li', { text: HZ.t('hzRulesLearnedRow', { w: w.s, x: num(w.times), c: w.count }) });
        })) : el('p', { class: 'hz-note', text: HZ.t('hzRulesLearnedNone') })
      ]);
    }
    function render(changedNow) {
      var model = trained(D, S), rows = R.classifyAll(model, D.test), sc = R.score(D.test, rows);
      var n = model.docs.scam + model.docs.normal;
      S.marksModel = changedNow ? R.changed(S.lastModel, rows) : [];
      S.lastModel = rows;
      count.textContent = HZ.t('hzRulesExCount', { n: n, total: D.train.length, s: model.docs.scam, k: model.docs.normal });
      var L = R.learned(model, 5);
      HZ.dom.clear(learnedBox);
      learnedBox.appendChild(wordList(L.scam, 'hzRulesLearnedScam'));
      learnedBox.appendChild(wordList(L.normal, 'hzRulesLearnedNormal'));
      HZ.dom.clear(results);
      results.appendChild(testList(D, rows, S.marksModel, function (r) {
        var head = HZ.t(r.flagged ? 'hzRulesModelFlag' : 'hzRulesModelPass', { p: Math.round(r.p * 100) });
        if (!r.known) return head + ' ' + HZ.t('hzRulesUnknown');
        var top = r.top.slice(0, 3).map(function (w) { return w.s; });
        return top.length ? head + ' ' + HZ.t(r.flagged ? 'hzRulesWhyScam' : 'hzRulesWhyNormal', { list: quoted(top) }) : head;
      }));
      var text = n === 0 ? HZ.t('hzRulesModelEmpty')
        : HZ.t('hzRulesScoreModel', { n: n, s: model.docs.scam, k: model.docs.normal, caught: sc.caught, scams: sc.scams, fa: sc.falseAlarms, normals: sc.normals })
          + (model.docs.scam === 0 || model.docs.normal === 0 ? ' ' + HZ.t('hzRulesOneSide') : '');
      live.textContent = text + moved(D, S.marksModel, changedNow);
      live.classList.toggle('is-changed', S.marksModel.length > 0);
      after();
    }
    var controls = D.train.map(function (e, i) {
      var id = 'hz-rules-e' + i;
      var box = el('input', { type: 'checkbox', id: id });
      box.checked = !!S.use[e.id];
      boxes[e.id] = box;
      box.addEventListener('change', function () {
        S.use[e.id] = box.checked; render(true);
        HZ.emit('lab:rulesVsExamples', { what: 'example', example: e.id, use: box.checked });
      });
      return el('label', { class: 'hz-check hz-rules-ex', for: id }, [box, ' ',
        el('span', { class: 'hz-tag hz-rules-ex-tag is-' + (e.scam ? 'scam' : 'normal'), text: HZ.t(e.scam ? 'hzRulesExTagScam' : 'hzRulesExTagNormal') }),
        el('span', { class: 'hz-rules-ex-text', text: e.text })]);
    });
    var reset = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzRulesReset'), onclick: function () {
      D.train.forEach(function (e) { S.use[e.id] = true; boxes[e.id].checked = true; });
      render(true);
      HZ.emit('lab:rulesVsExamples', { what: 'reset', mode: 'examples' });
    } });
    panel.appendChild(el('fieldset', { class: 'hz-fieldset hz-rules-sec' }, [el('legend', { class: 'hz-rules-step', text: HZ.t('hzRulesExStep1') })].concat(controls, [count])));
    panel.appendChild(el('section', { class: 'hz-rules-sec' }, [step('hzRulesExStep2'), learnedBox, el('p', { class: 'hz-note', text: HZ.t('hzRulesExHow') })]));
    panel.appendChild(live);
    panel.appendChild(el('section', { class: 'hz-rules-sec' }, [step('hzRulesExStep3'), results, el('div', { class: 'hz-lab-actions' }, [reset])]));
    render(false);
  }

  function rulesVsExamples(root, opts) {
    var D = HZ.tData('hzDemoRules');
    if (!R || !D || !Array.isArray(D.rules) || !Array.isArray(D.test) || !Array.isArray(D.train)) return null;
    var S = HZ.labState.rules;
    if (S.lang !== HZ.prefs.lang || !S.on || !S.use) { S.lang = HZ.prefs.lang; defaults(D, S); }
    // opts = { mode, element } from the world JSON (labMode): "examples" opens in part 2; with no opts, part 1
    S.mode = opts && opts.mode === 'examples' ? 1 : 0;
    S.lastRules = null; S.lastModel = null; S.marksRules = []; S.marksModel = [];
    var panel = el('div', { class: 'hz-rules-panel' });
    var live = el('p', { class: 'hz-lab-count hz-rules-live', 'aria-live': 'polite' });
    var compare = el('div', { class: 'hz-rules-compare' });
    var note = el('p', { class: 'hz-note' });
    var modeGroup = el('div', { class: 'hz-pick', role: 'group', 'aria-label': HZ.t('hzRulesModePick') });
    function draw() {
      HZ.dom.clear(panel);
      modeGroup.querySelectorAll('.hz-pick-btn').forEach(function (btn, j) { btn.setAttribute('aria-pressed', j === S.mode ? 'true' : 'false'); });
      var after = function () { comparison(D, S, compare); };
      if (S.mode === 1) examplesPart(panel, live, D, S, after); else rulesPart(panel, live, D, S, after);
      note.textContent = HZ.t(S.mode === 1 ? 'hzRulesNoteExamples' : 'hzRulesNoteRules');
    }
    ['hzRulesModeRules', 'hzRulesModeExamples'].forEach(function (key, i) {
      modeGroup.appendChild(el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false', text: HZ.t(key), onclick: function () {
        if (S.mode === i) return;
        S.mode = i; S.lastRules = null; S.lastModel = null; draw();
      } }));
    });
    root.appendChild(el('section', { class: 'hz-lab-box hz-rules', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzRulesTitle') }),
      el('p', { class: 'hz-badge-illustrative', text: HZ.t('hzRulesBadge') }),
      el('p', { class: 'hz-rules-intro', text: HZ.t('hzRulesIntro') }),
      el('p', { class: 'hz-field-label', text: HZ.t('hzRulesModePick') }), modeGroup,
      panel, compare, note
    ]));
    draw();
    return null;
  }

  HZ.labs.rulesVsExamples = rulesVsExamples;
})();
