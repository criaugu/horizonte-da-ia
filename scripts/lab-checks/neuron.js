// World 5 labs: the neuron (neuronUnit) and normalization (layerNorm). Mechanism in src/core/js/39-neuron.js.
module.exports = {
  files: ['core/js/39-neuron.js'],
  run(HZ, data, ok, LANGS) {
    const N = HZ && HZ.neuron;
    ok(!!N, 'neuron: HZ.neuron must load without a DOM');
    if (!N) return;
    const near = (a, b, e) => Math.abs(a - b) < (e || 1e-6);

    // ---------- the unit ----------
    const D = data.ui.pt.hzDemoNeuron;
    ok(D && D.illustrative === true, 'neuron: hzDemoNeuron must be marked illustrative');
    if (D) {
      const a = N.unit(D.inputs, D.weights, D.bias, 'relu');
      // the worked example of the stop pesos-camadas: 0.4 − 0.3 − 1.0 + 0.1 = −0.8, ReLU → 0
      ok(near(a.sum, -0.8) && a.out === 0, 'neuron: the example sum must be −0.8 and the ReLU output 0 (got ' + a.sum + ', ' + a.out + ')');
      const w = D.weights.slice(); w[D.try.i - 1] = D.try.to;
      const b = N.unit(D.inputs, w, D.bias, 'relu');
      ok(near(b.sum, 1.2) && near(b.out, 1.2), 'neuron: changing only the suggested weight must give sum and output 1.2 (got ' + b.sum + ')');
      ok(a.out !== b.out, 'neuron: same input, one weight changed → the output changes');
      const c = N.unit(D.inputs, D.weights, D.bias + 0.5, 'relu');
      ok(near(c.sum - a.sum, 0.5), 'neuron: the bias adds to the sum one for one');
      ok(D.weights.every(x => x >= D.min && x <= D.max) && D.bias >= D.min && D.bias <= D.max && D.min < 0, 'neuron: the example numbers must fit the controls, and weights may be negative');
      const g = N.unit(D.inputs, D.weights, D.bias, 'gelu');
      ok(near(g.sum, a.sum) && g.out < 0 && g.out > -0.2, 'neuron: the smooth curve changes the output, not the sum (GELU(−0.8) ≈ −0.17, got ' + g.out + ')');
    }
    ok(N.relu(-3) === 0 && N.relu(2.5) === 2.5, 'neuron: ReLU turns negatives into zero and keeps positives');
    ok(near(N.gelu(1), 0.841345, 1e-5) && near(N.gelu(-1), -0.158655, 1e-5) && N.gelu(0) === 0, 'neuron: GELU(1) ≈ 0.8413, GELU(−1) ≈ −0.1587');
    ok(near(N.erf(0.5), 0.5204999, 1e-6), 'neuron: erf approximation');

    // ---------- normalization ----------
    const L = data.ui.pt.hzDemoLayerNorm;
    ok(L && L.illustrative === true && L.scales[0] === 1 && L.vector.length === 4, 'normalization: hzDemoLayerNorm must be illustrative, start at ×1 and have 4 numbers');
    if (L) {
      const base = N.layerNorm(L.vector), rms = N.rmsNorm(L.vector);
      ok(near(N.mean(base.out), 0) && near(N.variance(base.out), 1, 1e-4), 'normalization: LayerNorm output must have mean 0 and variance 1');
      ok(N.same(rms.out.map(x => N.round(x, 2)), [1.2, 1.6, 0, 0]), 'normalization: RMSNorm of [3, 4, 0, 0] must give [1.2, 1.6, 0, 0] as in the stop mlp-normalizacao');
      L.scales.forEach(k => {
        const s = N.scale(L.vector, k);
        ok(N.same(N.layerNorm(s).out, base.out, 1e-4) && N.same(N.rmsNorm(s).out, rms.out, 1e-4), 'normalization: multiplying the input by ' + k + ' must leave both outputs unchanged');
        ok(k === 1 || !N.same(s, L.vector), 'normalization: the input must change at ×' + k);
        ok(N.same(N.layerNorm(s).out.map(x => N.round(x, 2)), base.out.map(x => N.round(x, 2))), 'normalization: displayed LayerNorm output must be identical at ×' + k);
      });
      // LayerNorm subtracts the mean, so it does not keep the direction; RMSNorm does (before the gain)
      const cos = (u, v) => u.reduce((t, x, i) => t + x * v[i], 0) / Math.sqrt(u.reduce((t, x) => t + x * x, 0) * v.reduce((t, x) => t + x * x, 0));
      ok(near(cos(rms.out, L.vector), 1) && cos(base.out, L.vector) < 0.99, 'normalization: RMSNorm keeps the direction, LayerNorm does not');
    }

    // ---------- the same shape in every language ----------
    const keys = Object.keys(data.ui.pt).filter(k => /^hz(Neu|Ln|LabNeu|LabLn|BadgeNeu|BadgeLn|DemoNeuron|DemoLayerNorm)/.test(k));
    ok(keys.length > 40, 'neuron: lab texts missing (' + keys.length + ')');
    LANGS.forEach(l => keys.forEach(k => {
      const p = data.ui.pt[k], v = data.ui[l][k];
      ok(v !== undefined && typeof v === typeof p && Array.isArray(v) === Array.isArray(p), 'neuron: key ' + k + ' missing or of another type in ' + l);
      if (Array.isArray(p)) ok(v.length === p.length && v.every((x, i) => JSON.stringify(Object.keys(x)) === JSON.stringify(Object.keys(p[i])) && x.id === p[i].id), 'neuron: ' + k + ' must have the same items in ' + l);
      if (typeof p === 'string') {
        const vars = s => (s.match(/\{\{\w+\}\}/g) || []).sort().join();
        ok(vars(p) === vars(v), 'neuron: key ' + k + ' must use the same {{placeholders}} in ' + l);
      }
    }));
    ['hzDemoNeuron', 'hzDemoLayerNorm'].forEach(k => LANGS.forEach(l => ok(JSON.stringify(data.ui[l][k]) === JSON.stringify(data.ui.pt[k]), 'neuron: ' + k + ' numbers must be the same in ' + l)));
    ok(data.ui.pt.hzNeuActs.map(a => a.id).every(id => N.kinds.includes(id)), 'neuron: every activation in hzNeuActs must exist in HZ.neuron');
    ok(/^Experimente:/.test(data.ui.pt.hzLabNeuTitle) && /^Try it:/.test(data.ui.en.hzLabNeuTitle) && /^Experimente:/.test(data.ui.pt.hzLabLnTitle) && /^Try it:/.test(data.ui.en.hzLabLnTitle), 'neuron: titles start with "Experimente:" / "Try it:"');
  }
};
