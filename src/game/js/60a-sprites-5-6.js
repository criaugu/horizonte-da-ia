/* Objects of world 5 (the neuron workshop) and world 6 (the training forge).
   Same format as OBJECTS in 60-pixel.js: 16 rows of 16 characters + a palette ('.' is empty).
   Names carry the world prefix so they never collide with other worlds. */

// ---------- world 5: the neuron workshop ----------
// a mixing-desk knob with tick marks around it (the weights)
HZ.pixel.add('w5-knob', { pal: { k: '#d8dce6', K: '#8d97b5', w: '#1b1b1b', y: '#f4b740', d: '#c0c7d6', m: '#3a3f4f' }, rows: [
  '................', '.......y........', '...y.......y....', '......KKKK......', '....KkkkkkkK....', '...KkkkkkkwkK...', '...Kkkkkkwkkk...', '.y.Kkkkkwkkkk.y.',
  '...Kkkkkkkkkk...', '...Kkkkkkkkkk...', '....KkkkkkkK....', '......KKKK......', '................', '.dddddddddddddd.', '.dmymmmymmmymmd.', '.dddddddddddddd.'] });
// a round node with three wires coming in and one going out (the unit)
HZ.pixel.add('w5-neuron', { pal: { w: '#c0c7d6', n: '#f4b740', h: '#fff0c4', o: '#3ddc97' }, rows: [
  '................', '................', 'w...............', '.ww.............', '...ww...nnnn....', '.....w.nnhhnn...', '......nnhnnnnn..', 'wwwwwwnnnnnnnnoo',
  '......nnnnnnnnoo', '......nnnnnnnn..', '.....w.nnnnnn...', '...ww...nnnn....', '.ww.............', 'w...............', '................', '................'] });
// a chalk board showing a flat line that bends upwards (the ReLU activation)
HZ.pixel.add('w5-relu', { pal: { b: '#c0c7d6', p: '#1b2430', l: '#3ddc97', d: '#a9b2cc' }, rows: [
  '................', '.bbbbbbbbbbbbbb.', '.bppppppppppppb.', '.bppppppppppplb.', '.bppppppppppllb.', '.bpppppppppllpb.', '.bppppppppllppb.', '.bpppppppllpppb.',
  '.bllllllllppppb.', '.bppppppppppppb.', '.bbbbbbbbbbbbbb.', '.......dd.......', '.......dd.......', '.......dd.......', '.......dd.......', '.....dddddd.....'] });
// a workbench that is taller in the middle, with a column of lamps, some lit (the MLP: widen, light up, narrow)
HZ.pixel.add('w5-workbench', { pal: { k: '#e8e2d0', m: '#5c6684', Y: '#ffd76a', o: '#2b2f3a', a: '#4cc9f0', d: '#c0c7d6' }, rows: [
  '................', '................', '.....kkkkkk.....', '.....kYmomk.....', '.....kmmmmk.....', '.kkkkkomYmkkkkk.', '.kaaakmmmmkaaak.', '.kaaakYmomkaaak.',
  '.kaaakmmmmkaaak.', '.kaaakomYmkaaak.', '.kkkkkmmmmkkkkk.', '.....kYmomk.....', '.....kmmmmk.....', '.....kkkkkk.....', '.....d....d.....', '....dd....dd....'] });
// a funnel: a big arrow and a small one go in, two equal arrows come out (normalization)
HZ.pixel.add('w5-funnel', { pal: { B: '#ff8a7a', f: '#c0c7d6', F: '#8d97b5', e: '#3ddc97' }, rows: [
  '...BB...........', '...BB...........', '...BB......B....', '..BBBB....BBB...', '...BB......B....', '.ffffffffffffff.', '..fFFFFFFFFFFf..', '...fFFFFFFFFf...',
  '....fFFFFFFf....', '.....fFFFFf.....', '......fFFf......', '......fFFf......', '.......ff.......', '....e......e....', '...eee....eee...', '....e......e....'] });
// a signpost with four arrows: two lit and solid, two dim and hollow (mixture of experts)
HZ.pixel.add('w5-router', { pal: { p: '#c0c7d6', Y: '#ffd76a', o: '#a9b2cc', d: '#a9b2cc' }, rows: [
  '.......pp.......', '.......ppYYYY...', '.......ppYYYYY..', '.......ppYYYY...', '...oooopp.......', '..o...opp.......', '...oooopp.......', '.......ppoooo...',
  '.......ppo...o..', '.......ppoooo...', '...YYYYpp.......', '..YYYYYpp.......', '...YYYYpp.......', '.......pp.......', '.......pp.......', '.....dddddd.....'] });

// ---------- world 6: the training forge ----------
// an open book on an anvil, one word covered by a dark block (predicting the next token)
HZ.pixel.add('w6-book', { pal: { p: '#ece8de', l: '#97a2b8', s: '#c0c7d6', k: '#14110a', b: '#e46fc0', a: '#c0c7d6', A: '#8d97b5' }, rows: [
  '................', '................', '.ppppppsspppppp.', '.pllllpsspllllp.', '.ppppppsspppppp.', '.pllllpsspkkkkp.', '.ppppppsspkkkkp.', '.pllllpsspppppp.',
  '.bbbbbbbbbbbbbb.', 'aaaaaaaaaaaaaaa.', '..AAAAAAAAAAAA..', '.....AAAAAA.....', '.....AAAAAA.....', '....AAAAAAAA....', '...AAAAAAAAAA...', '................'] });
