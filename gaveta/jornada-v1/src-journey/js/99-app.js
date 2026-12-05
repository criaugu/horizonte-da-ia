/* App controller: boots the journey, turns routes into states and views, keeps the HUD, the card
   and the world in sync, and handles input (buttons, arrows, wheel, swipe, chapter map — no WASD).
   The intro is plain DOM and usable at once; the 3D world is built afterwards in small chunks
   with a real progress indicator, and the journey works in text mode until (or without) it. */
HZ.app = (function () {
  var $ = HZ.dom.$, el = HZ.dom.el, S = HZ.STATES;
  var route = { mode: 'intro' };
  var shownScene = null, labCleanup = null, labScene = null, lastJourneyRoute = null;
  var textMode = false;

  // ---------- i18n of the static shell ----------
  function applyStaticText() {
    document.documentElement.lang = HZ.prefs.lang === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('#hz-app [data-i18n]').forEach(function (n) { n.textContent = HZ.t(n.getAttribute('data-i18n')); });
    document.querySelectorAll('#hz-app [data-i18n-aria]').forEach(function (n) {
      var spec = n.getAttribute('data-i18n-aria').split(':');
      n.setAttribute(spec[0], HZ.t(spec[1]));
    });
    var back = $('hz-atlas-back');
    if (back) back.textContent = '← ' + HZ.t('hzBackToJourney');
    syncControls();
  }
  function syncControls() {
    document.querySelectorAll('[data-hz-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-hz-lang') === HZ.prefs.lang ? 'true' : 'false'); });
    document.querySelectorAll('[data-hz-level]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-hz-level') === HZ.prefs.level ? 'true' : 'false'); });
    document.querySelectorAll('input[name="hz-level"]').forEach(function (r) { r.checked = r.value === HZ.prefs.level; });
    document.querySelectorAll('[data-hz-pref]').forEach(function (c) { c.checked = !!HZ.prefs[c.getAttribute('data-hz-pref')]; });
    var tm = $('hz-describe-toggle');
    if (tm) tm.checked = textMode;
    // toggle buttons keep a constant name and expose their state only through aria-pressed;
    // changing both the label and the state makes screen readers announce a contradiction
    $('hz-pause').setAttribute('aria-pressed', HZ.prefs.paused ? 'true' : 'false');
    $('hz-sound-btn').setAttribute('aria-pressed', HZ.prefs.sound ? 'true' : 'false');
    var vol = Math.round(HZ.prefs.soundVolume * 100);
    $('hz-volume').value = String(vol);
    $('hz-volume').setAttribute('aria-valuetext', vol + '%');
    $('hz-volume-out').textContent = vol + '%';
    var canSound = HZ.sound.supported();
    document.querySelectorAll('.hz-sound-ctl').forEach(function (n) { n.hidden = !canSound; });
    document.querySelectorAll('.hz-sound-missing').forEach(function (n) { n.hidden = canSound; });
    // the sub-options only matter while sound is on
    document.querySelectorAll('[data-hz-pref="soundAmbient"], [data-hz-pref="soundEffects"], #hz-volume').forEach(function (n) { n.disabled = !HZ.prefs.sound; });
    document.body.classList.toggle('hz-reduced', !!HZ.prefs.reduceMotion);
    document.body.classList.toggle('hz-large', !!HZ.prefs.largeText);
    document.body.classList.toggle('hz-paused', !!HZ.prefs.paused);
    document.body.classList.toggle('hz-text-mode', textMode || !HZ.gfx.webglSupported());
    var resume = $('hz-resume');
    var last = HZ.router.parse(HZ.store.get(HZ.KEYS.lastRoute) || '');
    var sc = last.mode === 'journey' && HZ.scene(last.scene);
    resume.hidden = !sc || sc._index === 0;
    if (sc) resume.textContent = HZ.t('hzResumeAt', { title: HZ.tx(sc).title });
  }

  // ---------- route → state ----------
  function sceneOrFirst(id) { return HZ.scene(id) ? id : HZ.data.scenes[0].id; }
  function applyRoute(r) {
    // sanitise: unknown ids are dropped (never trust the URL)
    if (r.mode === 'journey') {
      if (!HZ.scene(r.scene)) { HZ.dom.announce(HZ.t('hzSceneMissing')); r = { mode: 'journey', scene: sceneOrFirst(null) }; HZ.router.navigate(r, { replace: true }); return; }
      var st = r.stop && HZ.stop(r.stop);
      if (r.stop && (!st || st.scene !== r.scene)) r.stop = null;
      if (r.concept && !HZ.itemMeta(r.concept)) r.concept = null;
    }
    if (r.mode === 'atlas' && r.concept && !HZ.itemMeta(r.concept)) r.concept = null;
    var prev = route;
    route = r;
    try {
      if (r.mode === 'intro') showIntro();
      else if (r.mode === 'atlas') showAtlas(r);
      else showJourney(r, prev);
    } catch (e) { HZ.reportError(e); }
    document.body.setAttribute('data-hz-state', HZ.state.current);
    $('hz-app').setAttribute('data-state', HZ.state.current);
    updateInsets();
  }

  // the free part of the screen (outside the guide and the card) is where the 3D composition is centred
  function updateInsets() {
    if (!HZ.world.ready) return;
    var w = window.innerWidth, l = 0, r = 0;
    if (w > 640) {
      if (route.mode === 'intro') {
        var ii = document.querySelector('.hz-intro-inner');
        if (ii && !$('hz-intro').hidden) l = ii.getBoundingClientRect().right;
      } else {
        var g = $('hz-main');
        if (g && g.offsetParent !== null && !g.classList.contains('is-collapsed')) l = g.getBoundingClientRect().right;
        var c = $('hz-card');
        if (c && !c.hidden) r = c.getBoundingClientRect().width;
      }
    }
    HZ.world.setInsets(l, r);
  }

  function leaveAtlas() {
    if (HZ.state.current === S.ATLAS_BODY) {
      HZ.atlasBridge.exit();
      $('hz-app').hidden = false;
      ensureWorld();
    }
  }

  function showIntro() {
    leaveAtlas();
    HZ.state.set(S.INTRO, false);
    $('hz-intro').hidden = false;
    $('hz-hud').hidden = true;
    HZ.card.hide();
    unmountLab();
    shownScene = null;
    if (HZ.world.ready) { HZ.world.go(HZ.data.scenes[0].id); HZ.world.setStop(null); }
    HZ.emit('scene', HZ.data.scenes[0]);
    describeIntroStage();
    document.title = HZ.t('hzDocTitle');
    setTimeout(function () { var b = $('hz-start'); if (b && document.activeElement === document.body) b.focus(); }, 0);
  }

  // behind the intro the overlook is on screen: the image needs its text alternative there too (WCAG 1.1.1)
  function describeIntroStage() {
    var t = HZ.tx(HZ.data.scenes[0]);
    $('hz-stage-label').textContent = HZ.t('hzStageLabel', { title: t.title });
    $('hz-phenomenon').textContent = t.phenomenon;
  }

  function showAtlas(r) {
    var wasAtlas = HZ.state.current === S.ATLAS_BODY;
    HZ.state.set(S.ATLAS_BODY, false);
    if (!wasAtlas) {
      unmountLab();
      HZ.card.hide();
      shownScene = null;
      if (HZ.atlasBridge.available()) {
        // one heavy scene at a time: release the journey's GPU resources before the atlas starts
        HZ.world.dispose();
        $('hz-app').hidden = true;
      } else {
        $('hz-intro').hidden = true;
        $('hz-hud').hidden = true;
      }
    }
    HZ.atlasBridge.enter(r.concept);
    document.title = HZ.t('title');
  }

  function showJourney(r, prev) {
    leaveAtlas();
    var view = r.stop || r.concept ? S.CONCEPT_DETAIL : S.JOURNEY_SCENE;
    HZ.state.set(view, HZ.prefs.paused);
    $('hz-intro').hidden = true;
    $('hz-hud').hidden = false;
    var sc = HZ.scene(r.scene), changed = shownScene !== r.scene;
    if (changed) {
      shownScene = r.scene;
      if (HZ.world.ready) {
        if (!HZ.motionOn() && !HZ.prefs.paused) flashCut();
        HZ.world.go(r.scene);
      }
      mountLab(sc);
      HZ.emit('scene', sc);
      HZ.dom.announce(HZ.t('hzArrivedAt', { progress: progressText(sc), title: HZ.tx(sc).title, question: HZ.tx(sc).question }));
    }
    if (HZ.world.ready) HZ.world.setStop(r.stop);
    renderCard(r, !prev || prev.mode !== 'journey' || prev.stop !== r.stop || prev.concept !== r.concept);
    renderHud();
    document.title = HZ.tx(sc).title + ' · ' + HZ.t('hzDocTitle');
    lastJourneyRoute = { mode: 'journey', scene: r.scene, stop: r.stop, concept: r.concept };
    HZ.store.set(HZ.KEYS.lastRoute, HZ.router.format(lastJourneyRoute));
  }

  function flashCut() {
    var f = $('hz-fade');
    f.classList.remove('is-cut');
    void f.offsetWidth; // restart the CSS animation
    f.classList.add('is-cut');
  }

  // ---------- HUD ----------
  function progressText(sc) {
    return sc.chapter === 0 ? HZ.t('hzStartPoint') : HZ.t('hzChapterNofM', { n: sc.chapter, m: HZ.lastChapter() });
  }
  function buildChapterStrip() {
    var ol = HZ.dom.clear($('hz-chapter-strip'));
    HZ.data.scenes.forEach(function (sc) {
      var t = HZ.tx(sc), dim = HZ.dimension(sc.dimension);
      ol.appendChild(el('li', null, [el('button', {
        type: 'button', class: 'hz-chapter', 'data-scene': sc.id,
        'aria-label': HZ.t('hzRegionAria', { n: sc.chapter, title: t.title, dimension: dim ? HZ.tx(dim).name : HZ.t('hzOverview') }),
        title: sc.chapter + '. ' + t.title,
        onclick: function () { goScene(sc.id); }
      }, [HZ.dom.dimMark(sc.dimension), el('span', { class: 'hz-chapter-num', text: String(sc.chapter) })])]));
    });
  }
  function renderHud() {
    var sc = HZ.scene(route.scene);
    if (!sc) return;
    var t = HZ.tx(sc), dim = HZ.dimension(sc.dimension);
    $('hz-progress-text').textContent = progressText(sc);
    $('hz-dim-text').textContent = dim ? HZ.tx(dim).name : HZ.t('hzOverview');
    $('hz-scene-title').textContent = t.title;
    $('hz-stage-label').textContent = HZ.t('hzStageLabel', { title: t.title });
    $('hz-guide-q').textContent = t.question;
    $('hz-guide-take').textContent = t.takeaway;
    var st = route.stop && HZ.stop(route.stop);
    $('hz-phenomenon').textContent = st ? HZ.tx(st).phenomenon : t.phenomenon;
    var f = HZ.visualFactories[sc.visual];
    $('hz-simplified').hidden = !(f && f.simplified);
    document.querySelectorAll('.hz-chapter').forEach(function (b) {
      var on = b.getAttribute('data-scene') === sc.id;
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    // stops of this scene
    var list = HZ.dom.clear($('hz-stop-list'));
    var planned = sc.stops || [];
    $('hz-stops').hidden = !planned.length;
    planned.forEach(function (id, i) {
      var stop = HZ.stop(id);
      if (!stop) {
        list.appendChild(el('li', { class: 'hz-stop is-missing' }, [el('span', { text: HZ.t('hzStopInProductionShort') })]));
        return;
      }
      var cur = route.stop === id;
      list.appendChild(el('li', { class: 'hz-stop' + (cur ? ' is-current' : '') }, [
        el('button', { type: 'button', class: 'hz-stop-btn', 'aria-current': cur ? 'step' : null, onclick: function () {
          HZ.router.navigate({ mode: 'journey', scene: sc.id, stop: id });
          setTimeout(HZ.card.focusTitle, 0);
        } }, [
          el('span', { class: 'hz-stop-num', text: String(i + 1) }), ' ', HZ.tx(stop).title,
          stop.essential ? null : el('span', { class: 'hz-tag', text: HZ.t('hzDeepDive') })
        ])
      ]));
    });
    var missing = HZ.missingStops(sc.id).length;
    $('hz-stops-note').textContent = missing ? HZ.t('hzStopsMissing', { n: missing }) : '';
    // prev / next along the linear route
    var beats = HZ.beats(HZ.prefs.level), i = HZ.beatIndex(beats, sc.id, route.stop && HZ.stop(route.stop) && (HZ.prefs.level === 'deep' || HZ.stop(route.stop).essential) ? route.stop : null);
    $('hz-prev').disabled = i <= 0;
    $('hz-next').disabled = i >= beats.length - 1;
    $('hz-prev').textContent = '← ' + HZ.t('hzBack');
    $('hz-next').textContent = HZ.t(sc._index === HZ.data.scenes.length - 1 && i >= beats.length - 1 ? 'hzEnd' : 'hzContinue') + ' →';
    $('hz-step').textContent = HZ.t('hzStepNofM', { n: i + 1, m: beats.length });
    var gt = $('hz-guide-toggle');
    var collapsed = $('hz-main').classList.contains('is-collapsed');
    gt.textContent = HZ.t(collapsed ? 'hzGuideShow' : 'hzGuideHide');
    gt.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  }

  function mountLab(sc) {
    unmountLab();
    var box = HZ.dom.clear($('hz-lab'));
    var mount = HZ.labs[sc.visual];
    labScene = sc.id;
    if (mount) { try { labCleanup = mount(box); } catch (e) { HZ.reportError(e); } }
    box.hidden = !mount;
  }
  function unmountLab() {
    if (typeof labCleanup === 'function') try { labCleanup(); } catch (e) { HZ.reportError(e); }
    labCleanup = null; labScene = null;
    HZ.dom.clear($('hz-lab'));
  }

  // with a card open on screens narrower than 1600px, the guide shrinks to its question so the
  // scene keeps a usable centre; it comes back when the card closes (unless the visitor chose otherwise)
  var autoCollapsed = false;
  // a scene with a lab keeps the guide open: the lab lives there and is the heart of the scene
  function sceneHasLab() { var sc = HZ.scene(route.scene); return !!(sc && HZ.labs[sc.visual]); }
  function autoGuide(cardOpen) {
    var g = $('hz-main');
    if (cardOpen && window.innerWidth < 1600 && window.innerWidth > 640 && !g.classList.contains('is-collapsed') && !sceneHasLab()) { g.classList.add('is-collapsed'); autoCollapsed = true; }
    else if (!cardOpen && autoCollapsed) { g.classList.remove('is-collapsed'); autoCollapsed = false; }
  }
  function renderCard(r, isNew) {
    if (r.concept) {
      var back = r.stop ? HZ.t('hzBackToStop') : HZ.t('hzBackToScene');
      HZ.card.show(HZ.card.renderConcept(r.concept, back, function () {
        HZ.router.navigate({ mode: 'journey', scene: r.scene, stop: r.stop });
      }));
    } else if (r.stop) {
      HZ.card.show(HZ.card.renderStop(HZ.stop(r.stop), r.scene));
    } else {
      if (!$('hz-card').hidden) HZ.emit('cue', 'cardClose');
      HZ.card.hide();
      autoGuide(false);
      return;
    }
    autoGuide(true);
    if (isNew) {
      HZ.emit('cue', 'cardOpen');
      HZ.dom.announce(HZ.t('hzCardOpened', { title: ($('hz-card-title') || {}).textContent || '' }));
    }
  }

  // ---------- navigation ----------
  function step(dir) {
    if (!HZ.state.inJourney()) return;
    var beats = HZ.beats(HZ.prefs.level);
    var cur = route.stop && HZ.stop(route.stop) && (HZ.prefs.level === 'deep' || HZ.stop(route.stop).essential) ? route.stop : null;
    var i = HZ.beatIndex(beats, route.scene, cur);
    // a deep stop read in Essential sits after its scene beat: moving forward continues from there
    var b = beats[i + dir];
    if (!b) {
      // the edges of the route are said out loud, not only shown by a disabled button
      HZ.emit('cue', 'boundary');
      HZ.dom.announce(HZ.t(dir > 0 ? 'hzRouteEnd' : 'hzRouteStart'));
      return;
    }
    HZ.emit('cue', dir > 0 ? 'forward' : 'back');
    HZ.router.navigate({ mode: 'journey', scene: b.scene, stop: b.stop });
  }
  function goScene(id) {
    if (id !== route.scene) HZ.emit('cue', 'arrive');
    HZ.router.navigate({ mode: 'journey', scene: id });
  }
  function openConcept(id) {
    if (HZ.state.current === S.ATLAS_BODY) { HZ.router.navigate({ mode: 'atlas', concept: id }); return; }
    HZ.router.navigate({ mode: 'journey', scene: route.scene || sceneOrFirst(null), stop: route.stop || null, concept: id });
    setTimeout(HZ.card.focusTitle, 0);
  }
  function goAtlas(concept) { HZ.router.navigate({ mode: 'atlas', concept: concept || null }); }
  function closeCard() {
    if (route.mode === 'atlas') { HZ.router.navigate({ mode: 'atlas' }); return; }
    if (route.concept) HZ.router.navigate({ mode: 'journey', scene: route.scene, stop: route.stop });
    else HZ.router.navigate({ mode: 'journey', scene: route.scene });
    setTimeout(function () { var n = $('hz-next'); if (n) n.focus(); }, 0);
  }

  // ---------- preferences ----------
  function setLevel(level) { if (HZ.LEVELS.indexOf(level) !== -1) HZ.setPref('level', level); }
  function setLang(lang) { if (HZ.LANGS.indexOf(lang) !== -1) HZ.setPref('lang', lang); }
  function onPref(ev) {
    if (ev.name === 'lang') {
      HZ.labState.inference.reset(); // the demo words belong to a language
      applyStaticText();
      buildChapterStrip();
      if (HZ.world.ready) HZ.world.each(function (inst) { if (inst.onLang) inst.onLang(); });
      if (route.mode === 'journey') { var sc = HZ.scene(route.scene); mountLab(sc); }
      if (route.mode === 'intro') describeIntroStage();
    }
    if (ev.name === 'lang' || ev.name === 'level') {
      if (route.mode === 'journey') { renderCard(route, false); renderHud(); }
      if (route.mode === 'atlas') { HZ.atlasBridge.syncPrefs(); if (!HZ.atlasBridge.available()) HZ.atlasBridge.enter(route.concept); }
      HZ.map.refresh();
      if (route.mode === 'journey' && ev.name === 'level' && labScene) { /* labs don't depend on level */ }
    }
    if (['reduceMotion', 'paused', 'largeText', 'arrowKeys', 'soundAmbient', 'soundEffects'].indexOf(ev.name) !== -1) HZ.emit('cue', ev.value ? 'toggleOn' : 'toggleOff');
    if (ev.name === 'sound') HZ.dom.announce(HZ.t(ev.value ? 'hzSoundOn' : 'hzSoundOff'));
    if (ev.name === 'reduceMotion' || ev.name === 'paused') {
      if (!HZ.motionOn() && HZ.world.ready) HZ.world.finishTransition();
      if (ev.name === 'paused' && HZ.state.inJourney()) HZ.state.set(HZ.state.view(), HZ.prefs.paused);
      if (HZ.world.ready) HZ.world.invalidate();
      $('hz-app').setAttribute('data-state', HZ.state.current);
      HZ.dom.announce(HZ.t(HZ.prefs.paused ? 'hzMotionPaused' : HZ.motionOn() ? 'hzMotionOn' : 'hzMotionReduced'));
    }
    syncControls();
  }

  function setTextMode(on) {
    textMode = on;
    if (on) HZ.world.stop(); else if (HZ.world.ready && route.mode !== 'atlas') HZ.world.start();
    else ensureWorld();
    syncControls();
  }

  // ---------- 3D world (lazy, chunked, with progress) ----------
  function ensureWorld() {
    if (!HZ.gfx.webglSupported() || textMode || HZ.world.ready || HZ.world.building) return;
    var bar = $('hz-progress-bar'), txt = $('hz-loading-text'), box = $('hz-loading');
    box.hidden = false;
    box.setAttribute('aria-busy', 'true');
    txt.textContent = HZ.t('hzLoading', { pct: 0 });
    HZ.world.build($('hz-stage'), $('hz-labels'), function (k) {
      var pct = Math.round(k * 100);
      bar.style.width = pct + '%';
      txt.textContent = HZ.t('hzLoading', { pct: pct });
    }, function (ok) {
      box.setAttribute('aria-busy', 'false');
      if (!ok) { txt.textContent = HZ.t('hzLoadFailed'); document.body.classList.add('hz-text-mode'); return; }
      txt.textContent = HZ.t('hzLoaded');
      setTimeout(function () { box.hidden = true; }, 1600);
      document.body.classList.add('hz-world-ready');
      updateInsets();
      var sc = route.mode === 'journey' ? route.scene : HZ.data.scenes[0].id;
      HZ.world.go(sc, { instant: true, force: true });
      HZ.world.setStop(route.mode === 'journey' ? route.stop : null);
      if (route.mode === 'atlas') HZ.world.dispose();
    });
  }

  // ---------- input ----------
  function editable(t) {
    return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  }
  // the skip link moves focus, it doesn't touch the URL: "#hz-main" is not a route, and following it
  // as a link used to send keyboard users back to the intro (WCAG 2.4.1)
  function skipToContent(e) {
    e.preventDefault();
    var target = !$('hz-hud').hidden ? $('hz-main') : !$('hz-intro').hidden ? $('hz-intro') : $('hz-atlas-text');
    if (!target) return;
    if (target.id === 'hz-main' && target.classList.contains('is-collapsed')) { target.classList.remove('is-collapsed'); renderHud(); updateInsets(); }
    try { target.focus({ preventScroll: false }); } catch (err) { target.focus(); }
  }
  function bind() {
    document.querySelector('.hz-skip').addEventListener('click', skipToContent);
    $('hz-sound-btn').addEventListener('click', function () { HZ.setPref('sound', !HZ.prefs.sound); });
    $('hz-volume').addEventListener('input', function () {
      HZ.setPref('soundVolume', HZ.clamp(parseInt(this.value, 10) / 100 || 0, 0, 1));
      syncControls();
    });
    $('hz-start').addEventListener('click', function () { goScene(HZ.data.scenes[0].id); });
    $('hz-resume').addEventListener('click', function () {
      var r = HZ.router.parse(HZ.store.get(HZ.KEYS.lastRoute) || '');
      HZ.router.navigate(r.mode === 'journey' ? r : { mode: 'journey', scene: sceneOrFirst(null) });
    });
    $('hz-enter-atlas').addEventListener('click', function () { goAtlas(null); });
    $('hz-atlas-btn').addEventListener('click', function () { goAtlas(null); });
    $('hz-home').addEventListener('click', function () { HZ.router.navigate({ mode: 'intro' }); });
    $('hz-prev').addEventListener('click', function () { step(-1); });
    $('hz-next').addEventListener('click', function () { step(1); });
    $('hz-map-btn').addEventListener('click', HZ.map.open);
    $('hz-map-close').addEventListener('click', HZ.map.close);
    $('hz-map').addEventListener('close', function () { /* native Esc */ });
    $('hz-card-close').addEventListener('click', closeCard);
    $('hz-pause').addEventListener('click', function () { HZ.setPref('paused', !HZ.prefs.paused); });
    $('hz-atlas-text-back').addEventListener('click', backToJourney);
    var atlasBack = $('hz-atlas-back');
    if (atlasBack) atlasBack.addEventListener('click', backToJourney);
    $('hz-a11y-btn').addEventListener('click', function () {
      var p = $('hz-a11y'), open = p.hidden;
      p.hidden = !open;
      this.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var f = p.querySelector('input'); if (f) f.focus(); }
    });
    $('hz-guide-toggle').addEventListener('click', function () {
      $('hz-main').classList.toggle('is-collapsed');
      autoCollapsed = false;
      renderHud();
      updateInsets();
    });
    $('hz-describe-toggle').addEventListener('change', function () { setTextMode(this.checked); });
    document.querySelectorAll('[data-hz-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-hz-lang')); }); });
    document.querySelectorAll('[data-hz-level]').forEach(function (b) { b.addEventListener('click', function () { setLevel(b.getAttribute('data-hz-level')); }); });
    document.querySelectorAll('input[name="hz-level"]').forEach(function (r) { r.addEventListener('change', function () { if (r.checked) setLevel(r.value); }); });
    document.querySelectorAll('[data-hz-pref]').forEach(function (c) { c.addEventListener('change', function () { HZ.setPref(c.getAttribute('data-hz-pref'), c.checked); }); });

    document.addEventListener('keydown', function (e) {
      if (HZ.state.current === S.ATLAS_BODY || HZ.state.current === S.INTRO) return;
      if (e.key === 'Escape') {
        if (!$('hz-a11y').hidden) { $('hz-a11y').hidden = true; $('hz-a11y-btn').setAttribute('aria-expanded', 'false'); $('hz-a11y-btn').focus(); return; }
        if (HZ.map.isOpen()) return; // the dialog closes itself
        if (!$('hz-card').hidden) { closeCard(); return; }
        return;
      }
      if (!HZ.prefs.arrowKeys || e.altKey || e.ctrlKey || e.metaKey || editable(e.target) || HZ.map.isOpen()) return;
      // inside a panel that scrolls (card, guide, settings), up/down keep scrolling it; left/right still move along
      var vertical = e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'PageUp' || e.key === 'PageDown';
      if (vertical && ($('hz-card').contains(e.target) || $('hz-main').contains(e.target) || $('hz-a11y').contains(e.target))) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
    });
    // wheel and swipe over the scene (not over panels, which scroll themselves)
    var stage = $('hz-stage'), acc = 0, lockUntil = 0, accTimer = 0;
    stage.addEventListener('wheel', function (e) {
      if (!HZ.state.inJourney()) return;
      e.preventDefault();
      var now = Date.now();
      if (now < lockUntil) return;
      acc += e.deltaY;
      clearTimeout(accTimer);
      accTimer = setTimeout(function () { acc = 0; }, 260);
      if (Math.abs(acc) > 70) { step(acc > 0 ? 1 : -1); acc = 0; lockUntil = now + 1000; }
    }, { passive: false });
    var ty = null;
    stage.addEventListener('touchstart', function (e) { ty = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (ty === null || !HZ.state.inJourney()) return;
      var dy = (e.changedTouches[0] || {}).clientY - ty;
      if (Math.abs(dy) > 60) step(dy < 0 ? 1 : -1);
      ty = null;
    }, { passive: true });

    window.addEventListener('hashchange', function () { applyRoute(HZ.router.current()); });
    HZ.on('route', applyRoute);
    window.addEventListener('resize', function () { if (HZ.world.ready) { HZ.world.resize(); updateInsets(); } });
    document.addEventListener('visibilitychange', function () {
      if (!HZ.world.ready) return;
      if (document.hidden) HZ.world.stop(); else if (!textMode && route.mode !== 'atlas') HZ.world.start();
    });
    HZ.on('pref', onPref);
    HZ.on('world:lost', function () { document.body.classList.add('hz-text-mode'); HZ.dom.announce(HZ.t('hzLoadFailed')); });
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (mq && mq.addEventListener) mq.addEventListener('change', function () {
      if (HZ.store.get(HZ.KEYS.reduceMotion) === null) HZ.setPref('reduceMotion', mq.matches);
    });
    // the atlas (src/viewer.html) reports concept and preference changes back to the journey
    window.HZ_onAtlasConcept = function (id) {
      if (HZ.state.current !== S.ATLAS_BODY) return;
      if ((route.concept || null) !== (id || null)) HZ.router.navigate({ mode: 'atlas', concept: id || null }, { replace: true });
    };
    window.HZ_onAtlasPrefs = function (p) {
      if (HZ.state.current !== S.ATLAS_BODY) return;
      if (p.lang) setLang(p.lang);
      if (p.level) setLevel(p.level === 'advanced' ? 'deep' : 'essential');
    };
  }
  function backToJourney() {
    HZ.router.navigate(lastJourneyRoute || (function () {
      var r = HZ.router.parse(HZ.store.get(HZ.KEYS.lastRoute) || '');
      return r.mode === 'journey' ? r : { mode: 'intro' };
    })());
  }

  // ---------- boot ----------
  function boot() {
    HZ.initData({
      experience: window.EXPERIENCE, stops: window.STOPS, scales: window.SCALES, layers: window.LAYERS,
      items: window.ITEMS_META, aux: window.AUX_ITEMS_META, i18n: window.I18N_RESOURCES
    });
    if (!HZ.data.scenes.length) throw new Error('EXPERIENCE has no scenes');
    var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    HZ.loadPrefs(mq && mq.matches);
    HZ.data.scenes.forEach(function (sc) {
      if (!HZ.visualFactories[sc.visual]) HZ.reportError(new Error('scene ' + sc.id + ': no renderer for visual "' + sc.visual + '"'));
    });
    if (window.innerWidth < 760) $('hz-main').classList.add('is-collapsed');
    applyStaticText();
    buildChapterStrip();
    bind();
    var hasGL = HZ.gfx.webglSupported();
    $('hz-nowebgl-note').hidden = hasGL;
    $('hz-nowebgl-backdrop').hidden = hasGL;
    if (!hasGL) $('hz-loading').hidden = true;
    applyRoute(HZ.router.current());
    // let the intro paint first, then build the 3D world in small steps
    if (hasGL) {
      var later = function () { if (HZ.state.current !== S.ATLAS_BODY) ensureWorld(); };
      if (window.requestAnimationFrame) requestAnimationFrame(function () { setTimeout(later, 30); });
      else setTimeout(later, 30);
    }
  }

  return {
    boot: boot, goScene: goScene, openConcept: openConcept, goAtlas: goAtlas, setLevel: setLevel, setLang: setLang,
    step: step, currentScene: function () { return route.scene || null; }, route: function () { return route; }
  };
})();

window.addEventListener('error', function (e) { HZ.reportError(e.error || e.message); });
(function start() {
  var go = function () {
    try { HZ.app.boot(); } catch (e) { HZ.reportError(e); }
    document.documentElement.setAttribute('data-hz-booted', HZ.errors.length ? 'with-errors' : 'ok');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
