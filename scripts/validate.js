const { load, validate } = require('./lib');

const verbose = process.argv.includes('--all');
const { errors, warnings } = validate(load());

errors.forEach(e => console.log('ERRO   ' + e));
if (verbose) warnings.forEach(w => console.log('AVISO  ' + w));
else {
  // group warnings by kind so the to-do list stays readable
  const kinds = {};
  warnings.forEach(w => { const k = w.split(': ').slice(1).join(': ').replace(/^(pt|en): /, '').replace(/ — .*$/, '').replace(/"[^"]*"/, '"…"'); kinds[k] = (kinds[k] || 0) + 1; });
  Object.entries(kinds).sort((a, b) => b[1] - a[1]).forEach(([k, n]) => console.log('AVISO  ' + String(n).padStart(3) + '× ' + k));
  if (warnings.length) console.log('(use --all para ver os avisos item por item)');
}
console.log('\n' + errors.length + ' erro(s), ' + warnings.length + ' aviso(s)');
process.exit(errors.length ? 1 : 0);
