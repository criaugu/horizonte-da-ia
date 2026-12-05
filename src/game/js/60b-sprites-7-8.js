/* Objects of world 7 (the post-training school) and world 8 (the city of use), drawn by code in the
   format of OBJECTS in 60-pixel.js: 16 rows of 16 characters and a palette ("." is transparent).
   The judge is a model, so it wears the AI badge (a white card on a lanyard); the other objects are things. */
(function () {

  // ---------- world 7: the post-training school ----------
  // instruction tuning: a card with the request on top (coral) and the model answer below (green bullets)
  HZ.pixel.add('instruction-card', { pal: { d: '#5c6684', p: '#ece8de', q: '#ff8a7a', a: '#3ddc97', l: '#97a2b8' }, rows: [
    '................', '..dddddddddddd..', '..dppppppppppd..', '..dpqqqqqqqqpd..', '..dpqqqqqppppd..', '..dppppppppppd..', '..dddddddddddd..', '..dppppppppppd..',
    '..dpaplllllppd..', '..dppppppppppd..', '..dpaplllllppd..', '..dppppppppppd..', '..dpapllllpppd..', '..dppppppppppd..', '..dddddddddddd..', '................'] });
  // the conversation format: a script page with three tags in the margin (system, user, assistant); the assistant's lines are lit
  HZ.pixel.add('script-page', { pal: { p: '#ece8de', l: '#97a2b8', g: '#3ddc97', s: '#b9a4ff', u: '#f4b740', a: '#3ddc97', d: '#5c6684' }, rows: [
    '................', '...pppppppppp...', '.sspllllllllp...', '...pppppppppp...', '.uupllllllppp...', '...pppppppppp...', '.aapggggggggp...', '...pppppppppp...',
    '...pggggggppp...', '...pppppppppp...', '.uupllllllllp...', '...pppppppppp...', '.aapggggggppp...', '...pppppppppp...', '...dddddddddd...', '................'] });
  // the comparison: two plaques, A and B, with a star over A
  HZ.pixel.add('ab-plaques', { pal: { y: '#ffd76a', w: '#8a5a2b', p: '#ece8de', k: '#14110a' }, rows: [
    '...y............', '.yyyyy..........', '..yyy...........', '..y.y...........', 'wwwwwww..wwwwwww', 'wpppppw..wpppppw', 'wppkppw..wpkkppw', 'wpkpkpw..wpkpkpw',
    'wpkkkpw..wpkkppw', 'wpkpkpw..wpkpkpw', 'wpkpkpw..wpkkppw', 'wpppppw..wpppppw', 'wwwwwww..wwwwwww', '...w........w...', '...w........w...', '..www......www..'] });
  // the judge: a model (robot head, AI badge on a lanyard) holding up a score plaque
  HZ.pixel.add('judge-bot', { pal: { a: '#f5e1a4', m: '#9aa7b8', v: '#4cc9f0', o: '#6b7a9e', l: '#ff8a7a', c: '#ffffff', k: '#14110a', w: '#8a5a2b', p: '#ece8de' }, rows: [
    '....a......wwwww', '....a......wkkkw', '..mmmmm....wkpkw', '.mmmmmmm...wkkkw', '.mvvmvvm...wppkw', '.mmmmmmm...wkkkw', '..mmmmm....wwwww', '...l.l.......w..',
    '.ooloolo.....w..', '.ooccccoooooom..', '.oockkco........', '.oocccco........', '.ooooooo........', '..mm..mm........', '..mm..mm........', '.mmm..mmm.......'] });
  // the list of principles: a scroll pinned to the wall, with numbered rules
  HZ.pixel.add('rule-scroll', { pal: { n: '#ff8a7a', r: '#c9a66b', k: '#5e3c1c', p: '#f1deb0', l: '#8a5a2b' }, rows: [
    '.......nn.......', '.......nn.......', '..rrrrrrrrrrrr..', '..rkkkkkkkkkkr..', '...pppppppppp...', '...pkpllllllp...', '...pppppppppp...', '...pkpllllppp...',
    '...pppppppppp...', '...pkplllllpp...', '...pppppppppp...', '...pkpllllllp...', '...pppppppppp...', '..rkkkkkkkkkkr..', '..rrrrrrrrrrrr..', '................'] });
  // pleasing the judge: a sheet so long it runs off the tile, under a plaque that says 10
  HZ.pixel.add('long-sheet', { pal: { p: '#ece8de', l: '#97a2b8', w: '#8a5a2b', k: '#14110a' }, rows: [
    '.........wwwwwww', '.........wkpkkkw', '.ppppppp.wkpkpkw', '.plllllp.wkpkpkw', '.ppppppp.wkpkpkw', '.plllllp.wkpkkkw', '.ppppppp.wwwwwww', '.plllllp....w...',
    '.ppppppp....w...', '.plllllp....w...', '.ppppppp....w...', '.plllllp....w...', '.ppppppp...www..', '.plllllp........', '.ppppppp........', '.plllllp........'] });
  // the shortcut without a judge: the eye test, "lens 1 or lens 2?", with a check over lens 1
  HZ.pixel.add('lens-pair', { pal: { c: '#3ddc97', m: '#c0c7d6', g: '#9ad1e8', k: '#14110a' }, rows: [
    '......c.........', '.....c..........', '..c.c...........', '...c............', '..mmmm....mmmm..', '.mggggm..mggggm.', 'mggkgggmmgkkgggm', 'mgkkgggmmgggkggm',
    'mggkgggmmggkgggm', 'mgkkkggmmgkkkggm', '.mggggm..mggggm.', '..mmmm....mmmm..', '.......mm.......', '.......mm.......', '......mmmm......', '................'] });

  // ---------- world 8: the city of use ----------
  // frozen weights: a gear locked inside a block of ice
  HZ.pixel.add('ice-gear', { pal: { d: '#6fb7d9', i: '#bfe9ff', I: '#f0fbff', g: '#5c6684' }, rows: [
    '................', '.dddddddddddddd.', '.dIIiiiiiiiiiid.', '.dIiiiiiiiiiiid.', '.diiiiiggiiiiid.', '.diiigiggigiiid.', '.diiiiggggiiiid.', '.diigggiigggiid.',
    '.diigggiigggiid.', '.diiiiggggiiiid.', '.diiigiggigiiid.', '.diiiiiggiiiiid.', '.diiiiiiiiiiiid.', '.diiiiiiiiiiIId.', '.dddddddddddddd.', '................'] });
  // the prompt: the manager's note pinned up on the counter, next to a customer's slip
  HZ.pixel.add('pinned-note', { pal: { n: '#ff8a7a', p: '#fff3b0', l: '#8a5a2b', s: '#ece8de', w: '#b07a45', d: '#6b4a2b' }, rows: [
    '................', '......nn........', '...pppnnppp.....', '...pppppppp.....', '...pllllllp.....', '...pppppppp.ssss', '...pllllppp.slls', '...pppppppp.ssss',
    '...pllllllp.slls', '...pppppppp.ssss', 'wwwwwwwwwwwwwwww', 'dddddddddddddddd', '.wwwwwwwwwwwwww.', '.wddddwwwwddddw.', '.wddddwwwwddddw.', '.wwwwwwwwwwwwww.'] });
  // the context window: a desk covered edge to edge, and one more sheet (with an X) that does not fit
  HZ.pixel.add('full-desk', { pal: { p: '#ece8de', q: '#c9d6ea', y: '#fff3b0', r: '#ff8a7a', w: '#b07a45', d: '#6b4a2b' }, rows: [
    '..........ppppp.', '..........prprp.', '..........pprpp.', '..........prprp.', '..........ppppp.', 'pppp....yyyy....', 'qqqq.pppqqqq.ppp', 'ppppqqqqppppqqqq',
    'yyyyppppqqqqpppp', 'wwwwwwwwwwwwwwww', 'dddddddddddddddd', '.d............d.', '.d............d.', '.d............d.', '.d............d.', 'dd............dd'] });
  // lost in the middle: a tall pile, bright at the top and bottom, dim in the middle
  HZ.pixel.add('paper-stack', { pal: { b: '#ffd76a', p: '#ffffff', m: '#8d97b5', M: '#6b7a9e', d: '#3d4a6b' }, rows: [
    '................', '..bbbbbbbbbbbb..', '..pppppppppppp..', '...pppppppppppp.', '..mmmmmmmmmmmm..', '...MMMMMMMMMMMM.', '..mmmmmmmmmmmm..', '...MMMMMMMMMMMM.',
    '..mmmmmmmmmmmm..', '...MMMMMMMMMMMM.', '..mmmmmmmmmmmm..', '...pppppppppppp.', '..pppppppppppp..', '..bbbbbbbbbbbb..', '.dddddddddddddd.', '................'] });
  // one token at a time: a conveyor belt; the new block at the end loops back to the start
  HZ.pixel.add('token-belt', { pal: { a: '#f5e1a4', t: '#f4b740', T: '#3ddc97', m: '#8d97b5', r: '#3d4a6b', d: '#5c6684' }, rows: [
    '...a............', '..aaaaaaaaaaaa..', '...a.........a..', '.............a..', '.............a..', '..tt.tt.tt..TT..', '..tt.tt.tt..TT..', '.mmmmmmmmmmmmm..',
    'mrmrmrmrmrmrmrm.', '.mmmmmmmmmmmmm..', '..d.........d...', '..d.........d...', '..d.........d...', '.ddd.......ddd..', '................', '................'] });
  // drawing the token: a prize wheel with slices of different sizes, a pointer and the temperature lever
  HZ.pixel.add('prize-wheel', { pal: { w: '#ffffff', r: '#ece8de', a: '#f4b740', b: '#4cc9f0', c: '#e46fc0', d: '#3ddc97', n: '#ff8a7a', k: '#c0c7d6', s: '#8d97b5' }, rows: [
    '.....ww.........', '....rrrr.....nn.', '..rraabbrr...nn.', '.raaaabbbbr..k..', 'raaaaabbbbbr.k..', 'raaaaabbbbbr.k..', 'raaaaacccccr.k..', 'raaaaacccccr.k..',
    '.raaaaccccr..k..', '.raaaaccddr..k..', '..rraaddrr...k..', '....rrrr....kkk.', '.....ss.....kkk.', '....ssss........', '...ssssss.......', '................'] });
  // cutting the rare options: scissors snipping a thin slice off
  HZ.pixel.add('wheel-scissors', { pal: { m: '#c0c7d6', h: '#ff8a7a', s: '#e46fc0' }, rows: [
    '...........mm...', '..........mm.m..', '.........mm.m...', '........mm.m....', '.......mm.m.....', '......mmmm......', '.....hmm........', '....h..h........',
    '..hh...h........', '.h..h..hh....s..', '.h..h.h..h..ss..', '..hh..h..h..ss..', '.......hh...s...', '................', '................', '................'] });
  // the server's kitchen: a shelf of lidded pots (work already done), with room running out on the lower shelf
  HZ.pixel.add('pot-shelf', { pal: { l: '#f4b740', j: '#9ad1e8', k: '#ece8de', w: '#b07a45', d: '#6b4a2b' }, rows: [
    '................', '.lll..lll..lll..', '.jjj..jjj..jjj..', '.jkj..jkj..jkj..', '.jjj..jjj..jjj..', 'wwwwwwwwwwwwwwww', 'dddddddddddddddd', 'd.lll..lll.....d',
    'd.jjj..jjj.....d', 'd.jkj..jkj.....d', 'd.jjj..jjj.....d', 'wwwwwwwwwwwwwwww', 'dddddddddddddddd', 'd..............d', 'd..............d', 'dd............dd'] });
})();
