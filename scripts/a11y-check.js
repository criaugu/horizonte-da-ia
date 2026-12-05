// Plays the game in headless Chrome over the DevTools protocol, with real key events, and runs
// axe-core (WCAG 2.0/2.1/2.2 A+AA) on every screen. Writes screenshots and results.json.
// usage: npm run test:a11y [-- --mobile]   (needs Chrome; CHROME=<path> to override, CDP_PORT=<port> to reuse one)
// axe-core is a dev-only file (vendor/dev), never embedded in dist.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const MOBILE = process.argv.includes('--mobile');
const out = path.join(ROOT, 'auditoria', 'horizonte', MOBILE ? 'a11y-run-mobile' : 'a11y-run');
fs.mkdirSync(out, { recursive: true });
const AXE = fs.readFileSync(path.join(ROOT, 'vendor', 'dev', 'axe.min.js'), 'utf8');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = +process.env.CDP_PORT || 9400 + Math.floor(Math.random() * 400);
const chrome = process.env.CDP_PORT ? { kill() {} } : spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=' + port,
  '--user-data-dir=' + path.join(os.tmpdir(), 'hz-a11y-chrome-profile'), '--no-first-run', '--allow-file-access-from-files',
  '--autoplay-policy=no-user-gesture-required', '--window-size=1366,850', '--lang=pt-BR', 'about:blank'],
  // The checks read Portuguese text, and the game picks English when navigator.language is English (the GitHub
  // machines): pin the browser to pt-BR (--lang on Windows and macOS, LANGUAGE on Linux).
  { stdio: 'ignore', env: Object.assign({}, process.env, { LANGUAGE: 'pt_BR' }) });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = 'file:///' + path.join(ROOT, 'dist', 'index.html').replace(/\\/g, '/');
