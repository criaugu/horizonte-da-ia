// Checks of "the agent in action" (src/core/js/44-agent.js, HZ.agentLoop): the state machine really
// retries, takes the other route or stops according to the tool states and the attempt limit, and the
// demo data (data/ui/labs/agent.<lang>.json) has the same form in both languages.
module.exports = {
  files: ['core/js/44-agent.js'],
  run(HZ, data, ok, LANGS) {
    const A = HZ.agentLoop;
    ok(A && typeof A.step === 'function', 'agentLoop: HZ.agentLoop missing');
    if (!A) return;
    const D = data.ui.pt.hzDemoAgent;
    LANGS.forEach(l => {
      const u = data.ui[l], d = u.hzDemoAgent;
      ok(d && d.illustrative === true, 'agentLoop: hzDemoAgent (' + l + ') must be marked illustrative');
      if (!d) return;
      ok(Array.isArray(u.hzAgentPhases) && u.hzAgentPhases.map(p => p.id).join() === A.PHASES.join(), 'agentLoop: hzAgentPhases (' + l + ') must list the phases of the machine, in order');
      ok(Array.isArray(u.hzAgentConds) && u.hzAgentConds.map(c => c.id).join() === A.CONDITIONS.join(), 'agentLoop: hzAgentConds (' + l + ') must list the tool conditions of the machine');
      const ids = d.tools.map(t => t.id);
      ok(ids.join() === D.tools.map(t => t.id).join(), 'agentLoop: tools differ between pt and ' + l);
      ok(d.goals.length === D.goals.length && d.goals.every((g, i) => g.id === D.goals[i].id && g.main.tool === D.goals[i].main.tool && (g.alt ? g.alt.tool : null) === (D.goals[i].alt ? D.goals[i].alt.tool : null)),
        'agentLoop: goals or their tools differ between pt and ' + l);
      d.goals.forEach(g => [g.main, g.alt].filter(Boolean).forEach(r => {
        ok(ids.includes(r.tool), 'agentLoop: goal "' + g.id + '" (' + l + ') uses an unknown tool ' + r.tool);
        ok(r.request.length > 0 && r.decide && r.result && r.check, 'agentLoop: goal "' + g.id + '" (' + l + ') needs decide, request, result and check');
      }));
      ok(d.goals.every(g => g.stop) && d.done, 'agentLoop: every goal needs its stop warning, and the task its done text (' + l + ')');
    });
    // the only alternative route is the calendar for the start time
    ok(D.goals[1].alt && D.goals[1].alt.tool === 'agenda' && !D.goals[0].alt && !D.goals[2].alt, 'agentLoop: the demo expects an alternative only for the second goal');

    const all = conds => A.run(D, A.create(D, 2), conds);
    const fails = s => s.trail.filter(r => r.phase === 'execute' && !r.ok).length;
    // everything works: five phases per goal, then stop
    const good = all({});
    ok(good.status === 'done' && good.trail.length === D.goals.length * 5 + 1, 'agentLoop: with every tool working the run should finish in ' + (D.goals.length * 5 + 1) + ' steps (got ' + good.trail.length + ', ' + good.status + ')');
    ok(good.trail.slice(0, 5).map(r => r.phase).join() === 'decide,request,execute,observe,check', 'agentLoop: a goal goes decide → request → execute → observe → check');
    ok(good.trail.every(r => (r.actor === 'model') === (r.phase === 'decide' || r.phase === 'request')), 'agentLoop: only deciding and writing the request are the model\'s; the program does the rest');
    const tot = A.totals(good);
    ok(tot.calls === 3 && tot.failures === 0 && tot.ms === good.trail.reduce((a, r) => a + r.ms, 0) && tot.tokens > 0, 'agentLoop: totals must add the trail up');
    ok(A.firstBreak(good) === 0, 'agentLoop: no break when nothing fails');
    // the search engine down: two attempts, no other route, stop with a warning at the first goal
    const down = all({ search: 'down' });
    ok(down.status === 'stopped' && down.stopGoal === 0 && fails(down) === 2, 'agentLoop: search down with limit 2 should fail twice and stop at the first goal');
    ok(down.trail.some(r => r.phase === 'decide' && r.kind === 'retry') && down.trail[down.trail.length - 1].phase === 'stop', 'agentLoop: the stop comes after a new attempt');
    ok(A.firstBreak(down) === 3, 'agentLoop: the run breaks at step 3 (the first tool call)');
    ok(down.trail.filter(r => r.phase === 'execute').every(r => r.ms === D.tools[0].failMs && r.cond === 'down'), 'agentLoop: a failed call is recorded with its waiting time and the reason');
    // unstable: the second attempt works if the limit allows it
    ok(all({ search: 'flaky' }).status === 'done', 'agentLoop: an unstable search engine with limit 2 should be retried and finish');
    ok(A.run(D, A.create(D, 1), { search: 'flaky' }).status === 'stopped', 'agentLoop: with limit 1 an unstable search engine should stop the run');
    // the calculator down: the calendar is the other route
    const alt = all({ calc: 'down' });
    ok(alt.status === 'done' && alt.trail.some(r => r.goal === 1 && r.phase === 'check' && r.ok && r.alt) && alt.calls.agenda === 2, 'agentLoop: calculator down should finish by the calendar route');
    ok(all({ calc: 'down', agenda: 'down' }).stopGoal === 1, 'agentLoop: calculator and calendar down should stop at the second goal');
    ok(A.run(D, A.create(D, 1), { calc: 'down', agenda: 'flaky' }).status === 'stopped' && A.run(D, A.create(D, 2), { calc: 'down', agenda: 'flaky' }).status === 'done',
      'agentLoop: the attempt limit decides whether an unstable other route is retried');
    // breaking a tool in the middle changes only what comes next, never the trail already written
    let s = A.create(D, 2);
    for (let i = 0; i < 5; i++) s = A.step(D, s, {});
    const before = JSON.stringify(s);
    const after = A.run(D, s, { search: 'down', agenda: 'down' });
    ok(JSON.stringify(s) === before, 'agentLoop: step must not change the state it receives');
    ok(JSON.stringify(after.trail.slice(0, 5)) === JSON.stringify(s.trail) && after.stopGoal === 2, 'agentLoop: breaking tools mid-run keeps the past trail and affects only later calls');
    ok(A.step(D, good, {}).trail.length === good.trail.length, 'agentLoop: a finished run does not move');
  }
};
