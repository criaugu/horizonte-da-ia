const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const LANGS = ['pt', 'en'];
const DOMAINS = ['anatomia', 'fisiologia', 'biologia', 'outro'];
// validity = strength of the analogy on its own merits ("how well does this map hold up").
// role = how central the AI-side concept is to the architecture, independent of validity:
// a core concept can still have a weak analogy, and a peripheral concept can have a solid one.
const VALIDITY = ['solid', 'good', 'weak'];
const ROLES = ['core', 'peripheral'];
const STATUS = ['rascunho', 'migrado', 'revisado'];
const SOURCE_SIDES = ['bio', 'ai'];
const BODY_SYSTEMS = ['nervoso', 'esqueletico', 'circulatorio', 'tegumentar', 'imune', 'muscular', 'cognitivo', 'digestivo', 'endocrino', 'celular'];
// gap texts that are editorial notes, not a statement of where the analogy breaks
const GAP_PLACEHOLDER = /^(—|-)$|complementar, opcional|complementary, optional|reaproveita vocabul|reflexão, não equivalência/i;
const GAP_MIN = 40;

// Rough mesh envelopes per anchor.part, in normalized body space (internal execution brief, kept out of the repository).
// +x = patient's LEFT, +z = front, y 0 = feet, 1 = top of head.
const PART_BOUNDS = {
  head: { x: [-0.45, 0.45], y: [0.875, 0.985], z: [-0.42, 0.56] },
  spine: { x: [-0.12, 0.12], y: [0.58, 0.91], z: [-0.2, 0.12] },
  torso: { x: [-0.62, 0.62], y: [0.59, 0.81], z: [-0.47, 0.56] },
  core: { x: [-0.62, 0.62], y: [0.48, 0.81], z: [-0.47, 0.56] },
  arm: { x: [0.68, 1.12], y: [0.44, 0.79], z: [-0.25, 0.3], absX: true },
  leg: { x: [0.08, 0.56], y: [0.03, 0.5], z: [-0.25, 0.62], absX: true },
  skin: { x: [-1.12, 1.12], y: [0.03, 0.985], z: [-0.47, 0.62] },
  skeleton: { x: [-1.12, 1.12], y: [0.03, 0.985], z: [-0.42, 0.45] }
};

// ---------- O Horizonte da IA: journey (data/experience.json) and stops (data/stops/*.json) ----------
// See docs/matriz-de-cenarios.md for the stop format and docs/guia-de-linguagem.md for the language rules.
const DIMENSIONS = ['model', 'lifecycle', 'system'];
// every scene.visual must have a renderer registered in the viewer — keep this list in sync with it
const VISUALS = ['overlook', 'dataNebula', 'tokenGate', 'semanticField', 'transformerTower', 'trainingForge',
  'alignmentChamber', 'inferenceLine', 'safetyPerimeter', 'agentBridge', 'horizonReframed'];
const SOURCE_KINDS = ['paper', 'docs', 'book', 'course', 'standard', 'article', 'dataset'];
const SOURCE_ACCESS = ['open', 'partial', 'paywall'];
const STOP_TEXT = ['title', 'question', 'takeaway', 'phenomenon', 'intuition', 'everydayExample', 'limit'];
// docs/guia-de-linguagem.md §3–4: flagged as warnings, since some uses are legitimate (e.g. biology of hearing).
// \b is ASCII-only in JS and misses words starting with "à"/"é", so word edges are Unicode letter lookarounds.
const word = src => new RegExp('(?<![\\p{L}@])(?:' + src + ')(?![\\p{L}@])', 'iu');
const LANGUAGE_LINT = {
  pt: [
    [word('(o|os) (usuários?|visitantes?)'), 'termo no masculino genérico — prefira "você", "quem usa", "quem visita"'],
    [word('às cegas|cegamente|ponto cego'), 'metáfora capacitista — prefira "sem verificar", "lacuna"'],
    [word('louc[oa]s?|doid[oa]s?|insan[oa]s?|retardad[oa]s?'), 'metáfora capacitista'],
    [word('lista negra|lista branca|denegri\\p{L}*|mercado negro|escrav[oa]s?'), 'expressão racista ou termo legado — ver guia §3.3'],
    [word('(tod|el|amig|alun)[x@]s?'), 'marca gráfica de gênero — leitores de tela leem mal; reformule'],
    [word('(o modelo|a IA|o agente) (pensa|sente|quer|deseja|entende|sabe)'), 'antropomorfização sem marca — prefira "calcula", "representa", "gera"']
  ],
  en: [
    [word('blindly|blind spot|sanity check|dummy|crazy|insane|lame|crippled?'), 'ableist metaphor — see guide §3.2'],
    [word('blacklist|whitelist|master/slave|slave'), 'legacy term — prefer blocklist/allowlist, primary/replica'],
    [word('guys|manpower|man-hours|he or she|he/she'), 'gendered wording — rephrase'],
    [word('(the model|the AI|the agent) (thinks|feels|wants|understands|knows)'), 'unmarked anthropomorphism — prefer "computes", "represents", "generates"']
  ]
};

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

// interface strings: data/ui/<lang>.json (the shared base) plus one file per area, so people can work side by side
// without touching the same file: data/ui/game/<area>.<lang>.json (the game screens) and
// data/ui/labs/<lab>.<lang>.json (one per lab); a key may only be defined once
function readUi(l) {
  const ui = readJson(path.join(DATA, 'ui', l + '.json'));
  ['game', 'labs'].forEach(sub => {
    const dir = path.join(DATA, 'ui', sub);
    if (fs.existsSync(dir)) fs.readdirSync(dir).filter(f => f.endsWith('.' + l + '.json')).sort().forEach(f => {
      const extra = readJson(path.join(dir, f));
      Object.keys(extra).forEach(k => {
        if (k in ui) throw new Error('data/ui/' + sub + '/' + f + ': key "' + k + '" is already defined');
        ui[k] = extra[k];
      });
    });
  });
  return ui;
}

// glossary: data/glossary.json plus data/glossary-extra/*.json (terms added side by side while worlds are built)
function readGlossary() {
  const main = path.join(DATA, 'glossary.json');
  const g = fs.existsSync(main) ? readJson(main) : { terms: [] };
  const dir = path.join(DATA, 'glossary-extra');
  if (fs.existsSync(dir)) fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().forEach(f => { g.terms = g.terms.concat(readJson(path.join(dir, f)).terms || []); });
  return g;
}

