// Sheet of the 16-bit drawings of worlds 5, 6 and 7 (src/game/js/60i-snes-5-7.js) next to their pixel art.
// Opens dist/index.html in headless Chrome and calls HZ.pixel.object / HZ.snes.object directly; no play needed.
// Saves auditoria/horizonte/2d/capturas/folha-5-7.png: per world, pixel art above and 16 bits below, on the world's
// sky and ground, plus a row at the size of the game (64 px).
// usage: npm run build && node auditoria/horizonte/2d/capturas-5-7.js   (CHROME=<path> to override)
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const out = path.join(__dirname, 'capturas');
fs.mkdirSync(out, { recursive: true });
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9600 + Math.floor(Math.random() * 150);
const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=' + port, '--user-data-dir=' + path.join(os.tmpdir(), 'hz-2d-57-chrome-profile'),
  '--no-first-run', '--allow-file-access-from-files', '--window-size=1366,850', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = 'file:///' + path.join(ROOT, 'dist', 'index.html').split(path.sep).join('/');
const SETS = [
  ['neuronios', ['w5-knob', 'w5-neuron', 'w5-relu', 'w5-workbench', 'w5-funnel', 'w5-router']],
  ['treino', ['w6-book', 'w6-scoreboard', 'w6-gauge', 'w6-backprop', 'w6-valve', 'w6-quiz', 'w6-album']],
  ['pos-treino', ['instruction-card', 'script-page', 'ab-plaques', 'judge-bot', 'rule-scroll', 'long-sheet', 'lens-pair']]
];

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
  };
  const send = (method, params) => new Promise((r, reject) => { const i = ++id; const tm = setTimeout(() => reject(new Error('sem resposta: ' + method)), 30000); pend[i] = m => { clearTimeout(tm); r(m); }; ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  const js = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true }); if (r.result && r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600)); return r.result && r.result.result ? r.result.result.value : undefined; };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: URL0 });
  await sleep(1800);
  const size = JSON.parse(await js(`(function () {
    var SETS = ${JSON.stringify(SETS)};
    var c = document.createElement('canvas'); c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999';
    document.body.appendChild(c);
    var g = c.getContext('2d');
    function theme(id) { return WORLDS.filter(function (w) { return w.id === id; })[0].theme; }
    function cell(th, x, y, w, h) {
      var sky = g.createLinearGradient(0, y, 0, y + h * 0.82); sky.addColorStop(0, th.sky); sky.addColorStop(1, th.skyLow);
      g.fillStyle = sky; g.fillRect(x, y, w, h * 0.82);
      g.fillStyle = th.floor; g.fillRect(x, y + h * 0.82, w, h * 0.05); g.fillStyle = th.floorAlt; g.fillRect(x, y + h * 0.87, w, h * 0.13);
    }
    function put(img, x, y, w, h) { g.imageSmoothingEnabled = false; g.drawImage(img, x, y, w, h); }
    function label(t, x, y) { g.fillStyle = '#f5e1a4'; g.font = '13px sans-serif'; g.fillText(t, x, y); }
    var S = 160, H = Math.round(S / 0.8), PAD = 14, n = 64, block = 30 + 2 * (H + 24) + n + 50;
    c.width = PAD + 7 * (S + PAD); c.height = SETS.length * block + 10;
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, c.width, c.height);
    SETS.forEach(function (set, k) {
      var th = theme(set[0]), y0 = k * block;
      set[1].forEach(function (name, i) {
        var x = PAD + i * (S + PAD);
        label(set[0] + ': ' + name, x, y0 + 20);
        [HZ.pixel, HZ.snes].forEach(function (A, r) {
          var y = y0 + 30 + r * (H + 24); cell(th, x, y, S, H);
          put(A.object(name), x, y + H * 0.82 - S, S, S);
          label(r ? (HZ.snes.has(name) ? '16 bits' : '16 bits (sem desenho)') : 'pixel', x, y + H + 16);
        });
      });
      var y = y0 + 30 + 2 * (H + 24);
      cell(th, PAD, y, set[1].length * (n + 20), n + 20);
      set[1].forEach(function (name, i) { put(HZ.snes.object(name), PAD + 10 + i * (n + 20), y + (n + 20) * 0.82 - n, n, n); });
    });
    return JSON.stringify({ w: c.width, h: c.height });
  })()`));
  await send('Emulation.setDeviceMetricsOverride', { width: size.w, height: size.h, deviceScaleFactor: 1, mobile: false }); await sleep(300);
  const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: size.w, height: size.h, scale: 1 } });
  fs.writeFileSync(path.join(out, 'folha-5-7.png'), Buffer.from(r.result.data, 'base64'));
  console.log('folha-5-7.png', size, '| erros:', logs.length ? logs.join('\n') : 'nenhum', '| HZ.errors:', await js('HZ.errors && HZ.errors.length'));
  ws.close(); chrome.kill(); process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
