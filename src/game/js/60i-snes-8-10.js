/* 16-bit drawings (the Super Nintendo look, see 60h-snes.js) for world 8 (the city of use), world 9 (the wall
   of trust), world 10 (the agents' frontier) and the model fair. Each one is the SAME object as the 16 × 16
   pixel art in 60b, 60c, 60e and 60f, with the same base colours, redrawn at 32 × 32 with volume (ramps lit
   from the top left), selective outline and a little dithering. Pure data: nothing runs until a drawing is asked for. */
(function () {
  var K = HZ.snes.kit, P = K.P, sph = K.sph, cyl = K.cyl, cylH = K.cylH, grain = K.grain, hash = K.hash, bayer = K.bayer;
  var add = HZ.snes.add;
  var bevel = -1, sunk = -2;
  // a ring (for handles, rims): inside the outer ellipse and outside the inner one
  function ring(G, cx, cy, rx, ry, w, m, tone) {
    G.shape(function (px, py) {
      var a = (px - cx) / rx, b = (py - cy) / ry, c = (px - cx) / (rx - w), d = (py - cy) / (ry - w);
      return a * a + b * b <= 1 && c * c + d * d > 1;
    }, m, tone, cx - rx - 1, cy - ry - 1, cx + rx, cy + ry);
  }
  // lines of writing: [x, y, length], two tones so they read as ink on paper
  function lines(G, list, m, t) { list.forEach(function (l) { G.rect(l[0], l[1], l[2], 1, m, t === undefined ? 1 : t); }); }

  // ================= world 8: the city of use =================
  // frozen weights: a gear locked inside a block of ice
  add('ice-gear', function (G) {
    G.rrect(2, 3, 28, 27, 3, 'd', bevel);
    G.rrect(4, 5, 24, 23, 2, 'i', function (x, y) { var v = (x + y) / 52 + (bayer(x, y) - 0.5) * 0.18; return v < 0.42 ? 3 : v < 0.8 ? 2 : 1; });
    // the gear: eight teeth around a wheel with a hole
    for (var k = 0; k < 8; k++) {
      var a = k * Math.PI / 4, cx = 16 + Math.cos(a) * 7.2, cy = 16.5 + Math.sin(a) * 7.2;
      G.ell(cx, cy, 2.1, 2.1, 'g', sph(cx - 0.8, cy - 0.8, 2.6, 2.6));
    }
    G.ell(16, 16.5, 6.6, 6.6, 'g', sph(13.5, 14, 8, 8, true));
    G.ell(16, 16.5, 2.4, 2.4, 'i', 1);
    G.ell(16, 16.5, 4.4, 4.4, 'G', 1, function (px, py) { var dx = px - 16, dy = py - 16.5; return dx * dx + dy * dy > 6.5 && dx + dy > 2; });
    // frost over the gear and shine streaks on the ice (the gear is behind the ice: light dither on top of it)
    for (var y = 6; y < 28; y++) for (var x = 5; x < 28; x++) if ((G.at(x, y) === 'g' || G.at(x, y) === 'G') && bayer(x, y) < 0.07) G.px(x, y, 'i', 3);
    [[6, 7], [7, 6], [6, 8], [8, 6], [9, 6], [6, 9]].forEach(function (p) { G.px(p[0], p[1], 'I', 4); });
    for (var s = 0; s < 6; s++) { G.px(22 + s, 26 - s, 'I', 3); }
    G.px(25, 24, 'I', 4); G.px(26, 25, 'I', 4);
    [[9, 22], [10, 23], [11, 23], [12, 24]].forEach(function (p) { G.px(p[0], p[1], 'c', 1); });
    return { d: P('#6fb7d9'), i: P('#bfe9ff'), I: P('#f0fbff', { line: false }), g: P('#5c6684'), G: P('#5c6684'), c: P('#6fb7d9', { line: false }) };
  });

  // the prompt: the manager's note pinned up on the counter, next to a customer's slip
  add('pinned-note', function (G) {
    G.rect(0, 21, 32, 3, 'w', function (x, y) { return y === 21 ? 3 : y === 23 ? 1 : 2; });
    G.rect(1, 24, 30, 7, 'd', bevel);
    G.rrect(3, 25, 11, 5, 1, 'D', sunk); G.rrect(18, 25, 11, 5, 1, 'D', sunk);
    G.rect(8, 27, 2, 1, 'k', 3); G.rect(23, 27, 2, 1, 'k', 3);
    for (var x = 1; x < 31; x++) if (hash(x, 3, 8) < 0.25) G.px(x, 22, 'w', 1);
    // the manager's note, a little tilted
    G.poly([[5, 4], [19, 3], [20, 20], [6, 21]], 'p', bevel);
    lines(G, [[8, 8, 9], [8, 11, 10], [8, 14, 6], [8, 17, 9]], 'l', 1);
    G.ell(12, 3.5, 2.6, 2.6, 'n', sph(11, 2.6, 2.8, 2.8, true));
    // the customer's slip
    G.rrect(22, 9, 9, 12, 1, 's', bevel);
    lines(G, [[24, 12, 5], [24, 15, 4], [24, 18, 5]], 'l', 2);
    return { w: P('#b07a45'), d: P('#6b4a2b'), D: P('#6b4a2b'), k: P('#f5e1a4', { line: false }), p: P('#fff3b0'), l: P('#8a5a2b', { line: false }), n: P('#ff8a7a'), s: P('#ece8de') };
  });

  // the context window: a desk covered edge to edge, and one more sheet (with an X) that does not fit
  add('full-desk', function (G) {
    G.rect(2, 21, 2, 10, 'd', cyl(3, 1.5)); G.rect(28, 21, 2, 10, 'd', cyl(29, 1.5));
    G.rect(0, 18, 32, 3, 'w', function (x, y) { return y === 18 ? 3 : y === 20 ? 1 : 2; });
    G.rect(1, 21, 30, 1, 'd', 1);
    // the papers already on it, overlapping, up to both edges
    G.rrect(0, 11, 9, 7, 1, 'q', bevel);
    G.rrect(7, 9, 9, 9, 1, 'p', bevel);
    G.rrect(14, 12, 9, 6, 1, 'y', bevel);
    G.rrect(21, 10, 11, 8, 1, 'q', bevel);
    G.rrect(3, 14, 8, 4, 1, 'Y', bevel);
    G.rrect(16, 15, 9, 3, 1, 'p', bevel);
    lines(G, [[9, 11, 5], [9, 13, 4], [23, 12, 6], [23, 14, 5], [1, 12, 5]], 'l', 2);
    // the sheet that does not fit, floating above, with a red X
    G.poly([[19, 1], [29, 0], [30, 9], [20, 10]], 'P', bevel);
    for (var i = 0; i < 6; i++) { G.px(22 + i, 2 + i, 'r', 2); G.px(23 + i, 2 + i, 'r', 3); G.px(27 - i, 2 + i, 'r', 2); G.px(28 - i, 2 + i, 'r', 1); }
    [[17, 4], [17, 6], [16, 8]].forEach(function (p) { G.px(p[0], p[1], 'm', 3); });
    return { w: P('#b07a45'), d: P('#6b4a2b'), p: P('#ece8de'), P: P('#ece8de'), q: P('#c9d6ea'), y: P('#fff3b0'), Y: P('#fff3b0'), l: P('#97a2b8', { line: false }), r: P('#ff8a7a', { line: false }), m: P('#ff8a7a', { line: false }) };
  });

  // lost in the middle: a tall pile, bright at the top and bottom, dim in the middle
  add('paper-stack', function (G) {
    G.rrect(2, 28, 28, 3, 1, 'd', bevel);
    var mats = ['b', 'p', 'P', 'm', 'M', 'm', 'M', 'm', 'M', 'p', 'P', 'b'];
    for (var k = mats.length - 1; k >= 0; k--) {
      var y = 4 + k * 2, x = k % 2 ? 6 : 4;
      G.rect(x, y, 22, 2, mats[k], function (xx, yy) { return yy % 2 === 0 ? 3 : (xx > x + 18 ? 1 : 2); });
      G.px(x, y + 1, mats[k], 1); G.px(x + 21, y, mats[k], 2);
    }
    // the glow over the first and last sheets
    [[3, 2], [8, 1], [15, 2], [22, 1], [27, 3], [2, 27], [12, 28], [25, 27]].forEach(function (p, i) {
      G.px(p[0], p[1], 'g', i % 2 ? 3 : 4);
    });
    [[16, 13], [10, 17], [20, 19]].forEach(function (p) { G.px(p[0], p[1], 'M', 1); G.px(p[0] + 1, p[1], 'M', 1); });
    return { b: P('#ffd76a'), p: P('#ffffff'), P: P('#ffffff'), m: P('#8d97b5'), M: P('#6b7a9e'), d: P('#3d4a6b'), g: P('#ffd76a', { line: false }) };
  });

  // one token at a time: a conveyor belt; the new block at the end loops back to the start
  add('token-belt', function (G) {
    G.rect(5, 23, 2, 6, 'd', cyl(6, 1.5)); G.rect(24, 23, 2, 6, 'd', cyl(25, 1.5));
    G.rrect(3, 28, 6, 3, 1, 'd', bevel); G.rrect(22, 28, 6, 3, 1, 'd', bevel);
    G.rrect(1, 16, 29, 8, 4, 'm', cylH(19.5, 4.5));
    for (var x = 4; x <= 27; x += 4) { G.ell(x, 20, 1.7, 1.7, 'r', sph(x - 0.5, 19.5, 2, 2, true)); G.px(x, 20, 'R', 4); }
    for (var x2 = 2; x2 < 29; x2 += 2) G.px(x2, 17, 'm', 3);
    // the blocks (tokens) already out, and the new green one at the end
    [3, 9, 15].forEach(function (bx) { G.rrect(bx, 10, 5, 6, 1, 't', bevel); G.px(bx + 1, 11, 't', 4); });
    G.rrect(22, 10, 5, 6, 1, 'T', bevel); G.px(23, 11, 'T', 4);
    // the arrow: up from the new block, back over the belt, down to the start
    G.rect(24, 3, 2, 6, 'a', cyl(24.8, 1.4));
    G.rect(6, 2, 20, 2, 'a', function (x, y) { return y === 2 ? 3 : 2; });
    G.rect(5, 2, 2, 4, 'a', cyl(5.8, 1.4));
    G.poly([[2.5, 5.5], [9.5, 5.5], [6, 9.5]], 'A', bevel);
    return { d: P('#5c6684'), m: P('#8d97b5'), r: P('#3d4a6b'), R: P('#8d97b5', { line: false }), t: P('#f4b740'), T: P('#3ddc97'), a: P('#f5e1a4'), A: P('#f5e1a4') };
  });

  // drawing the token: a prize wheel with slices of different sizes, a pointer and the temperature lever
  add('prize-wheel', function (G) {
    G.poly([[9, 31], [17, 31], [14, 23], [12, 23]], 's', bevel);
    G.rrect(7, 29, 12, 2, 1, 'S', bevel);
    var cx = 13, cy = 13, R = 11;
    G.ell(cx, cy, R, R, 'r', sph(9, 9, 13, 13));
    G.ell(cx, cy, R - 1.6, R - 1.6, function (x, y) {
      var a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx) * 180 / Math.PI;  // 0 = right, 90 = down
      return a >= 90 || a < -90 ? 'a' : a < -20 ? 'b' : a < 60 ? 'c' : 'd';
    }, sph(9.5, 9.5, 12, 12, true));
    // slice edges
    G.shape(function (px, py) {
      var dx = px - cx, dy = py - cy, r = Math.hypot(dx, dy); if (r > R - 1.6 || r < 1.5) return false;
      return [90, -90, -20, 60].some(function (d) { var t = d * Math.PI / 180; return Math.abs(dx * Math.sin(t) - dy * Math.cos(t)) < 0.5 && dx * Math.cos(t) + dy * Math.sin(t) > 0; });
    }, 'e', 3, 2, 2, 24, 24);
    G.ell(cx, cy, 2, 2, 'k', sph(12.4, 12.4, 2.2, 2.2, true));
    // the pointer at the top
    G.poly([[10, 0], [16, 0], [13, 5]], 'w', bevel);
    // the temperature lever
    G.rrect(24, 26, 8, 4, 1, 'K', bevel);
    G.rect(27, 7, 2, 19, 'k', cyl(27.8, 1.4, true));
    G.ell(28, 5.5, 2.8, 2.8, 'n', sph(27, 4.5, 3, 3, true));
    return { s: P('#8d97b5'), S: P('#8d97b5'), r: P('#ece8de'), a: P('#f4b740'), b: P('#4cc9f0'), c: P('#e46fc0'), d: P('#3ddc97'), e: P('#ece8de', { line: false }), k: P('#c0c7d6'), K: P('#c0c7d6'), w: P('#ffffff'), n: P('#ff8a7a') };
  });

  // cutting the rare options: scissors snipping a thin slice off
  add('wheel-scissors', function (G) {
    // two blades, slightly open, from the pivot to the top right
    G.poly([[11, 13], [14, 15], [30, 1], [28, 0]], 'm', bevel);
    G.poly([[12, 11], [14, 14], [24, 1], [22, 0]], 'M', bevel);
    G.line(13, 13, 27, 1, 'w', 4);
    G.ell(13, 13.5, 1.7, 1.7, 'p', sph(12.4, 12.8, 2, 2, true));
    // the handles: two rings
    G.poly([[11, 14], [13, 15], [9, 19], [7, 18]], 'h', bevel);
    G.poly([[10, 12], [12, 13], [6, 15], [5, 13]], 'H', bevel);
    ring(G, 6, 21.5, 4.5, 4, 1.8, 'h', sph(4.5, 19.5, 5, 5));
    ring(G, 4, 13.5, 3.5, 4, 1.6, 'H', sph(2.5, 11.5, 4, 4.5));
    // the thin slice falling away
    G.poly([[20, 20], [28, 18], [25, 29]], 's', sph(23, 20, 7, 8, true));
    G.poly([[20, 20], [28, 18], [27.5, 19.5], [20.5, 21.5]], 'r', 3);
    [[18, 17], [17, 18], [29, 23], [30, 22]].forEach(function (p) { G.px(p[0], p[1], 'y', 3); });
    return { m: P('#c0c7d6'), M: P('#c0c7d6'), w: P('#ffffff', { line: false }), p: P('#5c6684'), h: P('#ff8a7a'), H: P('#ff8a7a'), s: P('#e46fc0'), r: P('#ece8de', { line: false }), y: P('#f5e1a4', { line: false }) };
  });

  // the refill cup (KV cache): a cup under the machine's nozzle, the old part already there, only the new drop falling in
  add('refill-cup', function (G) {
    G.rrect(12, 0, 9, 3, 1, 'n', cylH(1, 2));
    G.rect(15, 3, 3, 6, 'd', cyl(16, 2));
    G.line(24, 2, 19, 10, 's', 2); G.line(25, 2, 20, 10, 's', 3);
    var wall = function (px, py) { var k = (py - 9) / 17; return py >= 9 && py <= 26 && px >= 4 + k * 5 && px <= 28 - k * 5; };
    G.shape(wall, 'w', cyl(15, 12), 3, 9, 28, 26);
    G.shape(function (px, py) { var k = (py - 9) / 17; return py >= 10 && py <= 24.5 && px >= 6 + k * 5 && px <= 26 - k * 5; },
      function (x, y) { return y < 14 ? 'l' : 'c'; }, function (x, y) { return y === 14 ? 3 : cyl(15, 10)(x, y); }, 5, 10, 27, 25);
    G.rect(4, 9, 25, 1, 'w', 4);
    [[11, 17], [19, 16], [14, 21], [21, 20], [9, 15]].forEach(function (p, i) { G.px(p[0], p[1], 'b', i % 2 ? 2 : 3); });
    G.px(16, 13, 'D', 2); G.px(16, 12, 'D', 3);
    return { n: P('#97a2b8'), d: P('#7a3b1e'), D: P('#7a3b1e', { line: false }), s: P('#e46fc0', { line: false }), w: P('#ece8de'), l: P('#c0c7d6'), c: P('#7a3b1e'), b: P('#d9a066', { line: false }) };
  });

  // ================= world 9: the wall of trust =================
  // hallucination: a shiny golden speech bubble with a thin crack
  add('w9-bubble', function (G) {
    G.poly([[7, 19], [14, 19], [8, 28]], 'o', bevel);
    G.rrect(1, 3, 30, 18, 6, 'o', bevel);
    G.rrect(2, 4, 28, 16, 5, 'y', function (x, y) { var v = (x - 2) / 28 + (y - 4) / 16 * 0.9 + (bayer(x, y) - 0.5) * 0.18; return v < 0.45 ? 3 : v > 1.45 ? 1 : 2; });
    G.poly([[8.5, 18], [13, 18], [9, 25.5]], 'y', 2);
    G.rrect(5, 6, 6, 2, 1, 'w', 4); G.rect(5, 8, 2, 3, 'w', 4);
    // the crack: a thin zigzag from the top edge down into the bubble
    [[19, 4], [19, 5], [18, 6], [18, 7], [19, 8], [20, 9], [20, 10], [19, 11], [18, 12], [18, 13], [19, 14], [20, 15], [20, 16], [19, 17]].forEach(function (p, i) {
      G.px(p[0], p[1], 'k', 0); G.px(p[0] + 1, p[1], 'y', i < 7 ? 4 : 3);
    });
    G.px(21, 10, 'k', 0); G.px(22, 11, 'k', 0); G.px(17, 13, 'k', 0);
    return { o: P('#c98a1a'), y: P('#ffd76a'), w: P('#fff3c4', { line: false }), k: P('#3a2a10', { line: false }) };
  });

  // standardised test: clipboard with an answer sheet and a red tick
  add('w9-clipboard', function (G) {
    G.rrect(4, 3, 24, 27, 2, 'b', bevel);
    for (var y = 4; y < 29; y++) for (var x = 5; x < 27; x++) if (hash(x, y, 12) < 0.06) G.px(x, y, 'b', 1);
    G.rect(7, 6, 18, 21, 'p', bevel);
    G.rect(8, 26, 17, 1, 'p', 1);
    lines(G, [[9, 9, 8], [9, 13, 10], [9, 17, 12], [9, 21, 10], [9, 24, 8]], 'l', 2);
    // the ticks: two red checks next to the answers
    [[[18, 9], [19, 10], [20, 11], [21, 10], [22, 9], [23, 8]], [[19, 13], [20, 14], [21, 15], [22, 14], [23, 13], [24, 12]]].forEach(function (t) {
      t.forEach(function (p) { G.px(p[0], p[1], 'r', 2); G.px(p[0], p[1] + 1, 'r', 1); });
    });
    G.rrect(11, 0, 10, 6, 2, 'c', sph(13, 1, 9, 5, true));
    G.rect(14, 2, 4, 2, 'C', 1);
    return { b: P('#8a5a2b'), p: P('#ece8de'), l: P('#5c6684', { line: false }), r: P('#e0443a', { line: false }), c: P('#c0c7d6'), C: P('#c0c7d6', { line: false }) };
  });

  // calibration: a half-circle gauge with a needle, red, yellow and green bands and ticks
  add('w9-gauge', function (G) {
    var cx = 16, cy = 21;
    G.rrect(1, 23, 30, 3, 1, 'd', bevel);
    G.shape(function (px, py) { return py <= cy + 0.5 && Math.hypot(px - cx, py - cy) <= 15; }, 'm', sph(10, 10, 18, 14, true), 0, 5, 31, 22);
    G.shape(function (px, py) { var r = Math.hypot(px - cx, py - cy); return py <= cy && r <= 13 && r > 9.5; }, function (x, y) {
      var a = Math.atan2(cy - (y + 0.5), x + 0.5 - cx) * 180 / Math.PI; return a > 125 ? 'r' : a > 60 ? 'y' : 'g';
    }, function (x, y) { var r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); return r > 12 ? 1 : r < 10.6 ? 3 : 2; }, 2, 7, 30, 21);
    G.shape(function (px, py) { return py <= cy && Math.hypot(px - cx, py - cy) <= 9.5; }, 'w', function (x, y) { return y < 15 && bayer(x, y) < 0.5 ? 3 : 2; }, 6, 11, 26, 21);
    G.rect(1, 21, 30, 2, 'm', function (x, y) { return y === 21 ? 3 : 1; });
    // ticks on the face
    [160, 120, 90, 60, 20].forEach(function (d) { var t = d * Math.PI / 180; G.px(Math.floor(cx + Math.cos(t) * 8.2), Math.floor(cy - Math.sin(t) * 8.2), 't', 1); });
    // the needle, leaning to the green side
    G.line(16, 20, 22, 13, 'k', 0); G.line(15, 20, 21, 13, 'k', 1);
    G.ell(16, 20, 2.2, 1.8, 'D', sph(15.3, 19.3, 2.4, 2.2, true));
    return { m: P('#c0c7d6'), w: P('#ece8de'), r: P('#ff6b5e', { line: false }), y: P('#ffd76a', { line: false }), g: P('#3ddc97', { line: false }), t: P('#14110a', { line: false }), k: P('#14110a', { flat: true, line: false }), d: P('#3d4a6b'), D: P('#3d4a6b') };
  });

  // guardrails: a stone gate with a sensor light on each post (one checks what comes in, one what goes out)
  add('w9-guard-gate', function (G) {
    var brick = function (x, y) { var row = Math.floor((y - 2) / 5), xx = x + (row % 2) * 4; if ((y - 2) % 5 === 4 || xx % 8 === 7) return 'M'; return (row + Math.floor(xx / 8)) % 2 ? 's' : 'S'; };
    G.rect(0, 2, 32, 7, brick, bevel);
    G.rect(0, 9, 8, 21, brick, bevel); G.rect(24, 9, 8, 21, brick, bevel);
    G.rect(0, 30, 32, 2, 'd', bevel);
    // the opening's shadow under the lintel
    G.rect(8, 9, 16, 1, 'd', 1);
    // the sensors: a dark slot with a lit lens, each with a small glow
    [[3, 'a'], [25, 'A']].forEach(function (s) {
      G.rrect(s[0], 13, 4, 7, 1, 'k', sunk);
      G.ell(s[0] + 2, 16.5, 1.4, 2.4, s[1], sph(s[0] + 1.6, 15.5, 1.6, 2.6, true));
    });
    [[8, 15], [8, 17], [23, 15], [23, 17], [8, 16], [23, 16]].forEach(function (p, i) { if (i < 4) G.px(p[0], p[1], 'z', 3); });
    return { s: P('#a39a8c'), S: P('#a39a8c'), M: P('#5a5249', { line: false }), d: P('#5a5249'), k: P('#14110a'), a: P('#7ee0ff', { line: false }), A: P('#7ee0ff', { line: false }), z: P('#7ee0ff', { line: false }) };
  });

  // jailbreak: a party mask with a fake moustache
  add('w9-disguise', function (G) {
    G.ell(9, 13, 8, 6, 'p', sph(6, 10, 9, 7, true));
    G.ell(23, 13, 8, 6, 'p', sph(20, 10, 9, 7, true));
    G.rect(14, 11, 4, 6, 'p', 2);
    G.rrect(14, 16, 4, 5, 2, 'p', cyl(15.5, 2.5));
    // the eye holes
    G.ell(9.5, 13.5, 3, 2.3, 'k', 0); G.ell(22.5, 13.5, 3, 2.3, 'k', 0);
    G.px(3, 9, 'P', 4); G.px(4, 8, 'P', 4); G.px(17, 9, 'P', 3);
    // the moustache: two curled halves
    G.ell(11.5, 23, 5, 2.6, 'm', grain(sph(10, 22, 6, 3), 0.15, 0.1, 9));
    G.ell(20.5, 23, 5, 2.6, 'm', grain(sph(19, 22, 6, 3), 0.15, 0.1, 9));
    G.ell(6.5, 21.5, 1.8, 1.8, 'm', 2); G.ell(25.5, 21.5, 1.8, 1.8, 'm', 1);
    G.px(16, 22, 'M', 0);
    return { p: P('#e46fc0'), P: P('#ff9ad8', { line: false }), k: P('#14110a', { flat: true }), m: P('#d9a066'), M: P('#d9a066', { line: false }) };
  });

  // prompt injection: an open envelope with a red note sticking out
  add('w9-envelope', function (G) {
    // the inside of the envelope, behind the note
    G.poly([[2, 14], [30, 14], [16, 6]], 'E', 1);
    G.rect(10, 2, 13, 18, 'r', bevel);
    G.rect(12, 4, 9, 14, 'R', bevel);
    // the hidden order: marks in ink that is hard to see
    [[14, 6, 5], [14, 9, 3], [14, 12, 4]].forEach(function (l) { G.rect(l[0], l[1], l[2], 2, 'k', 0); });
    G.rrect(2, 14, 28, 15, 1, 'e', bevel);
    // the folds: a V from the top corners and the bottom corners towards the middle
    G.line(3, 15, 16, 23, 'l', 1); G.line(29, 15, 16, 23, 'l', 1);
    G.line(3, 27, 12, 21, 'l', 2); G.line(29, 27, 20, 21, 'l', 2);
    return { E: P('#97a2b8'), r: P('#e0443a'), R: P('#ff8a7a'), k: P('#e0443a', { flat: true, line: false }), e: P('#ece8de'), l: P('#97a2b8', { line: false }) };
  });

  // red teaming: a helmet with a red lamp switched on
  add('w9-helmet', function (G) {
    G.ell(16, 21, 13.5, 16, 'h', sph(10, 9, 16, 15, true), function (px, py) { return py < 21; });
    G.rect(14, 5, 4, 15, 'H', cyl(15.5, 2.5, true));
    G.rrect(0, 20, 32, 4, 1, 'd', bevel);
    G.rect(3, 24, 26, 1, 'd', 1);
    // the lamp
    G.rrect(9, 7, 14, 11, 3, 'm', bevel);
    G.ell(16, 12.5, 4.2, 3.6, 'r', sph(14.6, 11.2, 4.4, 4, true));
    G.rect(14, 11, 2, 1, 'R', 4);
    // light rays on both sides
    [[5, 9], [4, 12], [5, 15], [27, 9], [28, 12], [27, 15]].forEach(function (p) { G.px(p[0], p[1], 'L', 4); G.px(p[0] + (p[0] < 16 ? -1 : 1), p[1], 'L', 3); });
    [[5, 18], [27, 18]].forEach(function (p) { G.px(p[0], p[1], 'v', 1); });
    return { h: P('#f4b740'), H: P('#f4b740'), d: P('#b07d1a'), m: P('#6b7a9e'), r: P('#ff3b3b'), R: P('#ffd2cc', { line: false }), L: P('#ffd2cc', { line: false }), v: P('#b07d1a', { line: false }) };
  });

  // ================= world 10: the agents' frontier =================
  // RAG: a small bookshelf with coloured books
  add('w10-bookshelf', function (G) {
    G.rect(3, 26, 3, 5, 'd', 1); G.rect(26, 26, 3, 5, 'd', 1);
    G.rrect(2, 1, 28, 26, 1, 'w', bevel);
    G.rect(4, 3, 24, 11, 'd', function (x, y) { return y < 5 || x < 6 ? 0 : 1; });
    G.rect(4, 16, 24, 8, 'd', function (x, y) { return y < 18 || x < 6 ? 0 : 1; });
    for (var x = 2; x < 30; x++) if (hash(x, 9, 6) < 0.3) G.px(x, 1, 'w', 2);
    // standing books, each lit on its left side, with a pale label band
    [[6, 'a', 4], [10, 'a', 5], [13, 'b', 3], [17, 'b', 4], [21, 'c', 3], [24, 'c', 2]].forEach(function (b, i) {
      var top = 4 + b[2] - 1, w = i % 2 ? 3 : 4;
      G.rect(b[0], top, w, 14 - top, b[1], function (xx) { return xx === b[0] ? 3 : xx === b[0] + w - 1 ? 1 : 2; });
      G.rect(b[0], top + 3, w, 1, 'p', 2);
    });
    G.poly([[25, 13.5], [27.5, 5], [29, 5.5], [27, 13.5]], 'a', bevel);
    // lower shelf: a pile lying down and a few leaning
    G.rect(6, 21, 10, 3, 'a', function (x, y) { return y === 21 ? 3 : y === 23 ? 1 : 2; });
    G.rect(7, 19, 8, 2, 'c', function (x, y) { return y === 19 ? 3 : 2; });
    G.rect(19, 18, 8, 3, 'b', function (x, y) { return y === 18 ? 3 : 2; });
    G.rect(18, 21, 9, 3, 'c', function (x, y) { return y === 21 ? 3 : y === 23 ? 1 : 2; });
    return { w: P('#a0703a'), d: P('#5e3c1c', { line: false }), a: P('#4cc9f0', { line: false }), b: P('#f4b740', { line: false }), c: P('#e46fc0', { line: false }), p: P('#ece8de', { line: false }) };
  });

  // external memory: a spiral notebook with a pencil
  add('w10-notebook', function (G) {
    G.rrect(2, 4, 21, 25, 2, 'c', bevel);
    G.rect(4, 7, 17, 20, 'p', bevel);
    lines(G, [[6, 10, 13], [6, 13, 12], [6, 16, 13], [6, 19, 11], [6, 22, 8]], 'l', 2);
    G.rect(6, 10, 1, 13, 'r', 2);
    // the spiral: rings over the top edge
    for (var x = 4; x <= 20; x += 3) { G.rrect(x, 1, 2, 6, 1, 's', cyl(x + 0.8, 1.2, true)); G.px(x + 1, 5, 'h', 0); }
    // the pencil
    G.rrect(26, 3, 4, 3, 1, 'e', sph(27, 3.5, 3, 3));
    G.rect(26, 6, 4, 1, 'm', 3);
    G.rect(26, 7, 4, 17, 'y', cyl(27.6, 2.2, true));
    G.poly([[26, 24], [30, 24], [28, 29]], 'w', 2);
    G.rect(27, 27, 2, 2, 'k', 0);
    return { c: P('#4cc9f0'), p: P('#ece8de'), l: P('#97a2b8', { line: false }), r: P('#ff8a7a', { line: false }), s: P('#c0c7d6'), h: P('#14110a', { flat: true, line: false }), e: P('#ff8a7a'), m: P('#c0c7d6'), y: P('#f4b740'), w: P('#e0b48c'), k: P('#14110a', { flat: true, line: false }) };
  });

  // tools: a red toolbox with a calculator on top
  add('w10-toolbox', function (G) {
    G.rrect(9, 0, 14, 12, 2, 'g', bevel);
    G.rect(11, 2, 10, 3, 's', function (x, y) { return y === 2 ? 3 : 2; });
    G.rect(18, 3, 2, 1, 'S', 1);
    for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) { G.rect(11 + c * 3, 6 + r * 3, 2, 2, 'w', bevel); }
    // the handle
    G.rrect(8, 11, 16, 5, 2, 'm', sph(10, 11, 14, 6, true));
    for (var hy = 13; hy < 16; hy++) for (var hx = 10; hx < 22; hx++) G.set(hx, hy, '');
    // the box: lid, band, body
    G.rrect(1, 15, 30, 6, 1, 'r', cylH(17.5, 3.5, true));
    G.rect(1, 21, 30, 2, 'd', bevel);
    G.rrect(1, 23, 30, 7, 1, 'R', bevel);
    G.rrect(12, 18, 8, 3, 1, 'm', bevel); G.rect(15, 19, 2, 1, 'k', 0);
    for (var x = 2; x < 30; x += 7) G.px(x, 26, 'R', 1);
    return { g: P('#2b3a3f'), s: P('#9ae6b4'), S: P('#2b3a3f', { line: false }), w: P('#ece8de'), m: P('#c0c7d6'), r: P('#e0443a'), R: P('#e0443a'), d: P('#8a2a22'), k: P('#14110a', { flat: true, line: false }) };
  });

  // permissions: a phone set up for a child (open apps, a padlocked one, an empty slot for what does not show up)
  add('w10-kid-phone', function (G) {
    G.rrect(6, 1, 20, 30, 4, 'm', sph(11, 6, 18, 26, true));
    G.rect(8, 4, 16, 20, 'n', function (x, y) { return (x + y) < 16 && bayer(x, y) < 0.5 ? 3 : y > 21 ? 1 : 2; });
    // open apps
    [[10, 6], [17, 6], [10, 12], [10, 18]].forEach(function (a) { G.rrect(a[0], a[1], 5, 5, 1, 'a', bevel); G.px(a[0] + 1, a[1] + 1, 'a', 4); });
    // the slot of what does not show up: just a dashed outline
    for (var i = 0; i < 5; i++) { if (i % 2 === 0) { G.px(17 + i, 12, 'o', 2); G.px(17 + i, 16, 'o', 2); G.px(17, 12 + i, 'o', 2); G.px(21, 12 + i, 'o', 2); } }
    // the padlocked app
    G.rrect(17, 18, 5, 5, 1, 'y', bevel);
    G.ell(19.5, 18.5, 1.6, 1.6, 'k', 0, function (px, py) { return py < 19 && Math.hypot(px - 19.5, py - 18.5) > 0.9; });
    G.rect(19, 20, 1, 2, 'k', 0);
    G.rrect(13, 26, 6, 3, 1, 'w', sunk);
    G.rect(13, 2, 6, 1, 'k', 0);
    return { m: P('#c0c7d6'), n: P('#2b3a6b'), a: P('#3ddc97'), o: P('#ece8de', { line: false }), y: P('#f4b740'), k: P('#14110a', { flat: true, line: false }), w: P('#ffffff') };
  });

  // MCP: a wall socket, one outlet empty and one with a plug in
  add('w10-socket', function (G) {
    G.rrect(5, 1, 22, 22, 3, 'l', bevel);
    G.rrect(7, 3, 18, 18, 2, 'w', function (x, y) { return x + y < 13 ? 3 : x + y > 41 ? 1 : 2; });
    // the empty outlet: two slots
    G.rrect(10, 4, 12, 7, 2, 'W', sunk);
    G.rect(12, 6, 2, 3, 'k', 0); G.rect(18, 6, 2, 3, 'k', 0);
    // the plug in the lower outlet, and its cord
    G.rrect(10, 12, 12, 8, 2, 'W', sunk);
    G.rrect(11, 13, 10, 8, 2, 'p', sph(13, 14, 10, 8, true));
    G.rect(14, 21, 4, 4, 'P', cyl(15.5, 2.5));
    G.shape(function (px, py) { var dx = px - 23, dy = py - 24; var r = Math.hypot(dx, dy); return (px < 23 && px >= 14 && px <= 18 && py >= 24) ? false : (dx <= 0 && dy >= 0 && r >= 4.5 && r <= 7) || (px >= 23 && px <= 31 && py >= 28.5 && py <= 31); }, 'P', cylH(29.5, 1.5), 15, 24, 31, 31);
    return { l: P('#97a2b8'), w: P('#ece8de'), W: P('#ece8de'), k: P('#14110a', { flat: true }), p: P('#4cc9f0'), P: P('#4cc9f0') };
  });

  // agent cycle: a circular arrow with a chequered finish flag inside
  add('w10-loop', function (G) {
    var cx = 15, cy = 16;
    G.shape(function (px, py) {
      var r = Math.hypot(px - cx, py - cy), a = Math.atan2(py - cy, px - cx) * 180 / Math.PI;
      return r >= 10.5 && r <= 13.5 && !(a > -38 && a < -8);
    }, 'a', function (x, y) { var r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r; var k = r > 12.5 ? 1 : r < 11.3 ? 3 : 2; return nx + ny < -0.6 ? Math.min(4, k + 1) : nx + ny > 0.8 ? Math.max(1, k - 1) : k; }, 0, 0, 31, 31);
    // the arrow head, at the gap, pointing down along the circle (clockwise)
    G.poly([[20, 6.5], [31, 7], [26, 13.5]], 'A', bevel);
    // the finish flag
    G.rect(10, 9, 2, 15, 'm', cyl(10.6, 1.4, true));
    G.ell(10.8, 8.5, 1.4, 1.4, 'm', 3);
    G.rect(12, 9, 9, 7, function (x, y) { return (Math.floor((x - 12) / 2) + Math.floor((y - 9) / 2)) % 2 ? 'k' : 'f'; }, function (x, y) { return y === 9 ? 3 : 2; });
    return { a: P('#7ee0c3'), A: P('#7ee0c3'), m: P('#c0c7d6'), f: P('#ffffff'), k: P('#14110a', { flat: true }) };
  });

  // observability: glowing footprints leading to a small clock
  add('w10-trail', function (G) {
    // the clock
    G.ell(26.5, 5.5, 5, 5, 'm', sph(25, 4, 6, 6, true));
    G.ell(26.5, 5.5, 3.5, 3.5, 'w', 2);
    G.rect(26, 3, 1, 3, 'k', 0); G.rect(26, 5, 3, 1, 'k', 0);
    G.px(24, 3, 'w', 4);
    // the footprints (sole and heel, left and right), from the bottom left up to the clock; the newest glows most
    [[3.5, 25.5], [9.5, 18.5], [13, 11], [19, 4]].forEach(function (f, i) {
      var m = i === 3 ? 'G' : 'g';
      G.ell(f[0], f[1], 2, 2.7, m, sph(f[0] - 0.3, f[1] - 0.6, 3.6, 4.4, true));
      G.ell(f[0] + 0.3, f[1] + 4.6, 1.5, 1.4, m, sph(f[0] + 0.1, f[1] + 4.3, 2.6, 2.4, true));
      G.px(Math.floor(f[0]) - 1, Math.floor(f[1]) - 2, m, 4);
    });
    [[7, 24], [12, 17], [16, 9], [22, 2], [17, 13]].forEach(function (p, i) { G.px(p[0], p[1], 's', i % 2 ? 3 : 4); });
    return { m: P('#c0c7d6'), w: P('#ffffff'), k: P('#14110a', { flat: true, line: false }), g: P('#7ee0c3'), G: P('#c8fff0'), s: P('#c8fff0', { line: false }) };
  });

  // ================= the model fair =================
  // the stall of rules: a chalkboard with an "if..., then..." chart (a choice, two outcomes) on an easel
  add('fair-rules', function (G) {
    G.rect(5, 22, 2, 8, 'd', cyl(5.8, 1.4)); G.rect(25, 22, 2, 8, 'd', cyl(25.8, 1.4));
    G.rrect(3, 29, 6, 2, 1, 'd', bevel); G.rrect(23, 29, 6, 2, 1, 'd', bevel);
    G.rrect(1, 2, 30, 21, 1, 'b', grain(function () { return -1; }, 0, 0));
    for (var x = 2; x < 30; x++) if (hash(x, 4, 21) < 0.3) G.px(x, 3, 'b', 2);
    G.rect(3, 4, 26, 17, 'g', function (x, y) { var h = hash(x, y, 22); return y < 6 ? 1 : h < 0.07 ? 3 : h > 0.94 ? 1 : 2; });
    // the chart in chalk: lines from the choice down to the two outcomes
    G.line(13, 12, 8, 16, 'Y', 2); G.line(19, 12, 24, 16, 'Y', 2);
    G.shape(function (px, py) { return Math.abs(px - 16) + Math.abs(py - 9.5) <= 4.6; }, 'y', sph(14.5, 8, 5, 5, true), 11, 4, 21, 15);
    G.rrect(5, 15, 5, 4, 1, 'w', bevel); G.rrect(22, 15, 5, 4, 1, 'w', bevel);
    G.rect(23, 20, 4, 1, 'w', 3);
    return { b: P('#8a5a2b'), d: P('#5e3c1c'), g: P('#2f4f3a', { line: false }), y: P('#f5e1a4'), Y: P('#f5e1a4', { line: false }), w: P('#ece8de') };
  });

  // the stall of examples: a slice of watermelon, and above it a small grey arrow branching between two leaves
  add('fair-melon', function (G) {
    G.rect(19, 3, 2, 10, 't', cyl(19.8, 1.4, true));
    G.poly([[16, 7], [20, 1.5], [24, 7]], 'T', bevel);
    G.line(19, 7, 15, 10, 't', 2); G.line(20, 7, 25, 10, 't', 2);
    G.ell(13, 9, 2.4, 1.5, 'l', sph(12.4, 8.4, 2.6, 1.8, true)); G.ell(27, 9, 2.4, 1.5, 'l', sph(26.4, 8.4, 2.6, 1.8, true));
    // the slice: rind, white band, red flesh with seeds
    var cx = 15.5, cy = 15;
    G.ell(cx, cy, 14.5, 13, 'g', function (x, y) { var a = (x + 0.5 - cx) / 14.5; return a < -0.5 ? 3 : a > 0.55 ? 1 : 2; }, function (px, py) { return py > cy; });
    G.rect(1, 15, 29, 1, 'g', 3);
    G.ell(cx, cy, 12.6, 11.2, 'w', 2, function (px, py) { return py > cy; });
    G.ell(cx, cy, 11.2, 9.8, 'r', sph(10, 13, 15, 14), function (px, py) { return py > cy; });
    G.rect(4, 16, 23, 1, 'r', 3);
    [[9, 18], [14, 20], [19, 18], [22, 20], [12, 23], [17, 23], [7, 19]].forEach(function (s) { G.px(s[0], s[1], 'k', 0); G.px(s[0], s[1] + 1, 'k', 0); G.px(s[0] - 1, s[1], 'r', 4); });
    return { t: P('#c0c7d6'), T: P('#c0c7d6'), l: P('#3ddc97'), g: P('#2f7a45'), w: P('#ece8de', { line: false }), r: P('#ff6b6b', { line: false }), k: P('#14110a', { flat: true, line: false }) };
  });

  // three ways to learn: three laundry baskets (one with a tag on each piece, one in piles by colour, one that only shows the result)
  add('fair-baskets', function (G) {
    [1, 12, 23].forEach(function (x0, i) {
      G.poly([[x0 + 0.5, 16], [x0 + 8.5, 16], [x0 + 7.5, 27], [x0 + 1.5, 27]], 'b', function (x, y) {
        var weave = (Math.floor(x / 2) + Math.floor(y / 2)) % 2; return x <= x0 + 1 ? 3 : x >= x0 + 7 ? 1 : weave ? 2 : 3;
      });
      G.rrect(x0, 14, 9, 3, 1, 'w', cylH(15.5, 1.5, true));
      G.rrect(x0 + 2, 27, 2, 2, 1, 'w', 1); G.rrect(x0 + 6, 27, 2, 2, 1, 'w', 1);
      for (var y = 19; y < 26; y += 3) G.rect(x0 + 2, y, 6, 1, 'W', 1);
    });
    // 1: a piece with its tag
    G.rrect(2, 9, 7, 6, 1, 'c', bevel);
    G.rrect(1, 4, 4, 4, 1, 'y', bevel); G.line(3, 8, 4, 10, 'y', 1);
    // 2: piles by colour, without tags
    G.rrect(13, 10, 4, 5, 1, 'a', bevel); G.rrect(17, 9, 4, 6, 1, 'c', bevel);
    G.rrect(14, 7, 3, 3, 1, 'a', bevel);
    // 3: only a sparkle after the wash (it came out right)
    G.rect(27, 3, 2, 9, 's', 3); G.rect(24, 6, 8, 2, 's', 3); G.rect(27, 6, 2, 2, 's', 4);
    G.px(25, 11, 'S', 4); G.px(31, 3, 'S', 4);
    return { b: P('#d9a066'), w: P('#8a5a2b'), W: P('#8a5a2b', { line: false }), y: P('#f5e1a4'), a: P('#4cc9f0'), c: P('#e46fc0'), s: P('#ffd76a'), S: P('#ffd76a', { line: false }) };
  });

  // the stall of images: a small frame slides over a picture and lights up the points where there is an edge
  add('fair-grid', function (G) {
    G.rrect(2, 4, 28, 24, 1, 'd', function (x, y) { return y < 6 || x < 4 ? 3 : 2; });
    G.rect(4, 6, 24, 20, 'D', function (x, y) { return bayer(x, y) < 0.12 ? 3 : 2; });
    // the lit edge points, along a diagonal
    [[17, 8], [19, 10], [21, 12], [23, 14], [25, 16], [9, 19], [11, 21], [13, 23]].forEach(function (p) { G.rect(p[0], p[1], 2, 2, 'y', 3); G.px(p[0], p[1], 'y', 4); });
    // the sliding frame (the filter), sticking out a little: it moves
    G.rrect(4, 5, 11, 11, 1, 'f', bevel);
    G.rect(6, 7, 7, 7, 'D', 1);
    G.rect(8, 8, 2, 5, 'y', 3); G.px(8, 8, 'y', 4);
    G.rect(30, 6, 2, 3, 'f', 3); G.rect(30, 9, 1, 1, 'f', 1);
    return { d: P('#263049'), D: P('#263049', { line: false }), f: P('#ffd76a'), y: P('#4cc9f0', { line: false }) };
  });

  // the noise stall: a canvas on an easel, half static, half the picture coming out of it
  add('fair-easel', function (G) {
    G.line(9, 21, 15, 29, 'e', 2); G.line(10, 21, 16, 29, 'e', 1);
    G.line(23, 21, 17, 29, 'e', 2); G.line(22, 21, 16, 29, 'e', 1);
    G.rrect(3, 4, 26, 18, 1, 'f', grain(function () { return -1; }, 0, 0));
    for (var x = 4; x < 28; x++) if (hash(x, 5, 23) < 0.3) G.px(x, 5, 'f', 2);
    // the static
    G.rect(5, 6, 11, 14, function (x, y) { return hash(x, y, 24) < 0.5 ? 'n' : 'N'; }, function (x, y) { return hash(y, x, 25) < 0.5 ? 2 : 3; });
    // the picture appearing: sky, sun, a hill
    G.rect(16, 6, 11, 14, 's', function (x, y) { return y < 9 ? 3 : y < 10 && bayer(x, y) < 0.5 ? 3 : 2; });
    G.ell(23.5, 9, 2.2, 2.2, 'u', sph(23, 8.4, 2.4, 2.4, true));
    G.ell(19, 22, 10, 7, 'g', sph(16, 17, 10, 7), function (px, py) { return px >= 15 && px <= 27 && py <= 20; });
    // where the two meet, the static fades into the picture
    for (var y = 6; y < 20; y++) for (var x2 = 14; x2 < 19; x2++) if (bayer(x2, y) < (x2 - 13) / 6 && x2 < 16) G.px(x2, y, G.at(x2 + 3, y) || 's', 2);
    return { f: P('#8a5a2b'), e: P('#5e3c1c'), n: P('#97a2b8', { line: false }), N: P('#ece8de', { line: false }), s: P('#9ad1e8', { line: false }), u: P('#ffd76a', { line: false }), g: P('#3f8f4e', { line: false }) };
  });

  // the empty stall: no one inside, a question mark sign and rulers hanging, each with the finish line somewhere else
  add('fair-question', function (G) {
    G.rect(3, 4, 2, 27, 'p', cyl(3.8, 1.4)); G.rect(27, 4, 2, 27, 'p', cyl(27.8, 1.4));
    // the awning: stripes and a scalloped edge
    G.rrect(1, 0, 30, 5, 1, function (x) { return Math.floor((x - 1) / 3) % 2 ? 'w' : 'r'; }, cylH(2, 2.5));
    for (var x = 1; x < 31; x++) { var m = Math.floor((x - 1) / 3) % 2 ? 'w' : 'r'; G.px(x, 5, m, 1); if ((x - 1) % 3 === 1) G.px(x, 6, m, 1); }
    // the counter
    G.rect(3, 23, 26, 3, 'c', function (x, y) { return y === 23 ? 3 : 2; });
    G.rect(3, 26, 26, 2, 'C', 1);
    // the question mark
    G.shape(function (px, py) { var r = Math.hypot(px - 16, py - 11.5); return r >= 2.5 && r <= 5 && !(px < 16 && py > 11.5); }, 'q', sph(14, 9, 6, 6, true), 10, 6, 22, 17);
    G.rect(15, 15, 3, 3, 'q', 2); G.rect(15, 20, 3, 2, 'q', 3);
    // the rulers: each one marks the finish at a different height
    [[7, 12, 9], [23, 14, 13]].forEach(function (r) {
      G.rect(r[0] + 1, 6, 1, 2, 'k', 1);
      G.rect(r[0], 8, 3, r[1], 'l', bevel);
      for (var y = 9; y < 8 + r[1]; y += 2) G.px(r[0] + 2, y, 'k', 1);
      G.rect(r[0], r[2], 3, 1, 'z', 3);
    });
    return { p: P('#8a5a2b'), r: P('#e46fc0'), w: P('#ece8de'), c: P('#5e3c1c'), C: P('#5e3c1c'), q: P('#f5e1a4'), l: P('#ece8de'), k: P('#5e3c1c', { line: false }), z: P('#e46fc0', { line: false }) };
  });
})();