// reading style "Simple" (docs/guia-linguagem-simples.md): plain-language versions of the texts, kept apart from the
// originals so people can write them side by side: data/simple/{worlds,stops}/<id>.json and data/simple/glossary/*.json
function readSimple() {
  const base = path.join(DATA, 'simple');
  const out = { worlds: {}, stops: {}, glossary: {}, files: [] };
  const each = (sub, fn) => {
    const dir = path.join(base, sub);
    if (fs.existsSync(dir)) fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().forEach(f => { out.files.push('data/simple/' + sub + '/' + f); fn(f, readJson(path.join(dir, f))); });
  };
  each('worlds', (f, j) => { out.worlds[f.replace(/\.json$/, '')] = j; });
  each('stops', (f, j) => { out.stops[f.replace(/\.json$/, '')] = j; });
  each('glossary', (f, j) => { Object.assign(out.glossary, j.terms || {}); });
  return out;
}

// references to the two public tracks the game is based on (data/referencias/): the links are built here from the
// reference (a topic file of the roadmap.sh AI Engineer roadmap, or a lesson of AI Engineering from Scratch), never typed
const TRACKS = {
  roadmap: { label: 'roadmap.sh · AI Engineer', url: (snap, ref) => 'https://github.com/' + snap.repo + '/blob/' + snap.commit + '/roadmaps/ai-engineer/content/' + ref + '.md', list: 'roadmap-sh-ai-engineer.txt' },
  aifs: { label: 'AI Engineering from Scratch', url: (snap, ref) => 'https://aiengineeringfromscratch.com/lesson?path=' + ref, list: 'aifs-licoes.txt' }
};
function readTracks() {
  const dir = path.join(DATA, 'referencias'), file = path.join(dir, 'trilhas.json');
  if (!fs.existsSync(file)) return null;
  const t = readJson(file);
  t.known = {};
  Object.keys(TRACKS).forEach(k => {
    const f = path.join(dir, TRACKS[k].list);
    t.known[k] = new Set(fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/).map(l => l.trim()).filter(Boolean) : []);
  });
  return t;
}

function load() {
  const itemsDir = path.join(DATA, 'items');
  const items = fs.readdirSync(itemsDir).filter(f => f.endsWith('.json')).map(f => {
    const item = readJson(path.join(itemsDir, f));
    item._file = f;
    return item;
  });
  items.sort((a, b) => a.order - b.order);
  const stopsDir = path.join(DATA, 'stops');
  const stops = fs.existsSync(stopsDir) ? fs.readdirSync(stopsDir).filter(f => f.endsWith('.json')).map(f => {
    const stop = readJson(path.join(stopsDir, f));
    stop._file = f;
    return stop;
  }) : [];
  stops.sort((a, b) => a.order - b.order);
  const expFile = path.join(DATA, 'experience.json');
  const worldsDir = path.join(DATA, 'worlds');
  const worlds = fs.existsSync(worldsDir) ? fs.readdirSync(worldsDir).filter(f => f.endsWith('.json')).map(f => {
    const w = readJson(path.join(worldsDir, f));
    w._file = f;
    return w;
  }).sort((a, b) => a.order - b.order) : [];
  const tracks = readTracks();
  if (tracks) stops.forEach(st => {
    const list = (tracks.stops || {})[st.id] || [];
    st.trails = list.filter(r => TRACKS[r.site] && tracks.snapshots && tracks.snapshots[r.site])
      .map(r => ({ site: r.site, label: TRACKS[r.site].label, title: r.title, url: TRACKS[r.site].url(tracks.snapshots[r.site], r.ref) }));
  });
  const simple = readSimple();
  stops.forEach(st => { const x = simple.stops[st.id]; if (x) st.simple = { pt: x.pt, en: x.en }; });
  worlds.forEach(w => {
    const x = simple.worlds[w.id];
    if (!x) return;
    w.simple = { pt: x.pt, en: x.en };
    (w.elements || []).forEach(e => { const y = (x.elements || {})[e.id]; if (y) e.simple = { pt: y.pt, en: y.en }; });
  });
  // the guess before each lab (data/palpites/<world>.json): question, 2-3 guesses and what the lab shows
  const guessDir = path.join(DATA, 'palpites'), guesses = {};
  if (fs.existsSync(guessDir)) fs.readdirSync(guessDir).filter(f => f.endsWith('.json')).forEach(f => { guesses[f.replace(/[.]json$/, '')] = readJson(path.join(guessDir, f)); });
  worlds.forEach(w => (w.elements || []).forEach(e => { const g = (guesses[w.id] || {})[e.id]; if (g) e.guess = g; }));
  const glossary = readGlossary();
  glossary.terms.forEach(t => { const x = simple.glossary[t.id]; if (x) t.simple = { pt: x.pt, en: x.en }; });
  return {
    items,
    stops,
    worlds,
    simple,
    tracks,
    guesses,
    experience: fs.existsSync(expFile) ? readJson(expFile) : null,
    glossary,
    layers: readJson(path.join(DATA, 'layers.json')),
    scales: readJson(path.join(DATA, 'scales.json')),
    ui: LANGS.reduce((acc, l) => { acc[l] = readUi(l); return acc; }, {})
  };
}

