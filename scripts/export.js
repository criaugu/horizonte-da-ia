// Spreadsheet of every entry (verbete), including the anatomy side that the game no longer shows.
// It is written to the drawer (gaveta/corpo-da-ia/analogias.csv): available to the team in the
// repository, never published with the page.
const fs = require('fs');
const path = require('path');
const { ROOT, LANGS, load } = require('./lib');

const data = load();
const esc = v => {
  const s = v === null || v === undefined ? '' : String(v).replace(/\r?\n/g, ' ');
  return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const cols = [
  ['id', i => i.id], ['ordem', i => i.order],
  ['camada', i => (data.layers.find(l => l.id === i.layer) || {}).pt],
  ['escala_biologica', i => (data.scales.find(s => s.id === i.scale) || {}).pt || ''],
  ['dominio', i => i.domain], ['ancora', i => i.anchor.type], ['parte_do_corpo', i => i.anchor.part || ''],
  ['validade', i => i.validity], ['papel', i => i.role], ['inspiracao_historica', i => i.historical ? 'sim' : ''], ['status', i => i.status]
];
LANGS.forEach(l => {
  cols.push(['anatomia_' + l, i => i[l].anatomy.name], ['anatomia_apelido_' + l, i => i[l].anatomy.aka || ''], ['anatomia_descricao_' + l, i => i[l].anatomy.desc]);
  ['simple', 'advanced'].forEach(level => {
    const tag = level === 'simple' ? 'simples' : 'avancado';
    cols.push(
      ['ia_' + tag + '_nome_' + l, i => i[l].ai[level].name], ['ia_' + tag + '_definicao_' + l, i => i[l].ai[level].def],
      ['ia_' + tag + '_porque_' + l, i => i[l].ai[level].why], ['ia_' + tag + '_limite_' + l, i => i[l].ai[level].gap]
    );
  });
});
cols.push(['fontes', i => i.sources.map(s => (s.side ? s.side + ': ' : '') + s.url).join(' | ')]);
const rows = [cols.map(c => c[0]).join(',')].concat(data.items.map(i => cols.map(c => esc(c[1](i))).join(',')));
const out = path.join(ROOT, 'gaveta', 'corpo-da-ia', 'analogias.csv');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, '﻿' + rows.join('\r\n') + '\r\n');
console.log(path.relative(ROOT, out) + '  ' + data.items.length + ' linhas, ' + cols.length + ' colunas');
