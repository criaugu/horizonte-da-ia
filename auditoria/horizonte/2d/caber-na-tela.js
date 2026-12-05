// Checks that the screens before the game fit the window without scrolling, in several sizes (caber-na-tela.js).
// usage: npm run build && node auditoria/horizonte/2d/caber-na-tela.js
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
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const sizes = [[1366, 562], [1366, 768], [1920, 1080], [1280, 720], [1024, 600], [768, 1024], [390, 844]];
  const over = id => js("(function(){var e=document.getElementById('" + id + "'); return e.scrollHeight - e.clientHeight;})()");
  const rows = [];
  for (const [w, h] of sizes) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    await send('Page.navigate', { url: URL0 }); await sleep(1600);
    await js("HZ.setPref('reduceMotion', true)");
    const r = { size: w + 'x' + h, welcome: await over('hg-welcome') };
    if (w === 1366 && h === 562) await shot('caber-boas-vindas-1366x562');
    await js("document.getElementById('hg-welcome-start').click()"); await sleep(300);
    const n = await js("HZ.tData('hgIntroScenes').length");
    r.intro = [];
    for (let i = 0; i < n; i++) { r.intro.push(await over('hg-intro')); if (w === 1366 && h === 562 && i === 1) await shot('caber-abertura-1366x562'); if (i < n - 1) { await js("document.getElementById('hg-intro-next').click()"); await sleep(200); } }
    await js("document.getElementById('hg-intro-next').click()"); await sleep(300);
    r.perfil = [];
    for (let i = 0; i < 5; i++) { r.perfil.push(await over('hg-home')); if (w === 1366 && h === 562 && i === 4) await shot('caber-perfil-trilha-1366x562'); await js("var b=document.getElementById('hg-step-next'); if (!b.hidden) b.click()"); await sleep(200); }
    rows.push(r);
    console.log(JSON.stringify(r));
  }
  ws.close(); chrome.kill(); process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
