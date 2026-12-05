// Builds the game into dist/index.html: one self-contained page that opens from disk, with no
// server, no CDN and no third-party request (no web fonts either). What goes in:
//   src/core/{css,js}  shared base: text lookup, labs, sound, accessibility
//   src/game/{css,js}  the game: pixel art, engine, interface; src/game/markup/*.html (the page, in parts)
//   data/worlds, data/stops (without the body "mirror"), data/ui
// The body-based content (atlas, anatomy texts, biology sources) stays in the repository as the
// "drawer" (gaveta/, data/items) and is NOT shipped to the page — see npm run export for the spreadsheet.
const fs = require('fs');
const path = require('path');
const { ROOT, LANGS, load, validate, glossaryForPage } = require('./lib');

const data = load();
const { errors, warnings } = validate(data);
if (errors.length) {
  errors.forEach(e => console.error('ERRO   ' + e));
  console.error('\nbuild interrompido: corrija os erros acima (npm run validate)');
  process.exit(1);
}

const DIST = path.join(ROOT, 'dist');
fs.mkdirSync(DIST, { recursive: true });

// ---------- data sent to the page ----------
const strip = o => { const c = JSON.parse(JSON.stringify(o)); delete c._file; return c; };
// stops travel without the body-mirror fields: the human-body comparison lives in the drawer
const stops = data.stops.map(s => {
  const c = strip(s);
  delete c.mirror;
  LANGS.forEach(l => { if (c[l]) delete c[l].mirror; });
  // so do the biology sources that backed it (sources[].drawer), and any evidence resting only on them
  const drawer = new Set((c.sources || []).filter(x => x.drawer).map(x => x.id));
  c.sources = (c.sources || []).filter(x => !drawer.has(x.id));
  c.evidence = (c.evidence || []).filter(ev => (ev.sources || []).some(id => !drawer.has(id)));
  c.evidence.forEach(ev => { ev.sources = ev.sources.filter(id => !drawer.has(id)); });
  return c;
});
// planning notes (logic, interaction, labPlan = a lab still to build) live in the data and the spreadsheet, not on the page
const worlds = data.worlds.map(w => { const c = strip(w); delete c.logic; (c.elements || []).forEach(e => { delete e.logic; delete e.interaction; delete e.labPlan; }); return c; });
const resources = {};
LANGS.forEach(l => {
  const ui = {};
  Object.entries(data.ui[l]).forEach(([k, v]) => { ui[k] = typeof v === 'string' ? v.replace(/\{\{count\}\}/g, String(data.items.length)) : v; });
  resources[l] = { translation: { ui } };
});

// ---------- code and styles ----------
// files in name order; a sub-folder (e.g. src/game/js/62-game/) is read in place, in its own name order, so a big
// module can be split into parts that load where the single file used to
const listSorted = (dir, ext) => fs.readdirSync(dir).sort().reduce((all, f) => {
  const full = path.join(dir, f);
  if (fs.statSync(full).isDirectory()) return all.concat(listSorted(full, ext));
  return f.endsWith(ext) ? all.concat(full) : all;
}, []);
const readSorted = (dir, ext) => listSorted(dir, ext)
  .map(f => '/* ---- ' + path.relative(ROOT, f).replace(/\\/g, '/') + ' ---- */\n' + fs.readFileSync(f, 'utf8'));
const SRC = path.join(ROOT, 'src');
const css = readSorted(path.join(SRC, 'core', 'css'), '.css').concat(readSorted(path.join(SRC, 'game', 'css'), '.css')).join('\n');
const js = readSorted(path.join(SRC, 'core', 'js'), '.js').concat(readSorted(path.join(SRC, 'game', 'js'), '.js')).join('\n;\n');
// the page is written in parts (one per screen or window), joined in name order
const markup = listSorted(path.join(SRC, 'game', 'markup'), '.html').map(f => fs.readFileSync(f, 'utf8')).join('');
// the page icon travels inside the page (no extra file, works offline): src/game/favicon.svg as a data URI
const favicon = 'data:image/svg+xml,' + encodeURIComponent(fs.readFileSync(path.join(SRC, 'game', 'favicon.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim());
if (/<\/script/i.test(js)) throw new Error('src/*/js must not contain a closing script tag');
if (/<\/style/i.test(css)) throw new Error('src/*/css must not contain a closing style tag');
// inline JSON inside <script>: "</script" (or "<!--") in a string would end/alter the block early
const jsonInline = v => JSON.stringify(v).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');

// public address (social cards need absolute URLs): the published site is a subdomain of the author's own site
const SITE_URL = 'https://thoai.augustobrasil.com/';
const SITE_DESC = 'Jogo de aventura em pixel art em que você é a IA: 10 mundos, 73 conceitos e 20 laboratórios sobre como a IA generativa funciona. Roda no navegador, em português e inglês, e nada é enviado.';

const page = '<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n'
  + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
  + '<title>O Horizonte da IA (THoAI)</title>\n'
  + '<meta name="description" content="' + SITE_DESC + '">\n'
  + '<link rel="canonical" href="' + SITE_URL + '">\n'
  + '<meta property="og:type" content="website">\n'
  + '<meta property="og:locale" content="pt_BR">\n'
  + '<meta property="og:site_name" content="O Horizonte da IA (THoAI)">\n'
  + '<meta property="og:title" content="O Horizonte da IA: você é a IA e se monta, mundo por mundo">\n'
  + '<meta property="og:description" content="' + SITE_DESC + '">\n'
  + '<meta property="og:url" content="' + SITE_URL + '">\n'
  + '<meta property="og:image" content="' + SITE_URL + 'og.png">\n'
  + '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
  + '<meta property="og:image:alt" content="Cartão de título do jogo O Horizonte da IA, em pixel art">\n'
  + '<meta name="twitter:card" content="summary_large_image">\n'
  + '<link rel="icon" type="image/svg+xml" href="' + favicon + '">\n'
  + '<style>\n' + css + '\n</style>\n</head>\n<body>\n'
  + markup + '\n'
  + '<script>\n'
  + 'window.WORLDS = ' + jsonInline(worlds) + ';\n'
  + 'window.STOPS = ' + jsonInline(stops) + ';\n'
  + 'window.GLOSSARY = ' + jsonInline(glossaryForPage(data)) + ';\n'
  + 'window.EXPERIENCE = {};\n'
  + 'window.I18N_RESOURCES = ' + jsonInline(resources) + ';\n'
  + '</script>\n'
  + '<script>\n' + js + '\n</script>\n'
  + '</body>\n</html>\n';
fs.writeFileSync(path.join(DIST, 'index.html'), page);

// files that go next to the page on the server (social image, robots.txt, .htaccess)
const PUB = path.join(ROOT, 'publicar');
if (fs.existsSync(PUB)) fs.readdirSync(PUB).forEach(f => fs.copyFileSync(path.join(PUB, f), path.join(DIST, f)));

// the old spreadsheet (with the anatomy side) no longer belongs in the published folder
const oldCsv = path.join(DIST, 'analogias.csv');
if (fs.existsSync(oldCsv)) fs.unlinkSync(oldCsv);

const built = worlds.filter(w => w.kind === 'world');
const elements = worlds.reduce((n, w) => n + (w.elements || []).filter(e => e.type === 'element').length, 0);
console.log('dist/index.html  ' + Math.round(page.length / 1024) + ' KB · ' + built.length + ' mundo(s) jogável(is) + vila · ' + elements + ' elementos');
console.log(warnings.length + ' aviso(s) editoriais pendentes (npm run validate)');
