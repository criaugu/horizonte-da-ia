// Prints the original text and the Simple one side by side, for review.
//   node scripts/simples-diff.js world <id> [pt|en]     a world: its texts and its elements
//   node scripts/simples-diff.js stop <id> [pt|en]      a stop
//   node scripts/simples-diff.js glossary <part> [pt|en]   a glossary part (part-1 ...)
const fs = require('fs');
const path = require('path');
const { load, ROOT } = require('./lib');
const [kind, id, lang = 'pt'] = process.argv.slice(2);
const data = load();
const show = (label, orig, simple) => {
  console.log('--- ' + label);
  const j = v => typeof v === 'string' ? v : JSON.stringify(v, null, 1);
  console.log('  ORIGINAL: ' + j(orig));
  console.log('  SIMPLES : ' + j(simple));
};
const fields = (where, o, s) => Object.keys(s || {}).forEach(k => show(where + '.' + k, (o || {})[k], s[k]));
if (kind === 'world') {
  const w = data.worlds.find(x => x.id === id);
  if (!w || !w.simple) { console.log('no such world or no Simple layer'); process.exit(1); }
  fields('world ' + id, w[lang], w.simple[lang]);
  (w.elements || []).filter(e => e.simple).forEach(e => fields('element ' + e.id, e[lang], e.simple[lang]));
} else if (kind === 'stop') {
  const st = data.stops.find(x => x.id === id);
  if (!st || !st.simple) { console.log('no such stop or no Simple layer'); process.exit(1); }
  fields('stop ' + id, st[lang], st.simple[lang]);
} else if (kind === 'glossary') {
  const f = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'simple', 'glossary', id + '.json'), 'utf8'));
  Object.keys(f.terms).forEach(tid => { const t = data.glossary.terms.find(x => x.id === tid); show('term ' + tid + ' (' + ((t || {})[lang] || {}).term + ')', ((t || {})[lang] || {}).def, f.terms[tid][lang].def); });
} else { console.log('usage: node scripts/simples-diff.js world|stop|glossary <id> [pt|en]'); process.exit(1); }
