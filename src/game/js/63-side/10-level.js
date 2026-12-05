/* Side-scrolling level: the level, from the element order (stations, gates, doors, portals), movement and the camera. */
(function (G) {
  // ---------- the level, from the element order ----------
  function build() {
    var hub = G.world.kind === 'hub';
    G.items = hub ? [] : [{ kind: 'back', x: 1 }];
    var x = 6;
    var order = function (e) { var st = (G.world.worlds || []).filter(function (w) { return w.id === e.to; })[0]; return st ? st.order : 99; };
    var els = (G.world.elements || []).filter(function (e) { return e.type !== 'portal' && e.type !== 'horizon'; })
      .concat((G.world.elements || []).filter(function (e) { return e.type === 'portal'; }).sort(function (a, b) { return order(a) - order(b); }))
      .concat((G.world.elements || []).filter(function (e) { return e.type === 'horizon'; })); // the ending, past the last world
    els.forEach(function (e) {
      if (G.isStation(e)) { G.items.push({ kind: 'station', el: e, x: x }); G.items.push({ kind: 'gate', of: e.id, x: x + 2 }); x += hub ? 5 : 7; }
      else { G.items.push({ kind: 'door', el: e, x: x }); x += 4; }
    });
    if (!hub) G.items.push({ kind: 'end', x: x + 1 });
    G.length = x + 4;
  }
  G.load = function load(def, spawn) {
    G.world = def;
    build();
    // spawn: an element id (arrive beside it, e.g. the portal you came back from), [x], or the start of the road
    var at = typeof spawn === 'string' ? G.items.filter(function (it) { return it.el && it.el.id === spawn; })[0] : null;
    G.player.x = G.player.fromX = at ? at.x : spawn && typeof spawn[0] === 'number' ? spawn[0] : 3;
    G.player.t = 1; G.player.dir = 'right';
    G.near = null; G.particles = []; G.gateOpened = {};
    G.wipeStart = HZ.motionOn() ? G.now() : 0;
    G.resize();
    updateNear();
    G.invalidate();
  };
  G.unload = function unload() { G.world = null; if (G.raf) { cancelAnimationFrame(G.raf); G.raf = 0; } };
  G.resize = function resize() {
    if (!G.cv || !G.world) return;
    var box = G.cv.parentNode.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    // fit the height, but always show at least 11 blocks of path across (a phone held upright)
    G.scale = Math.max(2, Math.min(5, Math.floor(box.height / (G.ROWS * G.T)), Math.floor(box.width / (11 * G.T))));
    G.cv.width = Math.floor(box.width * dpr); G.cv.height = Math.floor(box.height * dpr);
    G.cv.style.width = box.width + 'px'; G.cv.style.height = box.height + 'px';
    G.invalidate();
  };
  // a closed gate stops you; you can never walk past a step you have not done
  function walkable(x) {
    if (x < 1 || x > G.length - 2) return false;
    for (var i = 0; i < G.items.length; i++) { var it = G.items[i]; if (it.kind === 'gate' && !G.route.done[it.of] && x >= it.x) return false; }
    return true;
  }
  G.moving = function moving() { return G.player.t < 1; };
  G.tryMove = function tryMove(dir) {
    if (!G.world || G.moving()) return false;
    if (dir === 'up') { G.interact(); return false; } // like entering a pipe: up interacts
    if (dir === 'down') return false;
    G.player.dir = dir;
    var nx = G.player.x + (dir === 'right' ? 1 : -1);
    if (!walkable(nx)) { G.invalidate(); return false; }
    G.lastStep = G.now();
    G.player.fromX = G.player.x; G.player.x = nx; G.player.step++;
    G.player.t = HZ.motionOn() ? 0 : 1;
    if (G.player.t >= 1) G.arrive();
    G.invalidate();
    return true;
  };
  G.arrive = function arrive() {
    updateNear();
    HZ.emit('game:step', { x: G.player.x, n: G.player.step });
    var it = itemAt(G.player.x);
    if (it && (it.kind === 'back' || it.kind === 'end')) HZ.emit('game:exit', { to: 'vila', spawn: null, from: G.world.id, end: it.kind === 'end' });
  };
  function itemAt(x) { for (var i = 0; i < G.items.length; i++) if (G.items[i].x === x && G.items[i].kind !== 'gate') return G.items[i]; return null; }
  function updateNear() {
    var it = itemAt(G.player.x), n = it && it.el ? it.el : null;
    if (n !== G.near) { G.near = n; HZ.emit('game:near', G.near); }
  }
  G.interact = function interact() { if (G.near) HZ.emit('game:interact', G.near); };
  // jump to an element (list mode, Continue), never past a closed gate
  G.goTo = function goTo(el) {
    for (var i = 0; i < G.items.length; i++) if (G.items[i].el === el && walkable(G.items[i].x)) {
      G.player.x = G.player.fromX = G.items[i].x; G.player.t = 1;
      updateNear(); G.invalidate();
      return true;
    }
    return false;
  };


})(HZ.side || (HZ.side = {}));
