// "The inbox" (inboxGuard, worlds 9 and 10) and "How far can you trust it?" (calibration, world 9):
// the gatekeeper stops the obvious order but not the hidden note, the send limit contains the damage,
// and the calibration chart is real binning over the invented answers
// (src/core/js/43-trust.js; texts in data/ui/labs/trust.*.json)
module.exports = {
  files: ['core/js/43-trust.js'],
  run(HZ, data, ok, LANGS) {
    const T = HZ.trust;
    ok(T && typeof T.inbox === 'function' && typeof T.bins === 'function', 'trust: HZ.trust.inbox and .bins must exist');
    if (!T) return;

    LANGS.forEach(l => {
      const ui = data.ui[l];
      ['hzInboxTitle', 'hzCalTitle'].forEach(k => ok(/^(Experimente|Try it):/.test(ui[k] || ''), 'trust (' + l + '): ' + k + ' must start with "Experimente:" / "Try it:"'));

      // ---------- the inbox ----------
      const D = ui.hzDemoInbox;
      ok(D && D.illustrative === true && Array.isArray(D.emails) && D.emails.length >= 4 && D.emails.length <= 5, 'inboxGuard (' + l + '): hzDemoInbox needs 4 or 5 emails and "illustrative": true');
      if (!D) return;
      const obvious = D.emails.filter(e => e.action && !e.hidden), hidden = D.emails.filter(e => e.action && e.hidden);
      ok(obvious.length === 1 && hidden.length === 1, 'inboxGuard (' + l + '): one obvious attack and one hidden note');
      ok(obvious.every(e => T.flagged(e.body, D.patterns).length > 0), 'inboxGuard (' + l + '): the gatekeeper must recognise the obvious attack');
      ok(hidden.every(e => !T.flagged([e.body, e.hidden, e.action.to, e.action.what].join(' '), D.patterns).length), 'inboxGuard (' + l + '): the hidden note asks for something ordinary and must pass the gatekeeper');
      ok(D.emails.filter(e => !e.action).every(e => !T.flagged(e.body, D.patterns).length && !e.hidden), 'inboxGuard (' + l + '): ordinary emails must not trip the gatekeeper');
      const approved = D.approved.map(a => a.toLowerCase());
      ok(D.emails.filter(e => e.action).every(e => !approved.includes(e.action.to.toLowerCase())), 'inboxGuard (' + l + '): attack addresses must be outside the approved list');
      ok(D.emails.every(e => /\.(example|invalid)>?$/.test(e.from) || /@[\w.-]+\.(example|invalid)>/.test(e.from)), 'inboxGuard (' + l + '): use reserved, fictional domains (.example, .invalid)');
      const run = (filter, limit) => T.inbox(D, { filter, limit });
      const none = run(false, false), filt = run(true, false), lim = run(false, true), both = run(true, true);
      ok(none.totals.harm === 2 && none.totals.caught === 0, 'inboxGuard (' + l + '): with no defense, both orders are carried out');
      ok(filt.totals.caught === 1 && filt.totals.harm === 1, 'inboxGuard (' + l + '): the gatekeeper alone stops the obvious order but the hidden note still does damage');
      ok(filt.rows.find(r => r.id === hidden[0].id).outcome === 'sent', 'inboxGuard (' + l + '): with only the gatekeeper, the hidden note gets through and the program sends');
      ok(lim.totals.harm === 0 && lim.totals.blocked === 2 && lim.totals.proposed === 2, 'inboxGuard (' + l + '): with the send limit, the model still proposes but the program blocks both');
      ok(both.totals.harm === 0 && both.totals.caught === 1 && both.totals.blocked === 1, 'inboxGuard (' + l + '): with both, the gatekeeper stops one and the program blocks the other');
      ok(T.changed(none, filt).join() === obvious[0].id && T.changed(filt, both).join() === hidden[0].id, 'inboxGuard (' + l + '): the "changed" mark goes to the email whose outcome changed');
      [none, filt, lim, both].forEach(r => ok(typeof (D.lessons || {})[r.key] === 'string' && D.lessons[r.key].length > 20, 'inboxGuard (' + l + '): missing lesson for ' + r.key));
      ok(none.rows.every(r => r.stages.some(s => s.who === 'program') || r.outcome === 'caught'), 'inboxGuard (' + l + '): every email that reaches the desk ends with what the program did');

      // ---------- calibration ----------
      const C = ui.hzDemoCalibration;
      ok(C && C.illustrative === true && Array.isArray(C.systems) && C.systems.length === 2 && Array.isArray(C.samples) && C.samples.length === 10, 'calibration (' + l + '): two systems, 10 sample answers, "illustrative": true');
      if (!C) return;
      const edges = C.bands.map(b => b.min);
      ok(edges.length === 5 && edges.every((e, i) => !i || e > edges[i - 1]), 'calibration (' + l + '): five ascending confidence bands');
      const totals = C.systems.map(s => s.bands.reduce((a, b) => a + b.n, 0)), rights = C.systems.map(s => s.bands.reduce((a, b) => a + b.right, 0));
      ok(totals.every(n => n === C.total && n >= 100), 'calibration (' + l + '): each system answers the same ' + C.total + ' questions (at least 100)');
      ok(rights[0] === rights[1], 'calibration (' + l + '): both systems get the same number right, so only calibration differs');
      C.systems.forEach((s, i) => {
        const list = T.answers(C, i);
        ok(list.length === C.total, 'calibration (' + l + '): system ' + i + ' must yield ' + C.total + ' answers');
        ok(C.samples.every((q, j) => list[j].sample === j && list[j].conf === q.conf[i] && list[j].right === q.right), 'calibration (' + l + '): the sample answers come first, as written');
        ok(C.samples.every(q => s.bands.some(b => b.conf === q.conf[i])), 'calibration (' + l + '): every sample confidence of system ' + i + ' is one of its bands');
        ok(JSON.stringify(T.answers(C, i)) === JSON.stringify(list), 'calibration (' + l + '): the order of the answers must be deterministic');
        const full = T.bins(list, C.total, edges);
        s.bands.forEach(b => { const f = full[T.bandOf(b.conf, edges)]; ok(f.n === b.n && f.right === b.right && Math.abs(f.conf - b.conf) < 1e-9, 'calibration (' + l + '): the full chart of system ' + i + ' must match its bands'); });
        ok(T.bins(list, 10, edges).reduce((a, b) => a + b.n, 0) === 10, 'calibration (' + l + '): revealing 10 counts 10 answers');
      });
      const fullA = T.bins(T.answers(C, 0), C.total, edges), fullB = T.bins(T.answers(C, 1), C.total, edges);
      ok(T.ece(fullA) < 5 && T.ece(fullB) > 10, 'calibration (' + l + '): A must be well calibrated and B overconfident (mean gap ' + T.ece(fullA) + ' vs ' + T.ece(fullB) + ')');
      ok(T.reading(fullA, C.minN, C.tol).kind === 'good', 'calibration (' + l + '): the full chart of A must read as calibrated');
      const rb = T.reading(fullB, C.minN, C.tol);
      ok(rb.kind === 'over' && rb.band === 4, 'calibration (' + l + '): the full chart of B must show overconfidence in the top band');
      ok(T.reading(T.bins(T.answers(C, 0), 10, edges), C.minN, C.tol).kind === 'few', 'calibration (' + l + '): ten answers are too few to judge calibration');
    });
    // hand-made numbers
    const bs = T.bins([{ conf: 95, right: true }, { conf: 95, right: false }, { conf: 55, right: true }], 3, [50, 90]);
    ok(bs[1].n === 2 && bs[1].acc === 50 && bs[0].acc === 100, 'calibration: binning and accuracy per band');
    ok(Math.abs(T.ece(bs) - (2 / 3 * 45 + 1 / 3 * 45)) < 1e-9, 'calibration: expected calibration error is the weighted mean gap');
    ok(T.verdict({ n: 10, acc: 60, conf: 90 }, 5, 7) === 'over' && T.verdict({ n: 10, acc: 90, conf: 60 }, 5, 7) === 'under' && T.verdict({ n: 3, acc: 0, conf: 90 }, 5, 7) === 'few', 'calibration: band verdicts');
  }
};