function validateJourney(data, err, warn) {
  const exp = data.experience;
  if (!exp) return;
  const itemsById = {};
  data.items.forEach(i => { itemsById[i.id] = i; });
  const sceneIds = {}, plannedStops = {}, itemScenes = {};
  if (!Array.isArray(exp.scenes) || !exp.scenes.length) { err('experience', 'scenes must be a non-empty array'); return; }
  (exp.dimensions || []).forEach(d => {
    if (!DIMENSIONS.includes(d.id)) err('experience', 'unknown dimension "' + d.id + '"');
    LANGS.forEach(l => { if (!d[l] || !filled(d[l].name) || !filled(d[l].question)) err('experience', 'dimension ' + d.id + ' missing ' + l + ' name/question'); });
  });

  exp.scenes.forEach((sc, idx) => {
    const id = 'scene ' + (sc.id || idx);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(sc.id || '')) err(id, 'id must be a lowercase slug');
    if (sceneIds[sc.id]) err(id, 'duplicate scene id');
    sceneIds[sc.id] = sc;
    if (sc.chapter !== idx) err(id, 'chapter must follow array order (expected ' + idx + ', got ' + sc.chapter + ')');
    if (sc.dimension !== null && !DIMENSIONS.includes(sc.dimension)) err(id, 'unknown dimension "' + sc.dimension + '"');
    if (!VISUALS.includes(sc.visual)) err(id, 'visual "' + sc.visual + '" is not registered (scripts/lib.js VISUALS)');
    const cam = sc.camera || {};
    ['position', 'lookAt'].forEach(k => {
      if (!Array.isArray(cam[k]) || cam[k].length !== 3 || !cam[k].every(Number.isFinite)) err(id, 'camera.' + k + ' must be 3 finite numbers');
    });
    (sc.itemIds || []).forEach(iid => {
      if (!itemsById[iid]) err(id, 'itemIds references unknown item "' + iid + '"');
      if (itemScenes[iid]) warn(id, 'item "' + iid + '" is also in scene ' + itemScenes[iid] + ' — keep each item in one scene unless deliberate');
      itemScenes[iid] = sc.id;
    });
    (sc.stops || []).forEach(sid => {
      if (plannedStops[sid]) err(id, 'stop "' + sid + '" is already planned in scene ' + plannedStops[sid]);
      plannedStops[sid] = sc.id;
    });
    LANGS.forEach(l => {
      const t = sc[l] || {};
      ['title', 'question', 'takeaway', 'phenomenon'].forEach(f => { if (!filled(t[f])) err(id, l + '.' + f + ' is required'); else if (!noMarkup(t[f])) err(id, l + '.' + f + ' must not contain < or >'); });
    });
  });
  const unplaced = data.items.filter(i => !itemScenes[i.id]).map(i => i.id);
  if (unplaced.length) warn('experience', unplaced.length + ' item(s) only in the atlas, outside every scene: ' + unplaced.join(', '));

  const seen = {};
  data.stops.forEach(st => {
    const id = 'stop ' + (st.id || st._file);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(st.id || '')) err(id, 'id must be a lowercase slug');
    if (st._file !== st.id + '.json') err(id, 'file name must be <id>.json (got ' + st._file + ')');
    if (seen[st.id]) err(id, 'duplicate stop id');
    seen[st.id] = true;
    if (!Number.isInteger(st.order)) err(id, 'order must be an integer');
    if (!sceneIds[st.scene]) err(id, 'unknown scene "' + st.scene + '"');
    else if (plannedStops[st.id] !== st.scene) err(id, 'scene "' + st.scene + '" does not list this stop in experience.json');
    if (!DIMENSIONS.includes(st.dimension)) err(id, 'unknown dimension "' + st.dimension + '"');
    if (typeof st.essential !== 'boolean') err(id, 'essential must be true or false');
    if (!STATUS.includes(st.status)) err(id, 'unknown status "' + st.status + '"');
    else if (st.status !== 'revisado') warn(id, 'status "' + st.status + '" — not yet reviewed');
    (st.itemIds || []).forEach(iid => { if (!itemsById[iid]) err(id, 'itemIds references unknown item "' + iid + '"'); });
    if (st.mirror !== null) {
      const m = itemsById[st.mirror];
      if (!m) err(id, 'mirror references unknown item "' + st.mirror + '"');
      else if (m.anchor.type !== 'body') err(id, 'mirror must be a body-anchored item (got auxiliary "' + st.mirror + '")');
      if (!(st.itemIds || []).includes(st.mirror)) err(id, 'mirror must also be listed in itemIds');
    }

    const srcIds = {};
    (st.sources || []).forEach((s, i) => {
      const sid = s.id || '#' + i;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id || '')) err(id, 'source ' + sid + ': id must be a lowercase slug');
      if (srcIds[s.id]) err(id, 'duplicate source id "' + s.id + '"');
      srcIds[s.id] = 0;
      if (!/^https:\/\/[^\s"'<>]+$/.test(s.url || '')) err(id, 'source ' + sid + ': url must be a plain https:// URL');
      if (!filled(s.title) || !filled(s.authors)) err(id, 'source ' + sid + ': title and authors are required');
      if (!Number.isInteger(s.year)) err(id, 'source ' + sid + ': year must be an integer');
      if (!SOURCE_KINDS.includes(s.kind)) err(id, 'source ' + sid + ': unknown kind "' + s.kind + '"');
      if (!SOURCE_ACCESS.includes(s.access)) err(id, 'source ' + sid + ': unknown access "' + s.access + '"');
      if (!LANGS.includes(s.lang)) warn(id, 'source ' + sid + ': lang should be "pt" or "en"');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s.verified || '')) warn(id, 'source ' + sid + ': not marked as verified (verified: "YYYY-MM-DD")');
      if (/wikipedia\.org/.test(s.url || '')) warn(id, 'source ' + sid + ': Wikipedia — prefer a primary reference');
      if ('drawer' in s && s.drawer !== true) err(id, 'source ' + sid + ': drawer, when present, must be true (a body-comparison source kept out of the page)');
    });
    if ((st.sources || []).filter(s => !s.drawer).length < 2) warn(id, 'fewer than 2 sources on the page (drawer sources do not count)');
    (st.evidence || []).forEach((ev, i) => {
      LANGS.forEach(l => { if (!filled(ev[l])) err(id, 'evidence #' + i + ' missing ' + l); });
      if (!Array.isArray(ev.sources) || !ev.sources.length) err(id, 'evidence #' + i + ' must cite at least one source');
      (ev.sources || []).forEach(r => { if (!(r in srcIds)) err(id, 'evidence #' + i + ' cites unknown source "' + r + '"'); else srcIds[r]++; });
    });
    if ((st.evidence || []).length < 2) warn(id, 'fewer than 2 evidence entries');
    Object.keys(srcIds).filter(k => srcIds[k] === 0).forEach(k => warn(id, 'source "' + k + '" is never cited in evidence'));

    const shape = {};
    LANGS.forEach(l => {
      const t = st[l];
      if (!t) { err(id, 'missing language ' + l); return; }
      STOP_TEXT.forEach(f => { if (!filled(t[f])) err(id, l + '.' + f + ' is required'); });
      if (filled(t.limit) && t.limit.trim().length < GAP_MIN) warn(id, l + '.limit is short — name a concrete functional difference');
      const we = t.workedExample || {};
      if (!filled(we.title) || !Array.isArray(we.steps) || we.steps.length < 2 || !we.steps.every(filled)) err(id, l + '.workedExample needs a title and at least 2 steps');
      if (typeof we.illustrative !== 'boolean') err(id, l + '.workedExample.illustrative must be true or false');
      if (!t.technical || !filled(t.technical.term) || !filled(t.technical.def)) err(id, l + '.technical needs term and def');
      if (st.mirror === null ? t.mirror !== null : !filled(t.mirror)) err(id, l + '.mirror must be ' + (st.mirror === null ? 'null when the stop has no mirror' : 'filled when the stop has a mirror'));
      if (!Array.isArray(t.misconceptions) || !t.misconceptions.length || !t.misconceptions.every(m => filled(m.myth) && filled(m.fact))) err(id, l + '.misconceptions needs at least one {myth, fact}');
      if (!t.check || !filled(t.check.question) || !filled(t.check.answer)) err(id, l + '.check needs question and answer');
      if (!Array.isArray(t.glossary) || !t.glossary.every(g => filled(g.term) && filled(g.def))) err(id, l + '.glossary must be a list of {term, def}');
      shape[l] = [(we.steps || []).length, (t.misconceptions || []).length, (t.glossary || []).length].join('/');

      // every visible string: no markup, and the language guide checks
      const strings = [];
      const walk = v => { if (typeof v === 'string') strings.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
      walk(t);
      (st.evidence || []).forEach(ev => strings.push(ev[l] || ''));
      if (strings.some(s => !noMarkup(s))) err(id, l + ': text must not contain < or >');
      LANGUAGE_LINT[l].forEach(([re, msg]) => {
        const hit = strings.find(s => re.test(s));
        if (hit) warn(id, l + ': ' + msg + ' ("' + hit.match(re)[0] + '")');
      });
    });
    if (shape.pt && shape.en && shape.pt !== shape.en) err(id, 'PT and EN differ in list sizes (steps/misconceptions/glossary: pt ' + shape.pt + ', en ' + shape.en + ')');
  });
  Object.keys(plannedStops).filter(s => !seen[s]).forEach(s => warn('stop ' + s, 'planned in scene ' + plannedStops[s] + ' but data/stops/' + s + '.json does not exist yet'));
}

