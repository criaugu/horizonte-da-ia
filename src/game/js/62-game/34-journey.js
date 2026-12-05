/* Game controller: the journey goes in order, one step at a time, never skipping. */
(function (G) {
  var $ = HZ.dom.$;
  // ---------- the journey goes in order: one step at a time, never skipping ----------
  G.lastCurrent = null;
  G.lastWorld = null;
  G.elementById = function elementById(id) { return (G.world().elements || []).filter(function (e) { return e.id === id; })[0]; };
  G.extrasOf = function extrasOf(w) { return (w.elements || []).filter(function (e) { return e.type === 'element' && !G.allowed(e.level); }); };
  // the step that has to be done before e (null when e is open)
  G.blockedBy = function blockedBy(e) {
    var w = G.world(), route = G.routeOf(w);
    if (w.kind === 'hub') {
      var sign = route.filter(function (x) { return x.type === 'sign'; })[0];
      // the horizon waits for every world; a portal waits for the sign
      if (e.type === 'horizon') return route.filter(function (x) { return x.type === 'portal' && !G.progress.done[x.to]; })[0] || null;
      return e.type === 'portal' && sign && !G.progress.read[sign.id] ? sign : null;
    }
    var i = route.indexOf(e);
    if (i < 0 && w.layout === 'side') return null; // a door beside the path: the gates before it already keep the order
    if (i < 0) return route.filter(function (x) { return !G.stepDone(x); })[0] || null; // extras open at the end
    for (var k = 0; k < i; k++) if (!G.stepDone(route[k])) return route[k];
    return null;
  };
  G.currentStep = function currentStep() {
    var w = G.world();
    return G.routeOf(w).filter(function (e) { return !G.stepDone(e) && !G.blockedBy(e) && !(e.type === 'portal' && G.portalState(e.to) !== 'open'); })[0] || null;
  };
  G.routeState = function routeState() {
    var w = G.world(), r = { order: {}, done: {}, locked: {}, current: null };
    var cur = G.currentStep();
    r.current = cur ? cur.id : null;
    if (w.kind === 'hub') {
      // on the village road, the gate after the sign rises once it is read, and the gate after a portal once its world is done
      (w.elements || []).forEach(function (e) {
        if ((e.type === 'sign' || e.type === 'horizon') && G.progress.read[e.id]) r.done[e.id] = true;
        if (e.type === 'horizon' && !G.progress.read[e.id] && G.blockedBy(e)) r.locked[e.id] = true;
        if (e.type !== 'portal') return;
        if (G.progress.done[e.to]) r.done[e.id] = true;
        else if (G.blockedBy(e) || G.portalState(e.to) === 'locked') r.locked[e.id] = true;
      });
      return r;
    }
    G.routeOf(w).forEach(function (e, i) { r.order[e.id] = i + 1; if (G.stepDone(e)) r.done[e.id] = true; else if (G.blockedBy(e)) r.locked[e.id] = true; });
    G.extrasOf(w).forEach(function (e) { if (G.blockedBy(e)) r.locked[e.id] = true; });
    return r;
  };
  G.countElements = function countElements() {
    var total = 0, found = 0;
    Object.keys(G.WORLDS).forEach(function (id) {
      (G.WORLDS[id].elements || []).forEach(function (e) { if (e.type === 'element') { total++; if (G.progress.found[e.id]) found++; } });
    });
    return { total: total, found: found };
  };
  G.renderHud = function renderHud() {
    var w = G.world();
    $('hg-world-name').textContent = G.tx(w).name;
    $('hg-mission').textContent = w.kind === 'hub' && G.journeyDone() ? HZ.t('hgJourneyDone')
      : G.progress.done[w.id] ? HZ.t('hgMissionDone') + ' · ' + (G.tx(w).complete || '') : G.tx(w).mission;
    $('hg-arch-label').textContent = HZ.t('hgArchitecture') + ' · ' + HZ.t('hgArchCount', { n: G.progress.pieces.length, m: G.PIECES.length });
    var c = G.countElements();
    $('hg-enc-label').textContent = HZ.t('hgEncyclopedia') + ' · ' + HZ.t('hgEncCount', { n: c.found, m: c.total });
    var inBag = Object.keys(G.progress.bag).length;
    $('hg-bag-label').textContent = HZ.t('hgBagBtn', { n: inBag });
    $('hg-bag-count').textContent = String(inBag);
    $('hg-bag-btn').title = HZ.t('hgBagBtn', { n: inBag }) + ' (M)';
    G.nearText(HZ.engine.near());
  };


})(HZ.gc || (HZ.gc = {}));
