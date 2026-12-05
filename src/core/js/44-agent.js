/* The state machine of "the agent in action" (63-labs-agent.js). A task is a list of goals; each goal
   names the tool that reaches it and, optionally, an alternative tool. One call to step() moves the
   cycle one phase: decide → request → execute → observe → check → (next goal, new attempt,
   alternative or stop). The model's part is only to decide and write the request; the program runs
   the tool, puts the result on the desk, checks it and decides when to stop. Every phase leaves a
   record in the trail (phase, who, tool, time, tokens, ok). The machine is real; the times, tokens
   and tool answers come from data/ui/labs/agent.<lang>.json and are illustrative.
   Tool conditions: 'ok' (works), 'flaky' (fails on its first call in the run, then works), 'down'
   (always fails). Pure (no DOM): tested in scripts/lab-checks/agent.js. */
HZ.agentLoop = (function () {
  var PHASES = ['decide', 'request', 'execute', 'observe', 'check', 'stop'];
  var ACTOR = { decide: 'model', request: 'model', execute: 'program', observe: 'program', check: 'program', stop: 'program' };
  var CONDITIONS = ['ok', 'flaky', 'down'];
  var GUARD = 200;

  function copy(s) { return JSON.parse(JSON.stringify(s)); }
  function toolOf(plan, id) { return (plan.tools || []).filter(function (t) { return t.id === id; })[0] || { id: id, ms: 0, failMs: 0 }; }
  function cost(plan, phase) { return (plan.cost && plan.cost[phase]) || { ms: 0, tokens: 0 }; }

  // a fresh run: first goal, first attempt, nothing in the trail
  function create(plan, limit) {
    return { goal: 0, phase: 'decide', attempt: 1, alt: false, limit: Math.max(1, limit | 0 || 1), status: 'running',
      calls: {}, lastOk: null, lastCond: null, kind: 'first', next: null, stopGoal: null, trail: [] };
  }
  // the route the current goal is taking: the main tool or the alternative
  function route(plan, s) {
    var g = plan.goals[s.goal];
    if (!g) return null;
    return s.alt && g.alt ? g.alt : g.main;
  }
  function finished(s) { return s.status !== 'running'; }

  // one phase forward; conds = { toolId: 'ok' | 'flaky' | 'down' }, read only when a tool is executed,
  // so a tool broken in the middle of the run affects the next calls, never the trail already written
  function step(plan, state, conds) {
    var s = copy(state);
    if (finished(s)) return s;
    conds = conds || {};
    var r = route(plan, s), tool = r ? r.tool : null, phase = s.phase;
    var rec = { n: s.trail.length + 1, phase: phase, actor: ACTOR[phase], goal: s.goal, tool: tool, alt: s.alt, attempt: s.attempt, limit: s.limit, ms: 0, tokens: 0, ok: true };
    if (phase === 'decide') {
      var c = cost(plan, 'decide'); rec.ms = c.ms; rec.tokens = c.tokens; rec.kind = s.kind;
      s.phase = 'request';
    } else if (phase === 'request') {
      var c2 = cost(plan, 'request'); rec.ms = c2.ms; rec.tokens = c2.tokens;
      s.phase = 'execute';
    } else if (phase === 'execute') {
      var cond = CONDITIONS.indexOf(conds[tool]) >= 0 ? conds[tool] : 'ok', t = toolOf(plan, tool);
      s.calls[tool] = (s.calls[tool] || 0) + 1;
      var fail = cond === 'down' || (cond === 'flaky' && s.calls[tool] === 1);
      rec.ms = fail ? t.failMs : t.ms; rec.ok = !fail; rec.cond = fail ? cond : 'ok';
      s.lastOk = !fail; s.lastCond = rec.cond;
      s.phase = 'observe';
    } else if (phase === 'observe') {
      var c3 = cost(plan, 'observe'); rec.ms = c3.ms; rec.tokens = c3.tokens; rec.ok = s.lastOk;
      s.phase = 'check';
    } else if (phase === 'check') {
      var c4 = cost(plan, 'check'); rec.ms = c4.ms; rec.tokens = c4.tokens; rec.ok = s.lastOk;
      var g = plan.goals[s.goal];
      if (s.lastOk) {
        // verified: on to the next goal, or to the end
        s.goal++; s.attempt = 1; s.alt = false; s.kind = 'first';
        rec.next = s.goal >= plan.goals.length ? 'done' : 'goal';
        s.phase = rec.next === 'done' ? 'stop' : 'decide';
      } else if (s.attempt < s.limit) {
        s.attempt++; s.kind = 'retry'; rec.next = 'retry'; s.phase = 'decide';
      } else if (g.alt && !s.alt) {
        s.alt = true; s.attempt = 1; s.kind = 'alt'; rec.next = 'alt'; s.phase = 'decide';
      } else {
        rec.next = 'stop'; s.stopGoal = s.goal; s.phase = 'stop';
      }
      s.next = rec.next;
    } else if (phase === 'stop') {
      var c5 = cost(plan, 'stop'); rec.ms = c5.ms; rec.tokens = c5.tokens;
      rec.goal = s.stopGoal === null ? plan.goals.length - 1 : s.stopGoal;
      rec.ok = s.stopGoal === null; rec.tool = null;
      s.status = s.stopGoal === null ? 'done' : 'stopped';
    }
    s.trail.push(rec);
    return s;
  }
  // to the end, from wherever the run is
  function run(plan, state, conds) {
    var s = state, i = 0;
    while (!finished(s) && i++ < GUARD) s = step(plan, s, conds);
    return s;
  }
  function totals(state) {
    return state.trail.reduce(function (a, r) {
      a.steps++; a.ms += r.ms; a.tokens += r.tokens;
      if (r.phase === 'execute') { a.calls++; if (!r.ok) a.failures++; }
      return a;
    }, { steps: 0, ms: 0, tokens: 0, calls: 0, failures: 0 });
  }
  // where the run broke: the number of the first failed tool call in the trail (or 0)
  function firstBreak(state) {
    var r = state.trail.filter(function (x) { return x.phase === 'execute' && !x.ok; })[0];
    return r ? r.n : 0;
  }
  return { PHASES: PHASES, ACTOR: ACTOR, CONDITIONS: CONDITIONS, create: create, step: step, run: run,
    route: route, finished: finished, totals: totals, firstBreak: firstBreak };
})();
