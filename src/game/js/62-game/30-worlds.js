/* Game controller: entering and leaving worlds. */
(function (G) {
  var $ = HZ.dom.$;
  // ---------- worlds ----------
  G.enterWorld = function enterWorld(id, spawn) {
    setTimeout(G.barArrive, 0);
    if (!G.WORLDS[id]) return;
    G.closeElement();
    G.worldId = id;
    var w = G.world();
    HZ.engine.load(w, spawn);
    G.refreshEngineState();
    G.lastStepId = null;
    $('hg-step-note').textContent = '';
    G.renderHud();
    G.renderAround();
    G.renderContinue();
    HZ.emit('ambience', w.sound);
    HZ.dom.announce(HZ.t('hgEnterWorld', { world: G.tx(w).name, mission: G.tx(w).mission }));
    if (!G.progress.visited[id]) { G.progress.visited[id] = true; setTimeout(function () { G.tellStory(w); }, HZ.motionOn() ? 450 : 0); }
    else setTimeout(function () { $('hg-stage').focus(); }, 0);
  };
  // coming back from a world lands you beside its portal in the village
  G.villageSpawn = function villageSpawn(fromId) {
    var portal = (G.hub().elements || []).filter(function (e) { return e.type === 'portal' && e.to === fromId; })[0];
    if (!portal) return null;
    return G.hub().layout === 'side' ? portal.id : [portal.x, portal.y + 1];
  };


})(HZ.gc || (HZ.gc = {}));
