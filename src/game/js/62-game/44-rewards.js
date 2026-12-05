/* Game controller: winning a piece, and the ending (you, complete, beside the newborn version 2). */
(function (G) {
  var $ = HZ.dom.$;
  // ---------- winning a piece ----------
  // won while a window is open (often by moving a lab), the piece is announced in the window and the
  // reward waits for "Continue" or for the window to close, so the visitor first sees what they just did
  G.pendingReward = null;
  // a world name inside a sentence: "A feira dos modelos" → "a feira dos modelos"
  function midName(w) { return G.tx(w).name.replace(/^(A|O|As|Os|The) /, function (m) { return m.toLowerCase(); }); }
  G.pieceReadyText = function pieceReadyText() {
    var w = G.WORLDS[G.pendingReward];
    if (!w) return '';
    return w.piece ? HZ.t('hgPieceReady', { piece: HZ.t('hgPiece_' + w.piece) }) : HZ.t('hgStopReady', { world: midName(w) });
  };
  G.checkWorld = function checkWorld() {
    var w = G.world();
    if (!w || w.kind !== 'world' || G.progress.done[w.id]) return;
    var mains = (w.elements || []).filter(function (e) { return e.type === 'element' && e.main; });
    if (!mains.every(G.elementDone)) return;
    G.progress.done[w.id] = true;
    if (w.piece && G.progress.pieces.indexOf(w.piece) === -1) G.progress.pieces.push(w.piece);
    G.refreshEngineState();
    G.renderHud();
    HZ.emit('cue', 'piece');
    HZ.engine.burstPlayer();
    if (G.openEl) {
      G.pendingReward = w.id;
      var note = $('hg-dialog-note');
      if (note) { note.textContent = G.pieceReadyText(); note.hidden = false; }
      return;
    }
    G.pendingReward = w.id;
    G.showReward();
  };
  G.showReward = function showReward() {
    var w = G.WORLDS[G.pendingReward];
    G.pendingReward = null;
    if (!w) return;
    var piece = w.piece ? HZ.t('hgPiece_' + w.piece) : null; // the fair closes a chapter without a piece
    $('hg-reward-chapter').textContent = G.tx(w).chapter || '';
    $('hg-reward-title').textContent = piece ? HZ.t('hgPieceGained', { piece: piece }) : HZ.t('hgStopDone', { world: midName(w) });
    G.paragraphs($('hg-reward-text'), [].concat(G.tx(w).outro || G.tx(w).complete || [], piece ? HZ.t('hgArchIntro') : []));
    // the optional world challenge: the check question of each stop of the world, "think, then look"
    var ch = $('hg-reward-challenge');
    ch.hidden = !G.challengeQuestions(w).length;
    ch.setAttribute('data-world', w.id);
    G.drawInto($('hg-reward-char'), G.art().character(G.profile.character, 'down', 0, G.progress.pieces.length));
    HZ.dom.announce(piece ? HZ.t('hgPieceGained', { piece: piece }) : HZ.t('hgStopDone', { world: midName(w) }));
    setTimeout(function () { G.openModal('hg-reward'); }, 250);
  };

  // ---------- the ending: you, complete, beside the newborn version 2 (proposal v4 §4) ----------
  G.journeyDone = function journeyDone() {
    return (G.hub().elements || []).some(function (e) { return e.type === 'horizon' && G.progress.read[e.id]; });
  };
  G.showFinale = function showFinale(e) {
    var t = G.tx(e);
    $('hg-finale-chapter').textContent = t.chapter || '';
    $('hg-finale-title').textContent = t.name;
    G.paragraphs($('hg-finale-text'), t.story);
    G.drawInto($('hg-finale-you'), G.art().character(G.profile.character, 'down', 0, G.progress.pieces.length));
    G.drawInto($('hg-finale-v2'), G.art().character(G.profile.character, 'down', 0, 0));
    HZ.emit('cue', 'piece');
    HZ.engine.burstPlayer();
    HZ.dom.announce(t.name);
    setTimeout(function () { G.openModal('hg-finale'); }, HZ.motionOn() ? 250 : 0);
  };


})(HZ.gc || (HZ.gc = {}));
