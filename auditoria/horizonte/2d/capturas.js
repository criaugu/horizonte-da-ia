// Captures for comparing the 16-bit prototype (src/game/js/60h-snes.js) with the pixel art of today.
// Opens dist/index.html in headless Chrome (same DevTools-protocol approach as scripts/a11y-check.js), plays the
// welcome and the profile, then saves, with the "flatArt" preference off and on:
//   vila-*.png / dados-*.png             the screen as the person sees it (reduced motion, so it is stable)
//   *-completo-*.png                     the same with the character finished (all 10 pieces)
//   panorama-*.png                       the whole level in one wide picture
//   folha-objetos.png                    every object of the prototype, pixel art above and 16 bits below, on the world's sky and ground
//   folha-personagens-16bits.png / -pixel.png every character in every stage, direction and walking frame
//   *-zoom-16bits.png                    a piece of the screen enlarged 3x, to look at the pixels
// usage: npm run build && node auditoria/horizonte/2d/capturas.js   (CHROME=<path> to override)
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const out = path.join(__dirname, 'capturas');
fs.mkdirSync(out, { recursive: true });
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9800 + Math.floor(Math.random() * 150);
const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=' + port, '--user-data-dir=' + path.join(os.tmpdir(), 'hz-2d-chrome-profile'),
  '--no-first-run', '--allow-file-access-from-files', '--window-size=1366,850', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = 'file:///' + path.join(ROOT, 'dist', 'index.html').replace(/\\/g, '/');

