/* The agent in action (world 10: tools, the agent's cycle, the trail). Same pattern as 57-labs-order.js.
     agentLoop — the task "find the library's Saturday hours and book a visit" runs one phase per click:
                 decide → request (the written form) → run → observe → check → stop. The person sets each
                 tool as working, unstable or down (before or during the run) and the attempt limit; the
                 cycle shows the new attempt, the other route or the stop with a warning, and the trail
                 records every phase with who did it, tool, time and tokens.
   The state machine is real (HZ.agentLoop, 44-agent.js); times, tokens and tool answers are illustrative
   and come, with every word, from data/ui/labs/agent.<lang>.json. */
HZ.labState.agentLoop = { lang: null, limit: 2, conds: {}, run: null };

(function () {
  var el = HZ.dom.el;
  function secs(ms) {
    var v = ms / 1000;
    try { return v.toLocaleString(HZ.prefs.lang === 'pt' ? 'pt-BR' : 'en', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
    catch (e) { return v.toFixed(1); }
  }
  function int(n) {
    try { return n.toLocaleString(HZ.prefs.lang === 'pt' ? 'pt-BR' : 'en'); } catch (e) { return String(n); }
  }

  function agentLoop(root) {
    var D = HZ.tData('hzDemoAgent'), PH = HZ.tData('hzAgentPhases'), CONDS = HZ.tData('hzAgentConds');
    if (!D || !Array.isArray(D.goals) || !Array.isArray(D.tools) || !Array.isArray(PH) || !Array.isArray(CONDS)) return null;
    var A = HZ.agentLoop, S = HZ.labState.agentLoop;
    if (S.lang !== HZ.prefs.lang) { S.lang = HZ.prefs.lang; S.limit = 2; S.conds = {}; S.run = null; }
    var LIMITS = [1, 2, 3];
    var phaseOf = {}, toolOf = {}, condOf = {};
    PH.forEach(function (p) { phaseOf[p.id] = p; });
    D.tools.forEach(function (t) { toolOf[t.id] = t; });
    CONDS.forEach(function (c) { condOf[c.id] = c; });
    function tool(id) { return toolOf[id] || { name: id, the: id, to: id }; }
    function route(rec) { var g = D.goals[rec.goal]; return rec.alt && g.alt ? g.alt : g.main; }
    function fields(r) { return r.request.map(function (f) { return f.k + ': ' + f.v; }).join('; '); }
    function fresh() { return A.create(D, S.limit); }
    function run() { return S.run || fresh(); }

    // ---------- what each record of the trail says ----------
    function text(rec) {
      var r = route(rec), t = tool(rec.tool);
      switch (rec.phase) {
        case 'decide': return rec.kind === 'retry' ? HZ.t('hzAgentRetryDecide', { to: t.to, n: rec.attempt, max: rec.limit }) : r.decide;
        case 'request': return HZ.t('hzAgentLiveRequest', { name: t.name, fields: fields(r) });
        case 'execute': return HZ.t(rec.ok ? 'hzAgentExecOk' : rec.cond === 'down' ? 'hzAgentExecDown' : 'hzAgentExecFlaky', { the: t.the, s: HZ.t('hzAgentSec', { s: secs(rec.ms) }) });
        case 'observe': return rec.ok ? HZ.t('hzAgentObserveOk') + ' ' + r.result : HZ.t('hzAgentObserveFail', { name: t.name });
        case 'check':
          if (rec.next === 'retry') return HZ.t('hzAgentCheckRetry', { max: rec.limit });
          if (rec.next === 'alt') return HZ.t('hzAgentCheckAlt', { max: rec.limit, name: tool(D.goals[rec.goal].alt.tool).name });
          if (rec.next === 'stop') return HZ.t('hzAgentCheckStop', { max: rec.limit });
          return r.check;
        default: return rec.ok ? D.done : D.goals[rec.goal].stop;
      }
    }
    // the "changed" mark, where the person is looking
    function mark(rec, firstBreak) {
      if (rec.phase === 'decide' && rec.kind === 'retry') return HZ.t('hzAgentMarkRetry', { n: rec.attempt, max: rec.limit });
      if (rec.phase === 'decide' && rec.kind === 'alt') return HZ.t('hzAgentMarkAlt');
      if (rec.phase === 'execute' && !rec.ok) return rec.n === firstBreak ? HZ.t('hzAgentMarkFail') : HZ.t('hzAgentRowFail', { cond: condOf[rec.cond].name });
      if (rec.phase === 'stop') return HZ.t(rec.ok ? 'hzAgentMarkDone' : 'hzAgentMarkStop');
      return null;
    }
    function status(rec) {
      if (rec.phase === 'execute' && !rec.ok) return HZ.t('hzAgentRowFail', { cond: condOf[rec.cond].name });
      if (rec.phase === 'decide' && rec.kind === 'retry') return HZ.t('hzAgentRowRetry');
      if (rec.phase === 'decide' && rec.kind === 'alt') return HZ.t('hzAgentRowAlt');
      if (rec.phase === 'stop') return HZ.t(rec.ok ? 'hzAgentRowDone' : 'hzAgentRowStop');
      return HZ.t(rec.ok ? 'hzAgentRowOk' : 'hzAgentRowNoResult');
    }

    // ---------- 1. the task and the plan ----------
    var plan = el('ol', { class: 'hz-agent-plan', 'aria-label': HZ.t('hzAgentPlanLabel') });
    function renderPlan() {
      var s = run(), started = s.trail.length > 0;
      HZ.dom.clear(plan);
      D.goals.forEach(function (g, i) {
        var viaAlt = s.trail.some(function (r) { return r.goal === i && r.phase === 'check' && r.ok && r.alt; });
        var st = s.status === 'stopped' && s.stopGoal === i ? 'stopped' : i < s.goal ? (viaAlt ? 'doneAlt' : 'done') : i === s.goal && started && s.status === 'running' ? 'now' : 'todo';
        var key = { stopped: 'hzAgentGoalStopped', done: 'hzAgentGoalDone', doneAlt: 'hzAgentGoalDoneAlt', now: 'hzAgentGoalNow', todo: 'hzAgentGoalTodo' }[st];
        plan.appendChild(el('li', { class: 'hz-agent-goal is-' + st }, [
          el('span', { class: 'hz-agent-goal-name', text: g.label }),
          el('span', { class: 'hz-agent-goal-tool', text: HZ.t('hzAgentGoalTool', { name: tool(g.main.tool).name }) + (g.alt ? ' · ' + HZ.t('hzAgentGoalAltTool', { name: tool(g.alt.tool).name }) : '') }),
          el('span', { class: 'hz-agent-goal-state', text: HZ.t(key) })
        ]));
      });
    }

    // ---------- 2. the controls: each tool's state, the attempt limit, the step buttons ----------
    var live = el('p', { class: 'hz-lab-count hz-agent-live', 'aria-live': 'polite' });
    var toolRows = D.tools.map(function (t) {
      var labelId = 'hz-agent-tool-' + t.id;
      var group = el('div', { class: 'hz-pick', role: 'group', 'aria-labelledby': labelId }, CONDS.map(function (c) {
        return el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false', 'data-cond': c.id, text: c.name, onclick: function () { setCond(t.id, c.id); } });
      }));
      return { t: t, group: group, row: el('div', { class: 'hz-agent-toolrow' }, [el('p', { id: labelId, class: 'hz-field-label', text: t.name }), group]) };
    });
    var limitGroup = el('div', { class: 'hz-pick', role: 'group', 'aria-labelledby': 'hz-agent-limit' }, LIMITS.map(function (n) {
      return el('button', { type: 'button', class: 'hz-btn hz-btn-small hz-pick-btn', 'aria-pressed': 'false', 'data-limit': String(n), text: String(n), onclick: function () { setLimit(n); } });
    }));
    var nextBtn = el('button', { type: 'button', class: 'hz-btn hz-btn-primary hz-btn-small', text: HZ.t('hzAgentNext'), onclick: function () { advance(false); } });
    var allBtn = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzAgentRunAll'), onclick: function () { advance(true); } });
    var resetBtn = el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzAgentReset'), onclick: function () {
      S.run = null; render(); live.textContent = HZ.t('hzAgentResetDone'); HZ.emit('lab:agentLoop', { what: 'reset' });
    } });
    function renderControls() {
      var done = A.finished(run());
      toolRows.forEach(function (tr) {
        var cur = S.conds[tr.t.id] || 'ok';
        tr.group.querySelectorAll('.hz-pick-btn').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cond') === cur ? 'true' : 'false'); });
      });
      limitGroup.querySelectorAll('.hz-pick-btn').forEach(function (b) { b.setAttribute('aria-pressed', Number(b.getAttribute('data-limit')) === S.limit ? 'true' : 'false'); });
      // never disable the focused button (focus would fall to the page): mark it and move focus to "start over"
      [nextBtn, allBtn].forEach(function (b) { b.setAttribute('aria-disabled', done ? 'true' : 'false'); });
      if (done && (document.activeElement === nextBtn || document.activeElement === allBtn)) resetBtn.focus();
    }
    function setCond(id, cond) {
      var t = tool(id), restart = S.run && A.finished(S.run);
      S.conds[id] = cond;
      if (restart) S.run = null;
      render();
      live.textContent = HZ.t(restart ? 'hzAgentCondRestart' : 'hzAgentCondChanged', { the: t.the, cond: condOf[cond].name });
      HZ.emit('lab:agentLoop', { what: 'tool', tool: id, cond: cond });
    }
    function setLimit(n) {
      var restart = S.run && A.finished(S.run);
      S.limit = n;
      if (restart) S.run = null;
      else if (S.run) S.run.limit = n; // a running cycle uses the new limit from its next check
      render();
      live.textContent = HZ.t(restart ? 'hzAgentLimitRestart' : 'hzAgentLimitChanged', { max: n });
      HZ.emit('lab:agentLoop', { what: 'limit', limit: n });
    }
    function advance(all) {
      var s = run();
      if (A.finished(s)) return;
      S.run = all ? A.run(D, s, S.conds) : A.step(D, s, S.conds);
      render();
      var last = S.run.trail[S.run.trail.length - 1];
      live.textContent = HZ.t('hzAgentLive', { n: last.n, phase: phaseOf[last.phase].name, text: text(last) });
      HZ.emit('lab:agentLoop', { what: all ? 'run' : 'step', phase: last.phase, status: S.run.status });
    }

    // ---------- 3. what changes: the ring of phases and the current step ----------
    var ring = el('ol', { class: 'hz-agent-ring', 'aria-label': HZ.t('hzAgentRingLabel') });
    var card = el('div', { class: 'hz-agent-card' });
    function renderCycle() {
      var s = run(), last = s.trail[s.trail.length - 1] || null, fb = A.firstBreak(s);
      HZ.dom.clear(ring);
      A.PHASES.forEach(function (id) {
        var on = last && last.phase === id, p = phaseOf[id];
        ring.appendChild(el('li', { class: 'hz-agent-phase is-' + A.ACTOR[id] + (on ? ' is-now' : ''), 'aria-current': on ? 'step' : null }, [
          el('span', { class: 'hz-agent-phase-name', text: p.name }),
          el('span', { class: 'hz-agent-phase-who', text: p.who }),
          on ? el('span', { class: 'hz-agent-now', text: HZ.t('hzAgentNow') }) : null
        ]));
      });
      HZ.dom.clear(card);
      card.className = 'hz-agent-card';
      if (!last) { card.appendChild(el('p', { class: 'hz-note', text: HZ.t('hzAgentPending') })); return; }
      var r = route(last), t = tool(last.tool), m = mark(last, fb);
      card.className = 'hz-agent-card is-' + last.actor + (m ? ' is-changed' : '');
      card.appendChild(el('p', { class: 'hz-agent-card-head' }, [
        el('strong', { text: HZ.t('hzAgentStepHead', { n: last.n, phase: phaseOf[last.phase].name }) }),
        el('span', { class: 'hz-agent-who', text: phaseOf[last.phase].who })
      ]));
      if (m) card.appendChild(el('p', { class: 'hz-agent-mark', text: m }));
      if (last.phase === 'request') {
        // the request as a form: the model only writes it; the program will run it
        card.appendChild(el('div', { class: 'hz-agent-form' }, [
          el('p', { class: 'hz-field-label', text: HZ.t('hzAgentFormTitle') }),
          el('dl', { class: 'hz-agent-fields' }, [el('dt', { text: HZ.t('hzAgentFormTool') }), el('dd', { text: t.name })].concat(
            r.request.reduce(function (a, f) { return a.concat([el('dt', { text: f.k }), el('dd', { text: f.v })]); }, [])))
        ]));
      } else if (last.phase === 'observe') {
        card.appendChild(el('p', { text: last.ok ? HZ.t('hzAgentObserveOk') : HZ.t('hzAgentObserveFail', { name: t.name }) }));
        if (last.ok) card.appendChild(el('div', { class: 'hz-agent-desk' }, [
          el('p', { class: 'hz-field-label', text: HZ.t('hzAgentResultTitle') }),
          el('blockquote', { class: 'hz-agent-result', text: r.result })
        ]));
      } else {
        card.appendChild(el('p', { text: text(last) }));
      }
    }

    // ---------- the trail (observability) ----------
    var trail = el('ol', { class: 'hz-agent-trail', 'aria-label': HZ.t('hzAgentTrailLabel') });
    var totals = el('p', { class: 'hz-agent-totals' });
    var breakLine = el('p', { class: 'hz-agent-break' });
    function renderTrail() {
      var s = run(), fb = A.firstBreak(s), tot = A.totals(s);
      HZ.dom.clear(trail);
      if (!s.trail.length) trail.appendChild(el('li', { class: 'hz-agent-row is-empty', text: HZ.t('hzAgentTrailEmpty') }));
      s.trail.forEach(function (rec, i) {
        var last = i === s.trail.length - 1, broke = rec.n === fb;
        trail.appendChild(el('li', { class: 'hz-agent-row is-' + rec.actor + (rec.ok ? '' : ' is-fail') + (broke ? ' is-break' : '') + (last ? ' is-last' : '') }, [
          el('span', { class: 'hz-agent-row-n', text: rec.n + '.' }),
          el('span', { class: 'hz-agent-row-phase', text: phaseOf[rec.phase].name }),
          el('span', { class: 'hz-agent-row-who', text: HZ.t(rec.actor === 'model' ? 'hzAgentWhoModel' : 'hzAgentWhoProgram') }),
          el('span', { class: 'hz-agent-row-tool', text: rec.tool ? tool(rec.tool).name : HZ.t('hzAgentNoTool') }),
          el('span', { class: 'hz-agent-row-ms', text: HZ.t('hzAgentSec', { s: secs(rec.ms) }) }),
          el('span', { class: 'hz-agent-row-tok', text: HZ.t('hzAgentTokens', { n: int(rec.tokens) }) }),
          el('span', { class: 'hz-agent-row-status', text: status(rec) + (broke ? ' · ' + HZ.t('hzAgentMarkFail') : '') })
        ]));
      });
      totals.textContent = HZ.t('hzAgentTotals', { steps: tot.steps, calls: tot.calls, failures: tot.failures, s: HZ.t('hzAgentSec', { s: secs(tot.ms) }), tokens: int(tot.tokens) });
      var br = fb ? s.trail[fb - 1] : null;
      breakLine.textContent = br ? HZ.t('hzAgentBreakAt', { n: br.n, the: tool(br.tool).the }) : HZ.t('hzAgentNoBreak');
      breakLine.classList.toggle('is-changed', !!br);
    }

    function render() { renderPlan(); renderControls(); renderCycle(); renderTrail(); }

    root.appendChild(el('section', { class: 'hz-lab-box hz-agent', 'aria-labelledby': 'hz-lab-title' }, [
      el('h3', { id: 'hz-lab-title', class: 'hz-label', text: HZ.t('hzLabAgentTitle') }),
      el('p', { class: 'hz-badge-illustrative', text: HZ.t('hzAgentBadge') }),
      el('p', { text: HZ.t('hzAgentIntro') }),
      el('h4', { class: 'hz-agent-step', text: HZ.t('hzAgentStep1') }),
      el('p', { class: 'hz-field-label', text: HZ.t('hzAgentTaskLabel') }),
      el('p', { class: 'hz-agent-task', text: D.task }),
      el('p', { class: 'hz-field-label', text: HZ.t('hzAgentPlanLabel') }),
      plan,
      el('h4', { class: 'hz-agent-step', text: HZ.t('hzAgentStep2') }),
      el('fieldset', { class: 'hz-fieldset' }, [el('legend', { text: HZ.t('hzAgentToolsLegend') })].concat(toolRows.map(function (tr) { return tr.row; }))),
      el('div', { class: 'hz-agent-toolrow' }, [el('p', { id: 'hz-agent-limit', class: 'hz-field-label', text: HZ.t('hzAgentLimitLabel') }), limitGroup]),
      el('h4', { class: 'hz-agent-step', text: HZ.t('hzAgentStep3') }),
      el('div', { class: 'hz-lab-actions' }, [nextBtn, allBtn, resetBtn]),
      ring, card, live,
      el('h4', { class: 'hz-agent-step', text: HZ.t('hzAgentTrailTitle') }),
      trail, totals, breakLine,
      el('p', { class: 'hz-note', text: HZ.t('hzAgentNote') })
    ]));
    render();
    return null;
  }

  HZ.labs.agentLoop = agentLoop;
})();
