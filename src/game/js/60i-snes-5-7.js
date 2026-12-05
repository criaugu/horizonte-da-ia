/* 16-bit drawings (auditoria/horizonte/brief-2d.md) for world 5 (the neuron workshop), world 6 (the training
   forge) and world 7 (the post-training school). Each one is the SAME object as its pixel art (60a-sprites-5-6.js,
   60b-sprites-7-8.js), with the same base colours, redrawn at 32 × 32 with the tools of 60h-snes.js:
   light from the top left, ramps of tone, selective outline, a little dithering.
   Pure data: nothing runs at load besides registering the drawings. */
(function () {
  var K = HZ.snes.kit, P = K.P, sph = K.sph, cyl = K.cyl, cylH = K.cylH, hash = K.hash, bayer = K.bayer;
  var add = HZ.snes.add;

  // ---------- small helpers ----------
  // a glyph from rows of '#', scaled (s × s per cell)
  function glyph(G, rows, x, y, m, t, s) {
    s = s || 1;
    rows.forEach(function (row, ry) { row.split('').forEach(function (ch, rx) { if (ch === '#') G.rect(x + rx * s, y + ry * s, s, s, m, t); }); });
  }
  // bold digits, 5 × 7 (2-pixel strokes), and small ones, 3 × 5
  var BOLD = {
    0: ['.###.', '##.##', '##.##', '##.##', '##.##', '##.##', '.###.'],
    1: ['.##', '###', '.##', '.##', '.##', '.##', '###'],
    2: ['.###.', '##.##', '...##', '..##.', '.##..', '##...', '#####'],
    9: ['.###.', '##.##', '##.##', '.####', '...##', '..##.', '.##..']
  };
  var SMALL = {
    1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'],
    3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#']
  };
  // a ring (wheel, torus) lit from the top left: the normal turns across its thickness
  function torus(cx, cy, R, hw) {
    return function (x, y) {
      var dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.hypot(dx, dy) || 1, t = Math.max(-1, Math.min(1, (r - R) / hw));
      var nx = dx / r * t * 0.9, ny = dy / r * t * 0.9, q = 1 - nx * nx - ny * ny, nz = q > 0 ? Math.sqrt(q) : 0;
      var v = (nx * -0.5 + ny * -0.62 + nz * 0.6) / 0.988 + (bayer(x, y) - 0.5) * 0.16;
      return v < 0.16 ? 1 : v < 0.58 ? 2 : v < 0.9 ? 3 : 4;
    };
  }
  // fix the bevel of a material now, before writing on it (otherwise every word would get a bevel of its own)
  function bake(G, m) {
    var t = G.t.slice();
    for (var y = 0; y < G.h; y++) for (var x = 0; x < G.w; x++) {
      var i = y * G.w + x;
      if (G.m[i] !== m || G.t[i] >= 0) continue;
      var lit = G.at(x, y - 1) !== m || G.at(x - 1, y) !== m, dark = G.at(x, y + 1) !== m || G.at(x + 1, y) !== m;
      t[i] = lit && dark ? 2 : lit ? 3 : dark ? 1 : 2;
    }
    G.t = t;
  }
  // a line of text on paper: base tone, with a lighter pixel here and there so it reads as words
  function words(G, x, y, w, m, seed) {
    for (var i = 0; i < w; i++) { if (hash(x + i, y, seed || 1) < 0.12 && i > 1 && i < w - 2) continue; G.px(x + i, y, m, 2); }
  }

  // ================= world 5: the neuron workshop =================
  // a mixing-desk knob with tick marks around it (the weights), over a strip of the desk
  add('w5-knob', function (G) {
    G.rrect(1, 25, 30, 7, 1, 'd', -1);
    G.rect(3, 27, 26, 3, 'm', -2);
    [6, 14, 22].forEach(function (x) { G.rect(x, 27, 3, 3, 'y', 2); G.px(x, 27, 'y', 4); G.px(x + 1, 27, 'y', 3); });
    G.ell(16, 23.6, 9, 1.6, 'D', 1);
    // the knurled rim, then the cap with its pointer
    G.ell(16, 13, 10.5, 10, function (x, y) { var a = Math.atan2(y + 0.5 - 13, x + 0.5 - 16); return Math.floor((a + Math.PI) / (Math.PI / 12)) % 2 ? 'K' : 'R'; }, sph(12, 9, 11, 10.5));
    G.ell(16, 12.5, 7.5, 7.2, 'k', sph(13.5, 10, 8, 8, true));
    G.line(16, 13, 21, 7, 'w', 0); G.line(17, 13, 22, 7, 'w', 0); G.line(16, 12, 21, 6, 'w', 1);
    // tick marks around it (yellow): top, top corners, sides
    [[15, 0, 2, 2], [4, 3, 2, 2], [26, 3, 2, 2], [0, 12, 2, 2], [30, 12, 2, 2]].forEach(function (t) { G.rect(t[0], t[1], t[2], t[3], 'y', 3); G.px(t[0], t[1], 'y', 4); });
    return { d: P('#c0c7d6'), D: P('#3a3f4f', { line: false }), m: P('#3a3f4f'), y: P('#f4b740', { line: false }), K: P('#8d97b5'), R: P('#8d97b5'), k: P('#d8dce6'), w: P('#1b1b1b', { flat: true, line: false }) };
  });

  // a round node with three wires coming in and one going out (the unit)
  add('w5-neuron', function (G) {
    // three input wires: each a little cable, lit on top, with a plug at the left
    [[1, 5, 14, 12], [1, 16, 14, 16], [1, 27, 14, 20]].forEach(function (w) {
      G.line(w[0], w[1], w[2], w[3], 'w', 3); G.line(w[0], w[1] + 1, w[2], w[3] + 1, 'w', 1);
      G.rrect(0, w[1] - 1, 3, 4, 1, 'W', -1);
    });
    // the output: a green lead
    G.rrect(26, 13, 6, 6, 1, 'o', cylH(15.5, 3.5, true));
    G.ell(20, 16, 8.5, 8.5, 'n', sph(17, 13, 9.5, 9.5, true));
    G.ell(17, 12.5, 2.4, 1.6, 'h', 4);
    // the sum inside: a faint Σ engraved on the body
    glyph(G, ['####', '#...', '.#..', '#...', '####'], 19, 14, 'N', 1);
    return { w: P('#c0c7d6'), W: P('#c0c7d6'), n: P('#f4b740'), N: P('#f4b740', { line: false }), h: P('#fff0c4', { line: false }), o: P('#3ddc97') };
  });

  // a chalk board showing a flat line that bends upwards (the ReLU activation)
  add('w5-relu', function (G) {
    G.rect(15, 21, 3, 8, 'd', cyl(16.5, 2));
    G.rrect(9, 28, 15, 4, 1, 'D', -1);
    G.rrect(2, 2, 28, 20, 1, 'b', -1);
    G.rect(4, 4, 24, 16, 'p', function (x, y) { return y < 6 ? 1 : (y < 7 && bayer(x, y) < 0.5) ? 1 : 2; });
    // faint chalk axes
    for (var x = 5; x < 27; x++) if (x % 2) G.px(x, 17, 'a', 3);
    for (var y = 5; y < 19; y++) if (y % 2) G.px(15, y, 'a', 3);
    // the curve: flat at zero, then rising
    G.rect(5, 15, 11, 2, 'l', 3); G.rect(5, 16, 11, 1, 'l', 2);
    G.line(15, 15, 25, 5, 'l', 3); G.line(16, 15, 26, 5, 'l', 3); G.line(16, 16, 26, 6, 'l', 2);
    G.px(26, 5, 'l', 4); G.px(25, 5, 'l', 4);
    return { b: P('#c0c7d6'), p: P('#1b2430'), a: P('#1b2430', { line: false }), l: P('#3ddc97', { line: false }), d: P('#a9b2cc'), D: P('#a9b2cc') };
  });

  // a workbench taller in the middle, with a column of lamps, some lit (the MLP: widen, light up, narrow)
  add('w5-workbench', function (G) {
    G.rect(11, 27, 2, 4, 'd', cyl(12, 1.5)); G.rect(19, 27, 2, 4, 'd', cyl(20, 1.5));
    G.rrect(9, 30, 6, 2, 1, 'd', 1); G.rrect(17, 30, 6, 2, 1, 'd', 1);
    G.rrect(2, 10, 28, 12, 1, 'k', -1);
    G.rrect(10, 3, 12, 25, 1, 'K', -1);
    // the side panels (cyan screens) and the lamp column
    [4, 22].forEach(function (x) { G.rect(x, 12, 6, 8, 'a', function (xx, yy) { return yy === 12 ? 3 : yy === 13 && bayer(xx, yy) < 0.5 ? 3 : (xx - x + yy) % 5 === 0 ? 3 : 2; }); });
    G.rect(12, 5, 8, 21, 'm', -2);
    for (var i = 0; i < 5; i++) {
      var y = 6 + i * 4, lit = [[1, 0], [0, 1], [1, 1], [0, 1], [1, 0]][i];
      [13, 17].forEach(function (x, j) {
        if (lit[j]) { G.ell(x + 1.5, y + 1.5, 1.6, 1.6, 'Y', sph(x + 1, y + 1, 1.8, 1.8, true)); G.px(x + 1, y + 1, 'Y', 4); }
        else G.rect(x, y, 3, 3, 'o', function (xx, yy) { return xx === x && yy === y ? 3 : 2; });
      });
    }
    return { k: P('#e8e2d0'), K: P('#e8e2d0'), m: P('#5c6684'), Y: P('#ffd76a', { line: false }), o: P('#2b2f3a', { line: false }), a: P('#4cc9f0', { line: false }), d: P('#c0c7d6') };
  });

  // a funnel: a big arrow and a small one go in, two equal arrows come out (normalization)
  add('w5-funnel', function (G) {
    // in: a big coral arrow and a small one
    G.rect(5, 0, 5, 6, 'B', cyl(7.5, 3, true)); G.poly([[2, 5.5], [13, 5.5], [7.5, 11]], 'B', -1);
    G.rect(22, 4, 2, 3, 'b', cyl(23, 1.5, true)); G.poly([[20, 6.5], [26, 6.5], [23, 10]], 'b', -1);
    // the cone, the rim with its dark mouth, and the spout
    G.poly([[2, 11], [30, 11], [18.5, 22], [13.5, 22]], 'f', cyl(15, 13));
    G.rect(14, 21, 4, 4, 'f', cyl(15.5, 2.5));
    G.ell(16, 11.5, 14.5, 2.6, 'r', -1);
    G.ell(16, 11.6, 12, 1.5, 'F', 1);
    G.px(3, 11, 'r', 4); G.px(4, 10, 'r', 4);
    // out: two green arrows of the same size
    [7, 22].forEach(function (x) { G.rect(x + 1, 25, 2, 2, 'e', 3); G.poly([[x - 1, 26.5], [x + 5, 26.5], [x + 2, 30.5]], 'e', -1); });
    return { B: P('#ff8a7a'), b: P('#ff8a7a'), f: P('#c0c7d6'), r: P('#c0c7d6'), F: P('#8d97b5'), e: P('#3ddc97') };
  });

  // a signpost with four arrows: two lit and solid, two dim and hollow (mixture of experts)
  function arrowSign(G, x0, x1, y, h, right, m, inner) {
    var tip = right ? x1 : x0, back = right ? x1 - 5 : x0 + 5;
    G.rect(Math.min(x0, back), y + 1, Math.abs(back - (right ? x0 : x1)) + 1, h - 2, m, -1);
    G.poly([[back, y - 0.5], [right ? tip + 0.5 : tip - 0.5, y + h / 2], [back, y + h + 0.5]], m, -1);
    if (inner) {
      G.rect(Math.min(x0, back) + (right ? 2 : 1), y + 3, Math.abs(back - (right ? x0 : x1)) - 2, h - 6, inner, 2);
      G.poly([[right ? back : back + 1, y + 2.5], [right ? tip - 3 : tip + 3, y + h / 2], [right ? back : back + 1, y + h - 2.5]], inner, 2);
    }
  }
  add('w5-router', function (G) {
    G.rrect(9, 29, 15, 3, 1, 'd', -1);
    G.rect(15, 1, 3, 29, 'p', cyl(16.2, 2.2));
    G.ell(16.5, 1.5, 2, 1.5, 'p', sph(16, 1, 2, 2, true));
    arrowSign(G, 18, 30, 2, 7, true, 'Y');
    arrowSign(G, 2, 14, 9, 6, false, 'o', 'i');
    arrowSign(G, 18, 30, 16, 6, true, 'O', 'i');
    arrowSign(G, 2, 14, 22, 7, false, 'y');
    // the lit ones shine
    [[21, 4], [6, 24]].forEach(function (s) { G.px(s[0], s[1], 'x'); G.px(s[0] + 1, s[1], 'x'); });
    return { p: P('#c0c7d6'), d: P('#a9b2cc'), Y: P('#ffd76a'), y: P('#ffd76a'), o: P('#a9b2cc'), O: P('#a9b2cc'), i: P('#3a3f4f', { line: false }), x: P('#ffffff', { flat: true, line: false }) };
  });

  // ================= world 6: the training forge =================
  // an open book on an anvil, one word covered by a dark block (predicting the next token)
  add('w6-book', function (G) {
    // the anvil: horn, face, waist, foot
    G.poly([[0, 17], [5, 17], [5, 21], [2, 19.5]], 'a', -1);
    G.rrect(4, 17, 27, 4, 1, 'a', cylH(18, 3, true));
    G.poly([[9, 21], [24, 21], [21, 25], [12, 25]], 'A', cyl(15, 8));
    G.poly([[11, 25], [22, 25], [27, 29], [27, 31], [6, 31], [6, 29]], 'E', -1);
    // the book: pink cover, two curved pages, the spine
    G.rrect(3, 14, 26, 3, 1, 'b', -1);
    G.shape(function (px, py) { return px >= 4 && px <= 15.5 && py <= 14.5 && py >= 4 + Math.pow((px - 10) / 6, 2) * -1.6 + 1.6; }, 'p', -1, 4, 2, 16, 14);
    G.shape(function (px, py) { return px >= 16.5 && px <= 28 && py <= 14.5 && py >= 4 + Math.pow((px - 22) / 6, 2) * -1.6 + 1.6; }, 'q', -1, 16, 2, 28, 14);
    bake(G, 'p'); bake(G, 'q');
    G.rect(15, 5, 2, 10, 's', function (x) { return x === 15 ? 1 : 2; });
    [[6, 7, 8], [6, 9, 7], [6, 11, 8], [18, 7, 8], [18, 9, 3]].forEach(function (l) { words(G, l[0], l[1], l[2], 'l', l[1]); });
    // the next word, hidden
    G.rrect(18, 10, 9, 3, 1, 'k', function (x, y) { return y === 10 ? 2 : 1; });
    return { a: P('#c0c7d6'), A: P('#8d97b5'), E: P('#8d97b5'), b: P('#e46fc0'), p: P('#ece8de'), q: P('#ece8de'), s: P('#c0c7d6'), l: P('#97a2b8', { line: false }), k: P('#14110a') };
  });

  // a scoreboard with bars of different heights, the tallest one bright (the output layer and its scores)
  add('w6-scoreboard', function (G) {
    G.rect(6, 26, 4, 4, 's', cyl(7.5, 2.5)); G.rect(22, 26, 4, 4, 's', cyl(23.5, 2.5));
    G.rrect(4, 29, 8, 3, 1, 'S', -1); G.rrect(20, 29, 8, 3, 1, 'S', -1);
    G.rrect(2, 2, 28, 25, 1, 'f', -1);
    G.rect(4, 4, 24, 21, 'k', function (x, y) { return y % 3 === 0 ? 1 : 2; });
    [[5, 6], [9, 12], [13, 18], [17, 10], [21, 4], [25, 2]].forEach(function (b, i) {
      var top = 24 - b[1];
      G.rect(b[0], top, 3, b[1], i === 2 ? 'Y' : 'g', function (x, y) { return y === top ? 4 : x === b[0] ? 3 : x === b[0] + 2 ? 1 : 2; });
    });
    G.px(12, 4, 'x'); G.px(17, 5, 'x');
    return { f: P('#c0c7d6'), k: P('#1b1b2a'), g: P('#4cc9f0', { line: false }), Y: P('#ffd76a', { line: false }), s: P('#8d97b5'), S: P('#8d97b5'), x: P('#fff0c4', { flat: true, line: false }) };
  });

  // a round gauge whose needle points into the red zone (the loss)
  add('w6-gauge', function (G) {
    G.ell(16, 16.5, 15.5, 13, 'm', sph(11, 9, 16, 14, true));
    G.ell(16, 16.8, 12.5, 10.2, 'w', function (x, y) { return y < 9 ? 3 : y > 24 ? 2 : (x < 8 && bayer(x, y) < 0.5) ? 3 : 2; });
    // the red zone on the upper right of the dial
    G.shape(function (px, py) { var dx = px - 16, dy = py - 19, a = Math.atan2(dy, dx) * 180 / Math.PI, r = Math.hypot(dx, dy); return a > -55 && a < -12 && r > 7 && G.at(Math.floor(px), Math.floor(py)) === 'w'; }, 'r', -1, 16, 4, 30, 20);
    // ticks along the arc
    for (var a = 180; a <= 360; a += 22.5) { var c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); G.px(Math.floor(16 + c * 10), Math.floor(19 + s * 9), 'k', 1); }
    // the needle and its hub
    G.line(16, 19, 24, 10, 'k', 1); G.line(15, 19, 23, 10, 'k', 1);
    G.ell(16, 19.5, 2, 2, 'h', sph(15.4, 19, 2.2, 2.2, true));
    return { m: P('#c0c7d6'), w: P('#ece8de'), r: P('#e0362c'), k: P('#14110a', { flat: true, line: false }), h: P('#14110a') };
  });

  // a stack of floors with an arrow coming back down beside them, and a small mark on each floor (backpropagation)
  add('w6-backprop', function (G) {
    [3, 11, 19].forEach(function (y, i) {
      G.rrect(2, y, 13, 6, 1, i % 2 ? 'D' : 'd', -1);
      G.rect(4, y + 2, 9, 2, 'w', function (x, yy) { return yy === y + 2 ? 3 : 2; });
      // the small mark where the pulse passes: a little arrow pointing at the floor
      G.poly([[15.5, y + 3], [19, y + 1], [19, y + 5]], 'g', -1);
    });
    G.rrect(1, 26, 15, 3, 1, 'D', -1);
    // the pulse coming back down
    G.rect(18, 1, 10, 3, 'a', cylH(2, 2, true));
    G.rect(25, 1, 3, 23, 'a', cyl(26.2, 2.2, true));
    G.poly([[21, 23.5], [32, 23.5], [26.5, 30]], 'a', -1);
    [[26, 8], [26, 16]].forEach(function (p) { G.px(p[0], p[1], 'x'); G.px(p[0], p[1] + 1, 'x'); });
    return { d: P('#8d97b5'), D: P('#8d97b5'), w: P('#ffd76a', { line: false }), g: P('#f5e1a4'), a: P('#4cc9f0'), x: P('#ffffff', { flat: true, line: false }) };
  });

  // a valve wheel on a pipe, small marks on one side and big marks on the other (the optimizer's step size)
  add('w6-valve', function (G) {
    G.rect(0, 22, 32, 5, 'p', cylH(23.5, 3));
    [3, 27].forEach(function (x) { G.rect(x, 21, 2, 7, 'P', cyl(x + 0.8, 1.4)); });
    G.rect(14, 18, 4, 4, 'P', cyl(15.5, 2.5));
    // the wheel: rim, four spokes, hub
    G.shape(function (px, py) { var r = Math.hypot(px - 16, py - 10); return r <= 9.5 && r >= 7; }, 'h', torus(16, 10, 8.25, 1.6), 5, 0, 27, 20);
    G.rect(15, 2, 2, 16, 'H', cyl(15.8, 1.3)); G.rect(8, 9, 16, 2, 'H', cylH(9.8, 1.3));
    G.ell(16, 10, 2.4, 2.4, 'h', sph(15.2, 9.2, 2.6, 2.6, true));
    // small steps on the left (cyan), big steps on the right (coral)
    [5, 10, 15].forEach(function (y) { G.rect(1, y, 2, 2, 's', 3); G.px(1, y, 's', 4); });
    [3, 13].forEach(function (y) { G.rrect(27, y, 5, 5, 1, 'T', -1); G.px(28, y + 1, 'T', 4); });
    // the flow, out to the right
    G.line(26, 28, 28, 30, 'b', 3); G.line(28, 30, 26, 32, 'b', 3); G.line(29, 28, 31, 30, 'b', 3); G.line(31, 30, 29, 32, 'b', 3);
    return { p: P('#c0c7d6'), P: P('#8d97b5'), h: P('#f5e1a4'), H: P('#f5e1a4'), s: P('#4cc9f0', { line: false }), T: P('#ff8a7a'), b: P('#4cc9f0', { line: false }) };
  });

  // a test sheet with a big question mark (memorising or learning)
  add('w6-quiz', function (G) {
    G.shape(function (px, py) { return px >= 6 && px <= 26 && py >= 2 && py <= 30 && !(px - 20 > py - 2); }, 'p', -1, 6, 2, 26, 30);
    G.poly([[20, 2], [20, 8.5], [26.5, 8.5]], 'f', -1);
    bake(G, 'p');
    // the question mark
    G.shape(function (px, py) { var dx = px - 16, dy = py - 11, r = Math.hypot(dx, dy); return r >= 3 && r <= 6 && !(dx < 0 && dy > 0); }, 'k', function (x, y) { return Math.hypot(x + 0.5 - 16, y + 0.5 - 11) < 4.2 || y < 7 ? 3 : 2; }, 9, 4, 23, 18);
    G.rect(14, 16, 4, 5, 'k', function (x) { return x === 14 ? 3 : 2; });
    G.rrect(14, 23, 4, 4, 1, 'k', function (x, y) { return x === 14 && y === 23 ? 4 : x === 14 || y === 23 ? 3 : 2; });
    G.rect(9, 28, 14, 1, 'l', 2);
    return { p: P('#ece8de'), f: P('#ece8de'), k: P('#c2185b'), l: P('#97a2b8', { line: false }) };
  });

  // the size of training: an open sticker album, almost full (the last gaps are the hardest to fill), and one more pack
  add('w6-album', function (G) {
    // the pack waiting on top: orange foil with a crimped top edge and a white label
    G.rrect(20, 2, 10, 9, 1, 'o', -1);
    for (var x = 20; x < 30; x += 2) G.px(x, 1, 'o', 3);
    G.rect(22, 4, 6, 3, 'w', -1);
    G.px(18, 3, 'x'); G.px(17, 6, 'x'); G.px(31, 5, 'x');
    // the album: blue cover, two cream pages, the spine
    G.rrect(1, 9, 30, 22, 2, 'c', -1);
    G.rect(3, 11, 12, 18, 'p', -1); G.rect(17, 11, 12, 18, 'q', -1);
    bake(G, 'p'); bake(G, 'q');
    G.rect(15, 10, 2, 20, 'C', function (x) { return x === 15 ? 1 : 0; });
    // stickers 4 × 4, each lit from the top left; the empty slots are sunken
    var slots = [[4, 13, 'a'], [10, 13, 'b'], [18, 13, 'g'], [24, 13, 'u'], [4, 18, 'u'], [10, 18, 'g'], [18, 18, 'r'], [24, 18, 'v'],
      [4, 23, 'r'], [10, 23, 'a'], [18, 23, ''], [24, 23, '']];
    slots.forEach(function (s, i) {
      if (!s[2]) { G.rect(s[0], s[1], 4, 4, 'e', -2); return; }
      G.rect(s[0], s[1], 4, 4, s[2], -1); G.px(s[0], s[1], s[2], 4);
      G.px(s[0] + 1 + (i % 2), s[1] + 2, 'm', 2);
    });
    return { o: P('#ff9f43'), w: P('#ffffff'), x: P('#fff0c4', { flat: true, line: false }), c: P('#4c8df0'), C: P('#4c8df0', { line: false }), p: P('#ece8de'), q: P('#ece8de'),
      e: P('#d2cab7', { line: false }), a: P('#e46fc0'), b: P('#f4b740'), g: P('#3ddc97'), u: P('#4cc9f0'), r: P('#ff8a7a'), v: P('#b9a4ff'), m: P('#ffffff', { flat: true, line: false }) };
  });

  // ================= world 7: the post-training school =================
  // instruction tuning: a card with the request on top (coral) and the model answer below (green bullets)
  add('instruction-card', function (G) {
    G.rrect(4, 2, 24, 28, 1, 'd', -1);
    G.rect(6, 4, 20, 9, 'p', -1); bake(G, 'p');
    G.rrect(8, 6, 15, 2, 1, 'q', function (x, y) { return y === 6 ? 3 : 2; }); G.rrect(8, 9, 10, 2, 1, 'q', function (x, y) { return y === 9 ? 3 : 2; });
    G.rect(6, 15, 20, 13, 'P', -1); bake(G, 'P');
    [[17, 13], [21, 11], [25, 9]].forEach(function (l) {
      G.ell(9, l[0] + 0.5, 1.5, 1.5, 'a', sph(8.5, l[0], 1.6, 1.6, true));
      words(G, 12, l[0], l[1], 'l', l[0]);
    });
    return { d: P('#5c6684'), p: P('#ece8de'), P: P('#ece8de'), q: P('#ff8a7a', { line: false }), a: P('#3ddc97', { line: false }), l: P('#97a2b8', { line: false }) };
  });

  // the conversation format: a script page with three tags in the margin (system, user, assistant); the assistant's lines are lit
  add('script-page', function (G) {
    G.rrect(6, 27, 22, 4, 1, 'd', -1);
    G.rrect(7, 2, 20, 26, 1, 'p', -1);
    [[4, 's'], [8, 'u'], [12, 'a'], [20, 'u'], [24, 'a']].forEach(function (t) { G.rrect(1, t[0], 7, 3, 1, t[1], -1); });
    bake(G, 'p');
    [[5, 15, 'l'], [9, 13, 'l'], [13, 16, 'g'], [16, 12, 'g'], [21, 15, 'l'], [25, 12, 'g']].forEach(function (l) {
      if (l[2] === 'g') { for (var i = 0; i < l[1]; i++) { G.px(10 + i, l[0], 'g', i === 0 ? 4 : 3); G.px(10 + i, l[0] + 1, 'g', 2); } }
      else words(G, 10, l[0], l[1], 'l', l[0]);
    });
    return { p: P('#ece8de'), d: P('#5c6684'), s: P('#b9a4ff'), u: P('#f4b740'), a: P('#3ddc97'), g: P('#3ddc97', { line: false }), l: P('#97a2b8', { line: false }) };
  });

  // the comparison: two plaques, A and B, with a star over A
  add('ab-plaques', function (G) {
    [[7, 'w'], [24, 'W']].forEach(function (p) { G.rect(p[0] - 1, 25, 2, 4, p[1], cyl(p[0], 1.5)); G.rrect(p[0] - 4, 29, 8, 3, 1, p[1], -1); });
    G.rrect(0, 9, 15, 17, 1, 'w', -1); G.rrect(17, 9, 15, 17, 1, 'W', -1);
    G.rect(2, 11, 11, 13, 'p', -1); G.rect(19, 11, 11, 13, 'q', -1); bake(G, 'p'); bake(G, 'q');
    glyph(G, ['.##.', '#..#', '#..#', '####', '#..#', '#..#'], 4, 12, 'k', 2, 2);
    glyph(G, ['###.', '#..#', '###.', '#..#', '#..#', '###.'], 21, 12, 'k', 2, 2);
    // the star over A
    var pts = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.2 : 4.8; pts.push([7.5 + Math.cos(a) * r, 4.6 + Math.sin(a) * r]); }
    G.poly(pts, 'y', sph(6.5, 3.5, 5, 5, true));
    G.px(13, 1, 'x'); G.px(1, 3, 'x');
    return { w: P('#8a5a2b'), W: P('#8a5a2b'), p: P('#ece8de'), q: P('#ece8de'), k: P('#14110a', { line: false }), y: P('#ffd76a'), x: P('#ffffff', { flat: true, line: false }) };
  });

  // the judge: a model (robot head, AI badge on a lanyard) holding up a score plaque
  add('judge-bot', function (G) {
    G.rect(4, 26, 3, 4, 'L', cyl(5, 2)); G.rect(11, 26, 3, 4, 'L', cyl(12, 2));
    G.rrect(2, 29, 6, 3, 1, 'L', -1); G.rrect(10, 29, 6, 3, 1, 'L', -1);
    // the raised arm and the plaque with the score
    G.rect(25, 12, 2, 8, 'w', cyl(25.8, 1.4));
    G.rrect(20, 0, 12, 13, 1, 'w', -1);
    G.rect(22, 2, 8, 9, 'p', -1); bake(G, 'p');
    glyph(G, BOLD[9], 24, 3, 'k', 2);
    G.rrect(14, 18, 12, 3, 1, 'O', cylH(19, 2));
    G.ell(26, 19.5, 2, 2, 'M', sph(25.4, 19, 2.2, 2.2, true));
    // the body, the lanyard and the AI badge
    G.rrect(2, 15, 14, 12, 3, 'o', cyl(8, 8));
    G.line(5, 15, 7, 19, 'l', 2); G.line(13, 15, 11, 19, 'l', 2);
    G.rrect(5, 19, 8, 6, 1, 'c', -1); bake(G, 'c');
    glyph(G, ['#.###', '#.#.#', '#.###', '#.#.#'], 6, 20, 'k', 2);
    // the head
    G.rect(8, 1, 2, 3, 'M', cyl(9, 1.5));
    G.ell(9, 1.2, 1.8, 1.6, 'a', sph(8.4, 0.6, 2, 2, true));
    G.rrect(1, 4, 16, 11, 4, 'm', sph(6, 7, 11, 9, true));
    G.rrect(3, 7, 12, 4, 1, 'V', -2);
    G.rect(4, 8, 3, 2, 'v', 3); G.rect(11, 8, 3, 2, 'v', 3); G.px(4, 8, 'v', 4); G.px(11, 8, 'v', 4);
    return { a: P('#f5e1a4'), m: P('#9aa7b8'), M: P('#9aa7b8'), L: P('#9aa7b8'), V: P('#1b2a3a'), v: P('#4cc9f0', { line: false }), o: P('#6b7a9e'), O: P('#6b7a9e'), l: P('#ff8a7a', { line: false }), c: P('#ffffff'), k: P('#14110a', { flat: true, line: false }), w: P('#8a5a2b'), p: P('#ece8de') };
  });

  // the list of principles: a scroll pinned to the wall, with numbered rules
  add('rule-scroll', function (G) {
    G.line(16, 3, 5, 6, 's', 1); G.line(16, 3, 27, 6, 's', 1);
    G.rect(7, 8, 18, 19, 'p', function (x, y) { return x === 7 ? 3 : x === 24 ? 1 : (x === 23 && bayer(x, y) < 0.5) ? 1 : 2; });
    [[1, 11], [2, 15], [3, 19], [4, 23]].forEach(function (r, i) {
      glyph(G, SMALL[r[0]], 9, r[1] - 1, 'k', 1);
      words(G, 14, r[1] + 1, [9, 7, 8, 9][i], 'l', r[1]);
    });
    [5, 26].forEach(function (y) {
      G.rrect(5, y, 22, 4, 2, 'r', cylH(y + 1.5, 2.5, true));
      G.ell(4.5, y + 2, 2, 2.4, 'k', K.soft(4, y + 1.4, 2.2, 2.4, true)); G.ell(27.5, y + 2, 2, 2.4, 'k', K.soft(27, y + 1.4, 2.2, 2.4, true));
    });
    G.ell(16, 2.5, 2.4, 2.4, 'n', sph(15.2, 1.7, 2.6, 2.6, true));
    return { n: P('#ff8a7a'), r: P('#c9a66b'), k: P('#5e3c1c'), p: P('#f1deb0'), l: P('#8a5a2b', { line: false }), s: P('#8a5a2b', { line: false }) };
  });

  // pleasing the judge: a sheet so long it runs off the tile, under a plaque that says 10
  add('long-sheet', function (G) {
    G.rect(2, 4, 14, 28, 'p', function (x, y) { return x === 2 ? 3 : x === 15 ? 1 : (y - 4) % 9 === 8 ? 1 : (y - 4) % 9 === 0 ? 3 : 2; });
    G.rect(2, 4, 14, 1, 'p', 3);
    for (var y = 7; y < 32; y += 3) words(G, 4, y, 6 + Math.floor(hash(y, 2, 7) * 5), 'l', y);
    G.rect(24, 13, 2, 9, 'W', cyl(24.8, 1.4)); G.rrect(21, 21, 8, 3, 1, 'W', -1);
    G.rrect(18, 0, 14, 13, 1, 'w', -1);
    G.rect(20, 2, 10, 9, 'q', -1); bake(G, 'q');
    glyph(G, BOLD[1], 20, 3, 'k', 2); glyph(G, BOLD[0], 24, 3, 'k', 2);
    return { p: P('#ece8de'), q: P('#ece8de'), l: P('#97a2b8', { line: false }), w: P('#8a5a2b'), W: P('#8a5a2b'), k: P('#14110a', { flat: true, line: false }) };
  });

  // the shortcut without a judge: the eye test, "lens 1 or lens 2?", with a check over lens 1
  add('lens-pair', function (G) {
    G.rect(15, 21, 2, 8, 'M', cyl(15.8, 1.4)); G.rrect(10, 28, 12, 3, 1, 'M', -1);
    G.rect(14, 14, 4, 2, 'M', cylH(14.8, 1.4));
    [[8, 'm', 1], [24, 'n', 2]].forEach(function (L) {
      G.ell(L[0], 16, 7.5, 7, L[1], function (x, y) { var t = torus(L[0], 16, 6.4, 1.3)(x, y); return t; });
      G.ell(L[0], 16, 5.5, 5, 'g', function (x, y) { var dx = x + 0.5 - L[0], dy = y + 0.5 - 16; return dx + dy < -3 ? 4 : dx + dy < 0 ? 3 : 2; });
      glyph(G, BOLD[L[2]], L[0] - (L[2] === 1 ? 2 : 3), 13, 'k', 2);
      G.px(L[0] - 3, 13, 'x'); G.px(L[0] - 4, 14, 'x');
    });
    // the check over lens 1
    G.line(2, 5, 4, 7, 'c', 3); G.line(4, 7, 10, 1, 'c', 3); G.line(2, 6, 4, 8, 'c', 2); G.line(4, 8, 10, 2, 'c', 2);
    return { c: P('#3ddc97'), m: P('#c0c7d6'), n: P('#c0c7d6'), M: P('#c0c7d6'), g: P('#9ad1e8', { line: false }), k: P('#14110a', { flat: true, line: false }), x: P('#ffffff', { flat: true, line: false }) };
  });
})();
