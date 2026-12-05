/* Game controller: the world challenge. When a world is done, the reward offers an optional challenge: the check
   question of each stop met in the world (data/stops, "check"), one at a time, "think, then look". No score, no
   wrong answer, nothing counted: active recall closes the chapter, and the character reacts at the end. */
(function (G) {
  var $ = HZ.dom.$, el = HZ.dom.el;
  var MAX = 4, state = null;
  // the stops of the world's steps on your trail, in journey order, that have a check question
  G.challengeQuestions = function challengeQuestions(w) {
    var seen = {}, out = [];
    (w.elements || []).forEach(function (e) {
      if (e.type !== 'element' || !e.stop || seen[e.stop] || !G.allowed(e.level)) return;
      seen[e.stop] = true;
      var st = HZ.stop(e.stop), c = st && G.tx(st).check;
      if (c && c.question && c.answer) out.push(st);
    });
    return out.slice(0, MAX);
  };
  function render() {
    var body = HZ.dom.clear($('hg-challenge-body')), w = G.WORLDS[state.world], list = state.list;
    if (state.i >= list.length) {
      body.appendChild(el('canvas', { id: 'hg-challenge-char', class: 'hg-reward-char', width: '32', height: '32', 'aria-hidden': 'true' }));
      body.appendChild(el('p', { class: 'hg-challenge-done', tabindex: '-1', text: HZ.t('hgChallengeDone', { world: G.tx(w).name }) }));
      body.appendChild(el('div', { class: 'hg-actions' }, [el('button', { type: 'button', class: 'hz-btn hz-btn-primary', text: HZ.t('hgChallengeEnd'), onclick: function () { G.closeModal('hg-challenge'); } })]));
      G.drawInto($('hg-challenge-char'), G.art().character(G.profile.character, 'down', 0, G.progress.pieces.length));
      HZ.emit('cue', 'done');
      body.querySelector('.hg-challenge-done').focus();
      return;
    }
    var c = G.tx(list[state.i]).check, answer = el('div', { class: 'hg-challenge-answer', 'aria-live': 'polite' });
    var showBtn = el('button', { type: 'button', class: 'hz-btn hz-btn-primary', text: HZ.t('hgChallengeShow') });
    var nextBtn = el('button', { type: 'button', class: 'hz-btn', hidden: true, text: HZ.t(state.i + 1 < list.length ? 'hgChallengeNext' : 'hgChallengeFinish') });
    showBtn.addEventListener('click', function () {
      answer.appendChild(el('p', null, [el('strong', { text: HZ.t('hgChallengeAnswer') + ' ' }), c.answer]));
      showBtn.hidden = true; nextBtn.hidden = false; nextBtn.focus();
      HZ.emit('cue', 'toggleOn');
    });
    nextBtn.addEventListener('click', function () { state.i++; render(); });
    body.appendChild(el('p', { class: 'hz-label', text: HZ.t('hgChallengeCount', { n: state.i + 1, m: list.length }) }));
    body.appendChild(el('p', { class: 'hg-challenge-q', tabindex: '-1', text: c.question }));
    body.appendChild(answer);
    body.appendChild(el('div', { class: 'hg-actions' }, [showBtn, nextBtn]));
    body.querySelector('.hg-challenge-q').focus();
  }
  G.startChallenge = function startChallenge(worldId) {
    var w = G.WORLDS[worldId], list = w ? G.challengeQuestions(w) : [];
    if (!list.length) return;
    state = { world: worldId, list: list, i: 0 };
    $('hg-challenge-title').textContent = HZ.t('hgChallengeTitle', { world: G.tx(w).name });
    G.openModal('hg-challenge');
    render();
  };
})(HZ.gc || (HZ.gc = {}));
