/* One stage, two engines: the village is a map seen from above (61-engine.js), each world is a
   side-scrolling level (63-side/). HZ.engine becomes a switch with the same interface, so the
   game controller never needs to know which one is on screen. Only the active engine draws. */
(function () {
  var map = HZ.engine, side = HZ.sideEngine, active = map;
  var api = {};
  ['tryMove', 'interact', 'goTo', 'hold', 'release', 'invalidate', 'burstAt', 'burstPlayer', 'near', 'position', 'trail', 'setRoute', 'setStates', 'setDimmed', 'setLabels', 'resize']
    .forEach(function (k) { api[k] = function () { return active[k] ? active[k].apply(active, arguments) : undefined; }; });
  // settings both engines keep, whichever is on screen
  api.setCharacter = function (i) { map.setCharacter(i); side.setCharacter(i); };
  api.setPieces = function (n) { map.setPieces(n); side.setPieces(n); };
  api.setLayoutRule = function (fn) { side.setLayoutRule(fn); };
  api.mount = function (c) { map.mount(c); side.mount(c); };
  api.load = function (def, spawn) {
    var next = def.layout === 'side' ? side : map;
    if (next !== active) active.unload();
    active = next;
    active.load(def, spawn);
  };
  api.layout = function () { return active === side ? 'side' : 'map'; };
  api.level = function () { return side.layout(); };
  api.KEYMAP = map.KEYMAP;
  HZ.engine = api;
})();
