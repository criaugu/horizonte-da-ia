/* Side-scrolling level: the frame loop and the drawing of the scene (sky, horizon, hills, ground) in the simple pixel art. */
(function (G) {
  // ---------- drawing ----------
  G.invalidate = function invalidate() { G.dirty = true; if (!G.raf) G.raf = requestAnimationFrame(frame); };
  function animating() { return HZ.motionOn() && G.world && (G.route.current || G.pieces < 3 || G.particles.length || G.now() - G.wipeStart < G.WIPE_MS || Object.keys(G.gateOpened).some(function (k) { return G.now() - G.gateOpened[k] < 700; })); }
  function frame(ts) {
    G.raf = 0;
    var dt = G.last ? Math.min(100, ts - G.last) : 16;
    G.last = ts;
    if (G.moving()) { G.player.t = Math.min(1, G.player.t + dt / G.STEP_MS); if (G.player.t >= 1) G.arrive(); G.dirty = true; }
    else if (G.held && G.now() - G.lastStep >= G.STEP_MS) G.tryMove(G.held);
    if (G.dirty || animating() || G.particles.length) draw();
    // one animation loop only: something inside this frame (a blocked step) may already have asked for the next one
    if (G.moving() || G.held || animating()) { if (!G.raf) G.raf = requestAnimationFrame(frame); } else G.last = 0;
  }
  G.mix = function mix(a, b, k) {
    var pa = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16); }), pb = [1, 3, 5].map(function (i) { return parseInt(b.substr(i, 2), 16); });
    return 'rgb(' + pa.map(function (v, i) { return Math.round(v + (pb[i] - v) * k); }).join(',') + ')';
  };
  G.hash = function hash(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  // 16-bit look (SNES): the scene is painted on a small canvas, 32 art pixels per block (two per old pixel),
  // then enlarged without smoothing
  var lo = null;
  function draw() {
    G.dirty = false;
    if (!G.g || !G.world) return;
    var s = G.scale * (window.devicePixelRatio || 1);
    if (!G.flatOn()) { scene(G.cv.width, G.cv.height, s); return; }
    var f = s / 2, lw = Math.ceil(G.cv.width / f), lh = Math.ceil(G.cv.height / f), main = G.g;
    lo = lo || document.createElement('canvas');
    if (lo.width !== lw) lo.width = lw;
    if (lo.height !== lh) lo.height = lh;
    G.g = lo.getContext('2d');
    try { scene(lw, lh, 2); } finally { G.g = main; }
    G.g.imageSmoothingEnabled = false;
    G.g.drawImage(lo, 0, 0, lw * f, lh * f);
  }
  G.VW = 0;
  G.VS = 1; // the width and pixel size being painted (the screen, or the small 16-bit canvas)
  function scene(W, H, s) {
    var t = G.now(), motion = HZ.motionOn(), th = G.world.theme, n = G.T * s;
    G.VW = W; G.VS = s;
    G.offY = Math.max(0, Math.round((H - G.ROWS * n) / 2));
    var px = (G.player.fromX + (G.player.x - G.player.fromX) * G.player.t) * n;
    var levelW = G.length * n;
    G.camX = levelW <= W ? (levelW - W) / 2 : Math.max(0, Math.min(levelW - W, px + n / 2 - W / 2));
    G.g.imageSmoothingEnabled = false;
    var flat = G.flatOn(), A = G.art();
    if (flat) G.camX = Math.round(G.camX); // every layer on whole art pixels
    // sky, with the horizon glowing at the bottom
    var top = th.sky || '#0b1020', low = th.skyLow || th.accent;
    var gy = G.offY + G.GROUND * n;
    if (flat) G.flatScene(W, H, th, top, low, gy, levelW, t, motion, s, n);
    else pixelScene(W, H, th, top, low, gy, levelW, t, motion, s, n);
    // trail: dots on the ground from you to the current station
    var cur = G.route.current && G.items.filter(function (it) { return it.el && it.el.id === G.route.current; })[0];
    if (cur && cur.x !== G.player.x) {
      var a1 = Math.min(cur.x, G.player.x), a2 = Math.max(cur.x, G.player.x);
      for (var tx = a1; tx <= a2; tx++) for (var q = 0; q < 2; q++) {
        var lit = motion ? Math.floor(t / 120 - tx * 2 - q) % 6 === 0 : true;
        G.g.fillStyle = lit ? '#fff0c4' : '#ffd76a';
        if (flat) { // a small coin of light: a darker rim under it, a white glint when lit
          var dx = Math.round(tx * n + q * n / 2 + n / 4 - G.camX), sz = lit ? 4 : 3;
          G.g.fillStyle = '#8a5a2b'; G.g.fillRect(dx + 1, gy + 3, sz, sz);
          G.g.fillStyle = lit ? '#fff0c4' : '#ffd76a'; G.g.fillRect(dx, gy + 2, sz, sz);
          G.g.fillStyle = '#ffffff'; if (lit) G.g.fillRect(dx, gy + 2, 2, 1);
        }
        else G.g.fillRect(Math.round(tx * n + q * n / 2 + n / 4 - G.camX), gy + s, (lit ? 3 : 2) * s, (lit ? 3 : 2) * s);
      }
    }
    G.items.forEach(function (it) { G.drawItem(it, s, n, gy, t, motion, flat, A); });
    // you
    G.g.fillStyle = 'rgba(0,0,0,0.35)';
    if (flat) G.blob(Math.round(px - G.camX) + n / 2, gy, 9, 2);
    else G.g.fillRect(Math.round(px - G.camX + 4 * s), gy - s, 8 * s, 1.5 * s);
    var walkFrame = G.moving() && Math.floor(G.player.t * 2) === 0 ? 1 : 0, lift = 0;
    if (G.pieces < 3) lift = G.glow(Math.round(px - G.camX), gy, s, n, t, motion, flat);
    G.put(A.character(G.character, G.player.dir === 'left' ? 'left' : 'right', walkFrame, G.pieces), Math.round(px - G.camX), gy - n - lift, n, n);
    G.particles = G.particles.filter(function (p) {
      var age = (t - p.t0) / 1000;
      if (age * 1000 > p.life) return false;
      G.g.globalAlpha = Math.max(0, 1 - age * 1000 / p.life); G.g.fillStyle = p.c;
      var qx = (p.x + p.vx * age) * s - G.camX, qy = G.offY + (p.y + p.vy * age + 90 * age * age) * s;
      if (flat) G.g.fillRect(Math.round(qx), Math.round(qy), p.size + 1, p.size + 1);
      else G.g.fillRect(Math.round(qx), Math.round(qy), p.size * s, p.size * s);
      G.g.globalAlpha = 1;
      return true;
    });
    var w = t - G.wipeStart;
    if (G.wipeStart && w < G.WIPE_MS) {
      var wr = Math.max(1, (w / G.WIPE_MS) * Math.hypot(W, H)), wcx = Math.round(px - G.camX + n / 2), wcy = gy - n / 2;
      G.g.fillStyle = '#060912';
      if (flat) {
        // row by row, so the edge is a staircase of whole pixels
        for (var wy = 0; wy < H; wy++) {
          var dy = wy + 0.5 - wcy, half = dy * dy < wr * wr ? Math.round(Math.sqrt(wr * wr - dy * dy)) : -1;
          if (half < 0) G.g.fillRect(0, wy, W, 1);
          else { G.g.fillRect(0, wy, Math.max(0, wcx - half), 1); G.g.fillRect(wcx + half, wy, W, 1); }
        }
      } else {
        G.g.save(); G.g.beginPath(); G.g.rect(0, 0, W, H);
        G.g.arc(wcx, wcy, wr, 0, Math.PI * 2, true);
        G.g.fill('evenodd'); G.g.restore();
      }
    }
  }
  function pixelScene(W, H, th, top, low, gy, levelW, t, motion, s, n) {
    for (var b = 0; b < 12; b++) { G.g.fillStyle = G.mix(top, low, b / 11); G.g.fillRect(0, Math.floor(b * H / 12), W, Math.ceil(H / 12) + 1); }
    var horizonY = G.offY + (G.GROUND - 3) * n;
    // stars or sparks drifting slowly (data in the air)
    G.g.fillStyle = 'rgba(255,255,255,0.7)';
    for (var i = 0; i < 40; i++) {
      var sx = ((G.hash(i) * levelW * 0.3 - G.camX * 0.1 + (motion ? t * 0.004 * (1 + G.hash(i + 9)) * s : 0)) % W + W) % W;
      G.g.fillRect(Math.round(sx), Math.round(G.offY + G.hash(i + 3) * (horizonY - G.offY)), s, s);
    }
    // far mountains (0.2x), the horizon line, near hills (0.5x)
    G.ridge(0.2, horizonY, 2.2 * n, G.mix(th.wall, low, 0.55), 7);
    G.g.fillStyle = G.mix(low, '#ffffff', 0.35); G.g.fillRect(0, horizonY, W, s);
    G.ridge(0.5, G.offY + (G.GROUND - 1) * n, 1.6 * n, th.wall, 3);
    G.ridge(0.5, G.offY + (G.GROUND - 0.5) * n, 1.0 * n, th.wallLine, 11);
    // ground
    G.g.fillStyle = th.floor; G.g.fillRect(0, gy, W, s * 3);
    G.g.fillStyle = th.floorAlt; G.g.fillRect(0, gy + s * 3, W, H - gy);
    for (var d = 0; d < 60; d++) { G.g.fillStyle = G.mix(th.floorAlt, '#000000', 0.25); G.g.fillRect(Math.round(((G.hash(d + 40) * levelW - G.camX) % W + W) % W), gy + s * 5 + Math.round(G.hash(d + 80) * (H - gy - s * 6)), s * 2, s); }
  }

})(HZ.side || (HZ.side = {}));
