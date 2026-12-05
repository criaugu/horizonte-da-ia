/* The opening: a short story in five scenes that explains the game before any question.
   Each scene has a pixel animation drawn by code, a title and a text that types itself in (the full
   text is in the page at once for screen readers; the typing is only visual). "Continue" moves on,
   "Skip intro" goes straight to the profile. Everything still with reduced motion. Texts: data/ui. */
HZ.intro = (function () {
  var $ = HZ.dom.$, P = null;
  var scenes = [], i = 0, onDone = null, raf = 0, sceneStart = 0, typed = null;
  function now() { return (window.performance && performance.now()) || Date.now(); }

  function render() {
    scenes = HZ.tData('hgIntroScenes') || [];
    if (!scenes.length) return;
    var sc = scenes[i];
    $('hg-intro-count').textContent = HZ.t('hgIntroCount', { n: i + 1, m: scenes.length });
    $('hg-intro-title').textContent = sc.title;
    $('hg-intro-bar').style.width = Math.round((i + 1) / scenes.length * 100) + '%';
    var box = HZ.dom.clear($('hg-intro-text'));
    // what a screen reader gets: the whole sentence; what the eyes get: the same sentence typing itself in
    box.appendChild(HZ.dom.el('span', { class: 'hz-sr', text: sc.text }));
    typed = HZ.dom.el('span', { 'aria-hidden': 'true', text: HZ.motionOn() ? '' : sc.text });
    box.appendChild(typed);
    $('hg-intro-next').textContent = HZ.t(i === scenes.length - 1 ? 'hgStart' : 'hgNextBtn');
    sceneStart = now();
    loop();
  }
  function next() {
    if (i < scenes.length - 1) { i++; HZ.emit('cue', 'forward'); render(); $('hg-intro-title').focus(); }
    else finish();
  }
  function finish() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    $('hg-intro').hidden = true;
    HZ.voice.stop();
    if (onDone) onDone();
  }
  function loop() {
    if (raf) cancelAnimationFrame(raf);
    var step = function () {
      raf = 0;
      if ($('hg-intro').hidden) return;
      var t = now() - sceneStart, sc = scenes[i];
      if (typed && HZ.motionOn()) typed.textContent = sc.text.slice(0, Math.min(sc.text.length, Math.floor(t / 22)));
      draw(sc.visual, t);
      if (HZ.motionOn()) raf = requestAnimationFrame(step);
    };
    step();
  }

  // ---------- the scenes, drawn on a 160 × 60 grid ----------
  // in 16 bits (the default) the canvas has twice the pixels and the drawings come from HZ.snes
  var GROUND_THEME = { floor: '#3f8f4e', floorAlt: '#5e3c1c', wall: '#2f6b3a' };
  function draw(visual, t) {
    var hi = !!(HZ.prefs.flatArt && HZ.snes), k = hi ? 2 : 1;
    P = hi ? HZ.snes : HZ.pixel;
    var cv = $('hg-intro-canvas'), g = cv.getContext('2d'), W = 160, H = 60, motion = HZ.motionOn();
    if (cv.width !== W * k) { cv.width = W * k; cv.height = H * k; }
    g.setTransform(k, 0, 0, k, 0, 0);
    g.imageSmoothingEnabled = false;
    var dotSize = hi ? 0.5 : 1;
    g.fillStyle = '#060912'; g.fillRect(0, 0, W, H);
    var star = function (k) { var x = Math.sin(k * 91.7) * 43758.5; return x - Math.floor(x); };
    for (var s = 0; s < 50; s++) { g.fillStyle = 'rgba(185,164,255,' + (0.15 + 0.35 * star(s + 3)) + ')'; g.fillRect(Math.floor(star(s) * W / dotSize) * dotSize, Math.floor(star(s + 7) * H / dotSize) * dotSize, dotSize, dotSize); }
    var pulse = motion ? (Math.sin(t / 300) + 1) / 2 : 1;
    if (visual === 'boot') {
      // among the dim numbers, one lights up
      var on = !motion || t > 600;
      g.fillStyle = on ? '#ffffff' : '#3d4a6b'; g.fillRect(W / 2 - 1, H / 2 - 1, 2, 2);
      if (on) { g.fillStyle = 'rgba(245,225,164,' + (0.25 + 0.35 * pulse) + ')'; g.fillRect(W / 2 - 3, H / 2 - 3, 6, 6); g.fillRect(W / 2 - 1, H / 2 - 5, 2, 10); g.fillRect(W / 2 - 5, H / 2 - 1, 10, 2); }
    } else if (visual === 'particle') {
      var sz = 32 + Math.round(pulse * 4);
      g.drawImage(P.character(0, 'down', 0, 0), Math.round(W / 2 - sz / 2), Math.round(H / 2 - sz / 2 - 4), sz, sz);
    } else if (visual === 'stages') {
      // a particle becomes a cloud, a silhouette, a character
      var stages = [0, 1, 3, 10], lit = motion ? Math.floor(t / 900) % 4 : 3;
      stages.forEach(function (st, k) {
        var x = 14 + k * 38;
        g.globalAlpha = k <= lit ? 1 : 0.35;
        g.drawImage(P.character(4, 'down', 0, st), x, 14, 32, 32);
        g.globalAlpha = 1;
        if (k < 3) { g.fillStyle = '#ffd76a'; g.fillRect(x + 33, 30, 3, 1); g.fillRect(x + 35, 29, 1, 3); }
      });
    } else if (visual === 'portals') {
      for (var p = 0; p < 10; p++) {
        var open = p === 0, img = P.object('portal', open ? 'open' : 'building');
        if (hi) {
          // 32 art pixels in 16 units: whole pixels, no squeezing
          g.drawImage(img, 4 + p * 15, 22, 16, 16);
          var num = HZ.snes.badge('number', p + 1);
          g.drawImage(num, Math.round(12 + p * 15 - num.width / 4), 11, num.width / 2, num.height / 2);
        } else {
          g.drawImage(img, 5 + p * 15, 22, 14, 14);
          g.drawImage(P.number(p + 1), 9 + p * 15, 12, (p === 9 ? 11 : 7), 9);
        }
      }
      var dot = motion ? Math.floor(t / 160) % 10 : 0;
      g.fillStyle = '#ffd76a'; g.fillRect(11 + dot * 15, 40, 2, 2);
    } else {
      // walking towards the horizon
      g.fillStyle = '#e8a35c'; g.fillRect(0, 40, W, hi ? 0.5 : 1);
      if (hi) {
        // the ground in 16-bit tiles (a tile is 32 × 40 art pixels: 16 × 20 here, grass tufts above the line)
        for (var tx = 0; tx < W; tx += 16) g.drawImage(HZ.snes.tile('top', GROUND_THEME, (tx / 16) % 4), tx, 40, 16, 20);
      } else { g.fillStyle = '#3f8f4e'; g.fillRect(0, 44, W, 16); }
      var x = motion ? Math.floor((t / 40) % (W + 16)) - 16 : W / 2 - 8;
      g.drawImage(P.character(0, 'right', motion && Math.floor(t / 150) % 2 ? 1 : 0, null), x, 28, 16, 16);
    }
  }

  return {
    start: function (done) {
      onDone = done; i = 0;
      $('hg-intro').hidden = false;
      $('hg-intro-next').onclick = next;
      $('hg-intro-skip').onclick = finish;
      render();
      setTimeout(function () { $('hg-intro-title').focus(); }, 0);
    },
    refresh: function () { if (!$('hg-intro').hidden) render(); }
  };
})();
