// Smoke test for the built game (dist/index.html) and its sources. Node only, no dependencies.
// `npm test` builds first, then runs this. The browser check (keyboard, labs, axe) is npm run test:a11y.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { ROOT, LANGS, VISUALS, LABS, PIECES, load } = require('./lib');

const failures = [];
let checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) failures.push(msg); };
const DIST = path.join(ROOT, 'dist', 'index.html');
const SRC = path.join(ROOT, 'src');

if (!fs.existsSync(DIST)) { console.error('dist/index.html not found: run npm run build first'); process.exit(1); }
const html = fs.readFileSync(DIST, 'utf8');
const data = load();
// every .js of a folder, sub-folders included (a big module is split into parts in its own folder)
const jsList = dir => fs.readdirSync(dir).sort().reduce((all, f) => {
  const full = path.join(dir, f);
  return all.concat(fs.statSync(full).isDirectory() ? jsList(full) : f.endsWith('.js') ? [full] : []);
}, []);
const jsDir = d => jsList(path.join(SRC, d, 'js'));
const jsFiles = jsDir('core').concat(jsDir('game'));
const jsSrc = jsFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');
// the page is written in parts (src/game/markup/*.html), joined in name order
const markup = fs.readdirSync(path.join(SRC, 'game', 'markup')).filter(f => f.endsWith('.html')).sort().map(f => fs.readFileSync(path.join(SRC, 'game', 'markup', f), 'utf8')).join('');
// every id in the page is unique (a repeated id sends focus and clicks to the wrong element)
{
  const seen = {};
  for (const m of markup.matchAll(/\sid="([^"]+)"/g)) seen[m[1]] = (seen[m[1]] || 0) + 1;
  Object.keys(seen).forEach(id => ok(seen[id] === 1, 'markup: id "' + id + '" appears ' + seen[id] + ' times'));
}
const [pt, en] = LANGS.map(l => data.ui[l]);

