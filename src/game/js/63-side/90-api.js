/* Side-scrolling level: the public interface, HZ.sideEngine (same as the map engine, so the game controller drives both the same way). */
(function (G) {
  var KEYMAP = HZ.engine.KEYMAP;
  HZ.sideEngine = {
    mount: G.mount, load: G.load, unload: G.unload, resize: G.resize, tryMove: G.tryMove, interact: G.interact, goTo: G.goTo,
    hold: function (dir) { G.held = dir === 'up' || dir === 'down' ? null : dir; G.invalidate(); },
    release: function (dir) { if (!dir || G.held === dir) G.held = null; },
    invalidate: G.invalidate, KEYMAP: KEYMAP,
    burstAt: function (id) { var it = G.items.filter(function (x) { return x.el && x.el.id === id; })[0]; if (it) G.burst(it.x, 18, false); },
    burstPlayer: function () { G.burst(G.player.x, 48, true); },
    near: function () { return G.near; },
    position: function () { return { x: G.player.x, y: 0, dir: G.player.dir }; },
    trail: function () { var c = G.route.current && G.items.filter(function (it) { return it.el && it.el.id === G.route.current; })[0]; return c && c.x !== G.player.x ? [[c.x, 0]] : []; },
    setCharacter: function (i) { G.character = i; G.invalidate(); },
    setPieces: function (k) { G.pieces = k; G.invalidate(); },
    setStates: function (st) { G.states = st || {}; G.invalidate(); }, setDimmed: function () {}, setLabels: function (l) { G.labels = l || {}; G.invalidate(); },
    setLayoutRule: function (fn) { G.isStation = fn; },
    setRoute: function (r) {
      var before = G.route.done;
      G.route = r || { order: {}, done: {}, locked: {}, current: null };
      Object.keys(G.route.done).forEach(function (id) { if (!before[id]) G.gateOpened[id] = G.now(); }); // gates rise when their step is done
      G.invalidate();
    },
    // read-only view of the level (tests)
    layout: function () { return G.items.map(function (it) { return { kind: it.kind, x: it.x, id: it.el ? it.el.id : it.of || null }; }); },
    // the 16-bit scenery alone (no level, no player) on another canvas, e.g. behind the welcome screen;
    // 32 art pixels per block; returns the y of the ground line
    backdrop: function (ctx, W, H, th, cam, t) {
      var g0 = G.g, c0 = G.camX, o0 = G.offY, w0 = G.VW, s0 = G.VS, n = G.T * 2;
      G.g = ctx; G.camX = Math.round(cam); G.VW = W; G.VS = 2;
      G.offY = Math.round(H - G.ROWS * n * 0.86);
      var gy = G.offY + G.GROUND * n;
      try { G.flatScene(W, H, th, th.sky || '#0b1020', th.skyLow || th.accent, gy, 4000, t, HZ.motionOn(), 2, n); }
      finally { G.g = g0; G.camX = c0; G.offY = o0; G.VW = w0; G.VS = s0; }
      return gy;
    }
  };
})(HZ.side || (HZ.side = {}));