// a scoreboard with bars of different heights, the tallest one bright (the output layer and its scores)
HZ.pixel.add('w6-scoreboard', { pal: { f: '#c0c7d6', k: '#1b1b2a', g: '#4cc9f0', Y: '#ffd76a', s: '#8d97b5' }, rows: [
  '................', '.ffffffffffffff.', '.fkkkkkkkkkkkkf.', '.fkkkkkYkkkkkkf.', '.fkkkkkYkkkkkkf.', '.fkkkkkYkkkkkkf.', '.fkkkgkYkkkkkkf.', '.fkkkgkYkgkkkkf.',
  '.fkkkgkYkgkkkkf.', '.fkgkgkYkgkkkkf.', '.fkgkgkYkgkgkkf.', '.fkgkgkYkgkgkgf.', '.ffffffffffffff.', '...ss......ss...', '...ss......ss...', '..ssss....ssss..'] });
// a round gauge whose needle points into the red zone (the loss)
HZ.pixel.add('w6-gauge', { pal: { m: '#c0c7d6', w: '#ece8de', r: '#e0362c', k: '#14110a' }, rows: [
  '................', '................', '.....mmmmmm.....', '...mmwwwwwwmm...', '..mwwwwwwwwrrm..', '.mwwwwwwwwrrrrm.', '.mwwwwwwwwwkrrm.', 'mwwwwwwwwwkwwwwm',
  'mwwwwwwwwkwwwwwm', 'mwwwwwwwkwwwwwwm', 'mwwwwwwkkwwwwwwm', '.mwwwwwwwwwwwwm.', '..mwwwwwwwwwwm..', '...mmwwwwwwmm...', '.....mmmmmm.....', '................'] });
// a stack of floors with an arrow coming back down beside them, and a small mark on each floor (backpropagation)
HZ.pixel.add('w6-backprop', { pal: { d: '#8d97b5', w: '#ffd76a', a: '#4cc9f0', g: '#f5e1a4' }, rows: [
  '................', '.dddddd..aaaa...', '.dwwwwdgg....a..', '.dddddd......a..', '.............a..', '.dddddd......a..', '.dwwwwdgg....a..', '.dddddd......a..',
  '.............a..', '.dddddd......a..', '.dwwwwdgg....a..', '.dddddd......a..', '...........aaaaa', '............aaa.', '.............a..', '................'] });
// a valve wheel on a pipe, with small marks on one side and big marks on the other (the optimizer's step size)
HZ.pixel.add('w6-valve', { pal: { h: '#f5e1a4', s: '#4cc9f0', T: '#ff8a7a', p: '#c0c7d6', P: '#8d97b5', b: '#4cc9f0' }, rows: [
  '................', '.....hhhhhh.....', '....h..hh..h..TT', '.s.h...hh...h.TT', '...h...hh...h...', '.s.hhhhhhhhhh...', '...h...hh...h...', '.s.h...hh...h.TT',
  '....h..hh..h..TT', '.....hhhhhh.....', '.......pp.......', 'pppppppppppppppp', 'PPPPPPPPPPPPPPPP', '..............b.', '...............b', '..............b.'] });
// a test sheet with a big question mark (memorising or learning)
HZ.pixel.add('w6-quiz', { pal: { p: '#ece8de', f: '#97a2b8', k: '#c2185b', l: '#97a2b8' }, rows: [
  '................', '...ppppppppf....', '...ppppppppff...', '...pppppppppp...', '...pppkkkpppp...', '...ppkpppkppp...', '...ppppppkppp...', '...pppppkpppp...',
  '...ppppkppppp...', '...ppppkppppp...', '...pppppppppp...', '...ppppkppppp...', '...pppppppppp...', '...pllllllllp...', '...pppppppppp...', '................'] });
// the size of training: an open sticker album, almost full (two gaps left), and one more pack waiting
HZ.pixel.add('w6-album', { pal: { o: '#ff9f43', w: '#ffffff', c: '#4c8df0', p: '#ece8de', q: '#c0c7d6', a: '#e46fc0', b: '#f4b740', k: '#3ddc97', r: '#ff8a7a', u: '#4cc9f0', e: '#97a2b8' }, rows: [
  '................', '..........o.o.o.', '..........ooooo.', '..........owwwo.', '..........ooooo.', '................', 'cccccccccccccccc', 'cppppppqqppppppc',
  'cpaapbbqqkkpuupc', 'cpaapbbqqkkpuupc', 'cppppppqqppppppc', 'cpuupkkqqeepeepc', 'cpuupkkqqeepeepc', 'cppppppqqppppppc', 'cccccccccccccccc', '................'] });
