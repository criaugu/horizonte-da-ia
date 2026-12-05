/* Game controller: the home screen (profile → suggested trail), the worlds, the element window
   ("as if it were" → "what it really is" → "where the comparison stops", the lab, the encyclopedia
   entry), the architecture you put together piece by piece, the list mode, keyboard, touch and focus.
   Nothing is stored: profile and progress live only while the page is open (proposta-perfil-inicial.md).
   All text comes from data/ui, data/worlds and data/stops.

   The controller is split into the files of this folder (62-game/), which share one namespace, HZ.gc: only what more than one file uses lives there; the rest stays private to its file. The public interface is assembled in 90-boot.js. */
(function (G) {
  G.PIECES = ['data', 'tokenizer', 'embeddings', 'attention', 'mlp', 'weights', 'assistant', 'published', 'certificate', 'tools'];
  G.LAB_EVENTS = { sieve: 'lab:sieve', tokenGate: 'lab:tokenGate', compareLanguages: 'lab:compare', inferenceLine: 'lab:inference', trainingForge: 'lab:words', semanticField: 'lab:meaning', transformerTower: 'lab:attention', agentBridge: 'lab:rag', positionShuffle: 'lab:position', causalMask: 'lab:mask',
    neuronUnit: 'lab:neuronUnit', layerNorm: 'lab:layerNorm', lossBet: 'lab:lossBet', weightDescent: 'lab:weightDescent', preferenceJudge: 'lab:preferenceJudge',
    contextDesk: 'lab:contextDesk', inboxGuard: 'lab:inboxGuard', calibration: 'lab:calibration', agentLoop: 'lab:agentLoop',
    rulesVsExamples: 'lab:rulesVsExamples' };
  var TRAIL_LEVELS = { start: ['E'], complete: ['E', 'P'], deep: ['E', 'P', 'D'] };
  G.WORLDS = {};
  G.profile = null;
  G.worldId = null;
  G.openEl = null;
  G.labCleanup = null;
  G.labMountedAt = 0;
  G.deepOpen = false;
  G.progress = { found: {}, tried: {}, done: {}, read: {}, pieces: [], visited: {}, bag: {} };

  // ---------- helpers ----------
  G.tx = function tx(o) { return HZ.tx(o); };
  G.world = function world() { return G.WORLDS[G.worldId]; };
  G.hub = function hub() { return G.WORLDS.vila; };
  G.allowed = function allowed(level) { return (TRAIL_LEVELS[G.profile ? G.profile.trail : 'complete'] || TRAIL_LEVELS.complete).indexOf(level) !== -1; };
  G.worldName = function worldName(id) {
    if (G.WORLDS[id]) return G.tx(G.WORLDS[id]).name;
    var stub = (G.hub().worlds || []).filter(function (w) { return w.id === id; })[0];
    return stub ? G.tx(stub).name : id;
  };
  // linear the first time: a built world opens once every built world before it is done
  G.portalState = function portalState(id) {
    if (!G.WORLDS[id]) return 'building';
    var stubs = (G.hub().worlds || []).slice().sort(function (a, b) { return a.order - b.order; });
    for (var i = 0; i < stubs.length && stubs[i].id !== id; i++) if (G.WORLDS[stubs[i].id] && !G.progress.done[stubs[i].id]) return 'locked';
    return 'open';
  };
  G.elementDone = function elementDone(e) { return !!G.progress.found[e.id] && (!e.lab || !!G.progress.tried[e.id]); };
  G.levelLabel = function levelLabel(l) { return HZ.t('hgLevel' + l); };
  G.voiceLine = function voiceLine(key, vars) {
    var name = G.profile && G.profile.name;
    return name ? HZ.t(key, Object.assign({ name: name }, vars)) : HZ.t(key + 'Anon', vars);
  };
  G.elementName = function elementName(e) { return G.tx(e).name; };


})(HZ.gc || (HZ.gc = {}));