// ---------- 1. one self-contained page: no external request, nothing from the drawer ----------
ok(!/<script[^>]+src=/i.test(html), 'dist/index.html loads an external script (must work offline)');
ok(!/<link(?![^>]*rel=["']canonical)[^>]+href=["']?https?:/i.test(html), 'dist/index.html links an external resource (the canonical address is metadata, not a request)');
// the only third-party tag (Microsoft Clarity) lives in one file, loads only on the published site and after consent
ok(!/<script[^>]*clarity\.ms/i.test(html), 'Clarity must not be a static tag: it loads only after the person allows it');
ok((html.match(/clarity\.ms/g) || []).length === 1 && /function load\(\)[\s\S]{0,200}choice\(\) !== 'yes'/.test(html), 'Clarity: one reference, guarded by the consent');
ok(/published\(\)[\s\S]{0,80}choice\(\) !== 'yes'/.test(html) && /HOSTS = \['thoai\.augustobrasil\.com'\]/.test(html), 'Clarity: only on the published host');
ok(!/@import\s+url\(/i.test(html), 'dist/index.html imports a remote stylesheet or font (third-party request, LGPD)');
ok(!/THREE\.|three\.min\.js/.test(html), 'the 3D library must not be in the game page');
ok(!/i18next/.test(html), 'i18next belongs to the old atlas, not to the game page');
// the body drawer: no anatomy text and no biological mirror reaches the page
const items = data.items;
const leaks = items.filter(i => LANGS.some(l => { const d = i[l].anatomy.desc; return d && d.length > 60 && html.includes(JSON.stringify(d).slice(1, 60)); }));
ok(!leaks.length, 'anatomy text from the drawer found in dist: ' + leaks.map(i => i.id).join(', '));
ok(!/"mirror"\s*:/.test(html), 'the stops still carry the body "mirror" field into the page');

// ---------- 2. every script block compiles; injected data matches data/ ----------
const blocks = [];
html.replace(/<script>([\s\S]*?)<\/script>/g, (m, code) => { blocks.push(code); return m; });
ok(blocks.length === 2, 'expected two script blocks (data, code), found ' + blocks.length);
blocks.forEach((code, i) => { try { new vm.Script(code, { filename: 'dist-' + (i + 1) }); } catch (e) { ok(false, 'script block ' + (i + 1) + ' does not compile: ' + e.message); } });
const grab = name => { const m = html.match(new RegExp('window\\.' + name + ' = (.*);\\r?\\n')); return m ? JSON.parse(m[1]) : null; };
const WORLDS = grab('WORLDS'), STOPS = grab('STOPS'), RES = grab('I18N_RESOURCES');
ok(WORLDS && WORLDS.length === data.worlds.length, 'WORLDS in dist differ from data/worlds');
ok(STOPS && STOPS.length === data.stops.length, 'STOPS in dist differ from data/stops');
ok(RES && LANGS.every(l => RES[l] && RES[l].translation && RES[l].translation.ui), 'I18N_RESOURCES missing a language');

// ---------- 3. interface strings: same keys and shape in PT and EN; every key the code uses exists ----------
// lists of plain values (the words of a sentence) may differ in length between languages; lists of objects must match
const plainList = v => Array.isArray(v) && v.length > 0 && v.every(x => x === null || typeof x !== 'object');
const shape = v => plainList(v) ? '[' + Array.from(new Set(v.map(x => typeof x))).sort().join('|') + '*]'
  : Array.isArray(v) ? '[' + v.map(shape).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => k + ':' + shape(v[k])).join(',') + '}' : typeof v;
Object.keys(pt).forEach(k => ok(k in en, 'ui key "' + k + '" missing in en'));
Object.keys(en).forEach(k => ok(k in pt, 'ui key "' + k + '" missing in pt'));
Object.keys(pt).filter(k => k in en).forEach(k => ok(shape(pt[k]) === shape(en[k]), 'ui key "' + k + '" has a different structure in pt and en'));
const used = new Set();
// whole keys only: HZ.t('hgLevel' + level) is a prefix completed at run time (checked below)
jsSrc.replace(/HZ\.t(?:Data)?\('([A-Za-z0-9_]+)'\s*[,)]/g, (m, k) => used.add(k));
markup.replace(/data-i18n="([A-Za-z0-9_]+)"/g, (m, k) => used.add(k));
markup.replace(/data-i18n-aria="[a-z-]+:([A-Za-z0-9_]+)"/g, (m, k) => used.add(k));
used.forEach(k => ok(k in pt, 'the code uses ui key "' + k + '", which data/ui/pt.json does not have'));
// keys built at run time
PIECES.forEach(p => ok(('hgPiece_' + p) in pt, 'missing ui key hgPiece_' + p));
['E', 'P', 'D'].forEach(l => ok(('hgLevel' + l) in pt, 'missing ui key hgLevel' + l));
['open', 'building', 'locked'].forEach(s => ok(('hgPortalState_' + s) in pt, 'missing ui key hgPortalState_' + s));
ok(Array.isArray(pt.hgCharacters) && pt.hgCharacters.length === 8, 'hgCharacters must describe the 8 characters');

// ---------- 4. single source of truth: no world or stop text written into the code ----------
data.worlds.forEach(w => (w.elements || []).forEach(e => LANGS.forEach(l => {
  const t = e[l] || {};
  ['comoSeFosse', 'comoE', 'ponte', 'text'].forEach(f => { if (t[f]) ok(!jsSrc.includes(t[f].slice(0, 50)), 'text of ' + e.id + '.' + l + '.' + f + ' is duplicated in the code'); });
})));
data.stops.forEach(st => LANGS.forEach(l => { const p = (st[l] || {}).limit; if (p) ok(!jsSrc.includes(p.slice(0, 50)), 'stop ' + st.id + ' text is duplicated in the code'); }));

// ---------- 4b. the quick trail needs every concept to have its examples and its glossary, in both languages ----------
{
  const used = new Set(); data.worlds.forEach(w => (w.elements || []).forEach(e => { if (e.stop) used.add(e.stop); }));
  data.stops.filter(st => used.has(st.id)).forEach(st => LANGS.forEach(l => {
    const t = st[l] || {}, w = t.workedExample || {};
    ok(t.everydayExample && t.everydayExample.length > 30, 'quick trail: stop "' + st.id + '" (' + l + ') has no everyday example');
    ok(Array.isArray(w.steps) && w.steps.length > 0 && w.title, 'quick trail: stop "' + st.id + '" (' + l + ') has no worked example');
    ok(Array.isArray(t.glossary) && t.glossary.length > 0 && t.glossary.every(g => g.term && g.def), 'quick trail: stop "' + st.id + '" (' + l + ') has no glossary');
  }));
  data.worlds.forEach(w => (w.elements || []).filter(e => e.type === 'element').forEach(e => LANGS.forEach(l => ok(e[l] && e[l].comoSeFosse && e[l].comoE, 'quick trail: element "' + e.id + '" (' + l + ') lacks "what it looks like" or "what it is"'))));
  ok(/id="hg-quick-btn"/.test(markup) && /id="hg-quick"/.test(markup), 'quick trail: the header button and the dialog must be in the markup');
}

// ---------- 5. worlds are playable: every lab exists, every world reachable from the village ----------
const hub = data.worlds.find(w => w.kind === 'hub');
data.worlds.filter(w => w.kind === 'world').forEach(w => {
  ok((hub.elements || []).some(e => e.type === 'portal' && e.to === w.id), 'no portal in the village leads to world "' + w.id + '"');
  (w.elements || []).forEach(e => { if (e.lab) ok(new RegExp('\\b' + e.lab + '\\b').test(jsSrc) && LABS.includes(e.lab), 'lab "' + e.lab + '" of ' + e.id + ' is not implemented'); });
  // a side level is a straight path: the engine builds it from the element order (checked in section 6)
  if (w.layout === 'side') { ok(LANGS.every(l => w[l] && Array.isArray(w[l].intro) && Array.isArray(w[l].outro)), 'world "' + w.id + '" needs its story (intro and outro) in every language'); return; }
  ok((w.exits || []).some(x => x.to === hub.id), 'world "' + w.id + '" has no way back to the village');
  // flood fill from the spawn: every element must have a reachable free neighbour
  const legendOf = (x, y) => (w.legend || {})[(w.map[y] || '')[x]];
  const walk = new Set(['grass', 'flower', 'path', 'plaza', 'floor', 'carpet', 'exit']);
  const occupied = new Set((w.elements || []).map(e => e.x + ',' + e.y));
  const seen = new Set([w.spawn.join(',')]), queue = [w.spawn];
  while (queue.length) {
    const [x, y] = queue.shift();
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const k = (x + dx) + ',' + (y + dy);
      if (!seen.has(k) && walk.has(legendOf(x + dx, y + dy)) && !occupied.has(k)) { seen.add(k); queue.push([x + dx, y + dy]); }
    });
  }
  (w.elements || []).forEach(e => ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((e.x + dx) + ',' + (e.y + dy))), 'element ' + e.id + ' in "' + w.id + '" cannot be reached from the spawn'));
  (w.exits || []).forEach(x => ok(seen.has(x.x + ',' + x.y), 'exit at ' + x.x + ',' + x.y + ' in "' + w.id + '" cannot be reached'));
});

