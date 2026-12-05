/* 16-bit drawings (see 60h-snes.js) of worlds 2 (tokens), 3 (meanings) and 4 (attention).
   Each one is the SAME object as its pixel art in 60-pixel.js, with the same base colours, at 32 × 32
   (the gate and the tower are tall: 32 × 64). Pure data + canvas, nothing runs at load. */
(function () {
  var K = HZ.snes.kit, P = K.P, sph = K.sph, cyl = K.cyl, cylH = K.cylH, hash = K.hash, bayer = K.bayer, stones = K.stones;
  var add = HZ.snes.add;
  // a 4-point sparkle: white core, arms in a pale glow
  function spark(G, x, y, big, core, arm) {
    G.px(x, y, core || 'x');
    G.px(x - 1, y, arm || 'G', 3); G.px(x + 1, y, arm || 'G', 3); G.px(x, y - 1, arm || 'G', 3); G.px(x, y + 1, arm || 'G', 3);
    if (big) { G.px(x - 2, y, arm || 'G', 2); G.px(x + 2, y, arm || 'G', 2); G.px(x, y - 2, arm || 'G', 2); G.px(x, y + 2, arm || 'G', 2); }
  }
  // a thick line: two pixels wide
  function bar(G, x0, y0, x1, y1, m, t) { G.line(x0, y0, x1, y1, m, t); G.line(x0, y0 + 1, x1, y1 + 1, m, t === undefined ? t : Math.max(1, t - 1)); }

  // ================= world 2: the tokens =================
  // the tokenizer: a tall arch of purple stone with a glowing rim, sparks and cut pieces inside
  var gate = function (G) {
    var arch = function (r) { return function (px, py) { return (py >= 16 && py <= 58.5 && Math.abs(px - 16) <= r) || (py < 16 && (px - 16) * (px - 16) + (py - 16) * (py - 16) <= r * r); }; };
    G.shape(arch(15.5), stones(16, 16, 7, 's', 'S'), -1, 0, 0, 31, 58);
    G.shape(arch(12.5), 'd', 1, 3, 3, 28, 58);
    // the glowing rim, lit from the top left
    G.shape(arch(10.5), 'g', function (x, y) {
      var a = Math.atan2(y + 0.5 - 16, x + 0.5 - 16), lit = y < 16 ? -Math.cos(a + Math.PI * 0.75) : x < 16 ? 0.3 : -0.4;
      return lit > 0.6 ? 4 : lit > 0 ? 3 : 2;
    }, 5, 5, 26, 58);
    var open = arch(8.5);
    G.shape(open, '', 0, 7, 7, 24, 58);
    // a soft glow just inside the rim (dithered)
    G.shape(function (px, py) { return open(px, py) && !arch(7)(px, py); }, function (x, y) { return bayer(x, y) < 0.5 ? 'h' : null; }, 3, 7, 7, 24, 58);
    // what the gate does: a sentence comes in whole and leaves in numbered pieces
    [[12, 18], [20, 24], [11, 33], [21, 40], [14, 49]].forEach(function (p, i) { spark(G, p[0], p[1], i % 2 === 0); });
    [[16, 28, 'a'], [13, 42, 'b'], [18, 52, 'a']].forEach(function (p) { G.rrect(p[0], p[1], 4, 3, 1, p[2], -1); G.px(p[0] + 1, p[1] + 1, 'x'); });
    // keystone and the plinth
    G.rrect(13, 0, 6, 5, 1, 'K', -1);
    G.rrect(0, 58, 32, 6, 1, 'D', -1);
    G.rect(2, 60, 28, 1, 'D', 1);
    G.shape(open, '', 0, 7, 58, 24, 63);
    return {
      s: P('#6b56c9'), S: P('#6b56c9'), K: P('#8a74e0'), d: P('#2b2350'), D: P('#2b2350'), g: P('#b9a4ff', { line: false }),
      h: P('#e4dcff', { line: false }), G: P('#e4dcff', { line: false }), x: P('#ffffff', { flat: true, line: false }),
      a: P('#b9a4ff'), b: P('#e4dcff')
    };
  };
  gate.tall = true;
  add('gate', gate);

  // the token: a lilac block with its number, thick like a game piece
  add('piece', function (G) {
    G.ell(16, 27.5, 12, 2.2, 'z', 1);
    G.rrect(4, 18, 24, 8, 3, 'd', cylH(19, 6));
    G.rrect(4, 4, 24, 18, 4, 'b', sph(11, 7, 22, 18, true));
    G.rrect(6, 6, 20, 14, 3, 'B', -1);
    // the number 27, in white with a dark drop shadow
    var D = { 2: ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'], 7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'] };
    [[1, 'k'], [0, 'n']].forEach(function (o) {
      ['2', '7'].forEach(function (dg, i) { D[dg].forEach(function (row, ry) { row.split('').forEach(function (ch, rx) { if (ch === '#') G.px(10 + i * 7 + rx + o[0], 9 + ry + o[0], o[1], 3); }); }); });
    });
    G.px(7, 7, 'w'); G.px(8, 7, 'w'); G.px(7, 8, 'w');
    return { z: P('#0b1020', { flat: true, line: false }), d: P('#6b56c9'), b: P('#b9a4ff'), B: P('#b9a4ff'), n: P('#ffffff', { line: false }), k: P('#6b56c9', { flat: true, line: false }), w: P('#ffffff', { flat: true, line: false }) };
  });

  // the vocabulary: an open book on a wooden lectern, a pink ribbon marking the page
  add('book', function (G) {
    G.rrect(9, 27, 14, 4, 1, 'D', -1);
    G.rect(13, 17, 6, 11, 'd', cyl(15, 4));
    G.poly([[2, 13], [30, 13], [28, 18], [4, 18]], 'w', -1);
    // the pages bow up towards the spine
    G.poly([[3, 6], [9, 4], [15.5, 5], [15.5, 15], [9, 14], [3, 15]], 'p', function (x, y) { return x < 5 ? 3 : x > 13 ? 1 : 2; });
    G.poly([[16.5, 5], [23, 4], [29, 6], [29, 15], [23, 14], [16.5, 15]], 'q', function (x, y) { return x < 19 ? 1 : x > 27 ? 2 : 2; });
    G.px(4, 6, 'p', 4); G.px(5, 5, 'p', 4);
    [7, 9, 11].forEach(function (y, i) { G.rect(5, y, i === 2 ? 6 : 9, 1, 'l', 2); G.rect(18, y, i === 1 ? 6 : 9, 1, 'l', 2); });
    G.rect(15, 5, 2, 10, 'k', 1);
    // the ribbon hangs down over the cover
    G.rect(16, 6, 2, 15, 'r', function (x) { return x === 16 ? 3 : 2; });
    G.poly([[16, 20], [18, 20], [18, 23], [17, 22], [16, 23]], 'r', 2);
    return { D: P('#5e3c1c'), d: P('#5e3c1c'), w: P('#8a5a2b'), p: P('#ece8de'), q: P('#ece8de'), l: P('#97a2b8', { line: false }), k: P('#97a2b8', { line: false }), r: P('#e46fc0') };
  });

  // the byte reserve: a wooden crate full of tiny pieces, some jumping out
  add('crate', function (G) {
    G.rrect(3, 10, 26, 19, 1, 'w', -1);
    // planks of the front, with grain
    for (var y = 11; y < 28; y++) for (var x = 4; x < 28; x++) if (hash(x, y, 8) < 0.08) G.px(x, y, 'w', 1);
    G.rrect(6, 13, 20, 13, 1, 'd', -2);
    G.rect(8, 15, 16, 9, 'k', function (x, y) { return y === 15 ? 0 : 1; });
    // the bytes inside: small cubes, lit from the top left
    [[9, 19, 'a'], [13, 20, 'b'], [17, 19, 'c'], [20, 20, 'a'], [11, 17, 'c'], [16, 17, 'b'], [19, 16, 'a']].forEach(function (p) {
      G.rect(p[0], p[1], 3, 3, p[2], 2); G.px(p[0], p[1], p[2], 4); G.px(p[0] + 1, p[1], p[2], 3); G.px(p[0], p[1] + 1, p[2], 3); G.px(p[0] + 2, p[1] + 2, p[2], 1);
    });
    // nails on the corners
    [[4, 11], [27, 11], [4, 27], [27, 27]].forEach(function (n) { G.px(n[0], n[1], 'n', 3); });
    // pieces jumping out of the box
    [[14, 2, 'a', 3], [7, 5, 'b', 3], [21, 5, 'c', 3]].forEach(function (p) {
      G.rrect(p[0], p[1], p[3], p[3], 0, p[2], 2); G.px(p[0], p[1], p[2], 4); G.px(p[0] + 1, p[1], p[2], 3); G.px(p[0], p[1] + 1, p[2], 3); G.px(p[0] + 2, p[1] + 2, p[2], 1);
    });
    G.px(15, 6, 'm'); G.px(15, 8, 'm'); G.px(9, 9, 'm'); G.px(22, 9, 'm');
    return { w: P('#8a5a2b'), d: P('#5e3c1c'), k: P('#2b2350', { line: false }), n: P('#c0c7d6', { line: false }), a: P('#4cc9f0'), b: P('#f4b740'), c: P('#e46fc0'), m: P('#f5e1a4', { flat: true, line: false }) };
  });

  // the cost per language: a balance, a heavier load of yellow pieces on one pan and cyan on the other
  add('scale', function (G) {
    G.rrect(8, 26, 16, 4, 2, 'd', -1);
    G.rrect(10, 24, 12, 3, 1, 'D', -1);
    G.rect(15, 5, 3, 20, 'm', cyl(16.2, 2.2, true));
    // the beam, a little tilted (the yellow side weighs more)
    G.poly([[3, 5], [29, 3], [29, 5], [3, 7]], 'M', function (x, y) { return y <= 4 + (29 - x) / 13 ? 3 : 1; });
    G.ell(16.5, 4.5, 2.6, 2.6, 'k', sph(15.8, 3.6, 2.8, 2.8, true));
    // strings
    G.line(4, 7, 2, 17, 'c', 2); G.line(4, 7, 9, 17, 'c', 2);
    G.line(28, 5, 23, 15, 'c', 2); G.line(28, 5, 30, 15, 'c', 2);
    // the pans: shallow bowls
    G.ell(5.5, 17.5, 5, 3, 'p', sph(4, 16, 6, 4, true), function (px, py) { return py > 17; });
    G.ell(26.5, 15.5, 5, 3, 'p', sph(25, 14, 6, 4, true), function (px, py) { return py > 15; });
    // the loads: many yellow pieces on the left, few cyan ones on the right
    [[1, 15], [4, 15], [7, 15], [2.5, 13], [5.5, 13], [4, 11]].forEach(function (b) { G.rect(Math.round(b[0]), b[1], 3, 2, 'a', -1); });
    [[23, 13], [27, 13]].forEach(function (b) { G.rect(b[0], b[1], 3, 2, 'b', -1); });
    return { d: P('#6b7a9e'), D: P('#6b7a9e'), m: P('#c0c7d6'), M: P('#c0c7d6'), k: P('#c0c7d6'), c: P('#c0c7d6', { line: false }), p: P('#c0c7d6'), a: P('#f4b740'), b: P('#4cc9f0') };
  });

  // the picture in pieces: a landscape on an easel (sky, a cloud, the sun, two hills) cut by a 3 × 3 grid,
  // each piece with its small place number (1 to 9, row by row: the queue the model reads)
  var TINY = {
    1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'],
    4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'], 6: ['.##', '#..', '###', '#.#', '###'],
    7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '##.']
  };
  add('photo-grid', function (G) {
    var XS = [3, 12, 21], YS = [4, 12, 20];
    var inPiece = function (px, py) {
      var x = Math.floor(px), y = Math.floor(py);
      return XS.some(function (a) { return x >= a && x < a + 8; }) && YS.some(function (b) { return y >= b && y < b + 7; });
    };
    // easel legs, then the frame; the gaps between the pieces are the frame showing through
    G.rect(6, 27, 2, 4, 'd', cyl(6.8, 1.4)); G.rect(24, 27, 2, 4, 'd', cyl(24.8, 1.4));
    G.rrect(1, 2, 30, 27, 1, 'f', -1);
    G.shape(inPiece, 's', function (x, y) { return y < 8 ? 3 : y < 12 && bayer(x, y) < 0.5 ? 3 : 2; }, 3, 4, 28, 26);
    G.ell(17.5, 8.4, 2.6, 1.3, 'w', 3, inPiece); G.ell(18.6, 7.4, 1.6, 1.1, 'w', 4, inPiece);
    G.ell(26.6, 7.6, 2.3, 2.3, 'y', sph(26, 7, 2.4, 2.4, true), inPiece);
    G.ell(25, 26, 11, 10.5, 'G', sph(21, 18, 11, 10.5), inPiece);
    G.ell(8, 28, 15, 14, 'g', sph(4, 17, 15, 14), inPiece);
    for (var i = 0; i < 9; i++) {
      var x0 = XS[i % 3] + 1, y0 = YS[Math.floor(i / 3)] + 1;
      TINY[i + 1].forEach(function (row, ry) { row.split('').forEach(function (ch, rx) { if (ch === '#') G.px(x0 + rx, y0 + ry, 'k', 2); }); });
    }
    return { d: P('#c0c7d6'), f: P('#ece8de'), s: P('#4cc9f0'), w: P('#ffffff', { line: false }), y: P('#f4b740'), g: P('#3ddc97'), G: P('#2f9e5a'), k: P('#1d1838', { flat: true, line: false }) };
  });

  // ================= world 3: the field of meanings =================
  // the vector of each piece: a map pin stuck into a field of points
  add('pin', function (G) {
    // the field: rows of lilac points, closer and bigger at the front
    for (var x = 2; x < 31; x += 4) G.px(x, 22, 'g', 2);
    for (var x2 = 1; x2 < 32; x2 += 4) { G.px(x2, 26, 'g', 3); G.px(x2 + 1, 26, 'g', 2); }
    for (var x3 = 3; x3 < 31; x3 += 5) { G.rect(x3, 29, 2, 2, 'g', 2); G.px(x3, 29, 'g', 4); }
    G.ell(16.5, 24.5, 3, 1, 'z', 1);
    G.rect(15, 15, 3, 10, 'd', cyl(16.2, 2, true));
    // the head: a drop of red with a gloss
    G.shape(function (px, py) { var a = (px - 16.5) / 7.5, b = (py - 9) / 7.5; return a * a + b * b <= 1 || (py > 9 && py < 19 && Math.abs(px - 16.5) < (19 - py) * 0.72); }, 'r', sph(13.5, 6, 9.5, 10, true), 7, 0, 26, 19);
    G.ell(13.5, 6, 2, 1.6, 'w', 4); G.px(12, 9, 'w', 4);
    return { g: P('#b9a4ff', { line: false }), z: P('#1d3b36', { flat: true, line: false }), d: P('#c0c7d6'), r: P('#ff8a7a'), w: P('#ffffff', { flat: true, line: false }) };
  });

  // who lives near whom: three stars joined by thin lines
  add('constellation', function (G) {
    // faint far stars
    [[27, 3], [3, 18], [12, 29], [29, 27], [9, 13]].forEach(function (p) { G.px(p[0], p[1], 'f', 2); });
    var star = function (x, y, r) {
      G.ell(x + 0.5, y + 0.5, r + 1.5, r + 1.5, function (px, py) { return bayer(px, py) < 0.35 ? 'h' : null; }, 2);
      G.rect(x - r, y, 2 * r + 1, 1, 's', 3); G.rect(x, y - r, 1, 2 * r + 1, 's', 3);
      G.rect(x - 1, y - 1, 3, 3, 's', 3);
      G.px(x - r, y, 's', 2); G.px(x + r, y, 's', 2); G.px(x, y - r, 's', 2); G.px(x, y + r, 's', 2);
      G.px(x, y, 'x');
    };
    G.line(7, 8, 14, 15, 'l', 3); G.line(14, 15, 22, 15, 'l', 3); G.line(14, 15, 20, 23, 'l', 3);
    G.line(8, 8, 15, 15, 'l', 2); G.line(14, 16, 21, 16, 'l', 1); G.line(15, 15, 21, 23, 'l', 2);
    G.rect(13, 14, 3, 3, 'l', 3); G.px(13, 14, 'l', 4);
    star(6, 6, 4); star(24, 15, 4); star(21, 25, 3);
    return { s: P('#f5e1a4', { line: false }), x: P('#ffffff', { flat: true, line: false }), h: P('#f5e1a4', { line: false }), l: P('#8d97b5', { line: false }), f: P('#8d97b5', { line: false }) };
  });

  // the word with two meanings ("banco"): a park bench with a gold coin over it
  add('bench', function (G) {
    // legs and back posts
    G.rect(6, 12, 2, 18, 'd', 2); G.rect(24, 12, 2, 18, 'd', 2);
    G.rrect(5, 28, 4, 2, 1, 'd', 1); G.rrect(23, 28, 4, 2, 1, 'd', 1);
    // two slats of the backrest and the seat
    G.rrect(2, 12, 28, 3, 1, 'w', -1);
    G.rrect(2, 16, 28, 3, 1, 'W', -1);
    G.rrect(1, 21, 30, 3, 1, 'w', -1);
    G.rect(2, 24, 28, 1, 'd', 1);
    for (var x = 3; x < 29; x++) if (hash(x, 4, 12) < 0.25) G.px(x, 13, 'w', 1);
    for (var x2 = 3; x2 < 29; x2++) if (hash(x2, 5, 12) < 0.25) G.px(x2, 22, 'w', 1);
    [[7, 13], [24, 13], [7, 17], [24, 17]].forEach(function (n) { G.px(n[0], n[1], 'n', 3); });
    // the coin: rim, face and a shine
    G.ell(16, 5.5, 4.6, 4.6, 'y', sph(14.5, 4, 5.5, 5.5, true));
    G.ell(16, 5.5, 2.6, 2.6, 'Y', -2);
    G.rect(16, 4, 1, 4, 'k', 1);
    return { d: P('#5e3c1c'), w: P('#8a5a2b'), W: P('#8a5a2b'), n: P('#c0c7d6', { line: false }), y: P('#f4b740'), Y: P('#f4b740', { line: false }), k: P('#f4b740', { line: false }) };
  });

  // the many dimensions: a metal wire cube floating over its flat shadow
  add('cube', function (G) {
    G.poly([[5, 26], [21, 26], [27, 29], [10, 29]], 's', function (x, y) { return y === 26 ? 2 : 1; });
    var A = [4, 9], B = [20, 9], C = [20, 23], D = [4, 23], o = [7, -6];
    var b = function (p) { return [p[0] + o[0], p[1] + o[1]]; };
    var edge = function (p, q, t) { bar(G, p[0], p[1], q[0], q[1], 'm', t); };
    // back edges (in shadow), then the ones going back, then the front face (lit)
    edge(b(D), b(C), 1); edge(b(D), b(A), 1); edge(D, b(D), 1);
    edge(b(A), b(B), 3); edge(b(B), b(C), 2);
    edge(A, b(A), 3); edge(B, b(B), 3); edge(C, b(C), 2);
    edge(A, B, 3); edge(A, D, 3); edge(B, C, 2); edge(D, C, 2);
    // points of the field caught inside
    [[10, 14, 'p'], [15, 18, 'q'], [17, 11, 'p'], [12, 19, 'q']].forEach(function (p) { G.px(p[0], p[1], p[2], 3); });
    // round joints on the corners
    [A, B, C, D, b(A), b(B), b(C), b(D)].forEach(function (p, i) { G.ell(p[0] + 1, p[1] + 1, 1.6, 1.6, 'M', sph(p[0] + 0.5, p[1] + 0.5, 2, 2, true)); });
    return { s: P('#3d4a6b', { line: false }), m: P('#c0c7d6'), M: P('#c0c7d6'), p: P('#b9a4ff', { line: false }), q: P('#f5e1a4', { line: false }) };
  });

  // the position mark: three cards in a row, each with its place (1, 2, 3 pink marks) over a numbered track
  add('cards', function (G) {
    [2, 12, 22].forEach(function (x, i) {
      G.rrect(x, 3, 9, 19, 1, i % 2 ? 'q' : 'p', -1);
      for (var k = 0; k <= i; k++) G.rect(x + 2 + k * 2, 5, 1, 3, 'k', 2), G.px(x + 2 + k * 2, 5, 'k', 3);
      [10, 13, 16, 19].forEach(function (y, j) { G.rect(x + 2, y, j % 2 ? 4 : 5, 1, 'l', 2); });
    });
    // the track with a tick under each card
    G.rrect(3, 26, 26, 3, 1, 'a', -1);
    [6, 16, 26].forEach(function (x) { G.rect(x, 23, 1, 3, 'a', 3); G.px(x + 1, 24, 'a', 1); });
    return { p: P('#ece8de'), q: P('#ece8de'), k: P('#e46fc0', { line: false }), l: P('#97a2b8', { line: false }), a: P('#f5e1a4') };
  });

  // ================= world 4: the attention tower =================
  // the attention: a lantern on a post throwing its beam to the side
  add('lantern', function (G) {
    // the beam: a widening cone, solid near the lantern and dithered further away
    G.shape(function (px, py) { var d = px - 12; return d > 0 && Math.abs(py - 12) < 2 + d * 0.32; }, function (x, y) {
      var d = x + 0.5 - 12, e = Math.abs(y + 0.5 - 12) / (2 + d * 0.32), k = 1 - d / 24 - e * 0.5;
      return bayer(x, y) < k + 0.1 ? 'b' : null;
    }, function (x, y) { return Math.abs(y + 0.5 - 12) < 1.5 ? 4 : 3; }, 12, 2, 31, 22);
    // handle, cap, glass with the flame, base, post and foot
    G.ell(6.5, 3.5, 3, 2.5, 'm', 2, function (px, py) { return (px - 6.5) * (px - 6.5) / 2.2 + (py - 3.5) * (py - 3.5) / 1.4 >= 1; });
    G.poly([[3, 7], [10, 7], [12, 9], [1, 9]], 'm', -1);
    G.rrect(2, 9, 10, 9, 1, 'g', function (x, y) { var r = Math.hypot(x + 0.5 - 7, y + 0.5 - 13); return r < 2 ? 4 : r < 3.5 ? 3 : 2; });
    G.rect(4, 9, 1, 9, 'm', 2); G.rect(9, 9, 1, 9, 'm', 1);
    G.ell(7, 13, 1.4, 2.4, 'f', 4);
    G.rrect(1, 18, 12, 2, 1, 'm', -1);
    G.rect(6, 20, 2, 7, 'M', cyl(6.8, 1.6, true));
    G.rrect(3, 27, 8, 3, 1, 'M', -1);
    return { b: P('#fff0c4', { line: false }), m: P('#c0c7d6'), M: P('#c0c7d6'), g: P('#ffd76a'), f: P('#fff0c4', { flat: true, line: false }) };
  });

  // query, key and value: a glass jar with a wooden lid, a label with writing, and its contents
  add('jar', function (G) {
    var body = function (px, py) { return (px - 16) * (px - 16) / 156 + Math.pow(Math.max(0, Math.abs(py - 17) - 4), 2) / 49 <= 1 && py > 6 && py < 28; };
    // the glass: a thick rim, a faint tint inside (dithered) and a long highlight on the left
    G.shape(body, function (x, y) {
      var px = x + 0.5, py = y + 0.5, inner = (px - 16) * (px - 16) / 110 + Math.pow(Math.max(0, Math.abs(py - 17.5) - 4), 2) / 30 <= 1;
      return !inner ? 'g' : bayer(x, y) < 0.18 ? 'G' : null;
    }, function (x, y) { return x < 12 ? 3 : x > 22 ? 1 : 2; }, 3, 6, 29, 28);
    // the contents (the value): green, with a light surface
    G.shape(function (px, py) { return body(px, py) && py >= 21 && Math.abs(px - 16) < 10.6 - Math.max(0, py - 24) * 0.9; }, 'c', function (x, y) { return y === 21 ? 3 : y > 25 ? 1 : 2; }, 5, 21, 27, 27);
    [[10, 23], [19, 22], [14, 25]].forEach(function (p) { G.px(p[0], p[1], 'C', 4); });
    G.rect(7, 8, 1, 12, 'w', 4); G.rect(8, 9, 1, 4, 'w', 4);
    // the label (the key)
    G.rrect(8, 12, 16, 6, 1, 'l', -1);
    [[10, 14, 4], [15, 14, 2], [18, 14, 4], [10, 16, 6]].forEach(function (s) { G.rect(s[0], s[1], s[2], 1, 'k', 2); });
    // neck and lid
    G.rect(8, 6, 16, 2, 'g', 2);
    G.rrect(7, 1, 18, 5, 1, 'd', cylH(2.5, 3));
    for (var x = 8; x < 24; x += 3) G.px(x, 3, 'd', 1);
    return { g: P('#9ad1e8'), G: P('#9ad1e8', { line: false }), w: P('#ffffff', { flat: true, line: false }), c: P('#3ddc97', { line: false }), C: P('#3ddc97', { line: false }), l: P('#f5e1a4'), k: P('#14110a', { flat: true, line: false }), d: P('#8a5a2b') };
  });

  // the heads: three lanterns of different colours whose beams join into one flow
  add('lanterns', function (G) {
    var cols = [[5, 'a'], [16, 'b'], [27, 'c']];
    // the beams, converging on one point at the bottom
    cols.forEach(function (c) {
      G.line(c[0], 14, 16, 27, c[1], 3); G.line(c[0] + (c[0] < 16 ? 1 : c[0] > 16 ? -1 : 1), 14, 16 + (c[0] < 16 ? 0 : 1), 27, c[1], 2);
    });
    G.rect(16, 14, 1, 13, 'b', 4);
    cols.forEach(function (c) {
      var x = c[0];
      G.rect(x, 0, 1, 2, 'm', 2);
      G.poly([[x - 3, 2], [x + 3, 2], [x + 4.5, 4], [x - 4.5, 4]], 'm', -1);
      G.rrect(x - 3, 4, 7, 7, 1, c[1].toUpperCase(), function (xx, y) { var r = Math.hypot(xx + 0.5 - x - 0.5, y + 0.5 - 7.5); return r < 1.6 ? 4 : r < 3 ? 3 : 2; });
      G.rect(x - 1, 4, 1, 7, 'm', 2); G.rect(x + 1, 4, 1, 7, 'm', 1);
      G.rrect(x - 4, 11, 9, 2, 1, 'm', -1);
    });
    // where they meet: a single, brighter flow
    G.ell(16.5, 28.5, 3.2, 2.6, 'M', sph(15.5, 27.5, 3.4, 3, true));
    G.px(16, 28, 'x');
    return { m: P('#c0c7d6'), M: P('#c0c7d6'), a: P('#4cc9f0', { line: false }), b: P('#f4b740', { line: false }), c: P('#e46fc0', { line: false }), x: P('#ffffff', { flat: true, line: false }),
      // the glass of each lantern is solid (outlined); its beam is light (no outline)
      A: P('#4cc9f0'), B: P('#f4b740'), C: P('#e46fc0') };
  });

  // the mask: a sheet of words, the ones after the focus covered by a pane of frosted glass
  add('mask', function (G) {
    G.rrect(3, 2, 26, 27, 1, 'p', -1);
    // the words already seen, readable
    G.rect(6, 5, 20, 1, 'l', 2);
    G.rect(6, 8, 9, 1, 'l', 2); G.rect(16, 7, 6, 3, 'y', -1);
    // the frosted pane: blurred words behind, a speckled surface, a bright top edge and a thickness on the right
    G.rrect(2, 12, 28, 15, 1, 'f', function (x, y) { var h = hash(x, y, 21); return y === 12 ? 4 : y === 13 ? 3 : h < 0.12 ? 3 : h > 0.92 ? 1 : 2; });
    [[5, 16, 10], [17, 16, 9], [5, 20, 6], [13, 20, 12], [5, 24, 14]].forEach(function (s) {
      for (var x = s[0]; x < s[0] + s[2]; x++) { G.px(x, s[1], 'F', 1); if (bayer(x, s[1] + 1) < 0.5) G.px(x, s[1] + 1, 'F', 1); }
    });
    for (var k = 0; k < 3; k++) G.line(6 + k * 8, 25, 12 + k * 8, 14, 'F', 3);
    G.rect(29, 13, 1, 14, 'f', 1);
    return { p: P('#ece8de'), l: P('#97a2b8', { line: false }), y: P('#ece8de'), f: P('#8d97b5'), F: P('#a9b2cc', { line: false }) };
  });

  // the floors: a tall stone tower with lit windows, a beacon on top and stairs climbing outside
  var tower = function (G) {
    var L = 4, R = 23;
    // the stairs, behind the tower edge, zigzagging up the right side
    for (var f = 0; f < 4; f++) {
      var y0 = 58 - f * 11, up = f % 2 === 0;
      for (var st = 0; st < 5; st++) {
        var sx = up ? 24 + st : 29 - st, sy = y0 - st * 2;
        G.rect(sx, sy, 2, 1, 'w', 3); G.rect(sx, sy + 1, 2, 1, 'W', 1);
      }
      G.rect(up ? 24 : 29, y0 - 9, 1, 10, 'W', 1);
    }
    // body in bricks (alternating letters so each brick gets its own bevel)
    G.rect(L, 12, R - L + 1, 47, function (x, y) { var row = Math.floor((y - 12) / 3), col = Math.floor((x - L + (row % 2) * 3) / 6); return (row + col) % 2 ? 's' : 'S'; }, -1);
    // floor bands
    [20, 30, 40].forEach(function (y) { G.rrect(L - 1, y, R - L + 3, 2, 0, 'b', -1); });
    // windows, two per floor, arched, lit
    [13, 22, 32].forEach(function (y) {
      [7, 16].forEach(function (x) {
        G.rrect(x - 1, y - 1, 6, 7, 2, 'k', 0);
        G.rrect(x, y, 4, 6, 1.5, 'y', function (xx, yy) { return yy < y + 2 ? 4 : xx === x ? 3 : 2; });
        G.rect(x, y + 3, 4, 1, 'k', 0);
      });
    });
    // the door at the bottom
    G.rrect(9, 43, 10, 16, 4, 'k', 0);
    G.rrect(10, 44, 8, 15, 3, 'D', -2);
    G.rect(14, 45, 1, 14, 'k', 1);
    G.px(16, 51, 'y', 4);
    // the roof: a slate cone with a beacon
    G.poly([[1, 13], [31 - 4, 13], [14, 4]], 'r', function (x, y) { return x < 14 ? (y % 3 === 0 ? 2 : 3) : (y % 3 === 0 ? 0 : 1); });
    G.rrect(1, 12, 27, 2, 0, 'b', -1);
    G.ell(14, 3, 2.6, 2.6, 'y', sph(13.3, 2.3, 2.8, 2.8, true));
    G.px(10, 2, 'h', 3); G.px(18, 2, 'h', 3); G.px(14, 0, 'h', 3);
    // the base
    G.rrect(1, 58, 30, 5, 1, 'b', -1);
    return {
      s: P('#8d97b5'), S: P('#8d97b5'), b: P('#5c6684'), r: P('#5c6684'), D: P('#5c6684'), k: P('#2b2350', { line: false }), y: P('#ffd76a'),
      h: P('#fff0c4', { flat: true, line: false }), w: P('#8a5a2b', { line: false }), W: P('#8a5a2b', { line: false })
    };
  };
  tower.tall = true;
  add('tower', tower);

  // the central corridor: a column of light rising from a platform, little additions (+) joining it on every side
  add('beam', function (G) {
    // the glow around the column, dithered
    G.rect(9, 0, 14, 27, function (x, y) { var d = Math.abs(x + 0.5 - 16); return d < 7 && bayer(x, y) < (7 - d) / 9 ? 'h' : null; }, 3);
    G.rect(12, 0, 8, 27, 'y', function (x) { var d = Math.abs(x + 0.5 - 16); return d < 1.5 ? 4 : d < 3 ? 3 : 2; });
    G.rect(14, 0, 4, 27, 'f', function (x) { return x === 14 || x === 17 ? 3 : 4; });
    // the additions: green plus signs, with a dotted trail into the flow
    [[5, 7], [27, 7], [5, 18], [27, 18]].forEach(function (p) {
      G.rect(p[0] - 1, p[1] - 3, 3, 7, 'p', -1); G.rect(p[0] - 3, p[1] - 1, 7, 3, 'p', -1);
      G.px(p[0] - 1, p[1] - 3, 'p', 4);
      var dir = p[0] < 16 ? 1 : -1;
      for (var k = 5; k < 9; k += 2) G.px(p[0] + dir * k, p[1] + 2, 'q', 3);
    });
    // the platform
    G.rrect(7, 26, 18, 5, 1, 'd', -1);
    G.rect(9, 28, 14, 1, 'd', 1);
    return { h: P('#ffd76a', { line: false }), y: P('#ffd76a', { line: false }), f: P('#fff0c4', { line: false }), p: P('#3ddc97'), q: P('#3ddc97', { line: false }), d: P('#5c6684') };
  });
})();