const results = { checks: [], axe: {} };
const check = (ok, msg) => { results.checks.push((ok ? 'OK    ' : 'FALHA ') + msg); if (process.env.HZ_DEBUG) console.log(results.checks[results.checks.length - 1]); };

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
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) logs.push(m.params.type + ': ' + m.params.args.map(a => a.value || a.description).join(' '));
  };
  // every call has a deadline: a page that stops answering fails the run with the call that hung
  const send = (method, params) => new Promise((r, reject) => { const i = ++id; const tm = setTimeout(() => reject(new Error('sem resposta em 20 s: ' + method + ' ' + JSON.stringify(params || {}).slice(0, 160))), 20000); pend[i] = m => { clearTimeout(tm); r(m); }; ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  const js = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r.result && r.result.result ? r.result.result.value : undefined; };
  const CODES = { Tab: 9, Enter: 13, Escape: 27, ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, e: 69 };
  const key = async (k, hold) => {
    const base = { key: k, code: k.length === 1 ? 'Key' + k.toUpperCase() : k, windowsVirtualKeyCode: CODES[k], nativeVirtualKeyCode: CODES[k] };
    await send('Input.dispatchKeyEvent', Object.assign({ type: 'rawKeyDown' }, base));
    if (k === 'Enter' || k.length === 1) await send('Input.dispatchKeyEvent', Object.assign({ type: 'char', text: k === 'Enter' ? '\r' : k }, base));
    await sleep(hold || 60);
    await send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, base));
    await sleep(220);
  };
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(r.result.data, 'base64')); };
  const runAxe = async label => {
    await js(AXE + ';0');
    const r = await js(`axe.run(document.getElementById('hg-app'), { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] }, resultTypes: ['violations', 'incomplete'] })
      .then(r => JSON.stringify({ v: r.violations.map(x => ({ id: x.id, impact: x.impact, help: x.help, n: x.nodes.length, nodes: x.nodes.slice(0,3).map(n => n.target.join(' ') + ' :: ' + (n.failureSummary||'').split('\\n').slice(0,2).join(' ')) })),
        // contrast axe could not measure (text over a picture, a gradient or a translucent layer): listed for a person to check
        c: (r.incomplete.filter(x => x.id === 'color-contrast')[0] || { nodes: [] }).nodes.map(n => n.target.join(' ') + ' :: ' + ((n.any[0] || {}).message || '').slice(0, 140)) }))`);
    const parsed = JSON.parse(r || '{"v":[],"c":[]}');
    results.axe[label] = parsed.v;
    (results.contrastToCheck = results.contrastToCheck || {})[label] = parsed.c;
  };
  const state = () => js('JSON.stringify(HZ.game.state())').then(s => JSON.parse(s));
  const pos = () => js('JSON.stringify(HZ.engine.position())').then(s => JSON.parse(s));

  await send('Runtime.enable'); await send('Page.enable');
  // the narration is tested for real (speaking, pending), but at volume 0: the test must never talk through the speakers
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "if (window.speechSynthesis) { var hzSpeak = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = function (u) { u.volume = 0; return hzSpeak(u); }; }" });
  await send('Emulation.setDeviceMetricsOverride', MOBILE ? { width: 390, height: 844, deviceScaleFactor: 2, mobile: true } : { width: 1366, height: 850, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: URL0 });
  await sleep(1800);
  check(await js("document.documentElement.getAttribute('data-hz-booted')") === 'ok', 'o jogo inicia sem erros');
  const lang0 = await js('[navigator.language, HZ.prefs.lang].join(" → ")');
  check(/ → pt$/.test(lang0), 'o jogo abre em português (navegador fixado em pt-BR; se falhar, as conferências de texto abaixo falham junto): ' + lang0);
  check(await js('HZ.prefs.sound') === false, 'som começa desligado (1.4.2)');
  check(await js("!/THREE/.test(document.documentElement.outerHTML.slice(0, 2e6)) && typeof THREE === 'undefined'"), 'sem biblioteca 3D na página');

  // ---------- welcome ----------
  check(await js("!document.getElementById('hg-welcome').hidden && document.getElementById('hg-intro').hidden && document.getElementById('hg-home').hidden"), 'a página abre nas boas-vindas, antes da abertura');
  check(await js("document.querySelector('#hg-app a[href], #hg-app button, #hg-app input') === document.querySelector('.hz-skip')"), 'o link de pular é o primeiro elemento focável');
  check(await js("document.activeElement.id") === 'hg-welcome-title' && /Horizonte/.test(await js("document.getElementById('hg-welcome-title').textContent")), 'o foco começa no título das boas-vindas');
  check(await js("document.querySelectorAll('.hg-welcome-points li').length") === 3, 'as boas-vindas explicam o jogo em três pontos');
  await runAxe('0-boas-vindas');
  await shot('00-boas-vindas');

  // ---------- measurement notice (Microsoft Clarity): only on the published site, only after a yes ----------
  check(await js("document.getElementById('hg-consent').hidden && !HZ.measure.published()"), 'fora do site publicado (arquivo, testes) o aviso de medição não aparece e nada é carregado');
  check(await js("!document.querySelector('script[src*=\"clarity.ms\"]') && !window.clarity"), 'a medição não é carregada antes da permissão');
  await js("HZ.measure.show()");
  check(await js("!document.getElementById('hg-consent').hidden && document.querySelectorAll('#hg-consent button').length === 2"), 'o aviso de medição tem duas escolhas, Permitir e Não permitir');
  check(await js("document.getElementById('hg-consent').getAttribute('aria-labelledby') === 'hg-consent-title'"), 'o aviso de medição é uma região com nome');
  await runAxe('0b-aviso-medicao');
  await js("document.getElementById('hg-consent-no').click()");
  check(await js("document.getElementById('hg-consent').hidden && HZ.measure.choice() === 'no' && !HZ.measure.loaded()"), '"Não permitir" fecha o aviso, guarda a escolha e não carrega nada');
  check(await js("document.getElementById('hg-measure-opt').checked === false"), 'em Opções, a medição aparece desligada');
  await js("document.getElementById('hg-measure-opt').click()");
  check(await js("HZ.measure.choice() === 'yes' && !document.querySelector('script[src*=\"clarity.ms\"]')"), 'a permissão pode ser dada em Opções, e fora do site publicado nada é carregado');
  await js("document.getElementById('hg-measure-opt').click()");
  await js("localStorage.removeItem('hz-measure')");
  check(await js("document.getElementById('hg-name') ? document.getElementById('hg-name').getAttribute('data-clarity-mask') === 'True' : true"), 'o campo de nome é mascarado para a medição');

  // ---------- reading style: the three choices in Options, the text changes, and it comes back ----------
  check(await js("document.querySelectorAll('input[name=hg-style-opt]').length") === 3 && await js("document.querySelector('input[name=hg-style-opt][value=standard]').checked"), 'em Opções há três estilos de leitura e o Padrão vem marcado');
  const tokText = () => js("(function(){var e=window.WORLDS.find(function(w){return w.id==='tokens'}).elements.find(function(e){return e.id==='tokenizador'});return HZ.tx(e).comoSeFosse})()");
  const stdText = await tokText();
  await js("document.querySelector('input[name=hg-style-opt][value=simple]').click()");
  const simpleText = await tokText();
  check(simpleText !== stdText && simpleText.length > 10, 'no estilo Simples o texto do elemento muda');
  check(await js("HZ.store.get('hz-read-style') === 'simple' && document.querySelector('input[name=hg-style-opt][value=simple]').checked"), 'a escolha do estilo fica guardada só neste navegador');
  await js("HZ.setPref('lang', 'en')");
  check(/[A-Za-z]{3,}/.test(await tokText()) && !/[ãõç]/.test(await tokText()), 'o estilo Simples também existe em inglês, sem cair no português');
  await js("HZ.setPref('lang', 'pt')");
  await js("document.querySelector('input[name=hg-style-opt][value=standard]').click()");
  check((await tokText()) === stdText, 'voltar ao Padrão devolve o texto original');
  await js("document.querySelector('input[name=hg-style-opt][value=technical]').click()");
  check(await js("HZ.gc.deepOpen === true"), 'no estilo Técnico o "Por dentro" abre sozinho');
  await js("document.querySelector('input[name=hg-style-opt][value=standard]').click()");
  await js("document.getElementById('hg-welcome-start').click()");
  await sleep(400);

  // ---------- opening ----------
  check(await js("!document.getElementById('hg-intro').hidden && document.getElementById('hg-welcome').hidden && document.getElementById('hg-home').hidden"), '"Começar a jornada" leva à abertura, antes de qualquer pergunta');
  check(await js("document.activeElement.id") === 'hg-intro-title', 'o foco começa no título da cena');
  check(await js("document.querySelector('#hg-intro-text .hz-sr').textContent.length > 20"), 'o leitor de tela recebe o texto inteiro da cena (a digitação é só visual)');
  await runAxe('1-abertura');
  await shot('01-abertura');
  // the header of the opening: the name on the left, language and Options on the right
  check(await js("var h=document.getElementById('hg-header'); h.offsetParent!==null && /Horizonte/.test(h.textContent) && !document.querySelector('.hg-corner')"), 'a abertura tem um cabeçalho com o nome do jogo');
  check(await js("var h=document.getElementById('hg-header').getBoundingClientRect(), c=document.getElementById('hg-intro-canvas').getBoundingClientRect(); h.bottom <= c.top"), 'o cabeçalho não cobre a cena da abertura');
  if (!MOBILE) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 590, deviceScaleFactor: 1, mobile: false });
    await sleep(300);
    check(await js("var i=document.getElementById('hg-intro'); i.scrollTop=0; var h=document.getElementById('hg-header').getBoundingClientRect(), c=document.getElementById('hg-intro-canvas').getBoundingClientRect(); h.bottom <= c.top"), 'numa janela baixa (590 px), a cena começa abaixo do cabeçalho');
    check(await js("var i=document.getElementById('hg-intro'); i.scrollTop=i.scrollHeight; var b=document.getElementById('hg-intro-skip').getBoundingClientRect(); b.bottom <= innerHeight"), 'numa janela baixa, dá para rolar até os botões');
    await shot('01c-janela-baixa');
    await js("document.getElementById('hg-intro').scrollTop=0");
    await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 850, deviceScaleFactor: 1, mobile: false });
    await sleep(300);
  }
  await js("document.getElementById('hg-options-btn').focus(); document.getElementById('hg-options-btn').click()");
  await sleep(200);
  check(await js("!document.getElementById('hg-options').hidden && document.getElementById('hg-options-btn').getAttribute('aria-expanded') === 'true' && document.activeElement.id === 'hg-options-btn'"), '"Opções" abre o menu (aria-expanded) e o foco fica no botão, como num disclosure');
  await key('Tab');
  check(await js("document.activeElement.closest('#hg-options') !== null"), 'Tab a partir de "Opções" entra no menu');
  await runAxe('1b-opcoes');
  await shot('01b-opcoes');
  await key('Escape');
  check(await js("document.getElementById('hg-options').hidden && document.activeElement.id === 'hg-options-btn'"), 'Esc fecha o menu e devolve o foco ao botão');
  // the quick trail: a header button opens every concept in journey order, for people with little time
  await js("document.getElementById('hg-quick-btn').focus(); document.getElementById('hg-quick-btn').click()");
  await sleep(350);
  check(await js("document.getElementById('hg-quick').open && document.activeElement.closest('#hg-quick') !== null"), 'o botão "Sem tempo pra jogar? Vem aqui." abre a trilha rápida pelo cabeçalho e leva o foco para dentro');
  const quickEssential = await js("window.WORLDS.filter(w => w.kind === 'world').reduce((n, w) => n + w.elements.filter(e => e.type === 'element' && e.level === 'E').length, 0)");
  const quickAll = await js("window.WORLDS.filter(w => w.kind === 'world').reduce((n, w) => n + w.elements.filter(e => e.type === 'element').length, 0)");
  check(await js("document.querySelectorAll('#hg-quick-body .hg-q-card').length") === quickEssential, 'a trilha rápida abre nos conceitos essenciais (' + quickEssential + ')');
  check(await js("[...document.querySelectorAll('#hg-quick-body .hg-q-card')].every(c => c.querySelector('canvas.hg-q-img') && c.querySelector('.hg-q-name').textContent.length > 2 && c.querySelectorAll('h4.hz-label').length >= 2)"), 'cada cartão tem imagem, nome, "O que parece" e "O que é"');
  check(await js("[...document.querySelectorAll('#hg-quick-body .hg-q-card')].every(c => c.querySelector('.hg-q-more') || c.querySelector('.hg-q-same'))"), 'cada cartão traz exemplos e glossário, ou aponta para o cartão que os tem');
  check(await js("document.querySelectorAll('#hg-quick-nav option[value]:not([value=\"\"])').length") >= 10 && await js("document.querySelectorAll('#hg-quick-body details.hg-quick-world').length") >= 10, 'a trilha rápida tem um bloco e um atalho por mundo');
  await runAxe('1e-trilha-rapida');
  await shot('01e-trilha-rapida');
  await js("document.getElementById('hg-quick-all').click()"); await sleep(250);
  check(await js("document.querySelectorAll('#hg-quick-body .hg-q-card').length") === quickAll, 'o interruptor mostra todos os conceitos (' + quickAll + ')');
  await js("document.getElementById('hg-quick-worlds-close').click()"); await sleep(150);
  check(await js("[...document.querySelectorAll('#hg-quick-body .hg-quick-world')].every(d => !d.open)"), '"Recolher todos" (mundos) fecha todos os mundos');
  await js("document.getElementById('hg-quick-worlds-open').click()"); await sleep(150);
  check(await js("[...document.querySelectorAll('#hg-quick-body .hg-quick-world')].every(d => d.open)"), '"Expandir todos" (mundos) abre todos os mundos');
  await js("document.getElementById('hg-quick-extras-open').click()"); await sleep(200);
  check(await js("[...document.querySelectorAll('#hg-quick-body .hg-q-more')].every(d => d.open)"), '"Expandir todos" (exemplos e glossário) abre os de todos os cartões');
  await js("document.getElementById('hg-quick-extras-close').click()"); await sleep(150);
  check(await js("[...document.querySelectorAll('#hg-quick-body .hg-q-more')].every(d => !d.open)"), '"Recolher todos" (exemplos e glossário) fecha os de todos os cartões');
  await js("document.getElementById('hg-quick-extras-open').click()"); await sleep(200);
  await js("document.querySelector('#hg-quick-body .hg-q-same button') && document.querySelector('#hg-quick-body .hg-q-same button').click()"); await sleep(250);
  check(await js("document.activeElement.classList.contains('hg-q-name')"), 'o atalho de um cartão leva ao cartão que traz os exemplos');
  await runAxe('1f-trilha-rapida-tudo');
  await shot('01f-trilha-rapida-tudo');
  await key('Escape');
  check(await js("!document.getElementById('hg-quick').open && document.activeElement.id === 'hg-quick-btn'"), 'Esc fecha a trilha rápida e devolve o foco ao botão do cabeçalho');
  // the logo opens "About": the project, its inspirations, its author and how to get in touch
  await js("document.getElementById('hg-brand').focus(); document.getElementById('hg-brand').click()");
  await sleep(200);
  check(await js("var d=document.getElementById('hg-about'); d.open && d.querySelectorAll('h3').length >= 4 && !!d.querySelector('a[href=\"https://roadmap.sh/ai-engineer\"]') && !!d.querySelector('a[href^=\"https://wa.me/\"]') && !!d.querySelector('a[href*=\"linkedin.com/in/augustoalvesbrasil\"]')"), 'o logotipo abre "Sobre": projeto, inspirações, autor e contato');
  await runAxe('1d-sobre');
  await shot('01d-sobre');
  await key('Escape');
  await sleep(200);
  check(await js("!document.getElementById('hg-about').open && document.activeElement.id === 'hg-brand'"), 'Esc fecha "Sobre" e devolve o foco ao logotipo');
  await js("document.getElementById('hg-brand').click()"); await sleep(150);
  await js("document.getElementById('hg-reset').click()"); await sleep(100);
  check(await js("!document.getElementById('hg-reset-confirm').hidden && document.activeElement.id === 'hg-reset-yes'"), '"Voltar ao início" pede confirmação antes de apagar o progresso');
  await js("document.getElementById('hg-reset-no').click()"); await sleep(100);
  check(await js("document.getElementById('hg-reset-confirm').hidden && document.activeElement.id === 'hg-reset'"), 'Cancelar desfaz a pergunta e devolve o foco');
  await key('Escape'); await sleep(200);
  const scenes = await js("HZ.tData('hgIntroScenes').length");
  for (let i = 1; i < scenes; i++) { await js("document.getElementById('hg-intro-next').click()"); await sleep(250); }
  check(/5 de 5|5 of 5/.test(await js("document.getElementById('hg-intro-count').textContent")), 'a introdução conta as cenas (5 de 5)');
  await sleep(1800);
  await shot('02-abertura-fim');
  await js("document.getElementById('hg-intro-next').click()");
  await sleep(300);

  // ---------- profile: one question per screen ----------
  check(await js("!document.getElementById('hg-home').hidden && document.getElementById('hg-intro').hidden"), 'ao fim da introdução vem o perfil');
  check(await js("document.activeElement.id") === 'hg-name', 'o foco vai para a primeira pergunta (o nome)');
  check(await js("document.getElementById('hg-step-back').hidden && !document.getElementById('hg-step-next').hidden"), 'na primeira pergunta não há Voltar');
  await js("document.getElementById('hg-name').value='Ana'");
  await key('Enter');
  check(await js("!document.querySelector('.hg-step[data-step=style]').hidden") && (await js("document.getElementById('hg-play').hidden")), 'Enter no nome vai para a próxima pergunta, não começa o jogo');
  check(/2 de 5|2 of 5/.test(await js("document.getElementById('hg-wizard-count').textContent")), 'o perfil conta as perguntas (2 de 5)');
  await js("document.querySelector('input[name=hg-style][value=\"standard\"]').click(); document.getElementById('hg-step-next').click()");
  await sleep(150);
  await js("document.querySelector('input[name=hg-level][value=start]').click(); document.getElementById('hg-step-next').click()");
  await sleep(150);
  await runAxe('2-personagem');
  await shot('03-personagem');
  await js("document.querySelector('input[name=hg-char][value=\"4\"]').click(); document.getElementById('hg-step-next').click()");
  await sleep(150);
  check(/Primeiros passos|First steps/.test(await js("document.getElementById('hg-recommend').textContent")), '"estou começando" recomenda Primeiros passos');
  check(await js("document.querySelector('input[name=hg-trail]:checked').value") === 'start', 'a trilha recomendada fica marcada');
  check(await js("!document.getElementById('hg-step-start').hidden && document.getElementById('hg-step-next').hidden"), 'só a última pergunta mostra Começar');
  await runAxe('3-trilha');
  await shot('04-trilha');
  await js("document.getElementById('hg-step-start').click()");
  await sleep(900);
  let s = await state();
  check(s.world === 'vila' && s.profile.name === 'Ana' && s.profile.trail === 'start' && s.profile.character === 4, 'começar leva à vila com o perfil escolhido');

  // ---------- the story of each chapter ----------
  check(await js("document.getElementById('hg-story').open && document.getElementById('hg-story-text').children.length >= 2"), 'a vila abre com a narrativa do capítulo');
  check(await js("document.activeElement.id") === 'hg-story-next', 'o foco vai para o Continuar da narrativa');
  await runAxe('4-narrativa');
  await shot('05-narrativa');
  await js("document.getElementById('hg-story-next').click()");
  await sleep(300);
  check(await js("!document.getElementById('hg-story').open && document.activeElement.id === 'hg-stage'"), 'fechar a narrativa devolve o foco ao jogo');
  check(/Ana/.test(await js("document.getElementById('hg-hello').textContent")), 'a saudação usa o nome');

  // ---------- the funny-voice narration: off by default, only voices on this computer, says the name ----------
  check(await js("HZ.prefs.voice") === false && await js("document.querySelectorAll('input[data-hz-pref=voice]').length") >= 2, 'a narração começa desligada e aparece no perfil e nas Opções');
  await sleep(300);
  const voices = await js("(window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v=>v.localService).map(v=>v.lang).join(',')");
  console.log('vozes locais no navegador de teste: ' + (voices || 'nenhuma'));
  await js("document.getElementById('hg-options-btn').click()");
  await sleep(200);
  await js("document.getElementById('hg-voice-test').click()");
  await sleep(400);
  const spoke = await js("!!(window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending))");
  if (await js("HZ.voice.available()")) check(spoke, '"Ouvir a voz" liga a narração e a voz começa a falar');
  else check(await js("!document.getElementById('hg-voice-none').hidden"), 'sem voz local neste idioma, os ajustes avisam que a narração fica em silêncio');
  check(await js("HZ.prefs.voice") === true, '"Ouvir a voz" liga a narração');
  check(await js("!document.querySelector('[data-voice-panel=h]').hidden && !!document.getElementById('hz-voice-rate-h')"), 'com a narração ligada, aparece o controle de velocidade');
  await js("var r=document.getElementById('hz-voice-rate-h'); r.value='2'; r.dispatchEvent(new Event('input'))");
  check(await js("HZ.prefs.voiceRate") === 2 && /2[,.]0/.test(await js("document.getElementById('hz-voice-rate-h').getAttribute('aria-valuetext')")), 'a velocidade muda para 2x e o valor é anunciado');
  await js("speechSynthesis.cancel()");
  await sleep(200);
  await js("document.getElementById('hg-options-title').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))");
  await sleep(600);
  if (await js("HZ.voice.available()")) check(await js("speechSynthesis.speaking || speechSynthesis.pending"), 'passar o mouse sobre um texto lê esse texto em voz alta');
  await runAxe('5b-ajustes-voz');
  await shot('06b-ajustes-voz');
  await js("document.querySelector('#hg-options input[data-hz-pref=voice]').click()");
  await sleep(200);
  check(await js("HZ.prefs.voice === false && !(window.speechSynthesis && speechSynthesis.speaking)"), 'desligar a narração cala a voz');
  await key('Escape');
  check(await js("document.getElementById('hg-options').hidden && document.activeElement.id === 'hg-options-btn'"), 'Esc fecha as Opções e o foco volta ao botão');
  await js("document.getElementById('hg-stage').focus()");
  await runAxe('5-vila');
  await shot('06-vila');

  // ---------- walking with the keyboard (the village is a road, walked to the right) ----------
  check(await js("HZ.engine.layout()") === 'side', 'a vila também é linear (rolagem lateral)');
  const p0 = await pos();
  for (let i = 0; i < 2; i++) await key('ArrowRight');
  const p1 = await pos();
  check(p1.x === p0.x + 2 && p1.dir === 'right', 'as setas andam um bloco por toque (' + p0.x + ' → ' + p1.x + ')');
  for (let i = 0; i < 8; i++) await key('ArrowRight');
  check((await pos()).x <= 7, 'a barreira depois da placa fecha a estrada até a placa ser lida (parou em x=' + (await pos()).x + ')');
  check(await js("HZ.engine.tryMove('left') !== undefined"), 'dá para voltar pela estrada');
  await js("HZ.engine.goTo(window.WORLDS.find(w=>w.id==='vila').elements.find(e=>e.id==='placa-boas-vindas'))");
  await sleep(200);
  check(/Placa|sign/i.test(await js("document.getElementById('hg-prompt-btn').textContent")), 'perto da placa aparece "aperte E para interagir"');
  await key('e');
  check(await js("!document.getElementById('hg-dialog').hidden && document.activeElement.id === 'hg-dialog-title'"), 'E abre a janela e o foco vai para o título');
  check(await js("document.getElementById('hg-prompt').hidden && [...document.querySelectorAll('button')].filter(b => /Continuar|Continue/.test(b.textContent) && b.offsetParent !== null).length === 1"), 'com a janela aberta há um só botão Continuar visível');
  await key('Escape');
  check(await js("document.getElementById('hg-dialog').hidden && document.activeElement.id === 'hg-stage'"), 'Esc fecha a janela e o foco volta ao jogo');
  check(await js("!document.getElementById('hg-prompt').hidden"), 'fechada a janela, o Continuar do jogo volta');
  await js("document.getElementById('hg-around-btn').click()");
  await sleep(200);
  check(await js("!document.getElementById('hg-around').hidden && document.getElementById('hg-around-list').children.length >= 11"), '"À sua volta" lista placa e portais');
  await key('Escape');
  check(/vale dos dados|data valley/.test(await js("document.getElementById('hg-continue-btn').getAttribute('aria-label')")), 'o Continuar aponta para o primeiro mundo (o vale dos dados)');
  await js("document.getElementById('hg-continue-btn').click()");
  await sleep(900);

  // ---------- the data valley: a side level, walked left to right ----------
  s = await state();
  check(s.world === 'dados' && await js("HZ.engine.layout()") === 'side', 'o vale dos dados é uma fase lateral');
  check(await js("document.getElementById('hg-story').open && /Capítulo 1|Chapter 1/.test(document.getElementById('hg-story-chapter').textContent)"), 'o capítulo 1 abre com a sua narrativa');
  await js("document.getElementById('hg-story-next').click()");
  await sleep(300);
  await shot('07-vale-chegada');
  // the world's bar: folded after the first arrival (icons and titles), opened by keyboard focus, details kept for screen readers
  check(await js("document.getElementById('hg-top').classList.contains('is-folded') && getComputedStyle(document.querySelector('#hg-arch-btn .hg-tool-short')).display !== 'none'"), 'fora da primeira chegada, a faixa do mundo fica recolhida (ícones e títulos)');
  check(await js("/MISS|Crie|Build/i.test(document.getElementById('hg-top').textContent) && /0 de 10|0 of 10/.test(document.getElementById('hg-arch-btn').textContent)"), 'recolhida, a missão e os contadores continuam no texto para leitores de tela');
  await js("document.getElementById('hg-arch-btn').focus()"); await sleep(250);
  check(await js("getComputedStyle(document.querySelector('#hg-arch-btn .hg-tool-long')).position !== 'absolute'"), 'com o foco do teclado, a faixa se expande');
  await js("document.getElementById('hg-stage').focus()"); await sleep(150);
  const x0 = (await pos()).x;
  for (let i = 0; i < 3; i++) await key('ArrowRight');
  check(await js("(HZ.engine.near()||{}).id") === 'corpus', 'andando para a direita você chega à primeira estação (o corpus)');
  for (let i = 0; i < 6; i++) await key('ArrowRight');
  const xBlocked = (await pos()).x;
  check(xBlocked <= x0 + 4, 'a barreira fecha o caminho até a estação ser feita (parou em x=' + xBlocked + ')');
  await key('ArrowRight', 1500); // holding the key against a closed gate must not pile up animation loops
  check(await js('1') === 1 && (await pos()).x === xBlocked, 'segurar a seta contra a barreira não trava a página');
  for (let i = 0; i < 2; i++) await key('ArrowLeft');
  check((await state()).world === 'dados', 'voltar alguns passos não tira você da fase');
  await js("HZ.engine.goTo(window.WORLDS.find(w=>w.id==='dados').elements.find(e=>e.id==='corpus'))");
  await sleep(150);
  await key('ArrowUp'); // up interacts, like entering a pipe
  await sleep(200);
  check(await js("!document.getElementById('hg-dialog').hidden && /Corpus/i.test(document.getElementById('hg-dialog-title').textContent)"), 'seta para cima abre a estação');
  await runAxe('6-estacao');
  await js("document.getElementById('hg-dialog-continue').click()");
  await sleep(900);
  check((await state()).open === 'curadoria' && await js("!!document.querySelector('#hg-lab .hz-sieve-probes')"), 'Continuar leva à curadoria, com o laboratório da peneira aberto');
  await js("document.querySelector('#hg-lab input[type=checkbox]').click()");
  await sleep(700);
  s = await state();
  check(s.progress.tried.curadoria === true, 'mexer na peneira conta como experimentado');
  check(await js("var b=document.querySelector('#hg-lab .hz-sieve'), k=[...b.children]; k.indexOf(b.querySelector('.hz-sieve-texts')) < k.indexOf(b.querySelector('fieldset')) && k.indexOf(b.querySelector('fieldset')) < k.indexOf(b.querySelector('.hz-sieve-probes'))"), 'a peneira segue a ordem: textos → filtros → o que o modelo completa');
  check(await js("document.querySelectorAll('#hg-lab .hz-sieve-texts del').length > 0 && document.querySelectorAll('#hg-lab .hz-sieve-probe.is-changed').length > 0"), 'ligar um filtro risca o texto retirado e marca a resposta que mudou');
  await shot('07b-peneira');
  check(s.progress.done.dados === true && s.progress.pieces.includes('data'), 'concluir o vale dá a peça "dados"');
  await sleep(400);
  check(!(await js("document.getElementById('hg-reward').open")) && /Conjunto de treino|Training set/.test(await js("document.getElementById('hg-dialog-note').textContent")), 'a peça é anunciada na janela, sem cobrir o laboratório');
  await js("document.getElementById('hg-dialog-continue').click()");
  await sleep(500);
  check(await js("document.getElementById('hg-reward').open && document.getElementById('hg-reward-text').children.length >= 3"), 'Continuar abre a recompensa, que fecha o capítulo com a narrativa');
  await runAxe('7-recompensa');
  await shot('08-recompensa');
  await js("document.getElementById('hg-reward-back').click()");
  await sleep(700);
  s = await state();
  check(s.world === 'vila' && !(await js("document.getElementById('hg-story').open")), 'de volta à vila, sem repetir a narrativa');
  check(await js("(HZ.engine.near()||{}).id") === 'portal-dados', 'você volta para a estrada ao lado do portal do vale');
  await sleep(600);
  await shot('09-vila-depois');

  // ---------- the tokens world ----------
  check(/tokens/.test(await js("document.getElementById('hg-continue-btn').getAttribute('aria-label')")), 'o Continuar agora aponta para o mundo dos tokens');
  await js("document.getElementById('hg-continue-btn').click()");
  await sleep(900);
  await js("document.getElementById('hg-story-next').click()");
  await sleep(300);
  check((await state()).world === 'tokens', 'Continuar leva ao mundo dos tokens');
  await js("HZ.game.openElement(window.WORLDS.find(w=>w.id==='tokens').elements.find(e=>e.id==='token'))");
  await sleep(300);
  check(/depois de: O tokenizador|after: The tokenizer/.test(await js("document.getElementById('hg-dialog').textContent")) && !(await state()).progress.found.token, 'sem pular etapas: o token espera o tokenizador e diz isso');
  await js("document.getElementById('hg-dialog-continue').click()");
  await sleep(700);
  check(await js("!!document.querySelector('#hg-dialog #hz-tok-input')"), 'Continuar leva ao tokenizador, com o laboratório aberto');
  // the guess before the lab: optional, a named group, never a test
  check(await js("!!document.querySelector('#hg-dialog fieldset.hg-guess legend') && document.querySelectorAll('#hg-dialog fieldset.hg-guess input[type=radio]').length >= 2"), 'antes do laboratório há um palpite opcional, num grupo com nome');
  check(await js("document.querySelector('#hg-dialog fieldset.hg-guess').compareDocumentPosition(document.getElementById('hg-lab')) & 4"), 'o palpite vem antes do laboratório');
  await js("document.querySelector('#hg-dialog fieldset.hg-guess input[type=radio]').click()"); await sleep(100);
  check(await js("/laboratório|lab/i.test(document.getElementById('hg-guess-out').textContent) && !/certo|errado|acertou|errou|right|wrong/i.test(document.querySelector('#hg-dialog fieldset.hg-guess').textContent)"), 'escolher um palpite pede para mexer no laboratório, sem falar em certo ou errado');
  await runAxe('10b-palpite');
  check(await js("/Como se fosse|As if/.test(document.getElementById('hg-dialog').textContent) && /Onde a compara|Where the comparison/.test(document.getElementById('hg-dialog').textContent)"), 'a janela traz "como se fosse", "como é" e "onde a comparação para"');
  await shot('10-tokenizador');
  // the element window widens to the left, up to the left edge of the screen, without covering the logo: by its edge (keyboard) or by the button next to the close one
  await js("document.getElementById('hg-card-grip').focus()"); await key('End'); await sleep(100);
  check(await js("var d=document.getElementById('hg-dialog').getBoundingClientRect(), b=document.getElementById('hg-brand').getBoundingClientRect(); d.left <= 2 && document.getElementById('hg-dialog-wide').getAttribute('aria-pressed') === 'true'") || MOBILE, 'a janela do elemento se expande para a esquerda, até a borda da tela');
  check(await js("var d=document.getElementById('hg-dialog').getBoundingClientRect(), b=document.getElementById('hg-brand').getBoundingClientRect(); d.top >= b.bottom - 1 && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2).closest('#hg-brand') !== null") || MOBILE, 'expandida, a janela não tampa o logotipo (ele continua visível e clicável)');
  await js("document.getElementById('hg-dialog-wide').click()"); await sleep(100);
  check(await js("Math.round(document.getElementById('hg-dialog').getBoundingClientRect().width) <= 441") , 'o botão ao lado do × recolhe a janela de novo');
  await js("var i=document.getElementById('hz-tok-input'); i.value='O cachorro subiu no telhado'; i.dispatchEvent(new Event('input'))");
  await sleep(700);
  check((await state()).progress.tried.tokenizador === true, 'mexer no laboratório conta como experimentado');
  await js("[...document.querySelectorAll('#hg-dialog .hz-btn')].find(b=>/Aprofundar|Go deeper/.test(b.textContent)).click()");
  await sleep(200);
  check(await js("!document.getElementById('hg-deep').hidden && document.querySelectorAll('#hg-deep .hz-source a').length > 0"), '"Aprofundar" mostra a ficha com fontes');
  // the technical terms of "Inside" open a plain definition with its source, from the keyboard
  await js("var d=document.querySelector('#hg-deep details'); if (d) d.open = true");
  check(await js("document.querySelectorAll('#hg-deep .hz-gloss').length") >= 3, '"Por dentro" marca os termos técnicos (' + (await js("document.querySelectorAll('#hg-deep .hz-gloss').length")) + ')');
  const glossSel = "[...document.querySelectorAll('#hg-deep .hz-gloss')].find(b => /^BPE/.test(b.textContent))";
  await js(glossSel + ".focus()");
  await key('Enter');
  await sleep(200);
  check(await js("document.getElementById('hg-term').open && /BPE/.test(document.getElementById('hg-term-title').textContent) && document.getElementById('hg-term-body').textContent.length > 40"), 'Enter num termo abre a janela do termo, no canto esquerdo, com a definição');
  check(await js("!!document.querySelector('#hg-term-body a[href^=\"https://\"]')"), 'a definição traz a fonte para ler mais');
  await runAxe('9-glossario');
  await shot('10b-glossario');
  await key('Escape');
  await sleep(900);
  check(await js("!document.getElementById('hg-term').open && document.activeElement === " + glossSel), 'Esc fecha a janela e devolve o foco ao termo');
  check(Object.keys((await state()).progress.bag || {}).length === 1 && /1/.test(await js("document.getElementById('hg-bag-btn').textContent")), 'ao fechar, o termo entra na mochila (o botão conta 1)');
  await js("document.getElementById('hg-bag-btn').click()");
  await sleep(200);
  check(await js("document.getElementById('hg-bag').open && /BPE/.test(document.getElementById('hg-bag-body').textContent)"), 'a mochila lista o termo lido');
  await js("var q=document.getElementById('hg-bag-q'); q.value='zzzz'; q.dispatchEvent(new Event('input'))"); await sleep(100);
  check(await js("!/BPE/.test(document.getElementById('hg-bag-body').textContent) && /0/.test(document.getElementById('hg-bag-found').textContent)"), 'a busca da mochila filtra (sem resultado para "zzzz")');
  await js("var q=document.getElementById('hg-bag-q'); q.value='bpe'; q.dispatchEvent(new Event('input'))"); await sleep(100);
  check(await js("/BPE/.test(document.getElementById('hg-bag-body').textContent) && document.activeElement !== document.body"), 'a busca acha o termo sem diferenciar maiúsculas');
  await runAxe('9b-mochila');
  await key('Escape');
  await sleep(200);
  await js("document.getElementById('hg-dialog-continue').click()");
  await sleep(1000);
  s = await state();
  check(s.progress.done.tokens === true && s.progress.pieces.includes('tokenizer'), 'concluir os tokens dá a peça "tokenizador"');
  check(s.open === 'token' && !(await js("document.getElementById('hg-reward').open")), 'a janela do token fica à vista; a recompensa espera o Continuar');
  await js("document.getElementById('hg-dialog-continue').click()");
  await sleep(500);
  check(await js("document.getElementById('hg-reward').open"), 'Continuar abre a recompensa dos tokens');
  await js("document.getElementById('hg-reward-back').click()");
  await sleep(700);
  check((await state()).world === 'vila' && /2 de 10|2 of 10/.test(await js("document.getElementById('hg-arch-btn').textContent")), 'de volta à vila, a arquitetura mostra 2 de 10 peças');

  // ---------- the field of meanings (world 3): the map of neighbours, then shuffle the sentence ----------
  const enter = async (id, n) => {
    check(await js("document.getElementById('hg-continue-btn').getAttribute('aria-label')") !== null, 'há um Continuar na vila');
    await js("document.getElementById('hg-continue-btn').click()");
    await sleep(900);
    check((await state()).world === id && await js("document.getElementById('hg-story').open && " + (typeof n === 'number' ? "/Capítulo " + n + "|Chapter " + n + "/" : n) + ".test(document.getElementById('hg-story-chapter').textContent)"), 'Continuar leva a ' + id + ', que abre com o seu capítulo');
    await js("document.getElementById('hg-story-next').click()");
    await sleep(300);
  };
  await enter('significados', 3);
  await js("HZ.game.openElement(window.WORLDS.find(w=>w.id==='significados').elements.find(e=>e.id==='embedding'))");
  await sleep(300);
  await js("document.getElementById('hg-dialog-continue').click()");
  await sleep(800);
  check((await state()).open === 'vizinhanca' && await js("!!document.querySelector('#hg-lab .hz-map-svg')"), 'depois do vetor, Continuar leva à vizinhança, com o mapa de vizinhos aberto');
  await js("document.querySelectorAll('#hg-lab .hz-pick-btn')[1].click()");
  await sleep(600);
  check((await state()).progress.tried.vizinhanca === true, 'escolher uma palavra no mapa conta como experimentado');
  await js("document.getElementById('hg-dialog-continue').click()");
  await sleep(800);
  check((await state()).open === 'posicao' && await js("!!document.querySelector('#hg-lab .hz-ord')"), 'a última estação é a marca de posição, com "embaralhe a frase" aberto');
  check(/Iguais|Identical/.test(await js("document.querySelector('#hg-lab .hz-ord [aria-live]').textContent")), 'sem a marca, as duas ordens dão a mesma mistura');
  await runAxe('10-embaralhe');
  await js("document.getElementById('hz-pos-mark').click()");
  await sleep(600);
  check(/Diferentes|Different/.test(await js("document.querySelector('#hg-lab .hz-ord [aria-live]').textContent")) && (await state()).progress.tried.posicao === true, 'ligar a marca muda a mistura e conta como experimentado');
  await js("[...document.querySelectorAll('#hg-lab .hz-btn')].find(b=>/Sortear|Draw/.test(b.textContent)).click(); document.getElementById('hz-pos-mark').click()");
  await sleep(300);
  check(/Iguais|Identical/.test(await js("document.querySelector('#hg-lab .hz-ord [aria-live]').textContent")), 'com outros números sorteados e sem a marca, continua igual');
  await js("document.querySelector('#hg-lab .hz-ord-rows').scrollIntoView({block:'center'})");
  await shot('12-embaralhe');
  s = await state();
  check(s.progress.done.significados === true && s.progress.pieces.includes('embeddings'), 'concluir o campo dá a peça "embeddings e posição"');
  await js("document.getElementById('hg-dialog-continue').click()");
  await sleep(500);
  await js("document.getElementById('hg-reward-back').click()");
  await sleep(700);

  // ---------- the attention tower (world 4): attention, the floors, and the mask behind its door ----------
  await enter('atencao', 4);
  check(await js("HZ.engine.layout()") === 'side', 'a torre é uma fase lateral');
  await js("HZ.game.openElement(window.WORLDS.find(w=>w.id==='atencao').elements.find(e=>e.id==='atencao'))");
  await sleep(500);
  check(await js("!!document.querySelector('#hg-lab .hz-att-words')"), 'a atenção abre com "de quem esta palavra depende?"');
  check(await js("var r=[...document.querySelectorAll('#hg-lab .hz-att-word')]; r[r.length-1].classList.contains('is-focus')"), 'a palavra em foco é a última da frase: ela só olha para trás');
  await js("document.querySelectorAll('#hg-lab .hz-pick-btn')[1].click()");
  await sleep(600);
  check((await state()).progress.tried.atencao === true, 'trocar a frase conta como experimentado');
  await js("HZ.game.openElement(window.WORLDS.find(w=>w.id==='atencao').elements.find(e=>e.id==='mascara'))");
  await sleep(500);
  check(await js("!!document.querySelector('#hg-lab .hz-mask') && document.querySelectorAll('#hg-lab .hz-att-word.is-masked').length > 0"), 'a máscara (porta opcional) cobre as palavras seguintes');
  await runAxe('11-mascara');
  await js("[...document.querySelectorAll('#hg-lab .hz-btn')].find(b=>/Próxima|Next/.test(b.textContent)).click()");
  await sleep(600);
  check((await state()).progress.tried.mascara === true && await js("document.querySelector('#hg-lab .hz-mask [aria-live]').textContent.length > 20"), 'avançar a palavra conta como experimentado e o resultado vira texto');
  await js("document.querySelector('#hg-lab .hz-att-words').scrollIntoView({block:'center'})");
  await shot('13-mascara');
  await key('Escape');
  await js("HZ.game.openElement(window.WORLDS.find(w=>w.id==='atencao').elements.find(e=>e.id==='camadas'))");
  await sleep(400);
  s = await state();
  check(s.progress.done.atencao === true && s.progress.pieces.includes('attention'), 'concluir a torre dá a peça "atenção e camadas"');
  await js("document.getElementById('hg-dialog-continue').click()");
  await sleep(500);
  await js("document.getElementById('hg-reward-back').click()");
  await sleep(700);
  check((await state()).world === 'vila' && /4 de 10|4 of 10/.test(await js("document.getElementById('hg-arch-btn').textContent")), 'de volta à vila, a arquitetura mostra 4 de 10 peças');

  // ---------- worlds 5 to 10: every station of the trail, every new lab poked through its own controls ----------
  // a lab counts as tried only when the visitor changes something: try its controls one by one until it does
  await js(`window.__labCtrls = function () {
    var box = document.getElementById('hg-lab'); if (!box) return [];
    return [...box.querySelectorAll('input[type=checkbox], input[type=radio], input[type=range], button:not([disabled])')]
      .filter(function (c) { return c.offsetParent !== null && !/Recome|Restart|Reset|exemplo|example/i.test(c.textContent || ''); });
  };
  window.__poke = function (i) {
    var c = window.__labCtrls()[i]; if (!c) return false;
    if (c.type === 'range') { var lo = +c.min || 0, hi = +c.max || 1; c.value = String(+c.value === hi ? lo : hi); c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); }
    else c.click();
    return true;
  };`);
  const poke = async id => {
    for (let i = 0; i < 10; i++) {
      if ((await state()).progress.tried[id]) return true;
      if (!(await js('window.__poke(' + i + ')'))) break;
      await sleep(450);
    }
    return !!(await state()).progress.tried[id];
  };
  const openEl = async (w, id) => { await js("HZ.game.openElement(window.WORLDS.find(w=>w.id==='" + w + "').elements.find(e=>e.id==='" + id + "'))"); await sleep(450); };
  const LATER = [
    { id: 'neuronios', n: 5, piece: 'mlp', extra: ['normalizacao'] },
    { id: 'treino', n: 6, piece: 'weights', extra: ['retropropagacao'] },
    { id: 'pos-treino', n: 7, piece: 'assistant', extra: ['agradar-jurado'] },
    { id: 'uso', n: 8, piece: 'published', extra: ['perdido-no-meio'] },
    { id: 'confianca', n: 9, piece: 'certificate', extra: ['calibracao'] },
    { id: 'agentes', n: 10, piece: 'tools', extra: [] },
    // the model fair: an extra stop with no piece, before the horizon
    { id: 'feira', n: '/feira|fair/i', piece: null, extra: [] }
  ];
  const axedLabs = {};
  for (const W of LATER) {
    const tag = typeof W.n === 'number' ? W.n : 'feira', label = typeof W.n === 'number' ? 'mundo ' + W.n : 'a feira';
    await enter(W.id, W.n);
    check(await js("HZ.engine.layout()") === 'side', 'o mundo ' + tag + ' é uma fase lateral');
    const trail = await js("window.WORLDS.find(w=>w.id==='" + W.id + "').elements.filter(e=>e.type==='element'&&e.level==='E').map(e=>({id:e.id,lab:e.lab||null}))");
    for (const e of trail) {
      await openEl(W.id, e.id);
      check((await state()).open === e.id, label + ': a estação "' + e.id + '" abre na ordem da trilha');
      if (e.lab) {
        check(await js("!!document.querySelector('#hg-lab .hz-lab-box, #hg-lab section')"), label + ': "' + e.id + '" abre o laboratório ' + e.lab);
        if (!axedLabs[e.lab]) { await runAxe('w' + tag + '-' + e.lab); axedLabs[e.lab] = true; }
        check(await poke(e.id), label + ': mexer em ' + e.lab + ' (' + e.id + ') conta como experimentado');
      }
    }
    // the optional labs behind doors, opened at the part their element is about
    for (const id of W.extra) {
      await openEl(W.id, id);
      const lab = await js("(window.WORLDS.find(w=>w.id==='" + W.id + "').elements.find(e=>e.id==='" + id + "')||{}).lab");
      await runAxe('w' + tag + '-' + id);
      check(await poke(id), label + ': o laboratório opcional ' + lab + ' (' + id + ') responde');
    }
    await js("var l=document.querySelector('#hg-lab .hz-lab-box, #hg-lab section'); if (l) l.scrollIntoView({block:'start'})");
    await shot('w' + tag + '-' + W.id);
    s = await state();
    check(s.progress.done[W.id] === true && (W.piece ? s.progress.pieces.includes(W.piece) : s.progress.pieces.length === 10), W.piece ? 'concluir o mundo ' + tag + ' dá a peça "' + W.piece + '"' : 'concluir a feira não dá peça (continuam 10)');
    await js("document.getElementById('hg-dialog-continue').click()");
    await sleep(500);
    check(await js("document.getElementById('hg-reward').open"), 'Continuar abre a recompensa de ' + label);
    await js("document.getElementById('hg-reward-back').click()");
    await sleep(700);
  }
  check(await js('HZ.errors.length') === 0, 'nenhum erro registrado nos mundos 5 a 10 e na feira');
  check((await state()).world === 'vila' && /10 de 10|10 of 10/.test(await js("document.getElementById('hg-arch-btn').textContent")), 'de volta à vila, a arquitetura mostra 10 de 10 peças');

  // ---------- the ending: the horizon at the end of the village road ----------
  check(/horizonte|horizon/i.test(await js("document.getElementById('hg-continue-btn').getAttribute('aria-label')")), 'com os 10 mundos feitos, o Continuar aponta para o horizonte');
  await js("document.getElementById('hg-continue-btn').click()");
  await sleep(900);
  check(await js("document.getElementById('hg-finale').open && document.getElementById('hg-finale-text').children.length >= 4"), 'o horizonte abre a cena final, com a história');
  check(await js("document.activeElement.id") === 'hg-finale-arch', 'o foco vai para a primeira ação da cena final');
  await runAxe('12-final');
  await shot('14-final');
  await js("document.getElementById('hg-finale-arch').click()");
  await sleep(300);
  check(await js("document.getElementById('hg-arch').open && document.querySelectorAll('#hg-arch-list .is-have').length === 10"), '"Ver a sua arquitetura" mostra as 10 peças');
  await key('Escape');
  await sleep(200);
  await js("document.getElementById('hg-continue-btn').click()");
  await sleep(300);
  check(/jornada inteira|whole journey/.test(await js("document.getElementById('hg-step-note').textContent")), 'depois do fim, o Continuar diz que a jornada foi percorrida');
  await js("var b=document.getElementById('hg-enc-btn'); b.focus(); b.click()");
  await sleep(300);
  await runAxe('8-enciclopedia');
  await shot('11-enciclopedia');
  await js("var q=document.getElementById('hg-enc-q'); q.value='peneira'; q.dispatchEvent(new Event('input'))"); await sleep(150);
  check(await js("var b=document.getElementById('hg-enc-body'); /peneira/i.test(b.textContent) && !/\\?\\?\\?/.test(b.textContent) && document.querySelectorAll('#hg-enc-body .hz-linklike').length < 6"), 'a busca da enciclopédia filtra os elementos (peneira)');
  // opening an entry redraws the list: the focus must stay on the entry, not fall to the page (2.4.3)
  await js("document.querySelector('#hg-enc-body .hz-linklike').focus()"); await key('Enter');
  check(await js("var a=document.activeElement; a.classList.contains('hz-linklike') && a.closest('#hg-enc-body') && a.getAttribute('aria-expanded') === 'true'"), 'abrir um verbete da enciclopédia (Enter) mantém o foco no verbete aberto (src/game/js/62-game/50-modals.js, renderEnc: devolver o foco ao botão depois de redesenhar)');
  await js("var q=document.getElementById('hg-enc-q'); q.value=''; q.dispatchEvent(new Event('input'))"); await sleep(100);
  await key('Escape');
  check(await js("document.activeElement.id") === 'hg-enc-btn', 'fechar a enciclopédia devolve o foco ao botão');

  // ---------- the guess meets what the lab showed, and the world challenge ----------
  await js("HZ.game.openElement(window.WORLDS.find(w=>w.id==='tokens').elements.find(e=>e.id==='tokenizador'))"); await sleep(400);
  check(await js("HZ.game.state().progress.tried.tokenizador ? /Seu palpite|Your guess/.test(document.getElementById('hg-guess-out').textContent) && /mostrou|showed/.test(document.getElementById('hg-guess-out').textContent) : true"), 'depois de mexer no laboratório, o palpite aparece ao lado do que o laboratório mostrou');
  await js("HZ.gc.closeElement()"); await sleep(200);
  await js("HZ.gc.startChallenge('tokens')"); await sleep(300);
  check(await js("document.getElementById('hg-challenge').open && document.activeElement.classList.contains('hg-challenge-q')"), 'o desafio do mundo abre numa janela e o foco vai para a pergunta');
  check(await js("!document.querySelector('#hg-challenge .hg-challenge-answer').textContent"), 'a resposta só aparece quando a pessoa pede');
  await runAxe('11b-desafio');
  for (let i = 0; i < 8 && await js("!!document.querySelector('#hg-challenge .hg-challenge-q')"); i++) {
    await js("document.querySelector('#hg-challenge-body .hg-actions button:not([hidden])').click()"); await sleep(120);
    if (i === 0) check(await js("!!document.querySelector('#hg-challenge .hg-challenge-answer').textContent && document.activeElement.textContent.length > 0"), 'pedir a resposta mostra a resposta e leva o foco para o próximo passo');
    await js("var b=document.querySelector('#hg-challenge-body .hg-actions button:not([hidden])'); if (b && document.querySelector('#hg-challenge .hg-challenge-q')) b.click()"); await sleep(120);
  }
  check(await js("!!document.querySelector('#hg-challenge .hg-challenge-done') && !/nota|pontos|score|points/i.test(document.querySelector('#hg-challenge .hg-challenge-done').textContent)"), 'o desafio termina com uma frase do personagem, sem nota');
  await key('Escape'); await sleep(150);
  check(await js("!document.getElementById('hg-challenge').open"), 'Esc fecha o desafio');

  // ---------- satisfaction survey: optional, labelled, and it never sends outside the published site ----------
  await js("HZ.gc.openSurvey('about')"); await sleep(250);
  check(await js("document.getElementById('hg-survey').open && document.querySelectorAll('#hg-survey fieldset legend').length >= 4"), 'a pesquisa de opinião abre numa janela, com perguntas em grupos com nome');
  await runAxe('12-pesquisa');
  await js("document.getElementById('hg-sv-send').click()"); await sleep(150);
  check(/pelo menos|at least/.test(await js("document.getElementById('hg-sv-status').textContent")), 'enviar sem responder nada pede ao menos uma resposta');
  await js("document.querySelector('input[name=hg-sv-rating][value=\"5\"]').click(); document.getElementById('hg-sv-send').click()"); await sleep(150);
  check(/site do jogo|game website/.test(await js("document.getElementById('hg-sv-status').textContent")), 'fora do site publicado a pesquisa avisa e não envia nada');
  await key('Escape'); await sleep(150);
  check(await js("!document.getElementById('hg-survey').open"), 'Esc fecha a pesquisa');

  check(await js('HZ.errors.length') === 0, 'nenhum erro registrado em HZ.errors');
  results.logs = logs;
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2));
  results.checks.forEach(c => console.log(c));
  Object.entries(results.axe).forEach(([k, v]) => {
    console.log('axe ' + k + ': ' + v.length + ' violação(ões)');
    v.forEach(x => console.log('  - [' + x.impact + '] ' + x.id + ' (' + x.n + '): ' + x.help + '\n      ' + x.nodes.join('\n      ')));
  });
  const unmeasured = [...new Set(Object.values(results.contrastToCheck || {}).flat())];
  console.log('contraste que o axe não mediu (conferir à mão): ' + unmeasured.length + (unmeasured.length ? '\n  ' + unmeasured.join('\n  ') : ''));
  console.log('logs:', logs.length ? logs.join('\n') : 'nenhum');
  ws.close(); chrome.kill();
  process.exit(results.checks.some(c => c.startsWith('FALHA')) || Object.values(results.axe).some(v => v.length) ? 1 : 0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
