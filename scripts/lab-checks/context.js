// "The full table" (contextDesk, world 8): the table's sum and limit, the three rules of the system
// around the model, and the U curve of the pile (src/core/js/42-context.js; texts in data/ui/labs/context.*.json)
module.exports = {
  files: ['core/js/42-context.js'],
  run(HZ, data, ok, LANGS) {
    const C = HZ.contextDesk;
    ok(C && typeof C.place === 'function' && typeof C.chance === 'function', 'contextDesk: HZ.contextDesk.place and .chance must exist');
    if (!C) return;

    // ---------- the mechanism on hand-made numbers ----------
    const desk = [{ id: 's', tokens: 10, keep: true }, { id: 'a', tokens: 20 }, { id: 'b', tokens: 30 }];
    ok(C.load(desk, 5) === 65, 'contextDesk: load must add the papers and the answer room');
    const fits = C.place(desk, { id: 'c', tokens: 30 }, 100, 5, 'refuse', 0.3);
    ok(fits.ok && fits.desk.length === 4 && fits.used === 95 && fits.free === 5, 'contextDesk: a paper that fits goes in and the sum is right');
    ok(desk.length === 3, 'contextDesk: place must not change the desk it receives');
    const refused = C.place(desk, { id: 'c', tokens: 40 }, 100, 5, 'refuse', 0.3);
    ok(!refused.ok && refused.short === 5 && refused.free === 35 && refused.desk.length === 3, 'contextDesk: with "refuse", a paper past the limit does not get in');
    const dropped = C.place(desk, { id: 'c', tokens: 40 }, 100, 5, 'drop', 0.3);
    ok(dropped.ok && dropped.dropped.join() === 'a' && dropped.desk.map(p => p.id).join() === 's,b,c', 'contextDesk: "drop" removes the oldest papers first and keeps the system prompt');
    ok(C.load(dropped.desk, 5) <= 100, 'contextDesk: after dropping, the table is within the limit');
    const big = C.place(desk, { id: 'c', tokens: 70 }, 100, 5, 'drop', 0.3);
    ok(big.ok && big.dropped.join() === 'a,b' && big.desk[0].id === 's', 'contextDesk: "drop" goes on until the new paper fits, never dropping the kept paper');
    const sum = C.place(desk, { id: 'c', tokens: 40 }, 100, 5, 'summarize', 0.3);
    ok(sum.ok && sum.summary && sum.summary.tokens === 6 && sum.summary.of.join() === 'a' && sum.desk.map(p => p.id).join() === 's,summary,b,c',
      'contextDesk: "summarize" puts a shorter summary in place of the oldest paper');
    ok(C.load(sum.desk, 5) <= 100, 'contextDesk: after summarizing, the table is within the limit');
    const again = C.place(sum.desk, { id: 'd', tokens: 20 }, 100, 5, 'summarize', 0.3);
    ok(again.ok && again.summary.of.join() === 'a,b' && again.desk.filter(p => p.id === 'summary').length === 1, 'contextDesk: an earlier summary merges into the new one');
    ok(!C.place(desk, { id: 'x', tokens: 90 }, 100, 5, 'drop', 0.3).ok, 'contextDesk: a paper bigger than the free table is refused under every rule');

    // ---------- the pile: a U curve that sinks as the pile grows ----------
    const anchors = [{ n: 5, start: 84, middle: 76, end: 81 }, { n: 20, start: 76, middle: 52, end: 67 }];
    ok(Math.abs(C.chance(1, 20, anchors) - 0.76) < 1e-9 && Math.abs(C.chance(20, 20, anchors) - 0.67) < 1e-9, 'contextDesk: the curve passes through the first and last anchors');
    const cur = C.curve(20, anchors), mid = Math.min.apply(null, cur);
    ok(cur[0] > mid && cur[19] > mid && cur[9] < cur[0] && cur[9] < cur[19], 'contextDesk: the middle of the pile must be lower than both ends (U curve)');
    ok(C.chance(3, 5, anchors) > C.chance(10, 20, anchors), 'contextDesk: the middle of a bigger pile must be lower');
    ok(C.zone(1, 20) === 'start' && C.zone(10, 20) === 'middle' && C.zone(20, 20) === 'end', 'contextDesk: zone must name start, middle and end');
    ok(C.rescale(10, 20, 5) === 3 && C.rescale(1, 10, 20) === 1 && C.rescale(10, 10, 20) === 20, 'contextDesk: rescale keeps the relative place');

    // ---------- the demo data, in both languages, with the real toy tokenizer ----------
    const shapeOf = d => JSON.stringify({ limit: d.limit, reserve: d.reserve, ratio: d.summaryRatio, papers: d.papers.map(p => [p.id, p.kind, p.start, p.keep]), pile: d.pile });
    LANGS.forEach(l => {
      const ui = data.ui[l], D = ui.hzDemoContext;
      ok(D && D.illustrative === true && Array.isArray(D.papers) && D.papers.length >= 5, 'contextDesk (' + l + '): hzDemoContext needs illustrative: true and the papers');
      if (!D) return;
      ok(ui.hzCtxTitle && /^(Experimente|Try it):/.test(ui.hzCtxTitle), 'contextDesk (' + l + '): the title must start with "Experimente:" / "Try it:"');
      ok(C.RULES.every(r => ui.hzCtxRules && ui.hzCtxRules[r] && ui.hzCtxRules[r].name && ui.hzCtxRules[r].desc), 'contextDesk (' + l + '): every rule needs a name and a description');
      ok(['start', 'middle', 'end'].every(z => ui.hzCtxZone && ui.hzCtxZone[z]), 'contextDesk (' + l + '): hzCtxZone needs start, middle and end');
      ok(D.papers.filter(p => p.keep).every(p => p.kind === 'system'), 'contextDesk (' + l + '): only the system prompt is kept by the cutting rules');
      if (!HZ.toyTokenizer) return;
      const paper = p => ({ id: p.id, tokens: HZ.toyTokenizer.encode(p.text).length, keep: !!p.keep });
      const start = D.papers.filter(p => p.start).map(paper);
      ok(C.load(start, D.reserve) <= D.limit, 'contextDesk (' + l + '): the starting papers must fit on the table');
      // putting every paper on, one by one in order, must hit the limit at least once (so the rules can be seen)
      let deskNow = start.slice(), hit = false;
      D.papers.filter(p => !p.start).forEach(p => {
        const r = C.place(deskNow, paper(p), D.limit, D.reserve, 'refuse', D.summaryRatio);
        if (r.ok) deskNow = r.desk; else hit = true;
      });
      ok(hit, 'contextDesk (' + l + '): adding every paper must go past the limit at least once');
      ['drop', 'summarize'].forEach(rule => {
        let d = start.slice(), all = true;
        D.papers.filter(p => !p.start).forEach(p => { const r = C.place(d, paper(p), D.limit, D.reserve, rule, D.summaryRatio); if (r.ok) d = r.desk; else all = false; });
        ok(all && C.load(d, D.reserve) <= D.limit && d.some(p => p.id === 'system'), 'contextDesk (' + l + '): with "' + rule + '", every paper gets in, the table stays within the limit and the system prompt stays');
      });
      const sizes = D.pile.anchors.map(a => a.n);
      ok(sizes.includes(D.pile.size) && D.pile.anchors.every(a => a.middle < a.start && a.middle < a.end), 'contextDesk (' + l + '): the pile anchors must make a U (middle below both ends) and include the default size');
    });
    if (data.ui.pt.hzDemoContext && data.ui.en.hzDemoContext) ok(shapeOf(data.ui.pt.hzDemoContext) === shapeOf(data.ui.en.hzDemoContext), 'contextDesk: the numbers and paper ids of hzDemoContext must match in pt and en');
  }
};
