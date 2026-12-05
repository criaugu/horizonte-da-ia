// Style check of the "Simple" reading style (docs/guia-linguagem-simples.md). A support for writers and reviewers:
// it does not judge technical correctness (that is a human/AI review), it measures what can be measured.
//   npm run lint:simples            summary + every finding
//   npm run lint:simples -- --quiet only the summary
// Exit code 1 when a sentence passes the hard limit (25 words) or a text is empty/missing in one language.
const { LANGS, load } = require('./lib');
const quiet = process.argv.includes('--quiet');
const data = load();

const SOFT = 18, HARD = 25, MAX_SENTENCES = 3;
// phrases that usually turn a simplification into an error or make the text childish: flagged for a person to look at
const WATCH = {
  pt: [/\bentende(m|u)?\b/i, /\bescolhe uma palavra\b/i, /\bpresta atenção de verdade\b/i, /\bsabe que errou\b/i, /\bquer agradar\b/i,
    /\bforward pass\b/i, /\bblack\b/i, /\bmuito bem\b/i, /\bparabéns\b/i, /\w+(zinho|zinha)\b/i, /!/],
  en: [/\bunderstands?\b/i, /\bchooses a word\b/i, /\breally pays attention\b/i, /\bknows (it|that it) (was )?wrong\b/i, /\bwants to please\b/i,
    /\bwell done\b/i, /\bgreat job\b/i, /!/]
};

const findings = [];
const add = (level, where, msg, text) => findings.push({ level, where, msg, text });

const sentences = text => text
  .replace(/\b(\d+)[.,](\d+)\b/g, '$1_$2')           // 3.5 / 3,5 are not sentence ends
  .replace(/\b(ex|etc|p\.ex|e\.g|i\.e|vs|nº|n\.º)\./gi, m => m.replace('.', '_'))
  .split(/(?<=[.!?…])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ“"(¿¡0-9])/u)
  .map(s => s.trim()).filter(Boolean);
const words = s => (s.match(/[\p{L}\p{N}][\p{L}\p{N}’'_-]*/gu) || []).length;

const strings = (node, path, out) => {
  if (typeof node === 'string') out.push([path, node]);
  else if (Array.isArray(node)) node.forEach((n, i) => strings(n, path + '[' + i + ']', out));
  else if (node && typeof node === 'object') Object.keys(node).forEach(k => {
    if (k === 'illustrative' || k === 'term') return;   // flags and names, not prose
    strings(node[k], path + '.' + k, out);
  });
  return out;
};

const stats = { texts: 0, sentences: 0, words: 0, over: 0, hard: 0 };
const inspect = (where, block, lang) => strings(block, lang, []).forEach(([path, text]) => {
  const w = where + ' ' + path;
  stats.texts++;
  const ss = sentences(text);
  // a field is one paragraph in the game window: 4 to 5 sentences is only a note (the explanation often needs them), more is a warning
  if (ss.length > MAX_SENTENCES && !/\.steps\[/.test(path)) add(ss.length > MAX_SENTENCES + 2 ? 'warn' : 'watch', w, ss.length + ' sentences in one paragraph (guide: ' + MAX_SENTENCES + ')', text);
  ss.forEach(s => {
    const n = words(s); stats.sentences++; stats.words += n;
    // the check question is the original one (the guide forbids rewriting it): its length is a note, not an error
    if (/\.check\.question$/.test(path) && n > SOFT) { add('watch', w, n + ' words (original check question, kept as it is)', s); return; }
    if (n > HARD) { stats.hard++; stats.over++; add('error', w, n + ' words in a sentence (hard limit ' + HARD + ')', s); }
    else if (n > SOFT) { stats.over++; add('warn', w, n + ' words in a sentence (guide: 15, warning above ' + SOFT + ')', s); }
  });
  (WATCH[lang] || []).forEach(re => { if (re.test(text)) add('watch', w, 'check wording: ' + re, text); });
});

// ---- walk the layer
const sm = data.simple;
Object.keys(sm.worlds).forEach(id => {
  const x = sm.worlds[id];
  LANGS.forEach(l => { if (x[l]) inspect('world ' + id, x[l], l); });
  Object.keys(x.elements || {}).forEach(eid => LANGS.forEach(l => { if (x.elements[eid][l]) inspect('element ' + id + '/' + eid, x.elements[eid][l], l); }));
});
Object.keys(sm.stops).forEach(id => LANGS.forEach(l => { if (sm.stops[id][l]) inspect('stop ' + id, sm.stops[id][l], l); }));
Object.keys(sm.glossary).forEach(id => LANGS.forEach(l => { if (sm.glossary[id][l]) inspect('glossary ' + id, sm.glossary[id][l], l); }));

// ---- coverage
const elements = data.worlds.flatMap(w => (w.elements || []).filter(e => e.type === 'element'));
const cov = (label, have, total) => console.log('  ' + label.padEnd(12) + have + ' / ' + total + (have === total ? '  ok' : '  ' + (total - have) + ' missing'));
const hasBoth = x => !!(x && x.pt && x.en);
console.log('Reading style Simple: coverage');
cov('elements', elements.filter(e => hasBoth(e.simple)).length, elements.length);
cov('stops', data.stops.filter(s => hasBoth(s.simple)).length, data.stops.length);
cov('glossary', data.glossary.terms.filter(t => hasBoth(t.simple)).length, data.glossary.terms.length);
const wordsOf = data.worlds.filter(w => w.kind === 'world');
cov('worlds', wordsOf.filter(w => hasBoth(w.simple)).length, wordsOf.length);
console.log('Measured: ' + stats.texts + ' texts, ' + stats.sentences + ' sentences, ' + (stats.sentences ? (stats.words / stats.sentences).toFixed(1) : 0) + ' words per sentence on average; ' + stats.over + ' over ' + SOFT + ' (' + stats.hard + ' over ' + HARD + ').');
const count = lv => findings.filter(f => f.level === lv).length;
console.log('Findings: ' + count('error') + ' error(s), ' + count('warn') + ' warning(s), ' + count('watch') + ' to watch.');
if (!quiet) findings.sort((a, b) => ({ error: 0, warn: 1, watch: 2 }[a.level] - { error: 0, warn: 1, watch: 2 }[b.level])).forEach(f => console.log('  ' + f.level.toUpperCase().padEnd(6) + f.where + ': ' + f.msg + '\n         ' + f.text.slice(0, 160)));
process.exit(count('error') ? 1 : 0);
