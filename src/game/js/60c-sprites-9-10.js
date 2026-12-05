/* Objects of worlds 9 (the wall of trust) and 10 (the agents' frontier), drawn by code in the
   format of OBJECTS in 60-pixel.js: 16 rows of 16 characters, '.' is transparent. None of them
   is a character that stands for a model, so none carries the AI badge (the badge is kept for
   model characters; the permissions element uses a child's phone instead). */
(function () {

  // ---------- world 9: the wall of trust ----------
  // hallucination: a shiny golden speech bubble with a thin crack
  HZ.pixel.add('w9-bubble', { pal: { o: '#c98a1a', y: '#ffd76a', w: '#fff3c4', k: '#3a2a10' }, rows: [
    '................', '..oooooooooooo..', '.oyyyyyyyyyyyyo.', '.oywwyyyykyyyyo.', '.oywyyyyykkyyyo.', '.oyyyyyyyykyyyo.', '.oyyyyyyykyyyyo.', '.oyyyyyyykkyyyo.',
    '.oyyyyyyyykyyyo.', '..oooyyooooooo..', '....oyyo........', '....oyo.........', '....oo..........', '................', '................', '................'] });
  // standardised test: clipboard with an answer sheet and a red tick
  HZ.pixel.add('w9-clipboard', { pal: { c: '#c0c7d6', b: '#8a5a2b', p: '#ece8de', l: '#5c6684', r: '#e0443a' }, rows: [
    '......cccc......', '..bbbbccccbbbb..', '..bppppppppppb..', '..bpllllpppprb..', '..bpppppprprpb..', '..bpllllpprppb..', '..bppppppppppb..', '..bpllllllpppb..',
    '..bppppppppppb..', '..bpllllllpppb..', '..bppppppppppb..', '..bplllllppppb..', '..bppppppppppb..', '..bbbbbbbbbbbb..', '................', '................'] });
  // calibration: a half-circle gauge with a needle, red, yellow and green bands and ticks
  HZ.pixel.add('w9-gauge', { pal: { m: '#c0c7d6', w: '#ece8de', r: '#ff6b5e', y: '#ffd76a', g: '#3ddc97', k: '#14110a', d: '#3d4a6b' }, rows: [
    '................', '................', '.....mmmmmm.....', '...mmrryyggmm...', '..mrrrwyywgggm..', '.mrrwwwyywwwggm.', '.mrwwwwwwwkwwgm.', 'mrwwwwwwwkwwwwgm',
    'mrwwwwwwkwwwwwgm', 'mwwwwwdkkdwwwwwm', 'mmmmmmmmmmmmmmmm', '.dddddddddddddd.', '................', '................', '................', '................'] });
  // guardrails: a stone gate with a sensor light on each post (one checks what comes in, one what goes out)
  HZ.pixel.add('w9-guard-gate', { pal: { s: '#a39a8c', d: '#5a5249', k: '#14110a', a: '#7ee0ff' }, rows: [
    '................', 'ssssssssssssssss', 'sddsddsddsddsdds', 'ssssssssssssssss', 'ssss........ssss', 'sdds........sdds', 'skas........saks', 'skas........saks',
    'ssss........ssss', 'sdds........sdds', 'ssss........ssss', 'sdds........sdds', 'ssss........ssss', 'sdds........sdds', 'ssss........ssss', 'dddddddddddddddd'] });
  // jailbreak: a party mask with a fake moustache
  HZ.pixel.add('w9-disguise', { pal: { p: '#e46fc0', P: '#ff9ad8', k: '#14110a', m: '#d9a066' }, rows: [
    '................', '................', '................', '................', '..pppp....pppp..', '.pPpppp..ppppPp.', '.ppkkppppppkkpp.', '.ppkkppppppkkpp.',
    '..pppp.pp.pppp..', '.......pp.......', '....mmm..mmm....', '...mmmmmmmmmm...', '...mm......mm...', '................', '................', '................'] });
  // prompt injection: an open envelope with a red note sticking out
  HZ.pixel.add('w9-envelope', { pal: { r: '#e0443a', R: '#ff8a7a', k: '#14110a', e: '#ece8de', l: '#97a2b8' }, rows: [
    '................', '......rrrrrr....', '......rRRRRr....', '......rRkkRr....', '......rRRRRr....', '......rRkRRr....', '......rRRRRr....', '.leeeerRRRRreel.',
    '.lleeeeeeeeeell.', '.leleeeeeeeelel.', '.leeleeeeeeleel.', '.leeeleeeeleeel.', '.leeeeleeleeeel.', '.llllllllllllll.', '................', '................'] });
  // red teaming: a helmet with a red lamp switched on
  HZ.pixel.add('w9-helmet', { pal: { h: '#f4b740', d: '#b07d1a', m: '#6b7a9e', r: '#ff3b3b', R: '#ffd2cc' }, rows: [
    '................', '.....hhhhhh.....', '...hhhhhhhhhh...', '..hhhhmmmmhhhh..', 'R.hhhmrrrrmhhh.R', '.hhhhmrRRrmhhhh.', 'R.hhhmrrrrmhhh.R', '.hhhhhmmmmhhhhh.',
    '.hhdhhhhhhhhdhh.', '.hhhhhhhhhhhhhh.', 'dddddddddddddddd', '.dddddddddddddd.', '................', '................', '................', '................'] });

  // ---------- world 10: the agents' frontier ----------
  // RAG: a small bookshelf with coloured books
  HZ.pixel.add('w10-bookshelf', { pal: { w: '#a0703a', d: '#5e3c1c', a: '#4cc9f0', b: '#f4b740', c: '#e46fc0', p: '#ece8de' }, rows: [
    '................', '.wwwwwwwwwwwwww.', '.wddddddddddddw.', '.wdaadbbdccdddw.', '.wdaadbbdccdddw.', '.wdppdppdppdddw.', '.wdaadbbdccdddw.', '.wdaadbbdccdddw.',
    '.wwwwwwwwwwwwww.', '.wddddddddddddw.', '.wdddddddbbbbdw.', '.wdaaaaddccccdw.', '.wwwwwwwwwwwwww.', '.w............w.', '.d............d.', '................'] });
  // external memory: a spiral notebook with a pencil
  HZ.pixel.add('w10-notebook', { pal: { s: '#c0c7d6', c: '#4cc9f0', p: '#ece8de', l: '#97a2b8', y: '#f4b740', k: '#14110a', r: '#ff8a7a' }, rows: [
    '................', '..s.s.s.s.s.....', '..cccccccccc....', '..cppppppppc..r.', '..cpllllllpc..y.', '..cppppppppc..y.', '..cpllllllpc..y.', '..cppppppppc..y.',
    '..cpllllllpc..y.', '..cppppppppc..y.', '..cpllllpppc..y.', '..cppppppppc..k.', '..cccccccccc....', '................', '................', '................'] });
  // tools: a red toolbox with a calculator on top
  HZ.pixel.add('w10-toolbox', { pal: { g: '#2b3a3f', s: '#9ae6b4', w: '#ece8de', m: '#c0c7d6', r: '#e0443a', d: '#8a2a22' }, rows: [
    '....gggggggg....', '....gssssssg....', '....gggggggg....', '....gwgwgwgg....', '....gggggggg....', '....gwgwgwgg....', '..mm........mm..', '.rrrrrrrrrrrrrr.',
    '.rrrrrrrrrrrrrr.', '.dddddddddddddd.', '.rrrrrmmmmrrrrr.', '.rrrrrrrrrrrrrr.', '.rrrrrrrrrrrrrr.', '.dddddddddddddd.', '................', '................'] });
  // permissions: a phone set up for a child (open apps, a padlocked one, an empty slot for what does not show up)
  HZ.pixel.add('w10-kid-phone', { pal: { m: '#c0c7d6', n: '#2b3a6b', a: '#3ddc97', o: '#ece8de', y: '#f4b740', k: '#14110a', w: '#ffffff' }, rows: [
    '................', '...mmmmmmmmmm...', '...mnnnnnnnnm...', '...mnaannaanm...', '...mnaannaanm...', '...mnnnnnnnnm...', '...mnaannoonm...', '...mnaanyyyym...',
    '...mnaanykyym...', '...mnnnnnnnnm...', '...mnnnnnnnnm...', '...mmmmmmmmmm...', '...mmmmwwmmmm...', '....mmmmmmmm....', '................', '................'] });
  // MCP: a double wall socket, one outlet empty and one with a plug in
  HZ.pixel.add('w10-socket', { pal: { l: '#97a2b8', w: '#ece8de', k: '#14110a', p: '#4cc9f0' }, rows: [
    '................', '...llllllllll...', '...lwwwwwwwwl...', '...lwwkwwkwwl...', '...lwwkwwkwwl...', '...lwwwwwwwwl...', '...lwwppppwwl...', '...lwwppppwwl...',
    '...lwwppppwwl...', '...lwwwppwwwl...', '...llllppllll...', '.......pp.......', '.......pp.......', '........pp......', '.........ppppp..', '................'] });
  // agent cycle: a circular arrow with a chequered finish flag inside
  HZ.pixel.add('w10-loop', { pal: { a: '#7ee0c3', m: '#c0c7d6', f: '#ffffff', k: '#14110a' }, rows: [
    '................', '.....aaaaaa.....', '...aa......aa...', '..a..........a..', '.a.........aaaaa', '.a....mfkfk.aaa.', '.a....mkfkf..a..', '.a....mfkfk.....',
    '.a....m......a..', '.a....m......a..', '..a...m.....a...', '...aa.m...aa....', '.....aaaaaa.....', '................', '................', '................'] });
  // observability: glowing footprints leading to a small clock
  HZ.pixel.add('w10-trail', { pal: { g: '#7ee0c3', G: '#c8fff0', m: '#c0c7d6', w: '#ffffff', k: '#14110a' }, rows: [
    '...........mmm..', '..........mwwwm.', '..........mwkwm.', '..........mwkkm.', '..........mwwwm.', '...........mmm..', '........G.......', '.......ggg......',
    '.....G.ggg......', '....ggg.g.......', '..G.ggg.........', '.ggg.g..........', '.ggg............', '..g.............', '................', '................'] });
})();