// ---------- 5b. the technical layer is explained, and the drawer stays in the drawer ----------
{
  const used = new Set(); data.worlds.forEach(w => (w.elements || []).forEach(e => { if (e.stop) used.add(e.stop); }));
  const terms = (data.glossary && data.glossary.terms) || [];
  ok(/window\.GLOSSARY = \[/.test(html), 'the glossary must travel with the page');
  data.stops.filter(st => used.has(st.id)).forEach(st => LANGS.forEach(l => {
    const def = ((st[l] || {}).technical || {}).def || '';
    const hits = terms.filter(t => (t[l].match || []).some(m => new RegExp('(^|[^\\p{L}\\p{N}])' + m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}\\p{N}])', 'iu').test(def)));
    ok(hits.length >= 3, 'stop "' + st.id + '" (' + l + '): its "Inside" text explains only ' + hits.length + ' term(s); add them to data/glossary.json');
  }));
  data.stops.forEach(st => (st.sources || []).filter(s => s.drawer).forEach(s => ok(!html.includes(s.url), 'drawer source "' + s.id + '" (' + st.id + ') must not reach the page')));
}

// ---------- 5b. the reading style Simple: every concept of the journey has its plain-language text, in both languages ----------
{
  const elements = data.worlds.flatMap(w => (w.elements || []).filter(e => e.type === 'element'));
  elements.forEach(e => ok(e.simple && e.simple.pt && e.simple.en && ['comoSeFosse', 'comoE', 'ponte'].every(k => e.simple.pt[k] && e.simple.en[k]), 'Simple style: element "' + e.id + '" needs comoSeFosse, comoE and ponte in pt and en'));
  data.stops.forEach(st => ok(st.simple && st.simple.pt && st.simple.en && st.simple.pt.everydayExample && st.simple.en.everydayExample, 'Simple style: stop "' + st.id + '" needs its Simple text in pt and en'));
  data.glossary.terms.forEach(t => ok(t.simple && t.simple.pt && t.simple.en && t.simple.pt.def && t.simple.en.def, 'Simple style: glossary term "' + t.id + '" needs a Simple definition in pt and en'));
  ok(/readStyle/.test(html) && /data-step="style"/.test(html) && !/data-step="age"/.test(html), 'the profile asks the reading style, not the age');
  // a text with no Simple version falls back to the standard one (nothing breaks)
  ok(/obj\.simple\[HZ\.prefs\.lang\]/.test(html), 'HZ.tx must fall back to the standard text when a Simple one is missing');
}

// ---------- 6. pure modules behave (no DOM needed at load) ----------
const sandbox = { console, window: {}, requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, addEventListener: () => {} };
sandbox.window = sandbox;
vm.createContext(sandbox);
['core/js/00-core.js', 'core/js/30-toy-tokenizer.js', 'core/js/35-sampling.js', 'core/js/36-word-model.js', 'core/js/37-meaning.js', 'core/js/38-order.js', 'core/js/45-sound.js', 'core/js/46-voice.js', 'game/js/60-pixel.js', 'game/js/60h-snes.js', 'game/js/60i-snes-2-4.js', 'game/js/60i-snes-5-7.js', 'game/js/61-engine.js', 'game/js/63-side', 'game/js/64-stage.js']
  // a folder stands for its parts, loaded in name order
  .flatMap(f => fs.statSync(path.join(SRC, f)).isDirectory() ? jsList(path.join(SRC, f)).map(x => path.relative(SRC, x)) : [f])
  .forEach(f => {
  try { vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), sandbox, { filename: f }); }
  catch (e) { ok(false, f + ' does not load without a DOM: ' + e.message); }
});
const HZ = sandbox.HZ;
// lab checks written next to each lab: scripts/lab-checks/<name>.js exports { files: [pure modules to load], run(HZ, data, ok, LANGS) }
const checksDir = path.join(ROOT, 'scripts', 'lab-checks');
if (fs.existsSync(checksDir)) fs.readdirSync(checksDir).filter(f => f.endsWith('.js')).sort().forEach(f => {
  try {
    const c = require(path.join(checksDir, f));
    (c.files || []).forEach(src => vm.runInContext(fs.readFileSync(path.join(SRC, src), 'utf8'), sandbox, { filename: src }));
    c.run(sandbox.HZ, data, ok, LANGS);
  } catch (e) { ok(false, 'lab-checks/' + f + ' failed: ' + e.message); }
});
if (HZ && HZ.toyTokenizer) {
  const T = HZ.toyTokenizer;
  const a = T.encode(pt.hzTokDefault), b = T.encode(pt.hzTokDefault);
  ok(JSON.stringify(a) === JSON.stringify(b) && a.length > 1, 'toy tokenizer must be deterministic and split the default sentence');
  ok(T.encode(pt.hzTokDefault.replace('gato', 'cachorro')).length > a.length, 'toy tokenizer: a rarer word should take more pieces');
  ok(T.encode('猫').every(t => t.kind === 'byte'), 'toy tokenizer: unknown characters fall back to bytes');
  const rows = pt.hzDemoCompare.rows.map(r => T.encode(r.text).length);
  ok(rows[2] > rows[0], 'compare languages: the under-represented language should cost more pieces than Portuguese with the toy tokenizer');
  ok(rows[0] > rows[1], 'compare languages: like a real vocabulary built from mostly English text, the toy one must cost more pieces in Portuguese than in English (the element says so)');
}
if (HZ && HZ.sampling) {
  const S = HZ.sampling, z = pt.hzDemoInference.steps[0].map(c => c.z);
  const sum = S.percents(S.softmax(z, 1)).reduce((x, y) => x + y, 0);
  ok(sum === 100, 'sampling: displayed percentages must add up to 100 (got ' + sum + ')');
  ok(Math.max(...S.softmax(z, 0.2)) > Math.max(...S.softmax(z, 1)) && Math.max(...S.softmax(z, 1)) > Math.max(...S.softmax(z, 2)), 'sampling: lower temperature must sharpen the distribution');
}
if (HZ && HZ.soundDesign && HZ.sound) {
  const D = HZ.soundDesign;
  ok(HZ.prefs.sound === false, 'sound must start off (WCAG 1.4.2)');
  HZ.loadPrefs(false);
  ok(HZ.prefs.sound === false, 'sound must never be restored on from storage');
  ok(!HZ.sound.isOn(), 'sound engine must not run before the visitor turns it on');
  data.worlds.forEach(w => ok(D.PROFILES[w.sound], 'world "' + w.id + '": sound "' + w.sound + '" has no ambient profile'));
  ['forward', 'cardOpen', 'cardClose', 'done', 'step', 'unlock', 'piece', 'boundary', 'bag'].forEach(n => { const c = D.CUES[n]; ok(c && c.notes.length && c.dur > 0 && c.gain > 0 && c.gain <= 1 && Math.abs(c.pan) <= 1, 'sound: cue "' + n + '" is malformed'); });
}
if (HZ && HZ.wordModel) {
  const W = HZ.wordModel;
  LANGS.forEach(l => {
    const d = data.ui[l].hzDemoWords;
    ok(d && d.corpus.length >= 10 && d.prompts.length >= 2, 'hzDemoWords (' + l + ') needs a training text and prompts');
    const m = W.train(d.corpus);
    d.prompts.forEach(p => ok(W.predict(m, p, 6).context >= 1, 'word model (' + l + '): prompt "' + p + '" should hit a known context'));
    const start = d.prompts[0], before = W.predict(m, start, Infinity).cands[0];
    const after = W.chanceOf(W.train(d.corpus.concat([start + ' ' + before.w])), start, before.w);
    ok(after.p > before.p, 'word model (' + l + '): adding a sentence should raise its chance');
    ok(W.predict(m, 'xyzzy', 6).context === 0, 'word model (' + l + '): an unseen word falls back to word frequency');
  });
}
if (HZ && HZ.meaning) {
  LANGS.forEach(l => {
    const M = data.ui[l].hzDemoMeaning, A = data.ui[l].hzDemoAttention;
    ok(new Set(HZ.meaning.nearest(M.words, M.ambiguous, 3).map(w => w.g)).size >= 2, 'hzDemoMeaning (' + l + '): alone, the ambiguous word should sit between two groups');
    A.sentences.forEach((s, i) => ok(s.words.length === s.weights.length && Math.abs(s.weights.reduce((a, b) => a + b, 0) - 1) < 0.001, 'hzDemoAttention (' + l + ') sentence ' + i + ': weights must match the words and add up to 1'));
    const banks = A.sentences.map(s => HZ.meaning.mix(M.words, s.words, s.weights, s.focus)).filter(Boolean).map(p => HZ.meaning.closestGroup(M.words, p));
    ok(new Set(banks).size >= 2, 'attention (' + l + '): the two "bank" sentences should move the word to different groups');
    // the tower also teaches the causal mask: in the demo, the clue must come before the focus word
    A.sentences.forEach((s, i) => ok(s.focus === s.words.length - 1, 'hzDemoAttention (' + l + ') sentence ' + i + ': the focus word must be the last one (a word only looks back)'));
  });
}
if (HZ && HZ.voiceDesign) {
  const V = HZ.voiceDesign, vs = [
    { name: 'Google português do Brasil', lang: 'pt-BR', localService: false },
    { name: 'Microsoft Maria', lang: 'pt-BR', localService: true },
    { name: 'Microsoft Helia', lang: 'pt-PT', localService: true },
    { name: 'Google UK English', lang: 'en-GB', localService: false },
    { name: 'Microsoft David', lang: 'en-US', localService: true }];
  ok(V.pick(vs, 'pt').name === 'Microsoft Maria', 'voice: pt picks a pt-BR voice installed on this computer');
  ok(V.pick(vs, 'pt', 'Microsoft Helia').name === 'Microsoft Helia', 'voice: the voice the visitor chose wins when it is installed');
  ok(V.pick(vs, 'pt', 'Google português do Brasil').name === 'Microsoft Maria', 'voice: a chosen network voice is never used');
  ok(V.pick(vs.concat([{ name: 'Microsoft Francisca Natural', lang: 'pt-BR', localService: true }]), 'pt').name === 'Microsoft Francisca Natural', 'voice: a natural/neural local voice is preferred when the system has one');
  ok(V.rate(9) === 2.5 && V.rate(0.1) === 0.5 && V.rate('1.37') === 1.4 && V.rate('x') === 1, 'voice: speed is kept between 0.5x and 2.5x');
  ok(V.textOf('', '  Continuar\n  →  ') === 'Continuar →', 'voice: the text read collapses spaces');
  ok(V.pick(vs, 'en').name === 'Microsoft David', 'voice: en falls back to any local en voice, never a network one');
  ok(V.pick(vs.filter(v => !v.localService), 'pt') === null, 'voice: with only network voices, nothing is spoken (the name never leaves the computer)');
  ok(HZ.prefs.voice === false, 'voice: narration starts off');
}
if (HZ && HZ.order) {
  const O = HZ.order;
  ok(Math.abs(O.softmax([1, 2, -Infinity]).reduce((a, b) => a + b, 0) - 1) < 1e-9 && O.softmax([1, 2, -Infinity])[2] === 0, 'order: softmax adds up to 1 and gives -Infinity a weight of 0');
  ok(O.same(O.mark(0, 4), [0, 1, 0, 1]), 'order: the position mark of the first place is sin 0, cos 0');
  LANGS.forEach(l => {
    const P = data.ui[l].hzDemoPosition, M = data.ui[l].hzDemoMask;
    ok(P && P.illustrative === true && M && M.illustrative === true, 'hzDemoPosition / hzDemoMask (' + l + '): made-up numbers must be marked illustrative');
    const table = {}; P.vectors.forEach(it => { table[it.w] = it.v; });
    const recv = (list, mark, f) => O.attend(O.vectors(table, list, mark), list.indexOf(f)).mix;
    P.orders.forEach((b, i) => P.focus.forEach(f => {
      ok(b.slice().sort().join() === P.base.slice().sort().join(), 'hzDemoPosition (' + l + ') order ' + i + ': must use the same words as the base sentence');
      ok(O.same(recv(P.base, false, f), recv(b, false, f)), 'positionShuffle (' + l + '): without the mark, "' + f + '" must receive the same mix in order ' + i);
      ok(!O.same(recv(P.base, true, f), recv(b, true, f), 0.005), 'positionShuffle (' + l + '): with the mark, "' + f + '" must receive a different mix in order ' + i);
    }));
    ok(M.scores.length === M.words.length && M.scores.every(r => r.length === M.words.length), 'hzDemoMask (' + l + '): one row of scores per word');
    M.words.forEach((_, f) => {
      const w = O.masked(M.scores, f, true);
      ok(Math.abs(w.reduce((a, b) => a + b, 0) - 1) < 1e-9 && w.every((x, j) => j <= f || x === 0), 'causalMask (' + l + '): word ' + f + ' gives 0 to every later word and 100% to itself and the earlier ones');
    });
  });
}
if (HZ && HZ.engine && HZ.pixel) {
  ok(HZ.pixel.PRESETS === 8, 'there must be 8 characters to choose from');
  // 16-bit prototype (auditoria/horizonte/brief-2d.md): the objects of the village and world 1, and the same 8 characters
  if (HZ.snes) { ['sign', 'portal', 'horizon', 'door', 'scroll', 'media', 'megaphone', 'bot', 'exam', 'blurred-photo', 'sieve'].forEach(n => ok(HZ.snes.has(n), '16-bit drawing missing for "' + n + '"')); ok(HZ.snes.PRESETS === HZ.pixel.PRESETS, 'HZ.snes must copy the same character presets as HZ.pixel'); }
  if (HZ.snes) { ['gate', 'piece', 'book', 'crate', 'scale', 'photo-grid', 'pin', 'constellation', 'bench', 'cube', 'cards', 'beam', 'jar', 'lantern', 'lanterns', 'mask', 'tower'].forEach(n => ok(HZ.snes.has(n), '16-bit drawing missing for "' + n + '" (worlds 2-4)')); }
  if (HZ.snes) { ['w5-funnel', 'w5-knob', 'w5-neuron', 'w5-relu', 'w5-router', 'w5-workbench', 'w6-backprop', 'w6-book', 'w6-gauge', 'w6-quiz', 'w6-scoreboard', 'w6-album', 'w6-valve', 'ab-plaques', 'instruction-card', 'judge-bot', 'lens-pair', 'long-sheet', 'rule-scroll', 'script-page'].forEach(n => ok(HZ.snes.has(n), '16-bit drawing missing for "' + n + '" (worlds 5-7)')); }
  Object.keys(HZ.engine.KEYMAP).forEach(k => ok(['up', 'down', 'left', 'right'].includes(HZ.engine.KEYMAP[k]), 'key ' + k + ' maps to an unknown direction'));
  ['grass', 'flower', 'path', 'plaza', 'floor', 'carpet', 'exit'].forEach(t => ok(HZ.pixel.walkable(t), 'tile "' + t + '" should be walkable'));
  ['wall', 'tree', 'water', 'pillar'].forEach(t => ok(!HZ.pixel.walkable(t), 'tile "' + t + '" should block'));
}
// a side level can never be skipped: walking right stops at the first gate until its station is done
if (HZ && HZ.sideEngine && HZ.engine && HZ.engine.layout) {
  HZ.prefs.reduceMotion = true; // steps land at once
  const exits = [], nears = [];
  HZ.on('game:exit', x => exits.push(x));
  HZ.on('game:near', n => nears.push(n && n.id));
  data.worlds.filter(w => w.layout === 'side' && w.kind === 'world').forEach(w => {
    const trail = (w.elements || []).filter(e => e.type === 'element' && e.level === 'E');
    HZ.engine.setLayoutRule(e => e.type !== 'element' || e.level === 'E');
    HZ.engine.load(w, null);
    ok(HZ.engine.layout() === 'side', 'world "' + w.id + '" should load in the side engine');
    const walkRight = () => { let n = 0; while (HZ.engine.tryMove('right') && n < 500) n++; return HZ.engine.position(); };
    ok(typeof HZ.engine.position === 'function', 'side engine must report the position');
    HZ.engine.setRoute({ order: {}, done: {}, locked: {}, current: trail[0] && trail[0].id });
    exits.length = 0; nears.length = 0;
    walkRight();
    ok(exits.length === 0, 'world "' + w.id + '": the end must not be reachable before the first step');
    ok(nears.includes(trail[0].id) && !nears.includes(trail[1] && trail[1].id), 'world "' + w.id + '": the first gate must stop you after the first station');
    const done = {}; trail.forEach(e => { done[e.id] = true; });
    HZ.engine.setRoute({ order: {}, done: done, locked: {}, current: null });
    walkRight();
    ok(exits.some(x => x.end && x.from === w.id), 'world "' + w.id + '": with every step done, the path must lead out');
    ok((w.elements || []).filter(e => e.type === 'element').every(e => nears.includes(e.id)), 'world "' + w.id + '": every station and door must be on the path');
  });
  // the village road: the sign first, then the portals in world order; each gate waits for its step
  if (hub.layout === 'side') {
    const portals = hub.elements.filter(e => e.type === 'portal').sort((a, b) => hub.worlds.find(x => x.id === a.to).order - hub.worlds.find(x => x.id === b.to).order);
    const sign = hub.elements.find(e => e.type === 'sign');
    HZ.engine.load(hub, null);
    ok(HZ.engine.layout() === 'side', 'the village should load as a side level');
    const walkRight = () => { let n = 0; while (HZ.engine.tryMove('right') && n < 500) n++; };
    exits.length = 0; nears.length = 0;
    HZ.engine.setRoute({ order: {}, done: {}, locked: {}, current: sign.id });
    walkRight();
    ok(nears.includes(sign.id) && !nears.includes(portals[0].id), 'village: the road stops after the sign until it is read');
    nears.length = 0;
    HZ.engine.setRoute({ order: {}, done: { [sign.id]: true, [portals[0].id]: true }, locked: {}, current: portals[1].id });
    walkRight();
    ok(nears.includes(portals[1].id) && !nears.includes(portals[2].id), 'village: with world 1 done you reach portal 2, and its gate stops you there');
    ok(exits.length === 0, 'village: the road has no exit');
    HZ.engine.load(hub, portals[1].id);
    ok(HZ.engine.position().x > 6 && (HZ.engine.near() || {}).id === portals[1].id, 'village: coming back from a world puts you beside its portal');
  }
  HZ.prefs.reduceMotion = false;
}

