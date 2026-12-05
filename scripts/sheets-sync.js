// Pulls the content spreadsheet from Google Sheets and brings it into the data, with the same gates as always:
//   npm run planilha:sheets             download -> import -> validate -> tests (nothing is published)
//   npm run planilha:sheets -- --publicar   same, and if everything passes: commit, push and publish the site
// The spreadsheet id lives in planilha/sheets.json ({"id": "..."}). The sheet must be readable by link
// ("anyone with the link can view"): the game content is public anyway, and editing stays only with the author.
const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const CFG = path.join(ROOT, 'planilha', 'sheets.json');
const OUT = path.join(ROOT, 'planilha', 'do-sheets.xlsx');
const publish = process.argv.includes('--publicar');
// Hosting details (host, user, port, key, folder) live outside Git, in .publicar.local.json (model: .publicar.example.json).
const DESTINO = path.join(ROOT, '.publicar.local.json');
const destino = () => {
  if (!fs.existsSync(DESTINO)) throw new Error('falta .publicar.local.json: copie .publicar.example.json e preencha a parte "ssh" com os dados da hospedagem');
  return JSON.parse(fs.readFileSync(DESTINO, 'utf8'));
};
const run = (cmd) => { console.log('> ' + cmd); execSync(cmd, { cwd: ROOT, stdio: 'inherit' }); };

function get(url, dest, hops = 5) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && hops > 0) { res.resume(); return resolve(get(res.headers.location, dest, hops - 1)); }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode + ' (a planilha está compartilhada como "qualquer pessoa com o link pode ver"?)')); }
      const type = res.headers['content-type'] || '';
      if (!/spreadsheetml|octet-stream/.test(type)) { res.resume(); return reject(new Error('o Google não devolveu uma planilha (' + type + '): confira o compartilhamento por link')); }
      const f = fs.createWriteStream(dest);
      res.pipe(f); f.on('finish', () => f.close(resolve));
    }).on('error', reject);
  });
}

(async () => {
  if (!fs.existsSync(CFG)) { console.error('Falta planilha/sheets.json com {"id": "<id da planilha no Google Sheets>"}'); process.exit(1); }
  const { id } = JSON.parse(fs.readFileSync(CFG, 'utf8'));
  console.log('Baixando a planilha do Google Sheets...');
  await get('https://docs.google.com/spreadsheets/d/' + id + '/export?format=xlsx', OUT);
  run('python scripts/planilha.py importar "' + OUT + '"');
  const changed = execSync('git status --porcelain data', { cwd: ROOT }).toString().trim();
  if (!changed) { console.log('Nada mudou nos dados.'); return; }
  console.log('Mudou:\n' + changed);
  try { run('npm test'); } catch (e) {
    console.error('\nOs testes falharam: nada foi publicado. Corrija na planilha (veja as mensagens acima) e rode de novo, ou desfaça com: git checkout -- data');
    process.exit(1);
  }
  if (publish) destino();
  if (!publish) { console.log('\nTudo certo. Para publicar: npm run planilha:sheets -- --publicar'); return; }
  run('git add data && git commit -q -m "Conteúdo atualizado pela planilha do Google Sheets"');
  run('git push -q origin main');
  run('npm run build');
  const { ssh } = destino();
  const chave = ssh.chave.replace(/^~(?=[\/])/, require('os').homedir());
  run('scp -q -i "' + chave + '" -o IdentitiesOnly=yes -o BatchMode=yes -P ' + ssh.porta + ' dist/index.html ' + ssh.usuario + '@' + ssh.host + ':' + ssh.pasta);
  console.log('\nPublicado em https://thoai.augustobrasil.com/');
})().catch(e => { console.error('Erro:', e.message); process.exit(1); });
