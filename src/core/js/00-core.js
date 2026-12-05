/* O Horizonte da IA — core: namespace, data access, preferences, UI text lookup, event bus.
   Nothing here touches the DOM at load time, so scripts/smoke-test.js can run it in a Node vm.
   Content text (scenes, stops, items) comes only from the injected JSON (EXPERIENCE, STOPS,
   ITEMS_META, AUX_ITEMS_META, I18N_RESOURCES, SCALES); interface text only from data/ui/*.json. */
var HZ = window.HZ = window.HZ || {};

HZ.LANGS = ['pt', 'en'];
HZ.LEVELS = ['essential', 'deep'];
HZ.READ_STYLES = ['simple', 'standard', 'technical'];
HZ.DIMENSIONS = ['model', 'lifecycle', 'system'];

// ---------- data ----------
HZ.initData = function (src) {
  var exp = src.experience || {};
  HZ.data = {
    experience: exp,
    scenes: Array.isArray(exp.scenes) ? exp.scenes : [],
    dimensions: Array.isArray(exp.dimensions) ? exp.dimensions : [],
    stops: Array.isArray(src.stops) ? src.stops : [],
    scales: Array.isArray(src.scales) ? src.scales : [],
    layers: Array.isArray(src.layers) ? src.layers : [],
    items: Array.isArray(src.items) ? src.items : [],
    aux: Array.isArray(src.aux) ? src.aux : [],
    i18n: src.i18n || {}
  };
  var d = HZ.data;
  d.sceneById = {}; d.stopById = {}; d.itemScene = {};
  d.scenes.forEach(function (sc, i) {
    d.sceneById[sc.id] = sc;
    sc._index = i;
    (sc.itemIds || []).forEach(function (iid) { if (!d.itemScene[iid]) d.itemScene[iid] = sc.id; });
  });
  d.stops.forEach(function (st) { d.stopById[st.id] = st; });
  return d;
};

HZ.stop = function (id) { return HZ.data.stopById[id] || null; };

// ---------- text ----------
// sound starts off (WCAG 1.4.2): nothing plays until the visitor turns it on with a gesture.
// arrowKeys can be switched off by people whose assistive tech also uses the arrows (WCAG 2.1.4).
HZ.prefs = {
  lang: 'pt', level: 'essential', reduceMotion: false, largeText: false, paused: false,
  sound: false, soundAmbient: true, soundEffects: true, soundVolume: 0.6, arrowKeys: true, voice: false,
  voiceRate: 1, voiceName: '', flatArt: true,
  readStyle: 'standard' // how the text reads: 'simple' (short sentences, everyday examples), 'standard', 'technical'
};

HZ.ui = function (lang) {
  var r = HZ.data && HZ.data.i18n[lang || HZ.prefs.lang];
  return (r && r.translation && r.translation.ui) || {};
};
var hzMissing = {};
// interface string from data/ui/<lang>.json, with {{name}} interpolation
HZ.t = function (key, vars) {
  var v = HZ.ui()[key];
  if (v === undefined) v = HZ.ui('pt')[key];
  if (typeof v !== 'string') {
    if (!hzMissing[key]) { hzMissing[key] = true; if (window.console) console.warn('[hz] missing UI string: ' + key); }
    return key;
  }
  if (vars) v = v.replace(/\{\{(\w+)\}\}/g, function (m, k) { return vars[k] !== undefined ? String(vars[k]) : m; });
  return v;
};
// structured UI data (e.g. demo vocabularies), same lookup rules
HZ.tData = function (key) {
  var v = HZ.ui()[key];
  return v !== undefined ? v : HZ.ui('pt')[key];
};
// bilingual JSON object -> current language block (scene.pt / stop.en ...). In the Simple reading style, the
// fields written in plain language (obj.simple.<lang>, data/simple/) replace the standard ones; what has no
// simple version stays as it is, so nothing breaks while a text is still missing. Never falls back across languages.
HZ.tx = function (obj) {
  if (!obj) return {};
  var base = obj[HZ.prefs.lang] || obj.pt || {};
  if (HZ.prefs.readStyle === 'simple' && obj.simple && obj.simple[HZ.prefs.lang]) return Object.assign({}, base, obj.simple[HZ.prefs.lang]);
  return base;
};