(async () => {
  let list;
  for (let i = 0; i < 150; i++) { try { list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json(); if (list.length) break; } catch (e) { } await sleep(200); }
  const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pend = {}; const logs = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; return; }
    if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception || {}).description);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('error: ' + m.params.args.map(a => a.value || a.description).join(' '));
  };
  const send = (method, params) => new Promise((r, reject) => { const i = ++id; const tm = setTimeout(() => reject(new Error('sem resposta: ' + method)), 30000); pend[i] = m => { clearTimeout(tm); r(m); }; ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  const js = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result && r.result.exceptionDetails) throw new Error(expr.slice(0, 80) + ': ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result && r.result.result ? r.result.result.value : undefined; };
  const shot = async (name, clip) => { const r = await send('Page.captureScreenshot', Object.assign({ format: 'png' }, clip ? { clip: Object.assign({ scale: 1 }, clip), captureBeyondViewport: !clip.scale } : {})); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(r.result.data, 'base64')); console.log('  ' + name + '.png'); };
  const viewport = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const closeStory = async () => { for (let i = 0; i < 6 && await js("document.getElementById('hg-story').open"); i++) { await js("document.getElementById('hg-story-next').click()"); await sleep(200); } };

  await send('Runtime.enable'); await send('Page.enable');
  await viewport(1366, 850);
  await send('Page.navigate', { url: URL0 });
  await sleep(1800);
  if (await js("document.documentElement.getAttribute('data-hz-booted')") !== 'ok') throw new Error('o jogo não iniciou');
  await js("HZ.setPref('reduceMotion', true)");
  // welcome, opening, profile (character 4: the bun), "first steps"
  await js("document.getElementById('hg-welcome-start').click()"); await sleep(300);
  const scenes = await js("HZ.tData('hgIntroScenes').length");
  for (let i = 0; i <= scenes; i++) { await js("document.getElementById('hg-intro-next').click()"); await sleep(150); }
  await js("document.getElementById('hg-name').value='Ana'; document.getElementById('hg-step-next').click()"); await sleep(150);
  await js("document.querySelector('input[name=hg-age][value=\"18\"]').click(); document.getElementById('hg-step-next').click()"); await sleep(150);
  await js("document.querySelector('input[name=hg-level][value=start]').click(); document.getElementById('hg-step-next').click()"); await sleep(150);
  await js("document.querySelector('input[name=hg-char][value=\"4\"]').click(); document.getElementById('hg-step-next').click()"); await sleep(150);
  await js("document.getElementById('hg-step-start').click()"); await sleep(800);
  await closeStory();
  if (await js("HZ.game.state().world") !== 'vila') throw new Error('não chegou à vila');

  const both = async (name, before) => {
    for (const [flat, tag] of [[false, 'pixel'], [true, '16bits']]) {
      await js("HZ.setPref('flatArt', " + flat + "); HZ.engine.invalidate()");
      if (before) await js(before);
      await sleep(400);
      await shot(name + '-' + tag);
    }
  };
  console.log('vila');
  await both('vila');
  await both('vila-completo', 'HZ.engine.setPieces(10)');
  await js("HZ.setPref('flatArt', true); HZ.engine.invalidate()"); await sleep(400);
  await shot('vila-zoom-16bits', { x: 0, y: 330, width: 460, height: 300, scale: 3 });
  await viewport(3600, 600); await sleep(300);
  await both('panorama-vila');
  await viewport(1366, 850); await sleep(300);
  console.log('mundo 1');
  await js("HZ.game.enterWorld('dados')"); await sleep(500); await closeStory();
  await both('dados', 'HZ.engine.setPieces(0)');
  await both('dados-completo', 'HZ.engine.setPieces(10)');
  await js("HZ.setPref('flatArt', true); HZ.engine.invalidate()"); await sleep(400);
  await shot('dados-zoom-16bits', { x: 120, y: 400, width: 460, height: 280, scale: 3 });
  await viewport(3000, 600); await sleep(300);
  await both('panorama-dados');
  await viewport(1366, 850); await sleep(300);

  // every other world, in 16 bits, with the character finished
  for (const id of ['tokens', 'significados', 'atencao', 'neuronios', 'treino', 'pos-treino', 'uso', 'confianca', 'agentes', 'feira']) {
    console.log(id);
    await js("HZ.game.enterWorld('" + id + "')"); await sleep(500); await closeStory();
    await js("HZ.setPref('flatArt', true); HZ.engine.setPieces(10); HZ.engine.invalidate()"); await sleep(400);
    await shot('mundo-' + id + '-16bits');
  }

  // ---------- the sheets, drawn on a canvas of the page itself ----------
  console.log('folhas');
  const sheet = async (name, code) => {
    const size = JSON.parse(await js(`(function () {
      var old = document.getElementById('hz-2d-sheet'); if (old) old.remove();
      var c = document.createElement('canvas'); c.id = 'hz-2d-sheet';
      c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#0b1020';
      document.body.appendChild(c);
      var g = c.getContext('2d');
      ${code}
      return JSON.stringify({ w: c.width, h: c.height });
    })()`));
    await viewport(size.w, size.h); await sleep(300);
    await shot(name, { x: 0, y: 0, width: size.w, height: size.h });
  };
  const SCENE = `
    function cell(theme, x, y, w, h) {
      var sky = g.createLinearGradient(0, y, 0, y + h * 0.82);
      sky.addColorStop(0, theme.sky); sky.addColorStop(1, theme.skyLow);
      g.fillStyle = sky; g.fillRect(x, y, w, h * 0.82);
      g.fillStyle = theme.floor; g.fillRect(x, y + h * 0.82, w, h * 0.05);
      g.fillStyle = theme.floorAlt; g.fillRect(x, y + h * 0.87, w, h * 0.13);
    }
    function put(img, x, y, w, h) { g.imageSmoothingEnabled = false; g.drawImage(img, x, y, w, h); }
    function label(t, x, y) { g.fillStyle = '#f5e1a4'; g.font = '13px sans-serif'; g.fillText(t, x, y); }
    var VILA = WORLDS.filter(function (w) { return w.id === 'vila'; })[0].theme, DADOS = WORLDS.filter(function (w) { return w.id === 'dados'; })[0].theme;`;
  await sheet('folha-objetos', SCENE + `
    var list = [['sign', null, VILA], ['portal', 'open', VILA], ['portal', 'locked', VILA], ['portal', 'building', VILA], ['portal', null, VILA], ['horizon', null, VILA],
      ['door', null, DADOS], ['scroll', null, DADOS], ['sieve', null, DADOS], ['megaphone', null, DADOS], ['blurred-photo', null, DADOS], ['exam', null, DADOS], ['bot', null, DADOS], ['media', null, DADOS]];
    var S = 112, H = Math.round(S / 0.8), PAD = 14, top = 30;
    c.width = PAD + list.length * (S + PAD); c.height = top + 2 * (H + 40) + 260;
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, c.width, c.height);
    list.forEach(function (o, i) {
      var x = PAD + i * (S + PAD);
      label(o[0] + (o[1] ? ' ' + o[1] : ''), x, 20);
      [[HZ.pixel, 'pixel'], [HZ.snes, '16 bits']].forEach(function (a, r) {
        var y = top + r * (H + 40);
        cell(o[2], x, y, S, H);
        var img = a[0].object(o[0], o[1]);
        put(img, x, y + H * 0.82 - S, S, S * (img.tall ? 2 : 1));
        label(a[1] + (r && !HZ.snes.has(o[0]) ? ' (sem desenho 16 bits)' : ''), x, y + H + 16);
      });
    });
    // the same objects at the size they have in the game (64 px), 16 bits, one row on the village sky and one on world 1
    var y2 = top + 2 * (H + 40) + 20, n = 64;
    label('no tamanho do jogo (64 px):', PAD, y2 - 4);
    [VILA, DADOS].forEach(function (th, r) {
      var y = y2 + 8 + r * (n + 40);
      cell(th, PAD, y, list.length * (n + 20), n + 20);
      list.forEach(function (o, i) { put(HZ.snes.object(o[0], o[1]), PAD + 10 + i * (n + 20), y + (n + 20) * 0.82 - n, n, n); });
    });`);
  for (const [tag, A] of [['16bits', 'HZ.snes'], ['pixel', 'HZ.pixel']]) {
    await sheet('folha-personagens-' + tag, SCENE + `
      var A = ${A}, S = 72, PAD = 8, left = 70, top = 40;
      var cols = [];
      for (var st = 0; st <= 10; st++) cols.push(['right', 0, st, 'est. ' + st]);
      cols.push(['right', 1, 10, 'passo']); cols.push(['left', 0, 10, 'left']); cols.push(['left', 1, 10, 'left passo']);
      cols.push(['down', 0, 10, 'down']); cols.push(['down', 1, 10, 'down passo']); cols.push(['up', 0, 10, 'up']); cols.push(['up', 1, 10, 'up passo']);
      cols.push(['down', 0, 5, 'down 5']); cols.push(['down', 0, 3, 'down 3']); cols.push(['down', 0, 1, 'down 1']);
      c.width = left + cols.length * (S + PAD); c.height = top + 8 * (S + PAD) + 10;
      g.fillStyle = '#0b1020'; g.fillRect(0, 0, c.width, c.height);
      cols.forEach(function (col, j) { label(col[3], left + j * (S + PAD), 24); });
      for (var i = 0; i < 8; i++) {
        label('#' + i, 10, top + i * (S + PAD) + S / 2);
        cols.forEach(function (col, j) {
          var x = left + j * (S + PAD), y = top + i * (S + PAD);
          cell(j % 2 ? DADOS : VILA, x, y, S, S);
          put(A.character(i, col[0], col[1], col[2]), x + 4, y + S * 0.82 - (S - 8), S - 8, S - 8);
        });
      }`);
  }
  // a close look: the finished characters at 160 px (right, step, front, back), 16 bits next to pixel art
  await sheet('folha-personagens-zoom', SCENE + `
    var S = 160, PAD = 10, top = 30, views = [['right', 0], ['right', 1], ['down', 0], ['up', 0]];
    c.width = PAD + 8 * (S + PAD); c.height = top + 2 * views.length * (S + PAD);
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, c.width, c.height);
    for (var i = 0; i < 8; i++) views.forEach(function (v, r) {
      [HZ.snes, HZ.pixel].forEach(function (A, k) {
        var x = PAD + i * (S + PAD), y = top + (r * 2 + k) * (S + PAD);
        cell(DADOS, x, y, S, S);
        put(A.character(i, v[0], v[1], 10), x + 8, y + S * 0.82 - (S - 16), S - 16, S - 16);
        if (i === 0) label((k ? 'pixel ' : '16 bits ') + v[0] + (v[1] ? ' passo' : ''), x + 4, y + 14);
      });
    });`);
  console.log('erros na página:', logs.length ? logs.join('\n') : 'nenhum', '| HZ.errors:', await js('HZ.errors.length'));
  ws.close(); chrome.kill();
  process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
