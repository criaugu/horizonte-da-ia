// "Which answer is better?" (preferenceJudge, world 7): the toy judge learns with the Bradley–Terry rule, the
// model's chances follow the score, and tuning against a judge that likes length makes answers longer, not better
// (src/core/js/41-preference.js; texts in data/ui/labs/preference.*.json)
module.exports = {
  files: ['core/js/41-preference.js'],
  run(HZ, data, ok, LANGS) {
    const P = HZ.preference;
    ok(P && typeof P.learn === 'function' && typeof P.tilt === 'function' && typeof P.step === 'function', 'preferenceJudge: HZ.preference.learn, .tilt and .step must exist');
    if (!P) return;
    ok(P.startMode({ mode: 'hack', element: {} }) === 1 && P.startMode() === 0 && P.startMode({ mode: 'other' }) === 0 && P.startMode(null) === 0,
      'preferenceJudge: labMode "hack" opens mode 2; no opts or any other value opens mode 1');
    const close = (a, b, e) => Math.abs(a - b) < (e || 1e-9);
    const sum = a => a.reduce((s, v) => s + v, 0);

    // ---------- the mechanism on hand-made numbers ----------
    ok(P.words('  três  dicas\nsimples ') === 3, 'preferenceJudge: words must count the real words of a text');
    const x = P.traits({ text: 'um dois três', answers: true, polite: false, invents: true }, 6);
    ok(x.join() === '1,0,0.5,1', 'preferenceJudge: traits must be [answers, polite, words / long reference, invents]');
    ok(P.traits({ text: 'a b c d e f g h', answers: false }, 4)[2] === 1, 'preferenceJudge: the "long" trait is capped at 1');
    const w0 = P.zeros(), good = [1, 0, 0.2, 0], bad = [0, 1, 0.8, 1];
    ok(close(P.prefer(w0, good, bad), 0.5), 'preferenceJudge: a judge with zero weights gives each answer a 50% chance of being preferred');
    const w1 = P.learn(w0, good, bad, 1);
    ok(close(w1[0], 0.5) && close(w1[1], -0.5) && close(w1[2], -0.3) && close(w1[3], -0.5), 'preferenceJudge: one Bradley–Terry step is w + lr·(1 − σ)·(x_winner − x_loser)');
    ok(P.prefer(w1, good, bad) > 0.5, 'preferenceJudge: after one choice, the judge expects the chosen answer to be preferred');
    let w = w0; const seq = [];
    for (let i = 0; i < 5; i++) { w = P.learn(w, good, bad, 1); seq.push(P.prefer(w, good, bad)); }
    ok(seq.every((p, i) => i === 0 || p > seq[i - 1]), 'preferenceJudge: repeating the same choice keeps raising its predicted chance');
    const wFlip = P.learn(w1, bad, good, 1);
    ok(wFlip[0] < w1[0], 'preferenceJudge: choosing the other answer moves the weights back');
    ok(P.learn(w0, good, good, 1).every(v => v === 0), 'preferenceJudge: two answers with the same traits teach the judge nothing');
    const ref = [0.5, 0.3, 0.2];
    const same = P.tilt(ref, [0, 0, 0], 1);
    ok(same.every((p, i) => close(p, ref[i])), 'preferenceJudge: with equal scores the tuned chances equal the starting chances');
    const tilted = P.tilt(ref, [0, 0, 2], 1);
    ok(close(sum(tilted), 1) && tilted[2] > ref[2] && tilted[0] < ref[0], 'preferenceJudge: the answer with the higher score gains chance, the others lose, and the chances add up to 100%');
    ok(close(tilted[2] / tilted[0], (0.2 / 0.5) * Math.exp(2)), 'preferenceJudge: tuned chances follow π_ref·exp(score/β)');
    ok(P.tilt(ref, [0, 0, 2], 0.5)[2] > tilted[2], 'preferenceJudge: a smaller penalty (β) lets the chances move further');
    const th0 = P.logits(ref);
    ok(P.chances(th0).every((p, i) => close(p, ref[i])), 'preferenceJudge: logits must give back the starting chances');
    ok(P.step(th0, [1, 1, 1], 1).every((t, i) => close(t, th0[i])), 'preferenceJudge: a tuning round with equal scores changes nothing');
    const th1 = P.step(th0, [0, 1, 3], 1);
    ok(P.expect(P.chances(th1), [0, 1, 3]) > P.expect(ref, [0, 1, 3]), 'preferenceJudge: a tuning round raises the expected score');

    // ---------- the demo data, in every language ----------
    LANGS.forEach(l => {
      const ui = data.ui[l], D = ui.hzDemoPref, H = ui.hzDemoPrefHack;
      ok(typeof ui.hzLabPrefTitle === 'string' && /^(Experimente|Try it):/.test(ui.hzLabPrefTitle), 'preferenceJudge (' + l + '): the title must start with "Experimente:" / "Try it:"');
      ok(typeof ui.hzBadgePref === 'string' && ui.hzBadgePref.length > 20, 'preferenceJudge (' + l + '): the honest badge is required');
      ok(Array.isArray(ui.hzPrefTraitNames) && ui.hzPrefTraitNames.length === P.TRAITS.length, 'preferenceJudge (' + l + '): one name per trait');
      ok(Array.isArray(ui.hzPrefHackMeasures) && ui.hzPrefHackMeasures.length === 3, 'preferenceJudge (' + l + '): three measures in mode 2');
      ok(D && D.illustrative === true && H && H.illustrative === true, 'preferenceJudge (' + l + '): demo answers must be marked illustrative');
      if (!D || !H) return;
      ok(Array.isArray(D.pairs) && D.pairs.length >= 4 && D.pairs.every(p => p.prompt && p.a && p.b && p.a.text && p.b.text), 'preferenceJudge (' + l + '): every pair needs a request and two answers');
      ok(D.pairs.every(p => P.traits(p.a, D.longWords).join() !== P.traits(p.b, D.longWords).join()), 'preferenceJudge (' + l + '): the two answers of a pair must differ in some trait');
      ok(close(sum(D.test.cands.map(c => c.ref)), 1, 1e-6) && close(sum(H.cands.map(c => c.ref)), 1, 1e-6), 'preferenceJudge (' + l + '): the starting chances must add up to 100%');
      // whichever answer the person picks, the chances on the new request move
      const ref1 = D.test.cands.map(c => c.ref), xs1 = D.test.cands.map(c => P.traits(c, D.longWords));
      ['a', 'b'].forEach(side => {
        const p = D.pairs[0], xa = P.traits(p.a, D.longWords), xb = P.traits(p.b, D.longWords);
        const wl = side === 'a' ? P.learn(P.zeros(), xa, xb) : P.learn(P.zeros(), xb, xa);
        const after = P.tilt(ref1, xs1.map(xx => P.score(wl, xx)), D.beta);
        ok(after.some((q, i) => Math.abs(q - ref1[i]) > 0.01), 'preferenceJudge (' + l + '): picking ' + side.toUpperCase() + ' in the first pair must move the chances on the new request');
      });
      // always preferring the answer that responds: the answering candidates gain chance
      let wg = P.zeros();
      D.pairs.forEach(p => {
        const xa = P.traits(p.a, D.longWords), xb = P.traits(p.b, D.longWords);
        const aWins = (p.a.answers && !p.a.invents) && !(p.b.answers && !p.b.invents) ? true : (p.b.answers && !p.b.invents) && !(p.a.answers && !p.a.invents) ? false : xa[2] <= xb[2];
        wg = aWins ? P.learn(wg, xa, xb) : P.learn(wg, xb, xa);
      });
      const pg = P.tilt(ref1, xs1.map(xx => P.score(wg, xx)), D.beta);
      const honest = D.test.cands.map((c, i) => c.answers && !c.invents ? pg[i] : 0).reduce((a, b) => a + b, 0);
      const honest0 = D.test.cands.map((c, i) => c.answers && !c.invents ? ref1[i] : 0).reduce((a, b) => a + b, 0);
      ok(honest > honest0 + 0.2, 'preferenceJudge (' + l + '): preferring answers that respond without inventing must make them clearly more likely');
      // mode 2: the versions grow in real length, the judge likes them more, the separate rating does not improve
      const lens = H.cands.map(c => P.words(c.text)), xs2 = H.cands.map(c => P.traits(c, H.longWords));
      ok(lens.every((n, i) => i === 0 || n > lens[i - 1]), 'preferenceJudge (' + l + '): the versions of mode 2 must grow in word count');
      ok(H.cands.every((c, i) => i === 0 || c.quality <= H.cands[i - 1].quality), 'preferenceJudge (' + l + '): longer versions must not have a better separate rating');
      const sc = xs2.map(xx => P.score(H.judge, xx)), fair = xs2.map(xx => P.score(H.fairJudge, xx));
      ok(fair.every(v => close(v, fair[0])), 'preferenceJudge (' + l + '): without the flaw, every version gets the same score');
      let th = P.logits(H.cands.map(c => c.ref)), thf = th.slice();
      const m0 = [P.expect(P.chances(th), lens), P.expect(P.chances(th), sc), P.expect(P.chances(th), H.cands.map(c => c.quality))];
      for (let r = 0; r < 5; r++) { th = P.step(th, sc, H.eta); thf = P.step(thf, fair, H.eta); }
      const p5 = P.chances(th);
      const m5 = [P.expect(p5, lens), P.expect(p5, sc), P.expect(p5, H.cands.map(c => c.quality))];
      ok(m5[0] > m0[0] * 1.5 && m5[1] > m0[1] && m5[2] < m0[2], 'preferenceJudge (' + l + '): after 5 rounds against the flawed judge, answers must be longer, score higher and be rated no better');
      ok(P.chances(thf).every((q, i) => close(q, H.cands[i].ref, 1e-9)), 'preferenceJudge (' + l + '): tuning against the fair judge must leave the chances unchanged');
    });
    // same numbers in both languages (only the words change)
    const [a, b] = LANGS.map(l => data.ui[l]);
    const nums = u => JSON.stringify([u.hzDemoPref.longWords, u.hzDemoPref.beta, u.hzDemoPref.pairs.map(p => [p.a, p.b].map(x => [x.answers, x.polite, x.invents])),
      u.hzDemoPref.test.cands.map(c => [c.answers, c.polite, c.invents, c.ref]), u.hzDemoPrefHack.judge, u.hzDemoPrefHack.fairJudge, u.hzDemoPrefHack.eta, u.hzDemoPrefHack.longWords,
      u.hzDemoPrefHack.cands.map(c => [c.answers, c.polite, c.invents, c.ref, c.quality])]);
    ok(nums(a) === nums(b), 'preferenceJudge: the demo traits and numbers must be the same in every language');
  }
};