const filled = v => typeof v === 'string' && v.trim() !== '' && v.trim() !== '—';
// gap has different semantics: "—" means "no relevant limitation", a legitimate
// value for auxiliary items with no biological anchor — only an empty string is a gap.
const gapFilled = v => typeof v === 'string' && v.trim() !== '';
const gapOk = v => gapFilled(v) && v.trim().length >= GAP_MIN && !GAP_PLACEHOLDER.test(v.trim());
// every text field that ends up in innerHTML — must not carry markup
const noMarkup = v => typeof v !== 'string' || !/[<>]/.test(v);

// errors block the build; warnings are the editorial to-do list
function validate(data) {
  const errors = [], warnings = [];
  const err = (id, msg) => errors.push(id + ': ' + msg);
  const warn = (id, msg) => warnings.push(id + ': ' + msg);
  const layerIds = data.layers.map(l => l.id);
  const scaleIds = data.scales.map(s => s.id);
  const seenIds = {}, seenOrder = {};

  data.items.forEach(it => {
    const id = it.id || it._file;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(it.id || '')) err(id, 'id must be a lowercase slug');
    if (it._file !== it.id + '.json') err(id, 'file name must be <id>.json (got ' + it._file + ')');
    if (seenIds[it.id]) err(id, 'duplicate id');
    seenIds[it.id] = true;
    if (!Number.isInteger(it.order)) err(id, 'order must be an integer');
    else if (seenOrder[it.order]) err(id, 'order ' + it.order + ' already used by ' + seenOrder[it.order]);
    else seenOrder[it.order] = it.id;
    if (!layerIds.includes(it.layer)) err(id, 'unknown layer "' + it.layer + '"');
    if (!DOMAINS.includes(it.domain)) err(id, 'unknown domain "' + it.domain + '"');
    const isAux = it.anchor && it.anchor.type === 'auxiliary';
    // auxiliary items have no analogy to grade, so validity is null for them
    if (isAux ? it.validity !== null : !VALIDITY.includes(it.validity)) err(id, isAux ? 'auxiliary items must have validity null' : 'unknown validity "' + it.validity + '"');
    if (!ROLES.includes(it.role)) err(id, 'unknown role "' + it.role + '" (must be "core" or "peripheral")');
    if (!STATUS.includes(it.status)) err(id, 'unknown status "' + it.status + '"');

    // editorial rule: analogies outside anatomy/physiology/biology get no point on the body
    const anchor = it.anchor || {};
    if (anchor.type === 'body') {
      if (it.domain === 'outro') err(id, 'domain "outro" cannot be anchored on the body — use anchor.type "auxiliary"');
      if (!anchor.part || !anchor.pos || ['x', 'y', 'z'].some(k => typeof anchor.pos[k] !== 'number')) err(id, 'body anchor needs part and pos {x,y,z}');
      if (!scaleIds.includes(it.scale)) err(id, 'body item needs a valid scale');
      if (!BODY_SYSTEMS.includes(it.bodySystem)) err(id, 'unknown bodySystem "' + it.bodySystem + '"');
      const b = PART_BOUNDS[anchor.part];
      if (!b) err(id, 'unknown anchor.part "' + anchor.part + '"');
      else if (anchor.pos) {
        const p = anchor.pos, x = b.absX ? Math.abs(p.x) : p.x;
        const out = (v, r) => v < r[0] || v > r[1];
        if (out(x, b.x) || out(p.y, b.y) || out(p.z, b.z)) warn(id, 'pos ' + JSON.stringify(p) + ' falls outside the "' + anchor.part + '" mesh — point floats off the body');
      }
    } else if (anchor.type === 'auxiliary') {
      if (anchor.pos) err(id, 'auxiliary items must not have a body position');
    } else err(id, 'anchor.type must be "body" or "auxiliary"');

    LANGS.forEach(l => {
      const t = it[l];
      if (!t) { err(id, 'missing language ' + l); return; }
      if (!t.anatomy || !filled(t.anatomy.name) || !filled(t.anatomy.desc)) err(id, l + ': anatomy.name and anatomy.desc are required');
      else ['name', 'aka', 'desc'].forEach(f => { if (!noMarkup(t.anatomy[f])) err(id, l + ': anatomy.' + f + ' must not contain < or >'); });
      ['simple', 'advanced'].forEach(level => {
        const a = t.ai && t.ai[level];
        if (!a) { err(id, l + ': missing ai.' + level); return; }
        ['name', 'def', 'why'].forEach(f => { if (!filled(a[f])) err(id, l + ': ai.' + level + '.' + f + ' is required'); });
        if (!gapOk(a.gap)) err(id, l + ': ai.' + level + '.gap missing, too short or a placeholder — every item must say where it breaks (README rule 4)');
        ['name', 'def', 'why', 'gap'].forEach(f => { if (!noMarkup(a[f])) err(id, l + ': ai.' + level + '.' + f + ' must not contain < or >'); });
      });
    });

    const sides = (it.sources || []).map(s => s.side);
    (it.sources || []).forEach(s => {
      if (s.side !== null && !SOURCE_SIDES.includes(s.side)) err(id, 'source side must be "bio", "ai" or null');
      if (!/^https:\/\/[^\s"'<>]+$/.test(s.url || '')) err(id, 'source url must be a plain https:// URL (got ' + s.url + ')');
    });
    // auxiliary items (domain "outro") have no biology side by definition — only require the AI source
    if (it.domain !== 'outro' && !sides.includes('bio')) warn(id, 'needs at least one biology source (sources[].side = "bio")');
    if (!sides.includes('ai')) warn(id, 'needs at least one AI source (sources[].side = "ai")');
    if ((it.sources || []).some(s => /wikipedia\.org/.test(s.url))) warn(id, 'Wikipedia source — prefer a primary reference');
    if (it.status !== 'revisado') warn(id, 'status "' + it.status + '" — not yet reviewed');
  });

  // hotspots sharing a body part too closely will overlap on screen
  const bodyItems = data.items.filter(i => i.anchor && i.anchor.type === 'body' && i.anchor.pos);
  for (let i = 0; i < bodyItems.length; i++) {
    for (let j = i + 1; j < bodyItems.length; j++) {
      const a = bodyItems[i].anchor.pos, b = bodyItems[j].anchor.pos;
      if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.03) warn(bodyItems[i].id, 'hotspot almost on top of ' + bodyItems[j].id);
    }
  }

  // related: ids must exist and the link must be reciprocal (A relates to B implies B relates to A) —
  // a one-directional link usually means someone added one side and forgot the other.
  const allIds = new Set(data.items.map(i => i.id));
  data.items.forEach(it => {
    (it.related || []).forEach(rid => {
      if (!allIds.has(rid)) { err(it.id, 'related references unknown id "' + rid + '"'); return; }
      const other = data.items.find(i => i.id === rid);
      if (other && !(other.related || []).includes(it.id)) warn(it.id, 'related "' + rid + '" is not reciprocal — add "' + it.id + '" to ' + rid + '.related');
    });
  });

  // a layer with too few items is thin coverage; too many suggests it absorbed items that
  // belong elsewhere (this is what originally happened to "arquitetura" before the Fase 3 pass)
  const perLayer = {};
  data.items.forEach(it => { perLayer[it.layer] = (perLayer[it.layer] || 0) + 1; });
  data.layers.forEach(ly => {
    const n = perLayer[ly.id] || 0;
    if (n < 5) warn('layers', ly.id + ' has only ' + n + ' item(s) — thin coverage for this layer');
    if (n > 12) warn('layers', ly.id + ' has ' + n + ' items — consider whether some belong in another layer');
  });

  // a body-anchored item's bodySystem should match the anatomical system its own part belongs
  // to — this catches items anchored by convenience (e.g. "needs a head slot") rather than by
  // which real anatomical system the structure is part of
  const SYSTEM_BY_PART = {
    spine: ['esqueletico', 'nervoso'], skeleton: ['esqueletico'], skin: ['tegumentar', 'celular'],
    head: ['nervoso', 'cognitivo', 'endocrino'], arm: ['nervoso', 'muscular', 'esqueletico', 'tegumentar', 'imune'],
    leg: ['nervoso', 'muscular', 'esqueletico', 'tegumentar'],
    // torso hosts organs of most systems; "cognitivo" stays allowed for items about the body as a coordinated whole
    torso: ['circulatorio', 'imune', 'muscular', 'esqueletico', 'cognitivo', 'digestivo', 'endocrino', 'celular']
    // "core" intentionally omitted: it hosts organism-wide/molecular items (DNA, nutrition,
    // homeostasis) that don't map to one localized anatomical system.
  };
  bodyItems.forEach(it => {
    const allowed = SYSTEM_BY_PART[it.anchor.part];
    if (allowed && it.bodySystem && !allowed.includes(it.bodySystem)) {
      warn(it.id, 'bodySystem "' + it.bodySystem + '" is unusual for anchor.part "' + it.anchor.part + '" — check it is anchored by real anatomy, not convenience');
    }
  });

  // UI strings must exist in every language
  const uiKeys = LANGS.map(l => Object.keys(data.ui[l]).sort().join('|'));
  if (new Set(uiKeys).size > 1) {
    LANGS.forEach(l => LANGS.forEach(o => {
      Object.keys(data.ui[l]).filter(k => !(k in data.ui[o])).forEach(k => err('ui', 'key "' + k + '" exists in ' + l + ' but not in ' + o));
    }));
  }
  data.layers.forEach(ly => LANGS.forEach(l => { if (!filled(ly[l])) err('layers', ly.id + ' missing ' + l + ' name'); }));

  validateJourney(data, err, warn);
  validateWorlds(data, err, warn);
  validateGlossary(data, err, warn);
  validateSimple(data, err, warn);
  validateTracks(data, err, warn);
  validateGuesses(data, err, warn);

  return { errors, warnings };
}

