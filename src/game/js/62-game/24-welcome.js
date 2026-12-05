/* Game controller: the welcome screen, then the opening (or straight to the profile). */
(function (G) {
  var $ = HZ.dom.$;
  // ---------- welcome: what the game is, then into the opening (or straight to the profile) ----------
  G.showWelcome = function showWelcome() {
    $('hg-welcome').hidden = false;
    $('hg-intro').hidden = true;
    $('hg-home').hidden = true;
    G.setScreen('welcome');
    G.drawWelcome();
    setTimeout(function () { $('hg-welcome-title').focus(); }, 0);
  };
  // from the particle you start as to the character you become
  G.drawWelcome = function drawWelcome() {
    if (!$('hg-welcome-from')) return;
    var A = HZ.prefs.flatArt && HZ.snes ? HZ.snes : HZ.pixel;
    G.drawInto($('hg-welcome-from'), A.character(0, 'down', 0, 0));
    G.drawInto($('hg-welcome-to'), A.character(0, 'down', 0, null));
    welcomeBg();
  };
  // behind the welcome, the village road in 16 bits goes by slowly while you walk (still with reduced motion)
  var bgRaf = 0, bgStart = 0;
  function now() { return (window.performance && performance.now()) || Date.now(); }
  var BG_PROPS = ['sign', 'portal', 'scroll', 'sieve', 'portal', 'book', 'w5-neuron', 'portal', 'judge-bot', 'w10-toolbox'];
  function welcomeBg() {
    var cv = $('hg-welcome-bg'), vila = G.WORLDS.vila;
    if (bgRaf) { cancelAnimationFrame(bgRaf); bgRaf = 0; }
    if (!cv || !vila || !HZ.snes || !HZ.prefs.flatArt) { if (cv) cv.hidden = true; return; }
    cv.hidden = false; bgStart = bgStart || now();
    var frame = function () {
      bgRaf = 0;
      if ($('hg-welcome').hidden) return;
      var box = cv.getBoundingClientRect(), W = Math.max(64, Math.ceil(box.width / 3)), H = Math.max(64, Math.ceil(box.height / 3));
      if (cv.width !== W) cv.width = W;
      if (cv.height !== H) cv.height = H;
      var g = cv.getContext('2d'), t = now() - bgStart, motion = HZ.motionOn(), cam = motion ? t * 0.025 : 120;
      g.imageSmoothingEnabled = false;
      var gy = HZ.sideEngine.backdrop(g, W, H, vila.theme, cam, t);
      // things of the journey along the road, and you walking among them
      for (var k = Math.floor(cam / 150) - 1; k * 150 - cam < W + 40; k++) {
        var name = BG_PROPS[((k % BG_PROPS.length) + BG_PROPS.length) % BG_PROPS.length];
        g.drawImage(HZ.snes.object(name, name === 'portal' ? 'open' : null), Math.round(k * 150 + 60 - cam), gy - 32);
      }
      var step = motion && Math.floor(t / 180) % 2 ? 1 : 0;
      g.drawImage(HZ.snes.character(G.profile ? G.profile.character : 0, 'right', step, null), Math.round(W * 0.3), gy - 32);
      if (motion) bgRaf = requestAnimationFrame(frame);
    };
    frame();
  }
  G.startJourney = function startJourney() {
    $('hg-welcome').hidden = true;
    G.setScreen('intro');
    HZ.emit('cue', 'forward');
    HZ.intro.start(G.showWizard);
  };
  G.showWizard = function showWizard() {
    $('hg-welcome').hidden = true;
    $('hg-intro').hidden = true;
    $('hg-home').hidden = false;
    G.setScreen('home');
    HZ.emit('ambience', 'overlook');
    G.showStep(0, true);
  };
  G.showStep = function showStep(n, focus) {
    var all = G.steps();
    G.wizardStep = Math.max(0, Math.min(all.length - 1, n));
    all.forEach(function (s, i) { s.hidden = i !== G.wizardStep; });
    var last = G.wizardStep === all.length - 1;
    $('hg-wizard-count').textContent = HZ.t('hgWizardCount', { n: G.wizardStep + 1, m: all.length });
    $('hg-wizard-bar').style.width = Math.round((G.wizardStep + 1) / all.length * 100) + '%';
    $('hg-step-back').hidden = G.wizardStep === 0;
    $('hg-step-next').hidden = last;
    $('hg-step-start').hidden = !last;
    if (last) G.recommend();
    if (!focus) return;
    // focus goes to the field of the question (the name box, or the chosen / first option)
    var s = all[G.wizardStep], f = s.querySelector('input[type=text]') || s.querySelector('input:checked') || s.querySelector('input');
    setTimeout(function () { if (f) f.focus(); }, 0);
  };
  G.wizardMove = function wizardMove(d) { HZ.emit('cue', d > 0 ? 'forward' : 'cardClose'); G.showStep(G.wizardStep + d, true); };


})(HZ.gc || (HZ.gc = {}));
