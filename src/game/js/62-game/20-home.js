/* Game controller: screens and the top bar, the home screen (profile → suggested trail) and the profile wizard, one question per screen (nothing is required, nothing is stored). */
(function (G) {
  var $ = HZ.dom.$, el = HZ.dom.el;
  // ---------- home ----------
  // the drawings outside the levels follow the same choice as the levels: 16 bits (default) or simple pixel art
  // which screen is on: styles follow data-screen, and the skip link always points at the visible main
  var SCREEN_MAIN = { welcome: 'hg-welcome', intro: 'hg-intro', home: 'hg-home', play: 'hg-main' };
  // the header and the world's bar are blocks of their own: their heights place everything below them
  var barIntro = false;
  G.barTimer = 0;
  G.foldBar = function foldBar(folded) {
    var top = $('hg-top');
    clearTimeout(G.barTimer);
    top.classList.toggle('is-folded', folded);
    top.classList.remove('is-pinned');
    $('hg-top-pin').setAttribute('aria-expanded', folded ? 'false' : 'true');
    G.measure();
  };
  G.barArrive = function barArrive() {
    if (barIntro) { G.foldBar(true); return; }
    barIntro = true;
    G.foldBar(false);
    G.barTimer = setTimeout(function () { G.foldBar(true); }, 9000);
  };
  G.measure = function measure() {
    var app = $('hg-app'), top = $('hg-top');
    app.style.setProperty('--hg-head', $('hg-header').offsetHeight + 'px');
    // opened over the game by hover or focus: the game keeps its place (the bar floats over it until it folds again)
    if (top && top.classList.contains('is-folded') && !top.classList.contains('is-pinned') && top.matches(':hover, :focus-within')) return;
    app.style.setProperty('--hg-bar', ($('hg-play').hidden || !top ? 0 : top.offsetHeight) + 'px');
    if (G.worldId && !$('hg-play').hidden) HZ.engine.resize();
  };
  G.setScreen = function setScreen(name) {
    $('hg-app').setAttribute('data-screen', name);
    // on phones the reading screens scroll as a page (80-mobile-scroll.css): each new screen starts at its top
    try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    setTimeout(G.measure, 0);
    var skip = document.querySelector('#hg-app .hz-skip');
    if (skip) skip.setAttribute('href', '#' + SCREEN_MAIN[name]);
  };
  G.art = function art() { return HZ.prefs.flatArt && HZ.snes ? HZ.snes : HZ.pixel; };
  G.drawInto = function drawInto(canvasEl, img) {
    var c = canvasEl.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, canvasEl.width, canvasEl.height);
    c.drawImage(img, 0, 0, canvasEl.width, canvasEl.height);
  };
  G.buildCharacters = function buildCharacters() {
    var box = $('hg-chars'), current = box.querySelector('input:checked');
    var chosen = current ? +current.value : (G.profile ? G.profile.character : 0);
    var descs = HZ.tData('hgCharacters') || [];
    HZ.dom.clear(box);
    for (var i = 0; i < HZ.pixel.PRESETS; i++) {
      var id = 'hg-char-' + i, cv = el('canvas', { width: '64', height: '64', class: 'hg-char-pic', 'aria-hidden': 'true' });
      var input = el('input', { type: 'radio', name: 'hg-char', value: String(i), id: id });
      if (i === chosen) input.checked = true;
      box.appendChild(el('label', { class: 'hg-char', for: id }, [input, cv, el('span', { class: 'hz-sr', text: HZ.t('hgCharN', { n: i + 1, desc: descs[i] || '' }) })]));
      G.drawInto(cv, G.art().character(i, 'down', 0, null)); // who you will become
    }
  };
  function formValue(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : null; }
  function suggestedTrail() {
    // the level you pick decides; without one, the reading style suggests (Simple: first steps; Technical: all the way in)
    var lvl = formValue('hg-level'), style = HZ.prefs.readStyle;
    if (lvl) return { start: 'start', use: 'complete', deep: 'deep' }[lvl] || 'complete';
    return style === 'simple' ? 'start' : style === 'technical' ? 'deep' : 'complete';
  }
  function trailName(t) { return HZ.t({ start: 'hgTrailStart', complete: 'hgTrailComplete', deep: 'hgTrailDeep' }[t]); }
  // the recommendation follows the answers; choosing another trail by hand is always allowed
  G.trailTouched = false;
  G.recommend = function recommend() {
    var t = suggestedTrail();
    $('hg-recommend').textContent = HZ.t('hgRecommend', { trail: trailName(t) });
    if (!G.trailTouched) document.querySelectorAll('input[name="hg-trail"]').forEach(function (r) { r.checked = r.value === t; });
  };
  G.startGame = function startGame(skip) {
    var name = skip ? '' : $('hg-name').value.trim().slice(0, 30);
    G.profile = {
      name: name, style: HZ.prefs.readStyle, level: skip ? null : formValue('hg-level'),
      character: skip ? 0 : +(formValue('hg-char') || 0), trail: skip ? 'complete' : (formValue('hg-trail') || suggestedTrail())
    };
    G.progress = { found: {}, tried: {}, done: {}, read: {}, pieces: [], visited: {}, bag: {} };
    G.lastStepId = null;
    HZ.engine.setCharacter(G.profile.character);
    HZ.engine.setPieces(0);
    $('hg-home').hidden = true;
    $('hg-play').hidden = false;
    G.setScreen('play');
    $('hg-hello').textContent = name ? HZ.t('hgHello', { name: name }) : HZ.t('hgHelloAnon');
    G.enterWorld('vila');
  };
  // back to the very beginning (from "About"): the progress of this visit is cleared and the welcome comes back
  G.restartJourney = function restartJourney() {
    HZ.voice.stop();
    G.closeElement(); G.closePanels();
    G.worldId = null;
    $('hg-play').hidden = true;
    G.progress = { found: {}, tried: {}, done: {}, read: {}, pieces: [], visited: {}, bag: {} };
    HZ.engine.setPieces(0);
    barIntro = false;
    G.showWelcome();
    HZ.dom.announce(HZ.t('hgRestartDone'));
  };
  G.restartAsk = function restartAsk(open) {
    $('hg-reset-confirm').hidden = !open;
    $('hg-reset').setAttribute('aria-expanded', open ? 'true' : 'false');
    var target = open ? $('hg-reset-yes') : $('hg-reset');
    setTimeout(function () { target.focus(); }, 0); // after the box shows or hides
  };
  G.backHome = function backHome() {
    G.closeElement(); G.closePanels();
    G.worldId = null;
    $('hg-play').hidden = true;
    G.showWizard();
  };

  // ---------- the profile, one question per screen (nothing is required, nothing is stored) ----------
  G.wizardStep = 0;
  G.steps = function steps() { return Array.prototype.slice.call(document.querySelectorAll('#hg-profile .hg-step')); };

})(HZ.gc || (HZ.gc = {}));
