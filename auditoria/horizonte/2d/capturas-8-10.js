// Sheet of the 16-bit drawings of worlds 8, 9, 10 and the fair (src/game/js/60i-snes-8-10.js), pixel art above and
// 16 bits below, on each world's sky and ground, plus a row at the size they have in the game (64 px).
// Same DevTools-protocol approach as capturas.js; calls HZ.pixel.object / HZ.snes.object directly.
// usage: npm run build && node auditoria/horizonte/2d/capturas-8-10.js   (CHROME=<path> to override)
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const out = path.join(__dirname, 'capturas');
fs.mkdirSync(out, { recursive: true });
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9950 + Math.floor(Math.random() * 40);
const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=' + port, '--user-data-dir=' + path.join(os.tmpdir(), 'hz-2d-chrome-profile-810'),
  '--no-first-run', '--allow-file-access-from-files', '--window-size=1366,850', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = 'file:///' + path.join(ROOT, 'dist', 'index.html').replace(/\\/g, '/');
const ONLY = process.argv.slice(2);  // names given: only those, enlarged, into folha-8-10-zoom.png
let GROUPS = [
  ['uso', ['ice-gear', 'pinned-note', 'full-desk', 'paper-stack', 'token-belt', 'prize-wheel', 'wheel-scissors', 'refill-cup']],
  ['confianca', ['w9-bubble', 'w9-clipboard', 'w9-gauge', 'w9-guard-gate', 'w9-disguise', 'w9-envelope', 'w9-helmet']],
  ['agentes', ['w10-bookshelf', 'w10-notebook', 'w10-toolbox', 'w10-kid-phone', 'w10-socket', 'w10-loop', 'w10-trail']],
  ['feira', ['fair-rules', 'fair-melon', 'fair-baskets', 'fair-grid', 'fair-easel', 'fair-question']]
];

if (ONLY.length) GROUPS = [[GROUPS.find(g => g[1].includes(ONLY[0]))[0], ONLY]];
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
  const js = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result && r.result.exceptionDetails) throw new Error(expr.slice(0, 80) + ': ' + JSON.stringify(r.result.exceptionDetails).slice(0, 600)); return r.result && r.result.result ? r.result.result.value : undefined; };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: URL0 });
  await sleep(1800);
  if (await js("document.documentElement.getAttribute('data-hz-booted')") !== 'ok') throw new Error('o jogo não iniciou');
  const size = JSON.parse(await js(`(function () {
    var GROUPS = ${JSON.stringify(GROUPS)};
    var c = document.createElement('canvas'); c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999';
    document.body.appendChild(c);
    var g = c.getContext('2d');
    function theme(id) { return WORLDS.filter(function (w) { return w.id === id; })[0].theme; }
    function cell(th, x, y, w, h) {
      var sky = g.createLinearGradient(0, y, 0, y + h * 0.82);
      sky.addColorStop(0, th.sky); sky.addColorStop(1, th.skyLow);
      g.fillStyle = sky; g.fillRect(x, y, w, h * 0.82);
      g.fillStyle = th.floor; g.fillRect(x, y + h * 0.82, w, h * 0.05);
      g.fillStyle = th.floorAlt; g.fillRect(x, y + h * 0.87, w, h * 0.13);
    }
    function put(img, x, y, w, h) { g.imageSmoothingEnabled = false; g.drawImage(img, x, y, w, h); }
    function label(t, x, y) { g.fillStyle = '#f5e1a4'; g.font = '13px sans-serif'; g.fillText(t, x, y); }
    var S = ${ONLY.length ? 256 : 128}, H = Math.round(S / 0.8), PAD = 14, n = 64, rowH = 20 + 2 * (H + 24) + n + 40;
    c.width = PAD + Math.max.apply(null, GROUPS.map(function (g) { return g[1].length; })) * (S + PAD); c.height = GROUPS.length * rowH + 10;
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, c.width, c.height);
    GROUPS.forEach(function (gr, k) {
      var th = theme(gr[0]), y0 = k * rowH;
      gr[1].forEach(function (name, i) {
        var x = PAD + i * (S + PAD);
        label(name, x, y0 + 16);
        [HZ.pixel, HZ.snes].forEach(function (A, r) {
          var y = y0 + 22 + r * (H + 24);
          cell(th, x, y, S, H);
          var img = A.object(name);
          put(img, x, y + H * 0.82 - S, S, S * (img.tall ? 2 : 1));
          label(r ? (HZ.snes.has(name) ? '16 bits' : '16 bits (falta)') : 'pixel', x, y + H + 15);
        });
        var yy = y0 + 22 + 2 * (H + 24);
        cell(th, x, yy, S, n + 16);
        put(HZ.snes.object(name), x + (S - n) / 2, yy + (n + 16) * 0.82 - n, n, n);
      });
    });
    return JSON.stringify({ w: c.width, h: c.height });
  })()`));
  await send('Emulation.setDeviceMetricsOverride', { width: size.w, height: size.h, deviceScaleFactor: 1, mobile: false });
  await sleep(400);
  const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: size.w, height: size.h, scale: 1 } });
  fs.writeFileSync(path.join(out, ONLY.length ? 'folha-8-10-zoom.png' : 'folha-8-10.png'), Buffer.from(r.result.data, 'base64'));
  console.log('  ' + (ONLY.length ? 'folha-8-10-zoom.png' : 'folha-8-10.png'), size.w + 'x' + size.h);
  console.log('erros na página:', logs.length ? logs.join('\n') : 'nenhum', '| HZ.errors:', await js('HZ.errors.length'));
  ws.close(); chrome.kill();
  process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
