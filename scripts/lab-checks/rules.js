// "Rules or examples?" (rulesVsExamples, the model fair): hand-written rules against a word-counting
// Naive Bayes, on the same invented test messages (src/core/js/47-rules.js; texts in data/ui/labs/rules.*.json)
module.exports = {
  files: ['core/js/47-rules.js'],
  run(HZ, data, ok, LANGS) {
    const R = HZ.rules;
    ok(R && typeof R.applyRules === 'function' && typeof R.train === 'function' && typeof R.classify === 'function', 'rules: HZ.rules.applyRules, .train and .classify must exist');
    if (!R) return;

    // hand-made numbers
    ok(R.matches('Paguei no Pix', ['pix']).length === 1 && R.matches('arte em pixel', ['pix']).length === 0, 'rules: a word term must match whole words only');
    ok(R.matches('Você ganhou um PRÊMIO', ['premio']).length === 1, 'rules: matching ignores case and accents');
    ok(R.matches('veja https://a.example/x', ['https://']).length === 1, 'rules: a link term matches inside the text');
    const m = R.train([{ scam: true, text: 'ganhe premio' }, { scam: false, text: 'oi premio' }], []);
    // vocab = ganhe, premio, oi (3); each class has 2 words
    ok(Math.abs(R.pWord(m, 'scam', 'ganhe') - 2 / 5) < 1e-12 && Math.abs(R.pWord(m, 'normal', 'ganhe') - 1 / 5) < 1e-12, 'rules: add-one smoothing of word frequencies');
    ok(Math.abs(R.classify(m, 'ganhe').p - 2 / 3) < 1e-12, 'rules: P(scam | "ganhe") with equal priors must be 2/3');
    ok(Math.abs(R.classify(m, 'premio').p - 0.5) < 1e-12 && R.classify(m, 'nada visto').known === 0, 'rules: a word seen equally in both, or unknown words, leave the prior');
    const empty = R.train([], []);
    ok(R.classify(empty, 'qualquer coisa').p === 0.5 && !R.classify(empty, 'x').flagged, 'rules: with no examples the chance is 50% and nothing is flagged');

    LANGS.forEach(l => {
      const ui = data.ui[l], D = ui.hzDemoRules;
      ok(/^(Experimente|Try it):/.test(ui.hzRulesTitle || ''), 'rules (' + l + '): title must start with "Experimente:" / "Try it:"');
      ok(D && D.illustrative === true && Array.isArray(D.rules) && Array.isArray(D.test) && Array.isArray(D.train), 'rules (' + l + '): hzDemoRules needs rules, test, train and "illustrative": true');
      if (!D) return;
      const ids = D.test.map(x => x.id).concat(D.train.map(x => x.id));
      ok(new Set(ids).size === ids.length, 'rules (' + l + '): message ids must be unique');
      ok(D.test.length >= 10 && D.test.length <= 14 && D.test.filter(x => x.scam).length === D.test.length / 2, 'rules (' + l + '): about 12 test messages, half of them scams');
      ok(D.train.filter(x => x.scam).length >= 3 && D.train.filter(x => !x.scam).length >= 3, 'rules (' + l + '): training needs both kinds of example');
      const texts = D.test.concat(D.train).map(x => x.text);
      texts.forEach(t => (t.match(/https?:\/\/[^\s/]+/g) || []).forEach(u => ok(/\.(example|invalid)$/.test(u), 'rules (' + l + '): use reserved, fictional domains (.example, .invalid): ' + u)));
      ok(!texts.some(t => /\d{3}\.\d{3}\.\d{3}-\d{2}|@[a-z0-9-]+\.(com|br)\b/i.test(t)), 'rules (' + l + '): no personal data in the messages');

      // rules: every rule reaches the test; with all on, there are false alarms and scams no rule sees
      const allOn = {}; D.rules.forEach(r => { allOn[r.id] = true; });
      D.rules.forEach(r => { const reach = R.ruleReach(D.test, r); ok(reach.scam + reach.normal > 0, 'rules (' + l + '): rule "' + r.id + '" must match at least one test message'); });
      const on = {}; D.rules.forEach(r => { on[r.id] = !!r.on; });
      const rr = R.applyRules(D.test, D.rules, allOn), sr = R.score(D.test, rr);
      ok(sr.missed.length >= 2, 'rules (' + l + '): at least two scams carry no obvious word and pass every rule');
      ok(sr.falseAlarms >= 2, 'rules (' + l + '): at least two normal messages trip a rule (Pix, prize...)');
      ok(rr.every(r => r.flagged === r.hits.length > 0), 'rules (' + l + '): a message is flagged exactly when a rule fired');
      const off = {}; ok(R.applyRules(D.test, D.rules, off).every(r => !r.flagged), 'rules (' + l + '): with every rule off, nothing is flagged');
      const one = Object.assign({}, on); const first = D.rules.find(r => on[r.id]);
      if (first) { one[first.id] = false; ok(R.changed(R.applyRules(D.test, D.rules, on), R.applyRules(D.test, D.rules, one)).length > 0, 'rules (' + l + '): switching off a rule that is on must change at least one message'); }

      // examples: the model catches scams no rule sees, learns a bias, and misses a new kind of scam
      const model = R.train(D.train, D.stop), mr = R.classifyAll(model, D.test), sm = R.score(D.test, mr);
      const onlyModel = D.test.filter((x, i) => x.scam && mr[i].flagged && !rr[i].flagged);
      const onlyRules = D.test.filter((x, i) => x.scam && rr[i].flagged && !mr[i].flagged);
      ok(onlyModel.length >= 2, 'rules (' + l + '): with every example, the model must catch at least two scams no rule catches');
      ok(onlyRules.length >= 1, 'rules (' + l + '): the rules must catch at least one scam the model misses (a kind it never saw)');
      ok(sm.falseAlarms >= 1, 'rules (' + l + '): the model must learn at least one bias from the examples (a false alarm)');
      ok(mr.every(r => r.p > 0 && r.p < 1 && r.flagged === r.p > 0.5), 'rules (' + l + '): chances between 0 and 1, flagged above 50%');
      const L = R.learned(model, 5);
      ok(L.scam.length === 5 && L.normal.length === 5 && L.scam.every(w => w.times > 1) && L.normal.every(w => w.times > 1), 'rules (' + l + '): the model shows five learned words for each kind');
      ok(D.train.some(e => { const use = D.train.filter(x => x !== e); return R.changed(mr, R.classifyAll(R.train(use, D.stop), D.test)).length > 0; }), 'rules (' + l + '): leaving out one example must change some decision');
      ok(JSON.stringify(R.classifyAll(R.train(D.train, D.stop), D.test)) === JSON.stringify(mr), 'rules (' + l + '): the model must be deterministic');
    });
  }
};