// ---------- tiny event bus ----------
var hzHandlers = {};
HZ.on = function (evt, fn) { (hzHandlers[evt] = hzHandlers[evt] || []).push(fn); };
HZ.off = function (evt, fn) { hzHandlers[evt] = (hzHandlers[evt] || []).filter(function (f) { return f !== fn; }); };
HZ.emit = function (evt, payload) {
  (hzHandlers[evt] || []).slice().forEach(function (fn) {
    try { fn(payload); } catch (e) { HZ.reportError(e); }
  });
};

// errors are kept so the smoke test / headless check can read them back
HZ.errors = [];
HZ.reportError = function (e) {
  HZ.errors.push(String(e && e.stack || e));
  if (window.console) console.error(e);
};

// ---------- storage (always guarded: private windows and file:// can refuse it) ----------
HZ.store = {
  get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
  set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
};
HZ.KEYS = {
  lang: 'corpo-ia-lang', level: 'hz-level', reduceMotion: 'hz-reduce-motion', largeText: 'hz-large-text', lastRoute: 'hz-last-route',
  sound: 'hz-sound', soundAmbient: 'hz-sound-ambient', soundEffects: 'hz-sound-effects', soundVolume: 'hz-sound-volume', arrowKeys: 'hz-arrow-keys',
  voiceRate: 'hz-voice-rate', voiceName: 'hz-voice-name', flatArt: 'hz-flat-art', readStyle: 'hz-read-style'
};
// on/off preferences stored as '1' / '0'
HZ.FLAG_PREFS = ['reduceMotion', 'largeText', 'sound', 'soundAmbient', 'soundEffects', 'arrowKeys', 'flatArt'];

HZ.loadPrefs = function (systemReduced) {
  var p = HZ.prefs;
  var lang = HZ.store.get(HZ.KEYS.lang);
  if (HZ.LANGS.indexOf(lang) !== -1) p.lang = lang;
  else if (window.navigator && /^en/i.test(window.navigator.language || '')) p.lang = 'en';
  var style = HZ.store.get(HZ.KEYS.readStyle);
  if (HZ.READ_STYLES.indexOf(style) !== -1) p.readStyle = style;
  var level = HZ.store.get(HZ.KEYS.level);
  if (HZ.LEVELS.indexOf(level) !== -1) p.level = level;
  var rm = HZ.store.get(HZ.KEYS.reduceMotion);
  p.reduceMotion = rm === null ? !!systemReduced : rm === '1';
  p.largeText = HZ.store.get(HZ.KEYS.largeText) === '1';
  ['soundAmbient', 'soundEffects', 'arrowKeys', 'flatArt'].forEach(function (k) {
    var v = HZ.store.get(HZ.KEYS[k]);
    if (v !== null) p[k] = v === '1';
  });
  var vol = parseFloat(HZ.store.get(HZ.KEYS.soundVolume));
  if (isFinite(vol)) p.soundVolume = HZ.clamp(vol, 0, 1);
  var rate = parseFloat(HZ.store.get(HZ.KEYS.voiceRate));
  if (isFinite(rate)) p.voiceRate = HZ.clamp(rate, 0.5, 2.5);
  p.voiceName = HZ.store.get(HZ.KEYS.voiceName) || '';
  // sound itself is never restored on: browsers only allow audio after a gesture on this visit,
  // and a page that starts making noise by surprise fails WCAG 1.4.2
  p.sound = false;
  p.voice = false; // same for the narration voice
  return p;
};
HZ.setPref = function (name, value) {
  if (HZ.prefs[name] === value) return;
  HZ.prefs[name] = value;
  if (name === 'lang' || name === 'level' || name === 'readStyle' || name === 'soundVolume' || name === 'voiceRate' || name === 'voiceName') HZ.store.set(HZ.KEYS[name], String(value));
  if (HZ.FLAG_PREFS.indexOf(name) !== -1) HZ.store.set(HZ.KEYS[name], value ? '1' : '0');
  HZ.emit('pref', { name: name, value: value });
};

// motion allowed right now (preference + pause)
HZ.motionOn = function () { return !HZ.prefs.reduceMotion && !HZ.prefs.paused; };

// ---------- misc ----------
HZ.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
