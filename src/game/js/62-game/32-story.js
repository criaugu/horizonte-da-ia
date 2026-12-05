/* Game controller: the story, each chapter opens with a short narrative the first time. */
(function (G) {
  var $ = HZ.dom.$, el = HZ.dom.el;
  // ---------- the story: each chapter opens with a short narrative the first time ----------
  G.paragraphs = function paragraphs(box, list) {
    HZ.dom.clear(box);
    (Array.isArray(list) ? list : [list]).filter(Boolean).forEach(function (p) { box.appendChild(el('p', { text: p })); });
  };
  G.tellStory = function tellStory(w) {
    if (G.worldId !== w.id) return;
    var t = G.tx(w);
    $('hg-story-chapter').textContent = t.chapter || '';
    $('hg-story-title').textContent = t.name;
    G.paragraphs($('hg-story-text'), t.intro);
    G.drawInto($('hg-story-char'), G.art().character(G.profile.character, 'down', 0, G.progress.pieces.length));
    G.openModal('hg-story');
  };
  G.refreshEngineState = function refreshEngineState() {
    var w = G.world(), states = {}, dimmed = {}, labels = {};
    (w.elements || []).forEach(function (e) {
      if (e.type === 'portal') {
        states[e.id] = G.portalState(e.to);
        var stub = (G.hub().worlds || []).filter(function (x) { return x.id === e.to; })[0];
        if (stub) labels[e.id] = stub.order;
      }
      if (e.type === 'element' && !G.allowed(e.level)) dimmed[e.id] = true;
    });
    HZ.engine.setStates(states);
    HZ.engine.setDimmed(dimmed);
    HZ.engine.setLabels(labels);
    HZ.engine.setPieces(G.progress.pieces.length);
    var r = G.routeState();
    HZ.engine.setRoute(r);
    // a new current step means the previous one was just finished: celebrate the unlock (also in text)
    if (G.lastCurrent && r.current && r.current !== G.lastCurrent && G.lastWorld === G.worldId) {
      var nx = G.elementById(r.current);
      HZ.emit('cue', 'unlock');
      HZ.engine.burstAt(r.current, false);
      HZ.dom.announce(HZ.t('hgStepUnlocked', { name: nx.type === 'portal' ? G.worldName(nx.to) : G.elementName(nx) }));
    }
    G.lastCurrent = r.current; G.lastWorld = G.worldId;
  };


})(HZ.gc || (HZ.gc = {}));
