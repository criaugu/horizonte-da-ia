/* Pixel art drawn by code: no image files, so the page stays small and works offline.
   Every picture is a small grid of characters (a "template") painted with a palette, into an
   offscreen canvas that is cached and then drawn scaled up with smoothing off (crisp pixels).
   Tiles are 16 × 16. Characters are 16 × 16, in three directions (down, up, side; left is the
   side mirrored) and two walking frames. Pure data + canvas; no game logic here. */
HZ.pixel = (function () {
  var T = 16;
  var cache = {};
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function paint(rows, pal, flip) {
    var h = rows.length, w = rows[0].length, c = canvas(w, h), g = c.getContext('2d');
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var col = pal[rows[y].charAt(flip ? w - 1 - x : x)];
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
    return c;
  }
  // deterministic noise so the same tile always gets the same speckles
  function hash(x, y, s) { var n = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }

  // ---------- tiles ----------
  var WALKABLE = { grass: true, flower: true, path: true, plaza: true, floor: true, carpet: true, exit: true };
  function tile(type, theme, x, y, frame) {
    var variant = Math.floor(hash(x, y) * 4);
    var key = type + '|' + variant + '|' + (frame || 0) + '|' + (theme && theme.floor || '');
    if (cache[key]) return cache[key];
    var c = canvas(T, T), g = c.getContext('2d');
    var px = function (col, xx, yy, w, h) { g.fillStyle = col; g.fillRect(xx, yy, w || 1, h || 1); };
    var dots = function (col, n, seed) { for (var i = 0; i < n; i++) px(col, Math.floor(hash(i, variant, seed) * 16), Math.floor(hash(variant, i, seed + 1) * 16)); };
    switch (type) {
      case 'grass': px('#3f8f4e', 0, 0, T, T); dots('#56a862', 10, 1); dots('#357a42', 6, 2); break;
      case 'flower': px('#3f8f4e', 0, 0, T, T); dots('#56a862', 8, 1);
        [[4, 5, '#f5e1a4'], [10, 9, '#e46fc0'], [7, 12, '#ffffff']].forEach(function (f) { px(f[2], f[0], f[1], 2, 2); px('#2f6b3a', f[0], f[1] + 2, 1, 2); }); break;
      case 'path': px('#c9a66b', 0, 0, T, T); dots('#b08d55', 9, 3); dots('#dcbf8a', 5, 4); break;
      case 'plaza': px(theme.floor, 0, 0, T, T); px(theme.floorAlt, 0, 0, T, 1); px(theme.floorAlt, 0, 0, 1, T); dots(theme.floorAlt, 4, 5); break;
      case 'water': px('#2a6fb5', 0, 0, T, T);
        for (var w = 0; w < 3; w++) px('#4cc9f0', ((frame || 0) * 3 + w * 6 + variant) % 14, 3 + w * 5, 3, 1); break;
      case 'tree': px('#3f8f4e', 0, 0, T, T); px('#6b4a2b', 7, 11, 2, 5);
        px('#1f5e33', 3, 2, 10, 9); px('#1f5e33', 2, 4, 12, 5); px('#2f7a45', 4, 3, 5, 3); px('#2f7a45', 8, 6, 3, 2); break;
      case 'floor': px(theme.floor, 0, 0, T, T); if (variant === 0) px(theme.floorAlt, 0, 0, T, 1); dots(theme.floorAlt, 3, 6); break;
      case 'carpet': px(theme.floorAlt, 0, 0, T, T); px(theme.accent, 7, 7, 2, 2); break;
      case 'wall': px(theme.wall, 0, 0, T, T);
        for (var r = 0; r < 4; r++) { px(theme.wallLine, 0, r * 4, T, 1); px(theme.wallLine, (r % 2) * 8, r * 4, 1, 4); } break;
      case 'pillar': px(theme.floor, 0, 0, T, T); px(theme.wallLine, 4, 1, 8, 14); px(theme.accent, 5, 2, 2, 12); px(theme.wall, 3, 13, 10, 3); px(theme.wall, 3, 0, 10, 2); break;
      case 'exit': px(theme.floor, 0, 0, T, T); px('#0b1020', 2, 0, 12, 16); px(theme.accent, 6, 6, 4, 1); px(theme.accent, 7, 7, 2, 1); px(theme.accent, 7, 4, 2, 2); break;
      default: px('#ff00ff', 0, 0, T, T);
    }
    cache[key] = c;
    return c;
  }

  // ---------- objects (elements, portals, signs) ----------
  var OBJECTS = {
    sign: { pal: { w: '#8a5a2b', d: '#5e3c1c', l: '#f5e1a4' }, rows: [
      '................', '................', '..wwwwwwwwwwww..', '..wddddddddddw..', '..wdlllllllldw..', '..wddddddddddw..', '..wdlllllllldw..',
      '..wddddddddddw..', '..wwwwwwwwwwww..', '.......dd.......', '.......dd.......', '.......dd.......', '.......dd.......', '......dddd......', '................', '................'] },
    portal: { pal: { s: '#8d97b5', d: '#5c6684', g: '#b9a4ff', G: '#e4dcff' }, rows: [
      '.....ssssss.....', '...ssddddddss...', '..sdggggggggds..', '.sdgGGggggGGgds.', '.sdgGggggggGgds.', 'sdggggggggggggds', 'sdggggGGggggggds', 'sdgggggggggggGds',
      'sdgGggggggggggds', 'sdggggggGgggggds', 'sdgggggggggggGds', 'sdgGggggggggggds', 'sdggggggggGgggds', 'sdggggggggggggds', 'ssssssssssssssss', 'dddddddddddddddd'] },
    gate: { tall: true, pal: { s: '#6b56c9', d: '#2b2350', g: '#b9a4ff', G: '#e4dcff', w: '#ffffff' }, rows: [
      '....ssssssss....', '..ssddddddddss..', '.sddggggggggdds.', '.sdgggGGGGgggds.', 'sdggGGggggGGggds', 'sdgGgg....ggGgds', 'sdgGg......gGgds', 'sdgg........ggds',
      'sdg..........gds', 'sdg..w....w..gds', 'sdg..........gds', 'sdg...w..w...gds', 'sdg..........gds', 'sdg.w......w.gds', 'sdg..........gds', 'sdg...w..w...gds',
      'sdg..........gds', 'sdg..w....w..gds', 'sdg..........gds', 'sdg...w..w...gds', 'sdg..........gds', 'sdg.w......w.gds', 'sdg..........gds', 'sdg...w..w...gds',
      'sdg..........gds', 'sdg..........gds', 'sdg..........gds', 'sdg..........gds', 'ssg..........gss', 'dsss........sssd', 'dddd........dddd', '................'] },
    piece: { pal: { b: '#b9a4ff', d: '#6b56c9', n: '#ffffff', s: '#0b1020' }, rows: [
      '................', '................', '...bbbbbbbbbb...', '..bbbbbbbbbbbb..', '..bbnnbbbbnnbb..', '..bbnnnnnnnnbb..', '..bbnnbbbbnnbb..', '..bbnnnnnnnnbb..',
      '..bbnnbbbbnnbb..', '..bbbbbbbbbbbb..', '..dddddddddddd..', '...dddddddddd...', '................', '....ssssssss....', '................', '................'] },
    book: { pal: { w: '#8a5a2b', d: '#5e3c1c', p: '#ece8de', l: '#97a2b8', r: '#e46fc0' }, rows: [
      '................', '................', '..pppppp.pppppp.', '..plllpp.pplllp.', '..pppppp.pppppp.', '..plllpp.pplllp.', '..pppppprpppppp.', '..wwwwwwrwwwwww.',
      '...wwwwwwwwwww..', '......dddd......', '......dddd......', '......dddd......', '......dddd......', '.....dddddd.....', '....dddddddd....', '................'] },
    crate: { pal: { w: '#8a5a2b', d: '#5e3c1c', a: '#4cc9f0', b: '#f4b740', c: '#e46fc0' }, rows: [
      '................', '.......aa.......', '....bb.aa.cc....', '....bb....cc....', '..wwwwwwwwwwww..', '..wddddddddddw..', '..wdwwwwwwwwdw..', '..wdw......wdw..',
      '..wdw.aa.bb.dw..', '..wdw......wdw..', '..wdwwwwwwwwdw..', '..wddddddddddw..', '..wwwwwwwwwwww..', '................', '................', '................'] },
    scale: { pal: { m: '#c0c7d6', d: '#6b7a9e', a: '#f4b740', b: '#4cc9f0' }, rows: [
      '................', '.......mm.......', '..mmmmmmmmmmmm..', '..m....mm....m..', '..m....mm....m..', '.aaa...mm...m...', 'aaaaa..mm..bbb..', '.......mm.bbbbb.',
      '.......mm.......', '.......mm.......', '.......mm.......', '.......mm.......', '.....dddddd.....', '....dddddddd....', '................', '................'] },
    // the picture in pieces: a landscape (sky, sun, two hills) on an easel, cut by a 3 × 3 grid; a dark dot marks each piece's place in the queue
    'photo-grid': { pal: { F: '#ece8de', s: '#4cc9f0', w: '#ffffff', y: '#f4b740', g: '#3ddc97', G: '#2f9e5a', n: '#1d1838', d: '#c0c7d6' }, rows: [
      '................', 'FFFFFFFFFFFFFFFF', 'FnsssFnsssFnsssF', 'FswwsFssssFssyyF', 'FssssFssssFssyyF', 'FFFFFFFFFFFFFFFF', 'FnsssFnggsFnsGGF', 'FssggFggggFsGGGF',
      'FsgggFggggFGGGGF', 'FFFFFFFFFFFFFFFF', 'FngggFngggFnGGGF', 'FgggGFggggFGGgGF', 'FggggFggggFGGGGF', 'FFFFFFFFFFFFFFFF', '...d........d...', '..dd........dd..'] }
  };
  // the data valley (world 1)
  OBJECTS.scroll = { pal: { p: '#ece8de', l: '#97a2b8', d: '#5c6684' }, rows: [
    '................', '....pppppppp....', '....pllllllp....', '....pppppppp....', '...pppppppppp...', '...pllllllllp...', '...pppppppppp...', '..pppppppppppp..',
    '..pllllllllllp..', '..pllllllllllp..', '..pppppppppppp..', '..dddddddddddd..', '................', '................', '................', '................'] };
  OBJECTS.sieve = { pal: { f: '#8a5a2b', m: '#c0c7d6', a: '#4cc9f0', b: '#f4b740' }, rows: [
    '................', '................', '..ffffffffffff..', '.fmmmmmmmmmmmmf.', '.fm.m.m.m.m.mmf.', '..fmmmmmmmmmmf..', '...fm.m.m.m.f...', '....ffffffff....',
    '......a..b......', '.......a........', '.....b...a......', '........a.......', '......a...b.....', '................', '................', '................'] };
  OBJECTS.megaphone = { pal: { m: '#ff8a7a', h: '#5c6684', w: '#f5e1a4' }, rows: [
    '................', '..........mm....', '........mmmm..w.', '......mmmmmm.w..', '..hhmmmmmmmm....', '..hhmmmmmmmm.ww.', '......mmmmmm....', '........mmmm.w..',
    '..........mm..w.', '....hh..........', '....hh..........', '................', '................', '................', '................', '................'] };
  OBJECTS.shredder = { pal: { p: '#ece8de', l: '#97a2b8', m: '#6b7a9e', d: '#2b2350', b: '#3d4a6b' }, rows: [
    '................', '....pppppppp....', '....pllllllp....', '..mmmmmmmmmmmm..', '..mddddddddddm..', '..mmmmmmmmmmmm..', '...p.p.p.p.p....', '...p.p.p.p.p....',
    '..bbbbbbbbbbbb..', '..bmmmmmmmmmmb..', '..bmmmmmmmmmmb..', '..bbbbbbbbbbbb..', '................', '................', '................', '................'] };
  OBJECTS.exam = { pal: { p: '#ece8de', l: '#97a2b8', c: '#ff8a7a', k: '#14110a' }, rows: [
    '................', '...pppppppppp...', '...pkkkkkkkkp...', '...pppppppppp...', '...pllllllllp...', '...pppppppppp...', '...pk.llllllp...', '...pppppppcpp...',
    '...pk.lllccllp..'.slice(0, 16), '...ppcppcppppp..'.slice(0, 16), '...pppccpppppp..'.slice(0, 16), '...pppppppppp...', '................', '................', '................', '................'] };
  OBJECTS.bot = { pal: { m: '#9aa7b8', v: '#4cc9f0', a: '#f5e1a4', p: '#ece8de', l: '#97a2b8' }, rows: [
    '.......a........', '.......a........', '....mmmmmmmm....', '....mvvmmvvm....', '....mmmmmmmm....', '.....mmmmmm.....', '......mmmm......', '..pppppppppp....',
    '..pllllllllp....', '..pppppppppp....', '..pllllllp......', '..pppppppppp....', '................', '................', '................', '................'] };
  OBJECTS.media = { pal: { f: '#8a5a2b', s: '#4cc9f0', g: '#3ddc97', y: '#f4b740', n: '#e46fc0' }, rows: [
    '................', '.ffffffffff.....', '.fssssssssf.....', '.fssssyyssf..n..', '.fsssssssgf..nn.', '.fssgggsggf..n.n', '.fsgggggggf..n..', '.ffffffffff.nn..',
    '...........nnn..', '...........nn...', '................', '................', '................', '................', '................', '................'] };
  // the field of meanings (world 3)
  OBJECTS.pin = { pal: { r: '#ff8a7a', w: '#ffffff', d: '#c0c7d6', g: '#b9a4ff' }, rows: [
    '................', '......rrrr......', '.....rrrrrr.....', '....rrwwrrrr....', '....rrwwrrrr....', '....rrrrrrrr....', '.....rrrrrr.....', '......rrrr......',
    '.......rr.......', '.......dd.......', '.......dd.......', '..g.g.gddg.g.g..', '................', '..g.g.g.g.g.g.g.', '................', '................'] };
  OBJECTS.constellation = { pal: { s: '#f5e1a4', l: '#8d97b5' }, rows: [
    '................', '..s.............', '.sss............', '..sl............', '...ll...........', '....ll.....s....', '.....ll...sss...', '......lllllsl...',
    '.......l........', '........l.......', '.........l......', '..........s.....', '.........sss....', '..........s.....', '................', '................'] };
  OBJECTS.bench = { pal: { w: '#8a5a2b', d: '#5e3c1c', y: '#f4b740' }, rows: [
    '................', '................', '................', '.......yy.......', '......yyyy......', '.......yy.......', '..wwwwwwwwwwww..', '..dddddddddddd..',
    '..wwwwwwwwwwww..', '..dddddddddddd..', '..wwwwwwwwwwww..', '...d........d...', '...d........d...', '...d........d...', '..dd........dd..', '................'] };
  OBJECTS.cube = { pal: { m: '#c0c7d6', s: '#3d4a6b' }, rows: [
    '................', '.....mmmmmmmmm..', '....mm......mm..', '...m.m.....m.m..', '..mmmmmmmmm..m..', '..m..m....m..m..', '..m..m....m..m..', '..m..mmmmmmmmm..',
    '..m.m.....m.m...', '..mm......mm....', '..mmmmmmmmm.....', '................', '...sssssssss....', '..sssssssssss...', '................', '................'] };
  OBJECTS.cards = { pal: { p: '#ece8de', l: '#97a2b8', k: '#e46fc0', a: '#f5e1a4' }, rows: [
    '................', '................', '.pppp.pppp.pppp.', '.pkpp.pkkp.pkkk.', '.pppp.pppp.pppp.', '.pllp.pllp.pllp.', '.pppp.pppp.pppp.', '.pllp.pllp.pllp.',
    '.pppp.pppp.pppp.', '.pllp.pllp.pllp.', '.pppp.pppp.pppp.', '................', '..a....a....a...', '..aaaaaaaaaaa...', '................', '................'] };
  // the attention tower (world 4)
  OBJECTS.lantern = { pal: { m: '#c0c7d6', y: '#ffd76a', b: '#fff0c4' }, rows: [
    '................', '..mmm...........', '..mym......bbbb.', '.mmmmm...bbbb...', '.myyym.bbb......', '.myyymbbbbbbbbb.', '.myyym.bbb......', '.mmmmm...bbbb...',
    '..mmm......bbbb.', '...m............', '...m............', '..mmm...........', '................', '................', '................', '................'] };
  OBJECTS.jar = { pal: { g: '#9ad1e8', d: '#8a5a2b', l: '#f5e1a4', k: '#14110a', c: '#3ddc97' }, rows: [
    '................', '....dddddddd....', '....dddddddd....', '...gggggggggg...', '..gg........gg..', '..g..........g..', '..g.llllllll.g..', '..g.lkkklkkl.g..',
    '..g.llllllll.g..', '..g..........g..', '..g..cccccc..g..', '..ggccccccccgg..', '...gggggggggg...', '................', '................', '................'] };
  OBJECTS.lanterns = { pal: { m: '#c0c7d6', a: '#4cc9f0', b: '#f4b740', c: '#e46fc0' }, rows: [
    '................', '..m....m....m...', '.mmm..mmm..mmm..', '.mam..mbm..mcm..', '.aaa..bbb..ccc..', '.aaa..bbb..ccc..', '.mmm..mmm..mmm..', '..a....b....c...',
    '..a....b....c...', '..a....b....c...', '...a...b...c....', '....a..b..c.....', '.....a.b.c......', '......abc.......', '.......m........', '................'] };
  OBJECTS.mask = { pal: { p: '#ece8de', l: '#97a2b8', f: '#8d97b5', F: '#a9b2cc' }, rows: [
    '................', '..pppppppppppp..', '..pllllllllllp..', '..pppppppppppp..', '..plllllllpppp..', '..pppppppppppp..', '..ffffffffffff..', '..fFfffFfffFff..',
    '..ffffffffffff..', '..ffFfffFfffFf..', '..ffffffffffff..', '..fFfffFfffFff..', '..pppppppppppp..', '................', '................', '................'] };
  OBJECTS.tower = { tall: true, pal: { w: '#8d97b5', d: '#5c6684', y: '#ffd76a', s: '#8a5a2b' }, rows: [
    '.......yy.......', '......dddd......', '.....dddddd.....', '....dddddddd....', '...wwwwwwwwww...', '...wyywwwwyyw...', '...wyywwwwyyw...', '...wwwwwwwwww...',
    '...dddddddddd...', '...wwwwwwwwww..s', '...wyywwwwyyw.s.', '...wyywwwwyyws..', '...wwwwwwwwwws..', '...dddddddddds..', '...wwwwwwwwww.s.', '...wyywwwwyyw..s',
    '...wyywwwwyyw..s', '...wwwwwwwwww.s.', '...dddddddddds..', '...wwwwwwwwwws..', '...wyywwwwyyw.s.', '...wyywwwwyyw..s', '...wwwwwwwwww..s', '...dddddddddd.s.',
    '...wwwwwwwwwws..', '...wwwddddwwws..', '...wwwd..dwwws..', '...wwwd..dwww.s.', '...wwwd..dwww..s', '...wwwd..dwww..s', '.dddddddddddddd.', '................'] };
  OBJECTS.beam = { pal: { y: '#ffd76a', f: '#fff0c4', p: '#3ddc97', d: '#5c6684' }, rows: [
    '.......yy.......', '......yffy......', '......yffy......', '..p...yffy...p..', '.ppp..yffy..ppp.', '..p...yffy...p..', '......yffy......', '......yffy......',
    '..p...yffy...p..', '.ppp..yffy..ppp.', '..p...yffy...p..', '......yffy......', '......yffy......', '.....yyffyy.....', '....dddddddd....', '................'] };
  // a deep-dive door beside the path (side levels)
  OBJECTS.door = { pal: { s: '#8d97b5', d: '#3d4a6b', w: '#8a5a2b', k: '#5e3c1c', y: '#f5e1a4' }, rows: [
    '................', '....ssssssss....', '...sddddddddds..', '...sdwwwwwwwds..', '...sdwkkkkkwds..', '...sdwkkkkkwds..', '...sdwkkkkkwds..', '...sdwkkkkkwds..',
    '...sdwkkkkywds..', '...sdwkkkkkwds..', '...sdwkkkkkwds..', '...sdwkkkkkwds..', '...sdwkkkkkwds..', '...sdwwwwwwwds..', '..sssssssssssss.', '................'] };
  function object(name, state) {
    var key = 'obj|' + name + '|' + (state || '');
    if (cache[key]) return cache[key];
    var o = OBJECTS[name] || OBJECTS.piece;
    var pal = o.pal;
    // a closed portal is grey with a striped barrier, an open one glows (state also written in text everywhere)
    if (name === 'portal' && state !== 'open') pal = { s: '#5c6684', d: '#3d4a6b', g: '#263049', G: '#3d4a6b' };
    var c = paint(o.rows.map(function (r) { return (r + '................').slice(0, 16); }), pal);
    c.tall = !!o.tall;
    var g = c.getContext('2d');
    if (name === 'portal' && state === 'building') {
      g.fillStyle = '#8a5a2b'; g.fillRect(1, 7, 14, 3); g.fillStyle = '#5e3c1c'; g.fillRect(1, 9, 14, 1); g.fillRect(4, 7, 1, 2); g.fillRect(11, 7, 1, 2);
    }
    if (name === 'portal' && state === 'locked') {
      g.fillStyle = '#c0c7d6'; g.fillRect(6, 6, 4, 1); g.fillRect(5, 7, 1, 2); g.fillRect(10, 7, 1, 2); g.fillStyle = '#f4b740'; g.fillRect(5, 9, 6, 4); g.fillStyle = '#14110a'; g.fillRect(8, 10, 1, 2);
    }
    cache[key] = c;
    return c;
  }

  // ---------- characters ----------
  var BODY = {
    down: ['................', '.....hhhhhh.....', '....hhhhhhhh....', '....hssssssh....', '....sesssses....', '....ssssssss....', '.....ssssss.....', '......ssss......',
      '....oooooooo....', '...oooooooooo...', '...soooooooos...', '...soooooooos...', '....pppppppp....', '....ppp..ppp....', '....ppp..ppp....', '....bbb..bbb....'],
    up: ['................', '.....hhhhhh.....', '....hhhhhhhh....', '....hhhhhhhh....', '....hhhhhhhh....', '....ssssssss....', '.....ssssss.....', '......ssss......',
      '....oooooooo....', '...oooooooooo...', '...soooooooos...', '...soooooooos...', '....pppppppp....', '....ppp..ppp....', '....ppp..ppp....', '....bbb..bbb....'],
    side: ['................', '.....hhhhh......', '....hhhhhhh.....', '....hhhssss.....', '....hhsssse.....', '....hsssssss....', '.....sssss......', '......sss.......',
      '.....oooooo.....', '.....oooooo.....', '.....ooosoo.....', '.....ooosoo.....', '.....pppppp.....', '.....pp..pp.....', '.....pp..pp.....', '.....bb..bb.....']
  };
  var WALK = {
    down: ['....ppp..ppp....', '...ppp....ppp...', '...bbb....bbb...'],
    up: ['....ppp..ppp....', '...ppp....ppp...', '...bbb....bbb...'],
    side: ['.....pp..pp.....', '....pp....pp....', '....bb....bb....']
  };
  var ROBOT_HEAD = {
    down: ['.......a........', '.......a........', '.....mmmmmm.....', '....mmmmmmmm....', '....mvvvvvvm....', '....mmmmmmmm....', '.....mmmmmm.....', '......mmmm......'],
    up: ['.......a........', '.......a........', '.....mmmmmm.....', '....mmmmmmmm....', '....mmmmmmmm....', '....mmmmmmmm....', '.....mmmmmm.....', '......mmmm......'],
    side: ['......a.........', '......a.........', '.....mmmmmm.....', '....mmmmmmmm....', '....mmmmmvvm....', '....mmmmmmmm....', '.....mmmmmm.....', '......mmmm......']
  };
  function set(rows, y, x, ch) { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); }
  function template(p, dir, frame) {
    var rows = BODY[dir].slice();
    if (frame) { rows[13] = WALK[dir][0]; rows[14] = WALK[dir][1]; rows[15] = WALK[dir][2]; }
    if (p.robot) { for (var r = 0; r < 8; r++) rows[r] = ROBOT_HEAD[dir][r]; return rows; }
    var hair = p.hair;
    if (hair === 'bald') rows = rows.map(function (r, y) { return y === 1 ? '................' : r.replace(/h/g, 's'); });
    if (hair === 'afro') {
      rows[0] = '....hhhhhhhh....'; rows[1] = '...hhhhhhhhhh...'; rows[2] = '...hhhhhhhhhh...';
      if (dir !== 'side') { set(rows, 3, 3, 'h'); set(rows, 3, 12, 'h'); set(rows, 4, 3, 'h'); set(rows, 4, 12, 'h'); }
      else { set(rows, 3, 3, 'h'); set(rows, 4, 3, 'h'); set(rows, 5, 3, 'h'); }
    }
    if (hair === 'long') {
      for (var y = 3; y <= 10; y++) {
        if (dir === 'down') { set(rows, y, 3, 'h'); set(rows, y, 12, 'h'); }
        else if (dir === 'up') { for (var x = 4; x <= 11; x++) if (y <= 9) set(rows, y, x, 'h'); }
        else { set(rows, y, 4, 'h'); if (y > 5) set(rows, y, 5, 'h'); }
      }
    }
    if (hair === 'bun') { rows[0] = '......hhhh......'; }
    if (p.glasses && !p.robot) {
      if (dir === 'down') { set(rows, 4, 5, 'g'); set(rows, 4, 6, 'g'); set(rows, 4, 9, 'g'); set(rows, 4, 10, 'g'); }
      if (dir === 'side') { set(rows, 4, 9, 'g'); set(rows, 4, 10, 'g'); }
    }
    return rows;
  }
  var SKIN = ['#f3d2b3', '#e0b48c', '#c68b59', '#a0673f', '#7a4a2a', '#5a3520'];
  var PRESETS = [
    { skin: 2, hair: 'short', hairColor: '#2b1b10', outfit: '#3ddc97', pants: '#2d3a5a' },
    { skin: 4, hair: 'afro', hairColor: '#1a120c', outfit: '#f4b740', pants: '#3b2f6b' },
    { skin: 0, hair: 'long', hairColor: '#8a5a2b', outfit: '#4c8df0', pants: '#2d3a5a' },
    { skin: 5, hair: 'bald', glasses: true, outfit: '#ff8a7a', pants: '#3a3a3a' },
    { skin: 1, hair: 'bun', hairColor: '#e0c070', outfit: '#e46fc0', pants: '#2d2d4d' },
    { skin: 3, hair: 'short', hairColor: '#c8c8c8', glasses: true, outfit: '#b9a4ff', pants: '#2a2a3a' },
    { skin: 2, hair: 'long', hairColor: '#111111', outfit: '#2bb3b3', pants: '#3a2d2d' },
    { robot: true, metal: '#9aa7b8', outfit: '#6b7a9e', pants: '#56607c' }
  ];
  // the smallest part of an AI: one number, a point of light (the colour of the character you will become)
  function particle(color) {
    // one number lighting up: a white core, a coloured ring, a golden glow and four sparks around it
    var c = canvas(16, 16), g = c.getContext('2d');
    g.fillStyle = '#ffd76a'; g.globalAlpha = 0.55; g.fillRect(5, 8, 6, 4); g.fillRect(6, 7, 4, 6);
    g.globalAlpha = 1; g.fillStyle = color; g.fillRect(6, 9, 4, 2); g.fillRect(7, 8, 2, 4);
    g.fillStyle = '#ffffff'; g.fillRect(7, 9, 2, 2);
    g.fillStyle = '#fff0c4'; g.fillRect(7, 5, 2, 1); g.fillRect(7, 14, 2, 1); g.fillRect(3, 9, 1, 2); g.fillRect(12, 9, 1, 2);
    return c;
  }
  // pieces of the architecture appear as lit pixels on the chest: you visibly put yourself together
  function character(index, dir, frame, pieces) {
    var p = PRESETS[index] || PRESETS[0];
    var flip = dir === 'left';
    var d = dir === 'left' || dir === 'right' ? 'side' : dir;
    var stage = pieces === undefined || pieces === null ? 10 : pieces; // no count = the finished character
    var key = 'chr|' + index + '|' + dir + '|' + (frame ? 1 : 0) + '|' + stage;
    if (cache[key]) return cache[key];
    var pal = {
      s: p.robot ? p.metal : SKIN[p.skin], e: '#1b1b1b', h: p.hairColor || '#000', o: p.outfit, p: p.pants, b: '#161616',
      g: '#141414', m: p.metal, v: '#4cc9f0', a: '#f5e1a4', k: '#f5e1a4'
    };
    if (stage <= 0) { cache[key] = particle(p.outfit); return cache[key]; }
    var rows = template(p, d, frame);
    if (stage >= 5 && d === 'down') for (var i = 0; i < Math.min(stage, 8); i++) set(rows, 9, 4 + i, 'k');
    // you put yourself together: first a sparse cloud of data, then the whole silhouette, then the colours part by part
    var GHOST = '#b9a4ff', DATA = '#4cc9f0', UNLOCK = { b: 4, p: 4, o: 5, k: 5, s: 6, m: 6, h: 7, e: 8, g: 8, v: 8, a: 8 };
    var staged = {};
    Object.keys(pal).forEach(function (ch) { staged[ch] = stage >= (UNLOCK[ch] || 9) ? pal[ch] : stage >= 3 ? GHOST : DATA; });
    if (stage < 3) {
      var keep = stage === 1 ? 0.32 : 0.66;
      rows = rows.map(function (r, y) { return r.split('').map(function (ch, x) { return ch !== '.' && hash(x, y, 7) < keep ? ch : '.'; }).join(''); });
    }
    cache[key] = paint(rows, staged, flip);
    return cache[key];
  }
  var DIGITS = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
  function number(n) {
    var key = 'num|' + n;
    if (cache[key]) return cache[key];
    var str = String(n), w = str.length * 4 + 3, c = canvas(w, 9), g = c.getContext('2d');
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, w, 9); g.fillStyle = '#f5e1a4';
    str.split('').forEach(function (d, i) { var m = DIGITS[d]; for (var k = 0; k < 15; k++) if (m.charAt(k) === '1') g.fillRect(2 + i * 4 + k % 3, 2 + Math.floor(k / 3), 1, 1); });
    cache[key] = c;
    return c;
  }
  // small badges of the journey: done (check), waiting (padlock), current (arrow)
  var ICONS = {
    check: { pal: { b: '#0b1020', c: '#3ddc97' }, rows: ['bbbbbbbbb', 'bbbbbbbcb', 'bbbbbbccb', 'bcbbbccbb', 'bccbccbbb', 'bbcccbbbb', 'bbbcbbbbb', 'bbbbbbbbb', 'bbbbbbbbb'] },
    lock: { pal: { b: '#0b1020', m: '#c0c7d6', y: '#f4b740', k: '#14110a' }, rows: ['bbbbbbbbb', 'bbbmmmbbb', 'bbmbbbmbb', 'bbmbbbmbb', 'byyyyyyyb', 'byyykyyyb', 'byyykyyyb', 'byyyyyyyb', 'bbbbbbbbb'] },
    plus: { pal: { b: '#0b1020', y: '#f5e1a4' }, rows: ['bbbbbbbbb', 'bbbbybbbb', 'bbbbybbbb', 'bbbbybbbb', 'byyyyyyyb', 'bbbbybbbb', 'bbbbybbbb', 'bbbbybbbb', 'bbbbbbbbb'] },
    arrow: { pal: { y: '#ffd76a', k: '#14110a' }, rows: ['.kkkkk.', '.kyyyk.', '.kyyyk.', 'kkyyykk', 'kyyyyyk', '.kyyyk.', '..kyk..', '...k...'] }
  };
  function icon(name) {
    var key = 'ico|' + name;
    if (!cache[key]) cache[key] = paint(ICONS[name].rows, ICONS[name].pal);
    return cache[key];
  }
  // more objects, drawn in other files (60a-*.js…): same format as OBJECTS (rows of 16 characters + palette)
  function add(name, def) { OBJECTS[name] = def; }
  return { T: T, add: add, tile: tile, object: object, number: number, icon: icon, character: character, walkable: function (type) { return !!WALKABLE[type]; }, isTall: function (name) { return !!(OBJECTS[name] || {}).tall; }, PRESETS: PRESETS.length };
})();