// ---------- 7. accessibility rules that can be checked statically ----------
ok(/class="hz-skip"/.test(markup), 'markup needs a skip link');
ok((markup.match(/<h1\b/g) || []).length >= 2, 'home and play each need an h1');
ok(/<main id="hg-intro"/.test(markup) && /<main id="hg-home"[^>]*hidden/.test(markup) && /<main id="hg-main"/.test(markup), 'opening, home and play each need a main landmark (only one visible at a time)');
ok(/<canvas id="hg-intro-canvas"[^>]*aria-hidden="true"/.test(markup), 'the opening animation is decoration: its story is in text');
LANGS.forEach(l => {
  const sc = data.ui[l].hgIntroScenes || [];
  ok(sc.length >= 3 && sc.every(x => ['boot', 'particle', 'stages', 'portals', 'free'].includes(x.visual) && x.title && x.text), 'hgIntroScenes (' + l + ') must be scenes with a known visual, a title and a text');
});
ok((markup.match(/class="hg-step"/g) || []).length === 5, 'the profile asks five questions, one per screen');
ok(/<nav class="hg-dpad"[^>]*data-i18n-aria/.test(markup), 'the touch pad must be a named navigation region');
ok(/id="hz-live"[^>]*aria-live="polite"/.test(markup), 'markup needs a polite live region');
ok(/<canvas id="hg-canvas" aria-hidden="true"/.test(markup), 'the canvas is a picture: its content must also exist in text (live region, list mode)');
(markup.match(/<input\b[^>]*>/g) || []).forEach(tag => {
  const id = (tag.match(/id="([^"]+)"/) || [])[1];
  ok((id && new RegExp('for="' + id + '"').test(markup)) || /type="(checkbox|radio)"/.test(tag), 'input without a label: ' + tag);
});
const tokensCss = fs.readFileSync(path.join(SRC, 'core', 'css', '10-tokens.css'), 'utf8');
const hex = n => (tokensCss.match(new RegExp('--hz-' + n + ':\\s*(#[0-9a-fA-F]{6})')) || [])[1];
const lum = h => { const c = h.slice(1).match(/../g).map(x => parseInt(x, 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const panel = hex('panel-solid');
[['ink', 4.5], ['ink-dim', 4.5], ['muted', 4.5], ['edge', 3], ['focus', 3]].forEach(([n, min]) => {
  const c = hex(n);
  ok(c && panel && ratio(c, panel) >= min, 'contrast: --hz-' + n + ' on the panel is ' + (c && panel ? ratio(c, panel).toFixed(2) : '?') + ':1, needs ' + min + ':1');
});

// ---------- 8. markup ids referenced by the code exist ----------
const ids = new Set();
markup.replace(/id="([a-z0-9-]+)"/g, (m, k) => ids.add(k));
jsSrc.replace(/id: '([a-z0-9-]+)'/g, (m, k) => ids.add(k));
jsSrc.replace(/\$\('([a-z0-9-]+)'\)/g, (m, k) => ok(ids.has(k), 'code looks up #' + k + ' but no element has that id'));

// ---------- 9. text files are plain UTF-8, not UTF-8 read as Latin-1 and saved again (broken accents) ----------
{
  const TEXT = /\.(js|json|css|html|md|ya?ml|txt|py|php|ps1|csv)$|^\.(gitignore|gitattributes|htaccess)$/;
  const SKIP = new Set(['node_modules', 'dist', 'vendor', '.git']);
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).reduce((all, e) => {
    if (SKIP.has(e.name)) return all;
    const full = path.join(dir, e.name);
    return all.concat(e.isDirectory() ? walk(full) : TEXT.test(e.name) ? [full] : []);
  }, []);
  const MOJIBAKE = /Ã[\u0080-¿]|â€[\u0080-¿‘-›]/;
  ['.github', 'scripts', 'src', 'data', 'docs', 'publicar', 'servidor'].map(d => path.join(ROOT, d)).filter(fs.existsSync).flatMap(walk)
    .concat(['README.md', 'package.json', '.gitignore', '.gitattributes'].map(f => path.join(ROOT, f)).filter(fs.existsSync))
    .forEach(f => {
      const bad = fs.readFileSync(f, 'utf8').split('\n').map((line, i) => MOJIBAKE.test(line) ? path.relative(ROOT, f).split(path.sep).join('/') + ':' + (i + 1) + ' ("' + line.match(MOJIBAKE)[0] + '")' : null).filter(Boolean);
      ok(!bad.length, bad.join(', ') + ': broken accents, the file was read as Latin-1 and saved again; retype the accented words and save as UTF-8');
    });
}

// ---------- 10. hosting details (IP, Hostinger user) stay out of versioned files: the repository is public ----------
{
  const IPV4 = /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/g;
  const LOCAL = /^(127\.|10\.|192\.168\.|0\.0\.0\.0$)/; // this machine or a private network, not a server address
  const HOST_USER = /\bu\d{6,}\b/;
  const publicIp = line => (line.match(IPV4) || []).some(ip => !LOCAL.test(ip));
  const SKIP = new Set(['node_modules', 'dist', 'vendor', '.git']);
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).reduce((all, e) => {
    if (SKIP.has(e.name)) return all;
    const full = path.join(dir, e.name);
    return all.concat(e.isDirectory() ? walk(full) : /\.(js|json|ps1|sh|php|ya?ml|md)$/.test(e.name) ? [full] : []);
  }, []);
  ['.github', 'scripts', 'publicar', 'servidor'].map(d => path.join(ROOT, d)).filter(fs.existsSync).flatMap(walk)
    .concat(['README.md', 'package.json', '.publicar.example.json'].map(f => path.join(ROOT, f)).filter(fs.existsSync))
    .forEach(f => {
      const bad = fs.readFileSync(f, 'utf8').split('\n').map((line, i) => publicIp(line) || HOST_USER.test(line) ? path.relative(ROOT, f).split(path.sep).join('/') + ':' + (i + 1) : null).filter(Boolean);
      ok(!bad.length, bad.join(', ') + ': server address or hosting user written in a versioned file; move it to .publicar.local.json (outside Git, model: .publicar.example.json) and read it from there');
    });
}

failures.forEach(f => console.log('FALHA  ' + f));
console.log('\n' + checks + ' verificações, ' + failures.length + ' falha(s)');
process.exit(failures.length ? 1 : 0);
