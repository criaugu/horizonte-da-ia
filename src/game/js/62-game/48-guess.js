/* Game controller: the guess before a lab (predict, observe, explain). Above the lab, an optional question
   "what do you think will happen if...?" with 2 or 3 guesses (data/palpites/<world>.json). After the visitor
   moves the lab, the window shows their guess next to what the lab showed. There is no right or wrong and
   nothing is counted: the point is the surprise, which is where the mechanism sticks. */
(function (G) {
  var $ = HZ.dom.$, el = HZ.dom.el;
  function picked(e) { var g = (G.progress.guess || {})[e.id]; return typeof g === 'number' ? g : null; }
  G.guessBox = function guessBox(e) {
    if (!e.guess || !e.lab) return null;
    var g = G.tx(e.guess), name = 'hg-guess-' + e.id, cur = picked(e);
    if (!g.question || !g.options) return null;
    var box = el('fieldset', { class: 'hg-guess' }, [
      el('legend', { class: 'hz-label', text: HZ.t('hgGuessLegend') }),
      el('p', { class: 'hg-guess-q', text: g.question })
    ].concat(g.options.map(function (o, i) {
      var input = el('input', { type: 'radio', name: name, value: String(i) });
      if (cur === i) input.checked = true;
      input.addEventListener('change', function () {
        (G.progress.guess = G.progress.guess || {})[e.id] = i;
        G.guessReveal(e);
      });
      return el('label', { class: 'hz-check hg-guess-opt' }, [input, ' ', el('span', { text: o })]);
    }), [el('div', { id: 'hg-guess-out', class: 'hg-guess-out', 'aria-live': 'polite' })]));
    setTimeout(function () { G.guessReveal(e); }, 0);
    return box;
  };
  // after the lab was moved (or when a guess is made after that), the guess meets what the lab showed
  G.guessReveal = function guessReveal(e) {
    var out = $('hg-guess-out');
    if (!out || !e.guess || !G.openEl || G.openEl.id !== e.id) return;
    var g = G.tx(e.guess), cur = picked(e), tried = !!G.progress.tried[e.id];
    HZ.dom.clear(out);
    if (!tried) { if (cur !== null) out.appendChild(el('p', { class: 'hz-note', text: HZ.t('hgGuessThenMove') })); return; }
    if (cur !== null) out.appendChild(el('p', null, [el('strong', { text: HZ.t('hgGuessYours') + ' ' }), g.options[cur]]));
    out.appendChild(el('p', null, [el('strong', { text: HZ.t('hgGuessReveal') + ' ' }), g.reveal]));
  };
})(HZ.gc || (HZ.gc = {}));
