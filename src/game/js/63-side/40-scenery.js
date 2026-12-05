/* Side-scrolling level: the 16-bit scenery (SNES look) on whole art pixels of the small canvas, and the items of the level. */
(function (G) {
  // ---------- the 16-bit scenery (SNES look), on whole art pixels of the small canvas ----------
  // layers, back to front: the sky in bands, stars, shaded clouds (0.1 of the camera), far mountains (0.2),
  // round hills with patches of bushes (0.35), a row of shrubs (0.6), and the ground in 32 x 32 tiles (1.0)
  var LX = -0.5 / 0.997, LY = -0.62 / 0.997, LZ = 0.6 / 0.997; // light from the top left, as in 60h-snes.js
  function u32(h) { return ((255 << 24) | (parseInt(h.substr(5, 2), 16) << 16) | (parseInt(h.substr(3, 2), 16) << 8) | parseInt(h.substr(1, 2), 16)) >>> 0; }
  function skyStops(top, low) { var M = HZ.snes.mix; return [top, M(M(top, low, 0.5), '#8a4f9e', 0.4), low]; }
  function skyAt(st, k) { k = Math.pow(Math.max(0, Math.min(1, k)), 1.25); return k < 0.55 ? HZ.snes.mix(st[0], st[1], k / 0.55) : HZ.snes.mix(st[1], st[2], (k - 0.55) / 0.45); }
  // the sky never scrolls: painted once per size and theme, in 16 bands dithered where they meet
  var skyCv = null, skyKey = '';
  function snesSky(W, gy, top, low) {
    var key = W + '|' + gy + '|' + top + low;
    if (skyKey === key) return skyCv;
    skyCv = skyCv || document.createElement('canvas'); skyCv.width = W; skyCv.height = Math.max(1, gy);
    var c = skyCv.getContext('2d'), img = c.createImageData(W, skyCv.height), buf = new Uint32Array(img.data.buffer), N = 16, st = skyStops(top, low), cols = [];
    for (var b = 0; b <= N; b++) cols.push(u32(skyAt(st, b / (N - 1))));
    for (var y = 0; y < skyCv.height; y++) {
      var f = y / skyCv.height * N, b0 = Math.floor(f), fr = f - b0;
      for (var x = 0; x < W; x++) buf[y * W + x] = cols[Math.min(N, fr > 0.6 && HZ.snes.bayer(x, y) < (fr - 0.6) / 0.4 ? b0 + 1 : b0)];
    }
    c.putImageData(img, 0, 0); skyKey = key;
    return skyCv;
  }
  // a round hill (half an ellipsoid standing on the ground), shaded by its normal, outlined on top,
  // with patches of bushes fixed to it (dark, lit on their top left)
  function dome(buf, W, gy, cx, r, h, R, seed) {
    var B = HZ.snes.bayer, topAt = function (x) { var a = (x + 0.5 - cx) / r; return a * a >= 1 ? gy : Math.round(gy - h * Math.sqrt(1 - a * a)); };
    var spot = function (lx, ly) {
      var ci = Math.floor(lx / 13), sh = ((ci % 2) + 2) % 2 * 5, cj = Math.floor((ly + sh) / 10);
      if (G.hash(ci * 7.7 + cj * 3.1 + seed) <= 0.5) return false;
      var ex = (lx - ci * 13 - 6.5) / 3.6, ey = (ly + sh - cj * 10 - 5) / 2.2;
      return ex * ex + ey * ey <= 1;
    };
    for (var x = Math.max(0, Math.floor(cx - r)); x < Math.min(W, Math.ceil(cx + r)); x++) {
      var t0 = topAt(x), tl = topAt(x - 1), tr = topAt(x + 1), nx = (x + 0.5 - cx) / r;
      for (var y = Math.max(0, t0); y < gy; y++) {
        var tone;
        if (y === t0 || y < tl || y < tr) tone = 0;
        else {
          var ny = (y + 0.5 - gy) / h, q = 1 - nx * nx - ny * ny, nz = q > 0 ? Math.sqrt(q) : 0, len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
          var i = (nx * LX + ny * LY + nz * LZ) / len + (B(x, y) - 0.5) * 0.16;
          tone = i < 0.16 ? 1 : i < 0.6 ? 2 : 3;
          var lx = Math.round(x - cx + 400), ly = gy - y;
          if (y > t0 + 3 && spot(lx, ly)) tone = Math.max(1, tone - 1);
          else if (y > t0 + 2 && spot(lx + 1, ly - 1)) tone = Math.min(3, tone + 1);
        }
        buf[y * W + x] = R[tone];
      }
    }
  }
  var backCv = null, backKey = '';
  function snesBack(W, gy, th, low, horizonY) {
    var key = [W, gy, G.camX, horizonY, th.wall, th.wallLine, low].join('|');
    if (backKey === key) return backCv;
    backCv = backCv || document.createElement('canvas');
    if (backCv.width !== W) backCv.width = W;
    if (backCv.height !== gy) backCv.height = Math.max(1, gy);
    var S = HZ.snes, B = S.bayer, c = backCv.getContext('2d'), img = c.createImageData(W, backCv.height), buf = new Uint32Array(img.data.buffer);
    var rampU = function (hc) { return S.ramp(hc).map(u32); };
    // far mountains: lit on the left face, in shadow on the right, with a bright rim, fading into the haze at the foot
    var mc = S.mix(S.mix(th.wall, '#5b7bb8', 0.55), low, 0.35), mr = rampU(mc), haze = u32(S.mix(mc, low, 0.5)), hazeK = 30, Hm = 78, PK = 52, mx0 = Math.round(G.camX * 0.2);
    for (var x = 0; x < W; x++) {
      var wx = x + mx0, k0 = Math.floor(wx / PK), best = -1e9, side = 0, dist = 0;
      for (var k = k0 - 2; k <= k0 + 2; k++) {
        // peaks of different heights and widths, with rounded tops
        var pk = k * PK + G.hash(k * 3.1 + 0.3) * PK * 0.9, ph = (0.3 + 0.7 * G.hash(k + 31.7)) * Hm, sl = 0.55 + 0.7 * G.hash(k + 7.3), ad = Math.abs(wx + 0.5 - pk);
        var hh = ph - sl * (Math.sqrt(ad * ad + 64) - 8);
        if (hh > best) { best = hh; side = wx + 0.5 < pk ? -1 : 1; dist = Math.abs(wx + 0.5 - pk); }
      }
      best += Math.round((G.hash(Math.floor(wx / 3) + 99.1) - 0.5) * 2);
      var topY = Math.max(0, Math.round(horizonY - best)), streak = ((wx % 9) + 9) % 9 === 0;
      for (var y = topY; y < gy; y++) {
        var d = y - topY, col;
        if (d === 0) col = side < 0 ? mr[4] : mr[2];
        else if (dist < 1.5 + d * 0.12 && B(x, y) < 0.5) col = side < 0 ? mr[1] : mr[2];
        else if (side < 0) col = d < 3 ? mr[3] : streak && d > 4 && B(x, y) < 0.75 ? mr[1] : mr[2];
        else col = d < 2 ? mr[2] : mr[1];
        var hz = (y - (horizonY - hazeK)) / hazeK;
        if (hz > 0 && B(x, y) < hz) col = haze;
        buf[y * W + x] = col;
      }
    }
    // a distant tree line (0.27) in the haze, so the foot of the mountains is not an empty band:
    // small round crowns, lit on the left, no outline (far things have soft edges)
    var fr = rampU(S.mix(S.mix(th.wall, low, 0.4), th.wallLine, 0.1)), fx0 = Math.round(G.camX * 0.27), PF = 9, fTop = [], fC = [];
    for (var xf = 0; xf < W; xf++) {
      var wf = xf + fx0, kf = Math.floor(wf / PF), ftop = gy, fcx = 0, fr2 = 1;
      for (var jf = kf - 1; jf <= kf + 1; jf++) {
        var ccx = jf * PF + G.hash(jf + 61.7) * 3, crr = 6 + G.hash(jf + 63.1) * 3, ccy = horizonY - 2 - 9 * (0.5 + 0.5 * Math.sin(jf * 0.33 + 1.3)) - G.hash(jf + 65.3) * 5, ddx = wf + 0.5 - ccx;
        if (Math.abs(ddx) >= crr) continue;
        var tyf = ccy - Math.sqrt(crr * crr - ddx * ddx) * 0.9;
        if (tyf < ftop) { ftop = tyf; fcx = ccx; fr2 = crr; }
      }
      fTop.push(Math.round(ftop)); fC.push((wf + 0.5 - fcx) / fr2);
    }
    for (var x4 = 0; x4 < W; x4++) {
      var ft = fTop[x4], nxf = fC[x4];
      for (var y4 = Math.max(0, ft); y4 < gy; y4++) {
        var dd = y4 - ft, tf = nxf < -0.35 ? (dd < 2 ? 4 : 3) : nxf > 0.4 ? 1 : B(x4, y4) < 0.5 ? 2 : (dd < 2 ? 3 : 2);
        if (dd > 6) tf = dd < 9 && B(x4, y4) < 0.5 ? 2 : 1; // the shade under the crowns
        buf[y4 * W + x4] = fr[tf];
      }
    }
    // round hills (0.35), a little hazy
    var hr = rampU(S.mix(th.wall, low, 0.12)), D = 84, hx = Math.round(G.camX * 0.35);
    for (var kh = Math.floor((hx - 80) / D) - 1; kh <= Math.floor((hx + W + 80) / D) + 1; kh++) {
      dome(buf, W, gy, kh * D + G.hash(kh + 3.3) * D * 0.4 - hx, 40 + G.hash(kh + 5.5) * 24, 70 + G.hash(kh + 8.8) * 38, hr, kh);
    }
    // a row of shrubs (0.6): round puffs, outlined on top, with a leafy texture
    var br = rampU(th.wallLine), bx = Math.round(G.camX * 0.6), PB = 22, tops = [], pc = [];
    for (var x2 = -1; x2 <= W; x2++) {
      var w2 = x2 + bx, kb = Math.floor(w2 / PB), bt = gy, bp = null;
      for (var j = kb - 1; j <= kb + 1; j++) {
        var pcx = j * PB + G.hash(j + 41.3) * 8, pr = 9 + G.hash(j + 43.1) * 8, pcy = gy - 2 - G.hash(j + 47.9) * 5, dx = w2 + 0.5 - pcx;
        if (Math.abs(dx) >= pr) continue;
        var ty = pcy - Math.sqrt(pr * pr - dx * dx);
        if (ty < bt) { bt = ty; bp = [pcx, pcy, pr]; }
      }
      tops[x2 + 1] = Math.round(bt); pc[x2 + 1] = bp;
    }
    for (var x3 = 0; x3 < W; x3++) {
      var t0 = tops[x3 + 1], pp = pc[x3 + 1], w3 = x3 + bx;
      if (!pp) continue;
      for (var y3 = Math.max(0, t0); y3 < gy; y3++) {
        var tn;
        if (y3 === t0 || y3 < tops[x3] || y3 < tops[x3 + 2]) tn = 0;
        else {
          var nx = (w3 + 0.5 - pp[0]) / pp[2], ny = (y3 + 0.5 - pp[1]) / pp[2], q = 1 - nx * nx - ny * ny, nz = q > 0 ? Math.sqrt(q) : 0, ln = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
          var ii = (nx * LX + ny * LY + nz * LZ) / ln + (B(x3, y3) - 0.5) * 0.16;
          tn = ii < 0.16 ? 1 : ii < 0.6 ? 2 : 3;
          var leaf = ((w3 + (y3 >> 1) * 3) % 5 + 5) % 5;
          if (leaf === 0 && y3 > t0 + 1) tn = Math.max(1, tn - 1); else if (leaf === 2 && tn === 2 && (y3 & 1)) tn = 3;
        }
        buf[y3 * W + x3] = br[tn];
      }
    }
    c.putImageData(img, 0, 0); backKey = key;
    return backCv;
  }
  G.flatScene = function flatScene(W, H, th, top, low, gy, levelW, t, motion, s, n) {
    var S = HZ.snes, horizonY = G.offY + (G.GROUND - 3) * n, st = skyStops(top, low);
    G.g.drawImage(snesSky(W, gy, top, low), 0, 0);
    // stars, only where the sky is still dark; a few twinkle as little crosses
    for (var i = 0; i < 48; i++) {
      var sy = Math.round(G.hash(i + 3) * gy * 0.5), sx = Math.round(((G.hash(i) * levelW * 0.3 - G.camX * 0.1 + (motion ? t * 0.004 * (1 + G.hash(i + 9)) * s : 0)) % W + W) % W);
      var big = i % 5 === 0 && (motion ? Math.sin(t / 600 + i * 1.7) > 0 : true);
      G.g.fillStyle = G.hash(i + 5) < 0.5 ? '#ffffff' : '#c4ccf0';
      G.g.fillRect(sx, sy, 1, 1);
      if (big) { G.g.fillStyle = '#8f9ad8'; G.g.fillRect(sx - 1, sy, 1, 1); G.g.fillRect(sx + 1, sy, 1, 1); G.g.fillRect(sx, sy - 1, 1, 1); G.g.fillRect(sx, sy + 1, 1, 1); }
    }
    // clouds, tinted by the band of sky they float in
    var span = W + 260;
    for (var c = 0; c < 5; c++) {
      var cy = Math.round(G.offY + 12 + G.hash(c + 21) * Math.max(10, horizonY - G.offY - 70));
      var cx = ((G.hash(c + 20) * span + c * span / 5 - G.camX * 0.1 + (motion ? t * 0.003 : 0)) % span + span) % span - 130;
      G.g.drawImage(S.cloud(c % 3, S.mix(skyAt(st, cy / gy), '#ffe8d0', 0.5)), Math.round(cx), cy);
    }
    G.g.drawImage(snesBack(W, gy, th, low, horizonY), 0, 0);
    // the ground, tile by tile: surface (with tufts over the line), soil, deeper soil
    for (var k = Math.floor(G.camX / n) - 1; k * n - G.camX < W; k++) {
      var x = k * n - G.camX, v = Math.floor(G.hash(k * 1.37 + 0.5) * 4);
      G.g.drawImage(S.tile('top', th, v), x, gy - 8);
      G.g.drawImage(S.tile('soil', th, (v + 1) % 4), x, gy + n);
      for (var yy = gy + 2 * n, r = 0; yy < H; yy += n, r++) G.g.drawImage(S.tile('deep', th, (v + r) % 4), x, yy);
    }
  };
  // while you are still a particle (or a small cloud of data), a pulsing halo shows where you are,
  // and you float a little above the ground; returns how high you float
  G.glow = function glow(x, gy, s, n, t, motion, flat) {
    var k = motion ? (Math.sin(t / 320) + 1) / 2 : 0.6, lift = Math.round((G.pieces === 0 ? 3 : 1) + (motion ? Math.sin(t / 450) * 1.5 : 0)) * s;
    var cx = x + n / 2, cy = gy - n + 10 * s - lift;
    if (flat) { // three crisp rings of light, the inner ones stronger
      [[9, 0.12], [6.5, 0.18], [4, 0.28]].forEach(function (r) { var R = (r[0] + Math.round(k)) * s; G.g.fillStyle = 'rgba(255, 215, 106, ' + (r[1] + 0.08 * k) + ')'; G.blob(Math.round(cx), Math.round(cy), R, R); });
      return lift;
    }
    [[9, 0.10], [7, 0.16], [5, 0.26]].forEach(function (r) {
      var R = (r[0] + Math.round(k)) * s;
      G.g.fillStyle = 'rgba(255, 215, 106, ' + (r[1] + 0.08 * k) + ')';
      G.g.fillRect(Math.round(cx - R), Math.round(cy - R + 2 * s), 2 * R, 2 * R - 4 * s);
      G.g.fillRect(Math.round(cx - R + 2 * s), Math.round(cy - R), 2 * R - 4 * s, 2 * R);
    });
    return lift;
  };
  // a silhouette that repeats along the level, scrolling at "speed" of the camera
  G.ridge = function ridge(speed, baseY, height, color, seed) {
    var W = G.VW, step = 6 * G.VS;
    G.g.fillStyle = color;
    for (var x = -step; x < W + step; x += step) {
      var wx = x + G.camX * speed, k = Math.floor(wx / step);
      var h = height * (0.35 + 0.65 * (Math.sin(k * 0.45 + seed) * 0.5 + 0.5) * (0.6 + 0.4 * G.hash(k + seed)));
      G.g.fillRect(Math.round(x - (wx % step)), Math.round(baseY - h), step + 1, Math.round(h) + 1);
    }
  };
  G.drawItem = function drawItem(it, s, n, gy, t, motion, flat, A) {
    var x = Math.round(it.x * n - G.camX);
    if (x < -3 * n || x > G.VW + 3 * n) return;
    if (it.kind === 'back' || it.kind === 'end') {
      var portal = A.object('portal', 'open');
      G.put(portal, x, gy - n, n, n);
      if (motion) shimmer(x, gy - n, s, t);
      // only the way out gets an arrow; the way back stays quiet so it never competes with the current step
      if (it.kind === 'end') mark('arrow', 0, x, gy - n - 10 * s, s, flat);
      return;
    }
    if (it.kind === 'gate') {
      var done = G.route.done[it.of], since = G.gateOpened[it.of] ? t - G.gateOpened[it.of] : 999, rise = done ? (motion ? Math.min(1, since / 600) : 1) : 0;
      if (rise >= 1) return;
      var hgt = 2 * n, off = Math.round(rise * hgt);
      G.g.fillStyle = G.world.theme.accent;
      if (flat) G.put(HZ.snes.barrier(G.world.theme.accent), x, gy - hgt - off, n, hgt);
      else {
        for (var bar = 0; bar < 3; bar++) G.g.fillRect(x + (3 + bar * 4) * s, gy - hgt - off, 2 * s, hgt);
        G.g.fillStyle = G.mix(G.world.theme.accent, '#000000', 0.4); G.g.fillRect(x + 2 * s, gy - hgt - off, 12 * s, 2 * s); G.g.fillRect(x + 2 * s, gy - n - off, 12 * s, s);
      }
      if (!done) mark('lock', 0, x, gy - hgt - 10 * s, s, flat);
      return;
    }
    var el = it.el, img = el.type === 'portal' ? A.object('portal', G.states[el.id]) : A.object(el.sprite);
    if (it.kind === 'door') {
      // a deep dive beside the path: a small door with the element above it
      var doorImg = A.object('door');
      G.put(doorImg, x, gy - n, n, n);
      G.put(flat && A.mini ? A.mini(el.sprite) : img, Math.round(x + n * 0.25), Math.round(gy - n * 1.55), Math.round(n * 0.5), Math.round(n * 0.5));
      mark('plus', 0, x, gy - n * 1.55 - 10 * s, s, flat);
      return;
    }
    var hTiles = img.tall ? 2 : 1, top = gy - hTiles * n;
    G.g.globalAlpha = G.route.locked[el.id] ? 0.5 : 1;
    G.put(img, x, top, n, hTiles * n);
    G.g.globalAlpha = 1;
    if (motion && (el.sprite === 'gate' || (el.type === 'portal' && G.states[el.id] === 'open'))) shimmer(x, top, s, t);
    var num = G.labels[el.id] || G.route.order[el.id];
    if (G.route.done[el.id]) mark('check', 0, x, top - 10 * s, s, flat);
    else if (G.route.locked[el.id]) mark('lock', 0, x, top - 10 * s, s, flat);
    else if (num) mark('number', num, x, top - 10 * s, s, flat);
    if (el.id === G.route.current) {
      var k = motion ? (Math.sin(t / 260) + 1) / 2 : 0.5, grow = Math.round(k * 2) * s;
      G.g.strokeStyle = 'rgba(255, 215, 106, ' + (0.45 + 0.4 * k) + ')'; G.g.lineWidth = s;
      if (flat) frameAround(x - 4 - grow, top - 4 - grow, n + 8 + 2 * grow, hTiles * n + 8 + 2 * grow, 0.45 + 0.4 * k);
      else G.g.strokeRect(x - 2 * s - grow + s / 2, top - 2 * s - grow + s / 2, n + 4 * s + 2 * grow - s, hTiles * n + 4 * s + 2 * grow - s);
      var bob = motion ? Math.round(Math.sin(t / 200) * 2) * s : 0;
      mark('arrow', 0, x, top - 21 * s + bob, s, flat);
    }
  };
  // the badges of the journey (done, waiting, deep dive, step number, the way on): pixel icons, 8 or 16 bits
  function mark(kind, num, x, top, s, flat) {
    if (!flat) return badge(kind === 'number' ? G.P.number(num) : G.P.icon(kind), x, top, s);
    var img = HZ.snes.badge(kind, num), n = G.T * s;
    G.g.drawImage(img, Math.round(x + (n - img.width) / 2), Math.round(top));
  }
  // the frame around the current step, in pixels: gold outside, pale inside, the corners cut round
  function frameAround(x, y, w, h, a) {
    [['rgba(255, 215, 106, ' + a + ')', 0], ['rgba(255, 240, 196, ' + a * 0.8 + ')', 1]].forEach(function (c) {
      var o = c[1]; G.g.fillStyle = c[0];
      G.g.fillRect(x + 2 + o, y + o, w - 4 - 2 * o, 1); G.g.fillRect(x + 2 + o, y + h - 1 - o, w - 4 - 2 * o, 1);
      G.g.fillRect(x + o, y + 2 + o, 1, h - 4 - 2 * o); G.g.fillRect(x + w - 1 - o, y + 2 + o, 1, h - 4 - 2 * o);
      if (!o) { G.g.fillRect(x + 1, y + 1, 1, 1); G.g.fillRect(x + w - 2, y + 1, 1, 1); G.g.fillRect(x + 1, y + h - 2, 1, 1); G.g.fillRect(x + w - 2, y + h - 2, 1, 1); }
    });
  }
  function badge(img, x, top, s, flip) {
    var n = G.T * s;
    if (flip) { G.g.save(); G.g.translate(Math.round(x + n / 2), 0); G.g.scale(-1, 1); G.g.translate(-Math.round(x + n / 2), 0); }
    G.g.drawImage(img, Math.round(x + (n - img.width * s) / 2), Math.round(top), img.width * s, img.height * s);
    if (flip) G.g.restore();
  }
  function shimmer(x, y, s, t) {
    G.g.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (var i = 0; i < 4; i++) { var ph = (t / 900 + i * 0.37) % 1; G.g.fillRect(Math.round(x + (4 + (i * 5) % 8) * s), Math.round(y + (3 + ph * 10) * s), s, s); }
  }


})(HZ.side || (HZ.side = {}));
