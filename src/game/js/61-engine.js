/* Game engine: one world on a 2D canvas, a character walking tile by tile, collision, the element
   you are next to, and exits between worlds. It knows nothing about text or panels: it reports what
   happens through events (game:near, game:interact, game:exit, game:step) and the interface in
   the game controller (62-game/) decides what to show.

   The journey is drawn on the map: every step of the route carries its number (a check once done,
   a padlock while it waits for the previous one), the current step pulses with a bouncing arrow, and
   a trail of light runs from the character to it, around the walls. Entering a world opens with a
   circle wipe; winning a piece or unlocking a step bursts into pixels. All of it is time-based and
   switched off with reduced motion (the trail and the numbers stay, still). */
HZ.engine = (function () {
  var T = HZ.pixel.T, P = HZ.pixel;
  var cv = null, g = null, world = null, grid = [], blocked = {}, byPos = {};
  var player = { x: 0, y: 0, dir: 'down', fromX: 0, fromY: 0, t: 1, step: 0 };
  var scale = 3, cam = { x: 0, y: 0 }, held = null, dirty = true, raf = 0, last = 0, near = null;
  var STEP_MS = 150, lastStep = 0, character = 0, pieces = 0, states = {}, dimmed = {}, labels = {};
  var route = { order: {}, done: {}, locked: {}, current: null };
  var trail = [], particles = [], wipeStart = 0, WIPE_MS = 520;
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  function key(x, y) { return x + ',' + y; }
  function now() { return (window.performance && performance.now()) || Date.now(); }
  function mount(canvasEl) {
    cv = canvasEl;
    g = cv.getContext('2d');
    window.addEventListener('resize', function () { resize(); });
  }
  function load(def, spawn) {
    world = def;
    grid = def.map.map(function (row) { return row.split('').map(function (ch) { return def.legend[ch] || 'floor'; }); });
    blocked = {}; byPos = {};
    grid.forEach(function (row, y) { row.forEach(function (type, x) { if (!P.walkable(type)) blocked[key(x, y)] = true; }); });
    (def.elements || []).forEach(function (el) {
      blocked[key(el.x, el.y)] = true; byPos[key(el.x, el.y)] = el;
      if (P.isTall(el.sprite)) blocked[key(el.x, el.y - 1)] = true; // a tall sprite also covers the tile above
    });
    var s = spawn || def.spawn;
    player.x = player.fromX = s[0]; player.y = player.fromY = s[1]; player.t = 1; player.dir = 'up';
    near = null; particles = []; trail = [];
    wipeStart = HZ.motionOn() ? now() : 0;
    resize();
    updateNear();
    updateTrail();
    invalidate();
  }
  // largest whole-number scale that fits; on small screens keep scale 2 and let the camera follow
  function resize() {
    if (!cv || !world) return;
    var box = cv.parentNode.getBoundingClientRect();
    var cols = grid[0].length, rows = grid.length;
    scale = Math.max(2, Math.min(5, Math.floor(Math.min(box.width / (cols * T), box.height / (rows * T)))));
    var dpr = window.devicePixelRatio || 1;
    cv.width = Math.floor(box.width * dpr); cv.height = Math.floor(box.height * dpr);
    cv.style.width = box.width + 'px'; cv.style.height = box.height + 'px';
    invalidate();
  }
  function walkable(x, y) {
    return y >= 0 && y < grid.length && x >= 0 && x < grid[0].length && !blocked[key(x, y)];
  }
  function moving() { return player.t < 1; }
  function tryMove(dir) {
    if (!world || moving()) return false;
    player.dir = dir;
    var d = DIRS[dir], nx = player.x + d[0], ny = player.y + d[1];
    if (!walkable(nx, ny)) { updateNear(); invalidate(); return false; }
    lastStep = now();
    player.fromX = player.x; player.fromY = player.y;
    player.x = nx; player.y = ny; player.step++;
    player.t = HZ.motionOn() ? 0 : 1;
    if (player.t >= 1) arrive();
    invalidate();
    return true;
  }
  function arrive() {
    updateNear();
    updateTrail();
    HZ.emit('game:step', { x: player.x, y: player.y, n: player.step });
    var ex = (world.exits || []).filter(function (e) { return e.x === player.x && e.y === player.y; })[0];
    if (ex) HZ.emit('game:exit', ex);
  }
  // the element you are facing wins; otherwise any element right next to you
  function updateNear() {
    var d = DIRS[player.dir], facing = byPos[key(player.x + d[0], player.y + d[1])];
    var any = null;
    Object.keys(DIRS).forEach(function (k) { var e = byPos[key(player.x + DIRS[k][0], player.y + DIRS[k][1])]; if (e && !any) any = e; });
    var n = facing || any || null;
    if (n !== near) { near = n; HZ.emit('game:near', near); }
  }
  function interact() { if (near) HZ.emit('game:interact', near); }
  // put the character on a free tile next to an element, facing it (list mode and "Continue")
  function goTo(el) {
    var order = [['down', 0, 1], ['up', 0, -1], ['right', 1, 0], ['left', -1, 0]];
    for (var i = 0; i < order.length; i++) {
      var o = order[i], x = el.x + o[1], y = el.y + o[2];
      if (walkable(x, y)) {
        player.x = player.fromX = x; player.y = player.fromY = y; player.t = 1;
        player.dir = { down: 'up', up: 'down', right: 'left', left: 'right' }[o[0]];
        updateNear(); updateTrail(); invalidate();
        return true;
      }
    }
    return false;
  }

  // ---------- the trail of light to the current step (breadth-first path around the walls) ----------
  function updateTrail() {
    trail = [];
    var target = route.current && (world.elements || []).filter(function (e) { return e.id === route.current; })[0];
    if (!target) return;
    var goals = {};
    Object.keys(DIRS).forEach(function (k) { var x = target.x + DIRS[k][0], y = target.y + DIRS[k][1]; if (walkable(x, y)) goals[key(x, y)] = true; });
    if (goals[key(player.x, player.y)]) return; // already there
    var start = key(player.x, player.y), prev = {}, queue = [[player.x, player.y]], found = null;
    prev[start] = null;
    while (queue.length && !found) {
      var c = queue.shift();
      for (var k in DIRS) {
        var nx = c[0] + DIRS[k][0], ny = c[1] + DIRS[k][1], nk = key(nx, ny);
        if (nk in prev || !walkable(nx, ny)) continue;
        prev[nk] = key(c[0], c[1]);
        if (goals[nk]) { found = nk; break; }
        queue.push([nx, ny]);
      }
    }
    for (var p = found; p && p !== start; p = prev[p]) trail.unshift(p.split(',').map(Number));
  }

  // ---------- effects ----------
  var BURST = ['#f5e1a4', '#b9a4ff', '#4cc9f0', '#3ddc97', '#e46fc0', '#ffffff'];
  function burst(tx, ty, n, big) {
    if (!HZ.motionOn()) return;
    var t0 = now();
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = (big ? 70 : 40) * (0.4 + Math.random());
      particles.push({ x: (tx + 0.5) * T, y: (ty + 0.4) * T, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (big ? 50 : 25), c: BURST[i % BURST.length], t0: t0, life: big ? 1300 : 800, size: big && i % 3 === 0 ? 2 : 1 });
    }
    invalidate();
  }
  function burstAt(id, big) {
    var e = (world && world.elements || []).filter(function (x) { return x.id === id; })[0];
    if (e) burst(e.x, e.y, big ? 40 : 18, big);
  }

  // ---------- drawing ----------
  function invalidate() { dirty = true; if (!raf) raf = requestAnimationFrame(frame); }
  function animating() {
    // with motion on, the current step pulses and the trail flows, so the loop keeps running
    return HZ.motionOn() && world && (route.current || particles.length || world.kind === 'hub' || now() - wipeStart < WIPE_MS);
  }
  function frame(ts) {
    raf = 0;
    var dt = last ? Math.min(100, ts - last) : 16;
    last = ts;
    if (moving()) {
      player.t = Math.min(1, player.t + dt / STEP_MS);
      if (player.t >= 1) arrive();
      dirty = true;
    } else if (held && now() - lastStep >= STEP_MS) { tryMove(held); } // same pace with or without motion
    if (particles.length) dirty = true;
    if (dirty || animating()) draw(ts);
    // one animation loop only: something inside this frame (a blocked step) may already have asked for the next one
    if (!raf && (moving() || held || animating())) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  function draw(ts) {
    dirty = false;
    if (!g || !world) return;
    var t = now(), motion = HZ.motionOn();
    var dpr = window.devicePixelRatio || 1, s = scale * dpr;
    var W = cv.width, H = cv.height, cols = grid[0].length, rows = grid.length;
    var ease = player.t, px = (player.fromX + (player.x - player.fromX) * ease) * T, py = (player.fromY + (player.y - player.fromY) * ease) * T;
    var mapW = cols * T * s, mapH = rows * T * s;
    // centre the map if it fits; otherwise follow the character, clamped to the edges
    cam.x = mapW <= W ? (mapW - W) / 2 : Math.max(0, Math.min(mapW - W, px * s + T * s / 2 - W / 2));
    cam.y = mapH <= H ? (mapH - H) / 2 : Math.max(0, Math.min(mapH - H, py * s + T * s / 2 - H / 2));
    var X = function (tx) { return Math.round(tx * T * s - cam.x); }, Y = function (ty) { return Math.round(ty * T * s - cam.y); };
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#060912'; g.fillRect(0, 0, W, H);
    var fr = motion ? Math.floor(t / 600) % 3 : 0;
    var x0 = Math.max(0, Math.floor(cam.x / (T * s))), y0 = Math.max(0, Math.floor(cam.y / (T * s)));
    var x1 = Math.min(cols - 1, Math.ceil((cam.x + W) / (T * s))), y1 = Math.min(rows - 1, Math.ceil((cam.y + H) / (T * s)));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      g.drawImage(P.tile(grid[y][x], world.theme, x, y, grid[y][x] === 'water' ? fr : 0), X(x), Y(y), T * s, T * s);
    }
    // the trail: dots from the character to the current step, flowing forward when motion is on
    trail.forEach(function (p, i) {
      var phase = motion ? (t / 120 - i) % 6 : 0, lit = motion ? (phase < 0 ? phase + 6 : phase) < 1.2 : true;
      g.fillStyle = lit ? '#fff0c4' : '#ffd76a';
      var d = lit ? 4 : 3;
      g.fillRect(X(p[0]) + (T / 2 - d / 2) * s, Y(p[1]) + (T / 2 - d / 2) * s, d * s, d * s);
    });
    (world.elements || []).forEach(function (el) {
      var sx = X(el.x), sy = Y(el.y), n = T * s;
      g.globalAlpha = dimmed[el.id] || route.locked[el.id] ? 0.5 : 1;
      var img = P.object(el.sprite, states[el.id]);
      if (img.tall) g.drawImage(img, sx, sy - n, n, 2 * n); else g.drawImage(img, sx, sy, n, n);
      g.globalAlpha = 1;
      // an open portal and the tokenizer gate shimmer
      if (motion && (states[el.id] === 'open' || el.sprite === 'gate')) shimmer(sx, img.tall ? sy - n : sy, img.tall ? 2 : 1, s, t);
      // badge above: portal number, route number, check when done, padlock while waiting
      var top = (img.tall ? sy - n : sy) - 10 * s;
      if (labels[el.id]) badge(P.number(labels[el.id]), sx, top, s);
      if (route.order[el.id]) badge(route.done[el.id] ? P.icon('check') : route.locked[el.id] ? P.icon('lock') : P.number(route.order[el.id]), sx, top, s);
      else if (route.locked[el.id]) badge(P.icon('lock'), sx, top, s); // extras wait for the journey too
      if (el.id === route.current) pulse(el, sx, sy, img.tall, s, t);
    });
    // soft shadow + character
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(Math.round(px * s - cam.x + 4 * s), Math.round(py * s - cam.y + 14.5 * s), 8 * s, 1.5 * s);
    var walkFrame = moving() && Math.floor(player.t * 2) === 0 ? 1 : 0;
    g.drawImage(P.character(character, player.dir, walkFrame, pieces), Math.round(px * s - cam.x), Math.round(py * s - cam.y), T * s, T * s);
    if (near) ring(near, s);
    // particles
    particles = particles.filter(function (p) {
      var age = (t - p.t0) / 1000;
      if (age * 1000 > p.life) return false;
      var xx = p.x + p.vx * age, yy = p.y + p.vy * age + 90 * age * age;
      g.globalAlpha = Math.max(0, 1 - age * 1000 / p.life);
      g.fillStyle = p.c;
      g.fillRect(Math.round(xx * s - cam.x), Math.round(yy * s - cam.y), p.size * s, p.size * s);
      g.globalAlpha = 1;
      return true;
    });
    // entering a world: a circle opens from the character
    var w = t - wipeStart;
    if (wipeStart && w < WIPE_MS) {
      var r = Math.max(1, (w / WIPE_MS) * Math.hypot(W, H));
      g.save();
      g.beginPath(); g.rect(0, 0, W, H);
      g.arc(Math.round(px * s - cam.x + T * s / 2), Math.round(py * s - cam.y + T * s / 2), r, 0, Math.PI * 2, true);
      g.fillStyle = '#060912'; g.fill('evenodd');
      g.restore();
    }
  }
  function badge(img, sx, top, s) {
    g.drawImage(img, Math.round(sx + (T * s - img.width * s) / 2), Math.round(top), img.width * s, img.height * s);
  }
  // the current step: a ring that breathes and an arrow that bounces (still with reduced motion)
  function pulse(el, sx, sy, tall, s, t) {
    var motion = HZ.motionOn(), k = motion ? (Math.sin(t / 260) + 1) / 2 : 0.5, n = T * s, grow = Math.round(k * 2) * s;
    var top = tall ? sy - n : sy, h = tall ? 2 * n : n;
    g.strokeStyle = 'rgba(255, 215, 106, ' + (0.45 + 0.4 * k) + ')';
    g.lineWidth = s;
    g.strokeRect(sx - 2 * s - grow + s / 2, top - 2 * s - grow + s / 2, n + 4 * s + 2 * grow - s, h + 4 * s + 2 * grow - s);
    var bob = motion ? Math.round(Math.sin(t / 200) * 2) * s : 0;
    var arrow = P.icon('arrow');
    g.drawImage(arrow, Math.round(sx + (n - arrow.width * s) / 2), Math.round(top - 21 * s + bob), arrow.width * s, arrow.height * s);
  }
  function shimmer(sx, sy, tilesTall, s, t) {
    g.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (var i = 0; i < 4 * tilesTall; i++) {
      var ph = (t / 900 + i * 0.37) % 1;
      var xx = 4 + ((i * 5) % 8), yy = 3 + ph * (T * tilesTall - 6);
      g.fillRect(Math.round(sx + xx * s), Math.round(sy + yy * s), s, s);
    }
  }
  // the element you can interact with gets a dashed frame (shape, not only colour)
  function ring(el, s) {
    var x = Math.round(el.x * T * s - cam.x), y = Math.round(el.y * T * s - cam.y), n = T * s;
    g.fillStyle = '#ffd76a';
    for (var i = 0; i < 16; i += 4) {
      g.fillRect(x + i * s, y - s, 2 * s, s); g.fillRect(x + i * s, y + n, 2 * s, s);
      g.fillRect(x - s, y + i * s, s, 2 * s); g.fillRect(x + n, y + i * s, s, 2 * s);
    }
  }

  // ---------- input ----------
  var KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
  function hold(dir) { held = dir; invalidate(); }
  function release(dir) { if (!dir || held === dir) held = null; }
  return {
    mount: mount, load: load, resize: resize, unload: function () { world = null; if (raf) { cancelAnimationFrame(raf); raf = 0; } }, tryMove: tryMove, interact: interact, goTo: goTo, hold: hold, release: release,
    invalidate: invalidate, KEYMAP: KEYMAP, burstAt: burstAt,
    burstPlayer: function () { burst(player.x, player.y, 48, true); },
    near: function () { return near; },
    position: function () { return { x: player.x, y: player.y, dir: player.dir }; },
    trail: function () { return trail.slice(); },
    setCharacter: function (i) { character = i; invalidate(); },
    setPieces: function (n) { pieces = n; invalidate(); },
    setStates: function (st) { states = st || {}; invalidate(); },
    setDimmed: function (d) { dimmed = d || {}; invalidate(); },
    setLabels: function (l) { labels = l || {}; invalidate(); },
    // { order: {id: n}, done: {id: true}, locked: {id: true}, current: id }
    setRoute: function (r) { route = r || { order: {}, done: {}, locked: {}, current: null }; if (world) updateTrail(); invalidate(); }
  };
})();