// ---------- the game: data/worlds/*.json (see auditoria/proposta-horizonte-v4-jogo.md) ----------
// tile types the pixel engine draws (src/game/js/60-pixel.js) and which of them can be walked on
const WORLD_TILES = ['grass', 'flower', 'path', 'plaza', 'floor', 'carpet', 'exit', 'water', 'tree', 'wall', 'pillar'];
const WALKABLE_TILES = ['grass', 'flower', 'path', 'plaza', 'floor', 'carpet', 'exit'];
// sprites drawn in 60-pixel.js, plus those added with HZ.pixel.add('name', …) in other game files (60a-*.js…)
const EXTRA_SPRITES = fs.readdirSync(path.join(ROOT, 'src', 'game', 'js')).filter(f => f.endsWith('.js'))
  .flatMap(f => Array.from(fs.readFileSync(path.join(ROOT, 'src', 'game', 'js', f), 'utf8').matchAll(/HZ\.pixel\.add\('([a-z0-9-]+)'/g), m => m[1]));
const WORLD_SPRITES = EXTRA_SPRITES.concat(['sign', 'portal', 'gate', 'piece', 'book', 'crate', 'scale', 'scroll', 'sieve', 'megaphone', 'shredder', 'exam', 'bot', 'media',
  'pin', 'constellation', 'bench', 'cube', 'cards', 'lantern', 'jar', 'lanterns', 'mask', 'tower', 'beam', 'photo-grid']);
// labs a world element may open (src/core/js/55-labs.js and 56-labs-more.js)
const LABS = ['sieve', 'tokenGate', 'inferenceLine', 'compareLanguages', 'semanticField', 'transformerTower', 'trainingForge', 'agentBridge', 'positionShuffle', 'causalMask',
  // worlds 5 to 10 (src/core/js/58-63-labs-*.js)
  'neuronUnit', 'layerNorm', 'lossBet', 'weightDescent', 'preferenceJudge', 'contextDesk', 'inboxGuard', 'calibration', 'agentLoop',
  // the model fair (src/core/js/64-labs-rules.js)
  'rulesVsExamples'];
const PIECES = ['data', 'tokenizer', 'embeddings', 'attention', 'mlp', 'weights', 'assistant', 'published', 'certificate', 'tools'];
const ELEMENT_LEVELS = ['E', 'P', 'D'];

// ---------- glossary (data/glossary.json): the technical terms of "Inside", each with a plain definition ----------
function sourceIndex(data) {
  const idx = {};
  data.stops.forEach(st => (st.sources || []).forEach(s => { if (!s.drawer) idx[s.id] = s; }));
  return idx;
}
// the Simple layer may only restate fields that exist in the original, with the same shape, in both languages
const SIMPLE_WORLD = ['mission', 'complete', 'intro', 'outro'];
const SIMPLE_ELEMENT = ['comoSeFosse', 'comoE', 'ponte'];
const SIMPLE_STOP = ['takeaway', 'phenomenon', 'intuition', 'everydayExample', 'workedExample', 'limit', 'misconceptions', 'check', 'glossary'];
function validateSimple(data, err, warn) {
  const sm = data.simple;
  if (!sm) return;
  const shape = (id, where, orig, got) => {
    // same type; lists keep their length; objects keep their keys; glossary terms keep their names
    const t = v => Array.isArray(v) ? 'list' : v === null ? 'null' : typeof v;
    if (t(orig) !== t(got)) { err(id, where + ': type "' + t(got) + '" differs from the original "' + t(orig) + '"'); return; }
    if (t(got) === 'string') { if (!filled(got)) err(id, where + ': empty text'); return; }
    if (t(got) === 'list') {
      if (orig.length !== got.length) err(id, where + ': ' + got.length + ' item(s), the original has ' + orig.length);
      got.forEach((g, i) => { if (orig[i] !== undefined) shape(id, where + '[' + i + ']', orig[i], g); });
      return;
    }
    if (t(got) === 'object') {
      Object.keys(got).forEach(k => { if (!(k in orig)) err(id, where + ': key "' + k + '" does not exist in the original'); else shape(id, where + '.' + k, orig[k], got[k]); });
      if (where.endsWith('.workedExample') && got.steps && orig.steps && got.illustrative !== undefined && got.illustrative !== orig.illustrative) err(id, where + ': "illustrative" must match the original');
    }
  };
  const block = (id, where, origBlock, simpleBlock, allowed) => {
    Object.keys(simpleBlock || {}).forEach(k => {
      if (!allowed.includes(k)) { err(id, where + ': field "' + k + '" is not part of the Simple layer'); return; }
      if (!(k in (origBlock || {}))) { err(id, where + ': field "' + k + '" does not exist in the original'); return; }
      shape(id, where + '.' + k, origBlock[k], simpleBlock[k]);
    });
  };
  const pair = (id, x, orig, allowed) => {
    LANGS.forEach(l => { if (!x[l]) err(id, 'missing the "' + l + '" block'); });
    LANGS.forEach(l => { if (x[l]) block(id, l, orig[l], x[l], allowed); });
    // both languages restate the same fields
    const a = Object.keys(x.pt || {}).sort().join(','), b = Object.keys(x.en || {}).sort().join(',');
    if (x.pt && x.en && a !== b) err(id, 'pt and en restate different fields (pt: ' + a + '; en: ' + b + ')');
    // a glossary list keeps the original terms (the names are what the text buttons point at)
    LANGS.forEach(l => { ((x[l] || {}).glossary || []).forEach((g, i) => { const o = ((orig[l] || {}).glossary || [])[i]; if (o && g.term !== o.term) err(id, l + '.glossary[' + i + ']: term "' + g.term + '" must stay "' + o.term + '"'); }); });
  };
  const worldsById = {}, stopsById = {};
  data.worlds.forEach(w => { worldsById[w.id] = w; });
  data.stops.forEach(st => { stopsById[st.id] = st; });
  Object.keys(sm.worlds).forEach(id => {
    const w = worldsById[id], x = sm.worlds[id], f = 'simple/worlds/' + id;
    if (!w) { err(f, 'there is no world "' + id + '"'); return; }
    if (x.pt || x.en) pair(f, { pt: x.pt, en: x.en }, w, SIMPLE_WORLD); // the world's own texts (mission, narrative) are optional
    Object.keys(x.elements || {}).forEach(eid => {
      const e = (w.elements || []).filter(c => c.id === eid)[0];
      if (!e) { err(f, 'there is no element "' + eid + '" in this world'); return; }
      pair(f + '/' + eid, x.elements[eid], e, SIMPLE_ELEMENT);
    });
  });
  Object.keys(sm.stops).forEach(id => {
    const st = stopsById[id], f = 'simple/stops/' + id;
    if (!st) { err(f, 'there is no stop "' + id + '"'); return; }
    pair(f, sm.stops[id], st, SIMPLE_STOP);
  });
  const terms = {};
  ((data.glossary && data.glossary.terms) || []).forEach(t => { terms[t.id] = t; });
  Object.keys(sm.glossary).forEach(id => {
    const t = terms[id], f = 'simple/glossary/' + id;
    if (!t) { err(f, 'there is no glossary term "' + id + '"'); return; }
    pair(f, sm.glossary[id], t, ['def']);
  });
}

// a guess is a question, not a test: 2 or 3 options, the same in both languages and in the Simple layer, and a
// "what the lab showed" that never speaks of right or wrong
function validateGuesses(data, err, warn) {
  const NO = /(certo|errado|errou|acertou|correto|incorreto|parab[eé]ns|right|wrong|correct|incorrect)/i;
  Object.keys(data.guesses || {}).forEach(wid => {
    const w = data.worlds.find(x => x.id === wid), all = data.guesses[wid];
    if (!w) { err('palpites/' + wid, 'there is no world "' + wid + '"'); return; }
    Object.keys(all).forEach(eid => {
      const id = 'palpites/' + wid + '/' + eid, g = all[eid], e = (w.elements || []).find(x => x.id === eid);
      if (!e) { err(id, 'there is no element "' + eid + '" in this world'); return; }
      if (!e.lab) err(id, 'the element has no lab');
      const blocks = [['', g]].concat(g.simple ? [['simple.', g.simple]] : []);
      let n = null;
      blocks.forEach(([pre, b]) => LANGS.forEach(l => {
        const x = b[l];
        if (!x) { err(id, 'missing ' + pre + l); return; }
        if (!filled(x.question) || !filled(x.reveal)) err(id, pre + l + ': needs question and reveal');
        if (!Array.isArray(x.options) || x.options.length < 2 || x.options.length > 3 || !x.options.every(filled)) err(id, pre + l + ': needs 2 or 3 options');
        else if (n === null) n = x.options.length; else if (x.options.length !== n) err(id, pre + l + ': ' + x.options.length + ' options, the others have ' + n);
        [x.reveal].concat(x.options || []).forEach(t => { if (NO.test(t || '')) err(id, pre + l + ': a guess has no right or wrong ("' + (t.match(NO) || [])[0] + '")'); });
      }));
    });
  });
}

// each reference must exist in the dated snapshot of its track, carry the real title, and stay few and precise
function validateTracks(data, err, warn) {
  const t = data.tracks;
  if (!t) return;
  const stopIds = new Set(data.stops.map(s => s.id));
  Object.keys(TRACKS).forEach(k => { if (!t.snapshots || !t.snapshots[k] || !t.snapshots[k].commit) err('referencias', 'snapshots.' + k + ' needs repo and commit'); });
  Object.keys(t.stops || {}).forEach(id => {
    if (!stopIds.has(id)) { err('referencias/' + id, 'there is no stop "' + id + '"'); return; }
    const list = t.stops[id], bySite = {};
    if (!Array.isArray(list)) { err('referencias/' + id, 'must be a list'); return; }
    if (list.length > 4) warn('referencias/' + id, list.length + ' references (the guide is 0 to 4: few and precise)');
    list.forEach((r, i) => {
      const w = 'referencias/' + id + '[' + i + ']';
      if (!TRACKS[r.site]) { err(w, 'unknown site "' + r.site + '"'); return; }
      if (!t.known[r.site].has(r.ref)) err(w, '"' + r.ref + '" does not exist in the ' + r.site + ' snapshot');
      if (!filled(r.title)) err(w, 'missing the real title');
      bySite[r.site] = (bySite[r.site] || 0) + 1;
      if (bySite[r.site] > 2) warn(w, 'more than 2 references to ' + r.site);
    });
  });
}

function validateGlossary(data, err, warn) {
  const terms = (data.glossary && data.glossary.terms) || [], seen = {}, idx = sourceIndex(data);
  const used = new Set(); data.worlds.forEach(w => (w.elements || []).forEach(e => { if (e.stop) used.add(e.stop); }));
  terms.forEach((t, i) => {
    const id = 'glossary ' + (t.id || '#' + i);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id || '')) err(id, 'id must be a lowercase slug');
    if (seen[t.id]) err(id, 'duplicate glossary id'); seen[t.id] = true;
    if (typeof t.source === 'string' && !idx[t.source]) err(id, 'source "' + t.source + '" is not a (non-drawer) source of any stop');
    if (t.source && typeof t.source === 'object') {
      if (!/^https:\/\/[^\s"'<>]+$/.test(t.source.url || '')) err(id, 'inline source needs a plain https:// url');
      if (!filled(t.source.title) || !filled(t.source.authors)) err(id, 'inline source needs title and authors');
    }
    if (!t.source) warn(id, 'no source: the definition works as a hint only');
    LANGS.forEach(l => {
      const x = t[l] || {};
      if (!filled(x.term) || !filled(x.def)) err(id, l + ': term and def are required');
      else if (!noMarkup(x.def)) err(id, l + ': def must not contain < or >');
      if (!Array.isArray(x.match) || !x.match.length || !x.match.every(filled)) err(id, l + ': match must list the forms found in the text');
      // a term nobody will ever see is dead weight
      const hit = (x.match || []).some(m => data.stops.some(st => used.has(st.id) && st[l] && st[l].technical && new RegExp('(^|[^\\p{L}\\p{N}])' + m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}\\p{N}])', 'iu').test(st[l].technical.def)));
      if (!hit) warn(id, l + ': no "Inside" text of a stop in use mentions it yet');
    });
  });
}
// the glossary as the page gets it: source ids resolved to the source itself, only what is shown
function glossaryForPage(data) {
  const idx = sourceIndex(data);
  return ((data.glossary && data.glossary.terms) || []).map(t => {
    const s = typeof t.source === 'string' ? idx[t.source] : t.source, out = { id: t.id };
    if (s) out.source = { title: s.title, url: s.url, authors: s.authors, year: s.year, lang: s.lang };
    LANGS.forEach(l => { out[l] = { term: t[l].term, match: t[l].match, def: t[l].def }; });
    if (t.simple) out.simple = t.simple;
    return out;
  });
}

function validateWorlds(data, err, warn) {
  const worlds = data.worlds || [];
  if (!worlds.length) return;
  const ids = {}, elementIds = {};
  const stopIds = new Set(data.stops.map(s => s.id));
  const hub = worlds.find(w => w.kind === 'hub');
  if (!hub) err('worlds', 'one world must have kind "hub" (the central village)');
  const stubIds = new Set(((hub && hub.worlds) || []).map(s => s.id));
  function validateElements(w, id, tileAt, free) {
    let mains = 0;
    (w.elements || []).forEach(e => {
      const eid = id + ' / ' + (e.id || '?');
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id || '')) err(eid, 'id must be a lowercase slug');
      if (elementIds[e.id]) err(eid, 'element id already used in ' + elementIds[e.id]);
      elementIds[e.id] = w.id;
      if (!['element', 'portal', 'sign', 'horizon'].includes(e.type)) err(eid, 'type must be element, portal, sign or horizon');
      if (e.type === 'horizon') {
        if (w.kind !== 'hub') err(eid, 'only the village has the horizon (the ending)');
        LANGS.forEach(l => { const x = e[l] || {}; if (!filled(x.chapter) || !Array.isArray(x.story) || !x.story.length || !x.story.every(filled) || !x.story.every(noMarkup)) err(eid, l + ': the horizon needs chapter and story[] (plain text)'); });
      }
      if (!WORLD_SPRITES.includes(e.sprite)) err(eid, 'unknown sprite "' + e.sprite + '"');
      if (tileAt) {
        if (!WALKABLE_TILES.includes(tileAt(e.x, e.y))) err(eid, 'must stand on a walkable tile');
        // every element needs a free tile next to it, or nobody can reach it
        if (![[0, 1], [0, -1], [1, 0], [-1, 0]].some(d => free(e.x + d[0], e.y + d[1]))) err(eid, 'has no free tile next to it');
      } else if (e.type === 'portal' && w.kind !== 'hub') err(eid, 'only the village has portals: a world starts and ends at the village');
      const fields = e.type === 'element' ? ['name', 'comoSeFosse', 'comoE', 'ponte'] : e.type === 'sign' ? ['name', 'text'] : ['name'];
      LANGS.forEach(l => fields.forEach(f => {
        if (!e[l] || !filled(e[l][f])) err(eid, l + '.' + f + ' is required');
        else if (!noMarkup(e[l][f])) err(eid, l + '.' + f + ' must not contain < or >');
      }));
      if (e.type === 'element') {
        if (!ELEMENT_LEVELS.includes(e.level)) err(eid, 'level must be E, P or D');
        if (typeof e.main !== 'boolean') err(eid, 'main must be true or false');
        if (e.main) { mains++; if (e.level !== 'E') err(eid, 'a mission element must be essential (level E): every trail needs it'); }
        if (e.stop && !stopIds.has(e.stop)) err(eid, 'stop "' + e.stop + '" does not exist in data/stops');
        if (!e.stop) warn(eid, 'no stop linked: the "go deeper" layer and sources will be missing');
        if (e.lab && !LABS.includes(e.lab)) err(eid, 'unknown lab "' + e.lab + '"');
        LANGS.forEach(l => { if (e[l] && filled(e[l].ponte) && !/^(Diferente|Unlike)\b/.test(e[l].ponte.trim())) warn(eid, l + '.ponte should open the passage to the real thing ("Diferente de…" / "Unlike…")'); });
      }
      if (e.type === 'portal' && !stubIds.has(e.to)) err(eid, 'portal leads to "' + e.to + '", which the hub does not list');
    });
    if (w.kind === 'world' && !mains) err(id, 'a world needs at least one mission element (main: true)');
  }
  worlds.forEach(w => {
    const id = 'world ' + (w.id || w._file);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(w.id || '')) err(id, 'id must be a lowercase slug');
    if (w._file !== w.id + '.json') err(id, 'file name must be <id>.json');
    if (ids[w.id]) err(id, 'duplicate world id');
    ids[w.id] = true;
    if (!['hub', 'world'].includes(w.kind)) err(id, 'kind must be "hub" or "world"');
    if (w.kind === 'world' && !stubIds.has(w.id)) err(id, 'the hub does not list this world in "worlds" (no portal can lead here)');
    // an extra stop of the road (the model fair, `extra: true`) gives no piece; every other world gives one
    if (w.kind === 'world' && !(w.extra === true && !w.piece) && !PIECES.includes(w.piece)) err(id, 'unknown piece "' + w.piece + '"');
    if (!VISUALS.includes(w.sound)) err(id, 'sound "' + w.sound + '" has no ambient profile (src/core/js/45-sound.js)');
    ['floor', 'floorAlt', 'wall', 'wallLine', 'accent'].forEach(k => { if (!/^#[0-9a-f]{6}$/i.test((w.theme || {})[k] || '')) err(id, 'theme.' + k + ' must be a #rrggbb colour'); });
    // two layouts: "side" (a linear level built from the element order: the village and every world) and
    // "map" (seen from above, kept in the engine for a future free-roaming area)
    const layout = w.layout || 'map';
    if (!['map', 'side'].includes(layout)) err(id, 'layout must be "map" or "side"');
    if (layout === 'side') ['sky', 'skyLow'].forEach(k => { if (!/^#[0-9a-f]{6}$/i.test((w.theme || {})[k] || '')) err(id, 'theme.' + k + ' must be a #rrggbb colour (the sky of a side level)'); });
    LANGS.forEach(l => {
      const t = w[l] || {};
      if (!filled(t.name) || !filled(t.mission)) err(id, l + ': name and mission are required');
      if (w.kind === 'world' && !filled(t.complete)) err(id, l + ': complete (the message when the piece is won) is required');
      Object.keys(t).forEach(k => { if (typeof t[k] === 'string' && !noMarkup(t[k])) err(id, l + '.' + k + ' must not contain < or >'); });
    });
    (hub === w ? (w.worlds || []) : []).forEach(s => LANGS.forEach(l => { if (!s[l] || !filled(s[l].name)) err(id, 'worlds entry "' + s.id + '" missing ' + l + ' name'); }));
    LANGS.forEach(l => {
      const t = w[l] || {};
      if (!filled(t.chapter) || !Array.isArray(t.intro) || !t.intro.length || !t.intro.every(filled)) err(id, l + ': chapter and intro (the opening narrative, a list of paragraphs) are required');
      if (w.kind === 'world' && (!Array.isArray(t.outro) || !t.outro.length || !t.outro.every(filled))) err(id, l + ': outro (the closing narrative) is required');
      [].concat(t.intro || [], t.outro || []).forEach(p => { if (!noMarkup(p)) err(id, l + ': narrative must not contain < or >'); });
    });
    if (layout === 'side') {
      validateElements(w, id, null, null);
      return;
    }
    const map = Array.isArray(w.map) ? w.map : [];
    if (!map.length) { err(id, 'map must be a list of rows'); return; }
    const cols = map[0].length;
    if (map.some(r => r.length !== cols)) err(id, 'every map row must have the same length (' + cols + ')');
    const tileAt = (x, y) => y >= 0 && y < map.length && x >= 0 && x < cols ? (w.legend || {})[map[y][x]] : null;
    map.forEach((row, y) => row.split('').forEach((ch, x) => {
      const t = (w.legend || {})[ch];
      if (!t) err(id, 'map char "' + ch + '" at ' + x + ',' + y + ' is not in the legend');
      else if (!WORLD_TILES.includes(t)) err(id, 'legend: unknown tile type "' + t + '"');
    }));
    const occupied = new Set((w.elements || []).map(e => e.x + ',' + e.y));
    const free = (x, y) => WALKABLE_TILES.includes(tileAt(x, y)) && !occupied.has(x + ',' + y);
    if (!Array.isArray(w.spawn) || !free(w.spawn[0], w.spawn[1])) err(id, 'spawn must be a free walkable tile');
    (w.exits || []).forEach((ex, i) => {
      if (tileAt(ex.x, ex.y) !== 'exit') err(id, 'exit #' + i + ' must sit on an "exit" tile');
      const target = worlds.find(o => o.id === ex.to);
      if (!target) err(id, 'exit #' + i + ' leads to unknown world "' + ex.to + '"');
      else if (!Array.isArray(ex.spawn) || !WALKABLE_TILES.includes(((target.legend || {})[(target.map[ex.spawn[1]] || '')[ex.spawn[0]]]))) err(id, 'exit #' + i + ': spawn is not walkable in "' + ex.to + '"');
    });

    validateElements(w, id, tileAt, free);
  });
}

module.exports = { ROOT, LANGS, DIMENSIONS, VISUALS, LABS, PIECES, load, validate, glossaryForPage };
