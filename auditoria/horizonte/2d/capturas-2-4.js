// Comparison sheet for the 16-bit drawings of worlds 2, 3 and 4 (src/game/js/60i-snes-2-4.js):
// every object as pixel art (top row) and 16 bits (bottom row), on its world's sky and ground, then the same at game size.
// Saves capturas/folha-2-4.png. It only draws on a canvas of the page (no gameplay), so FLAT_WORLDS stays as it is.
// usage: npm run build && node auditoria/horizonte/2d/capturas-2-4.js   (CHROME=<path> to override)
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const out = path.join(__dirname, 'capturas');
fs.mkdirSync(out, { recursive: true });
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9950 + Math.floor(Math.random() * 40);
const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=' + port, '--user-data-dir=' + path.join(os.tmpdir(), 'hz-2d-24-chrome-profile'),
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
  const js = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result && r.result.exceptionDetails) throw new Error(expr.slice(0, 80) + ': ' + JSON.stringify(r.result.exceptionDetails).slice(0, 600)); return r.result && r.result.result ? r.result.result.value : undefined; };
  const viewport = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: URL0 });
  await sleep(1800);
  if (await js("document.documentElement.getAttribute('data-hz-booted')") !== 'ok') throw new Error('o jogo não iniciou');
  const size = JSON.parse(await js(`(function () {
    var c = document.createElement('canvas'); c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#0b1020';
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
    var groups = [['tokens', ['gate', 'piece', 'book', 'scale', 'crate', 'photo-grid']], ['significados', ['pin', 'constellation', 'bench', 'cube', 'cards']], ['atencao', ['lantern', 'jar', 'lanterns', 'mask', 'tower', 'beam']]];
    var S = 128, PAD = 14, H = Math.round(S * 2 / 0.82) + 4, ROW = 2 * (H + 34) + 40 + 64 * 2 + 30;
    var cols = 6, n0 = 64;
    c.width = PAD + cols * (S + PAD); c.height = groups.length * (ROW + 30) + 20;
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, c.width, c.height);
    groups.forEach(function (gr, gi) {
      var th = theme(gr[0]), y0 = 10 + gi * (ROW + 30);
      g.fillStyle = '#ffffff'; g.font = 'bold 16px sans-serif'; g.fillText('mundo ' + gr[0], PAD, y0 + 16);
      gr[1].forEach(function (name, i) {
        var x = PAD + i * (S + PAD);
        label(name, x, y0 + 36);
        [[HZ.pixel, 'pixel'], [HZ.snes, '16 bits']].forEach(function (a, r) {
          var y = y0 + 44 + r * (H + 34), img = a[0].object(name), t = img.tall ? 2 : 1;
          cell(th, x, y, S, H);
          put(img, x, y + H * 0.82 - S * t, S, S * t);
          label(a[1] + (r && !HZ.snes.has(name) ? ' (sem 16 bits)' : ''), x, y + H + 16);
        });
      });
      // at game size (64 px per block), 16 bits above and pixel art below
      var yg = y0 + 44 + 2 * (H + 34) + 6, n = 64;
      cell(th, PAD, yg, cols * (S + PAD) - PAD, n * 2 + 20);
      gr[1].forEach(function (name, i) {
        var a = HZ.snes.object(name), b = HZ.pixel.object(name), x = PAD + 8 + i * (n * 2 + 12), base = yg + (n * 2 + 20) * 0.82;
        put(a, x, base - n * (a.tall ? 2 : 1), n, n * (a.tall ? 2 : 1));
        put(b, x + n + 6, base - n * (b.tall ? 2 : 1), n, n * (b.tall ? 2 : 1));
      });
    });
    return JSON.stringify({ w: c.width, h: c.height });
  })()`));
  await viewport(size.w, size.h); await sleep(300);
  const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: size.w, height: size.h, scale: 1 }, captureBeyondViewport: true });
  fs.writeFileSync(path.join(out, 'folha-2-4.png'), Buffer.from(r.result.data, 'base64'));
  console.log('  folha-2-4.png', size.w + 'x' + size.h);
  // close-ups of each world (for checking the pixels), only when ZOOM=<folder> is given
  if (process.env.ZOOM) for (let k = 0; k < 3; k++) {
    const z = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 10 + k * 928 + 394 + 130, width: size.w, height: 200, scale: 2 }, captureBeyondViewport: true });
    fs.writeFileSync(path.join(process.env.ZOOM, 'zoom-' + k + '.png'), Buffer.from(z.result.data, 'base64'));
  }
  console.log('erros na página:', logs.length ? logs.join('\n') : 'nenhum', '| HZ.errors:', await js('HZ.errors.length'));
  ws.close(); chrome.kill();
  process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
