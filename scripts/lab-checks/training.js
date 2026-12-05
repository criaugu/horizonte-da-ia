// Checks for the training-forge labs (world 6): lossBet and weightDescent (src/core/js/40-descent.js).
module.exports = {
  files: ['core/js/40-descent.js'],
  run(HZ, data, ok, LANGS) {
    const M = HZ && HZ.descent;
    ok(!!M, 'HZ.descent (40-descent.js) did not load');
    if (!M) return;
    const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);
    const sum = a => a.reduce((s, v) => s + v, 0);

    // ---------- lossBet: the real cross-entropy of a bet ----------
    ok(near(M.crossEntropy(0.4), 0.916, 0.001) && near(M.crossEntropy(0.01), 4.605, 0.001), 'cross-entropy must be −ln p (0.40 → 0.92; 0.01 → 4.61, as in the funcao-perda stop)');
    ok(M.betLoss([60, 20, 10, 10], 0).loss < M.betLoss([30, 40, 20, 10], 0).loss, 'more chips on the right word must give a smaller loss');
    ok(M.betLoss([0, 50, 50], 0).loss === Infinity, 'with 0 chips on the right word the loss is infinite (that is why every word keeps 1 chip)');
    ok(M.betLoss([97, 1, 1, 1], 1).loss > M.betLoss([97, 1, 1, 1], 0).loss * 10, 'a near-zero chance on the right word must cost far more than a confident right bet');
    ok(sum(M.even(3, 100)) === 100 && sum(M.even(5, 100)) === 100 && M.even(4, 100).every(v => v === 25), 'even split must use all 100 chips');
    // rebalancing keeps the total, the minimum and the value asked for, whatever is moved
    let chips = M.even(5, 100), allGood = true;
    [[0, 80], [1, 1], [2, 100], [0, 1], [4, 50], [3, 33], [1, 99], [2, 0]].forEach(([i, v]) => {
      chips = M.rebalance(chips, i, v, 1);
      const want = Math.max(1, Math.min(96, v));
      if (sum(chips) !== 100 || chips.some(c => c < 1 || c !== Math.round(c)) || chips[i] !== want) allGood = false;
    });
    ok(allGood, 'rebalance must keep the total at 100, whole chips, at least 1 chip per word, and the value set');
    const r = M.rebalance([40, 30, 20, 10], 0, 70, 1);
    ok(r[1] > r[2] && r[2] > r[3], 'rebalance must keep the order of the other words (proportional)');
    ok(M.band(0.2, [0.5, 1.5, 3]) === 0 && M.band(2, [0.5, 1.5, 3]) === 2 && M.band(4.6, [0.5, 1.5, 3]) === 3, 'loss bands must follow the limits');

    // ---------- weightDescent: one weight, a real valley ----------
    const pts = [{ x: 2, y: 3 }];   // the otimizador stop's example: output = 2 × w2, target 3
    ok(near(M.lossAt(0.5, pts), 2) && near(M.gradAt(0.5, pts), -4), 'loss and gradient must match the retropropagacao stop (w2 = 0.5: loss 2, gradient −4)');
    ok(near(M.step(0.5, 0.1, pts), 0.9) && near(M.lossAt(0.9, pts), 0.72), 'one SGD step at rate 0.1 must give 0.9 and loss 0.72 (otimizador stop)');
    ok(near(M.run(0.5, 0.5, 2, pts)[1], 2.5) && near(M.run(0.5, 0.5, 2, pts)[2], 0.5), 'rate 0.5 must oscillate between 0.5 and 2.5 (otimizador stop)');
    const h = 1e-5;
    [[{ x: 1, y: 1.6 }, { x: 2, y: 2.9 }, { x: 3, y: 4.6 }]].forEach(p => {
      [-1, 0.2, 1.5, 3].forEach(w => ok(near(M.gradAt(w, p), (M.lossAt(w + h, p) - M.lossAt(w - h, p)) / (2 * h), 1e-4), 'the gradient must be the real derivative of the loss (w = ' + w + ')'));
      ok(near(M.gradAt(M.best(p), p), 0, 1e-9), 'the gradient must be zero at the bottom of the valley');
    });

    LANGS.forEach(l => {
      const ui = data.ui[l];
      // the bet data
      const B = ui.hzDemoLossBet;
      ok(B && B.illustrative === true && B.total === 100 && B.min >= 1, 'hzDemoLossBet (' + l + '): illustrative, 100 chips, at least 1 per word');
      (B && B.rounds || []).forEach((rd, i) => {
        ok(rd.words.length >= 4 && rd.words.length <= 5, 'hzDemoLossBet (' + l + ') round ' + i + ': 4 or 5 candidate words');
        ok(Number.isInteger(rd.answer) && rd.answer >= 0 && rd.answer < rd.words.length, 'hzDemoLossBet (' + l + ') round ' + i + ': the answer must be one of the words');
        ok(new Set(rd.words).size === rd.words.length, 'hzDemoLossBet (' + l + ') round ' + i + ': candidate words must be different');
      });
      ok(B && B.rounds.length === data.ui.pt.hzDemoLossBet.rounds.length && B.rounds.every((rd, i) => rd.answer === data.ui.pt.hzDemoLossBet.rounds[i].answer && rd.words.length === data.ui.pt.hzDemoLossBet.rounds[i].words.length), 'hzDemoLossBet (' + l + '): same rounds as in pt');
      ok(Array.isArray(ui.hzLossBands) && ui.hzLossBands.length === B.bands.length + 1, 'hzLossBands (' + l + '): one name per band');
      ok(/\binfinit/i.test(ui.hzLossNote) && /4[.,]61/.test(ui.hzLossNote), 'hzLossNote (' + l + ') must say the loss with 0 chips would be infinite and give the 1-chip value');
      // the descent data: the four rates must really behave as their names say, on the real path
      const W = ui.hzDemoDescent;
      ok(W && W.illustrative === true && W.points.length >= 2 && W.rates.length === 4, 'hzDemoDescent (' + l + '): illustrative, a few points, four rates');
      if (!W) return;
      const P = W.points, b = M.best(P);
      ok(b > W.min && b < W.max && W.start > W.min && W.start < W.max, 'hzDemoDescent (' + l + '): the start and the bottom must be inside the drawing');
      ok(M.lossAt(b, P) < M.lossAt(W.start, P) / 10, 'hzDemoDescent (' + l + '): the start must be well above the bottom of the valley');
      const at = (r, n) => M.describe(M.run(W.start, W.rates[r].r, n, P), P);
      ok(at(0, 5) === 'slow' && Math.abs(M.run(W.start, W.rates[0].r, 10, P)[10] - b) > 0.2, 'hzDemoDescent (' + l + '): the small rate must still be far from the bottom after 10 steps');
      ok(at(1, 1) === 'descending' && at(1, 4) === 'arrived', 'hzDemoDescent (' + l + '): the good rate must reach the bottom in a few steps');
      ok(at(2, 1) === 'oscillate' && at(2, 2) === 'oscillate', 'hzDemoDescent (' + l + '): the large rate must jump over the bottom and swing');
      const big = M.run(W.start, W.rates[3].r, 6, P);
      ok(at(3, 3) === 'diverge' && M.lossAt(big[6], P) > M.lossAt(W.start, P) * 5, 'hzDemoDescent (' + l + '): the too-large rate must make the loss shoot up');
      ok(M.lossAt(M.run(W.start, W.rates[1].r, 1, P)[1], P) < M.lossAt(W.start, P), 'hzDemoDescent (' + l + '): a step at the good rate must lower the loss');
      ok(JSON.stringify(W.points) === JSON.stringify(data.ui.pt.hzDemoDescent.points) && W.rates.every((rt, i) => rt.r === data.ui.pt.hzDemoDescent.rates[i].r), 'hzDemoDescent (' + l + '): same numbers as in pt');
      ok(/^(Experimente|Try it):/.test(ui.hzLabLossTitle) && /^(Experimente|Try it):/.test(ui.hzLabWdTitle), 'lab titles (' + l + ') must start with "Experimente:" / "Try it:"');
    });
  }
};
