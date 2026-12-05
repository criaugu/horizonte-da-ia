/* Game controller: input (buttons, keyboard, touch pad) and bindings. */
(function (G) {
  var $ = HZ.dom.$;
  // ---------- input ----------
  function editable(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function playing() { return G.worldId && !$('hg-play').hidden && !document.querySelector('dialog[open]'); }
  function onStage(t) { return t === $('hg-stage') || t === document.body; }
  G.bind = function bind() {
    // Enter in the name box moves to the next question; only the last screen starts the game
    $('hg-profile').addEventListener('submit', function (ev) { ev.preventDefault(); if (G.wizardStep < G.steps().length - 1) G.wizardMove(1); else G.startGame(false); });
    $('hg-step-next').addEventListener('click', function () { G.wizardMove(1); });
    $('hg-step-back').addEventListener('click', function () { G.wizardMove(-1); });
    $('hg-story-next').addEventListener('click', function () { G.closeModal('hg-story'); });
    $('hg-skip').addEventListener('click', function () { G.startGame(true); });
    document.querySelectorAll('input[name="hg-level"]').forEach(function (r) { r.addEventListener('change', G.recommend); });
    // the reading style is a preference (kept in this browser), asked in the profile and changeable in Options at any time
    document.querySelectorAll('input[name="hg-style"], input[name="hg-style-opt"]').forEach(function (r) { r.addEventListener('change', function () { if (r.checked) HZ.setPref('readStyle', r.value); }); });
    document.querySelectorAll('input[name="hg-trail"]').forEach(function (r) { r.addEventListener('change', function () { G.trailTouched = true; }); });
    document.querySelectorAll('[data-hz-lang]').forEach(function (b) { b.addEventListener('click', function () { HZ.setPref('lang', b.getAttribute('data-hz-lang')); }); });
    document.querySelectorAll('[data-hz-pref]').forEach(function (c) { c.addEventListener('change', function () { HZ.setPref(c.getAttribute('data-hz-pref'), c.checked); }); });
    HZ.on('pref', function (ev) {
      if (ev.name === 'readStyle') G.deepOpen = ev.value === 'technical'; // Technical: "Inside" opens by itself
      if (ev.name === 'lang' || ev.name === 'readStyle') G.applyStaticText(); else G.syncControls();
      if (ev.name === 'flatArt') G.applyStaticText();
      if ((ev.name === 'flatArt' || ev.name === 'reduceMotion') && !$('hg-welcome').hidden) G.drawWelcome();
      if (ev.name === 'sound') HZ.dom.announce(HZ.t(ev.value ? 'hzSoundOn' : 'hzSoundOff'));
      HZ.engine.invalidate();
    });
    $('hg-arch-btn').addEventListener('click', function () { G.openModal('hg-arch'); });
    $('hg-enc-btn').addEventListener('click', function () { G.openModal('hg-enc'); });
    $('hg-quick-btn').addEventListener('click', function () { G.openModal('hg-quick'); });
    $('hg-quick-nav').addEventListener('change', function () {
      var det = this.value && $('hg-q-w-' + this.value);
      this.value = '';
      if (!det) return;
      det.open = true; det.scrollIntoView({ block: 'start' }); det.querySelector('summary').focus();
    });
    $('hg-quick-all').addEventListener('change', G.renderQuick);
    $('hg-quick-worlds-open').addEventListener('click', function () { G.quickSetWorlds(true); });
    $('hg-quick-worlds-close').addEventListener('click', function () { G.quickSetWorlds(false); });
    $('hg-quick-extras-open').addEventListener('click', function () { G.quickSetWorlds(true); G.quickSetExtras(true); });
    $('hg-quick-extras-close').addEventListener('click', function () { G.quickSetExtras(false); });
    $('hg-bag-btn').addEventListener('click', function () { G.openModal('hg-bag'); });
    $('hg-enc-q').addEventListener('input', function () { G.renderEnc(G.encSelected); });
    $('hg-bag-q').addEventListener('input', function () { G.renderBag(G.bagSelected); });
    $('hg-brand').addEventListener('click', function () { $('hg-reset-confirm').hidden = true; $('hg-reset').setAttribute('aria-expanded', 'false'); G.openModal('hg-about'); });
    $('hg-reset').addEventListener('click', function () { G.restartAsk($('hg-reset-confirm').hidden); });
    $('hg-reset-no').addEventListener('click', function () { G.restartAsk(false); });
    $('hg-reset-yes').addEventListener('click', function () {
      G.modalOpeners[G.modalOpeners.length - 1] = $('hg-welcome-title'); // after closing, the focus goes to the welcome, not back to the logo
      G.closeModal('hg-about');
      G.restartJourney();
    });
    HZ.on('gloss:open', G.openTerm);
    G.bindCardGrip();
    $('hg-top-pin').addEventListener('click', function () {
      var top = $('hg-top'), open = top.classList.contains('is-folded') && !top.classList.contains('is-pinned');
      if (open) { clearTimeout(G.barTimer); top.classList.add('is-pinned'); $('hg-top-pin').setAttribute('aria-expanded', 'true'); G.measure(); }
      else G.foldBar(true);
    });
    ['mouseleave', 'focusout'].forEach(function (ev) { $('hg-top').addEventListener(ev, function () { setTimeout(G.measure, 0); }); });
    if (window.ResizeObserver) { var ro = new ResizeObserver(G.measure); ro.observe($('hg-header')); ro.observe(document.querySelector('.hg-top')); }
    window.addEventListener('resize', G.measure);
    G.measure();
    $('hg-term').addEventListener('close', G.termToBag);
    $('hg-around-btn').addEventListener('click', function () { G.togglePanel('hg-around', 'hg-around-btn'); });
    $('hg-dialog-close').addEventListener('click', G.closeElement);
    $('hg-prompt-btn').addEventListener('click', function () { HZ.engine.interact(); });
    $('hg-continue-btn').addEventListener('click', G.continueStep);
    $('hg-pad-a').addEventListener('click', function () { HZ.engine.interact(); });
    document.querySelectorAll('dialog [data-close]').forEach(function (b) { b.addEventListener('click', function () { G.closeModal(b.closest('dialog').id); }); });
    document.querySelectorAll('dialog').forEach(function (d) {
      d.addEventListener('close', function () {
        var opener = G.modalOpeners.pop();
        if (opener && document.body.contains(opener) && opener.offsetParent !== null) try { opener.focus(); } catch (e) { /* ignore */ }
        else if (G.worldId) $('hg-stage').focus();
      });
    });
    $('hg-reward-back').addEventListener('click', function () { var from = G.worldId; G.closeModal('hg-reward'); G.enterWorld('vila', G.villageSpawn(from)); });
    $('hg-reward-stay').addEventListener('click', function () { G.closeModal('hg-reward'); });
    $('hg-reward-challenge').addEventListener('click', function () { G.startChallenge($('hg-reward-challenge').getAttribute('data-world')); });
    $('hg-welcome-start').addEventListener('click', G.startJourney);
    $('hg-welcome-skip').addEventListener('click', function () { HZ.emit('cue', 'forward'); G.showWizard(); });
    // the Options menu of the header: opens below the button, closes with Escape or a click outside
    function options(open) {
      $('hg-options').hidden = !open;
      $('hg-options-btn').setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    $('hg-options-btn').addEventListener('click', function () { options($('hg-options').hidden); });
    document.addEventListener('click', function (ev) { if (!$('hg-options').hidden && !$('hg-header').contains(ev.target)) options(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !$('hg-options').hidden) { ev.preventDefault(); ev.stopPropagation(); options(false); $('hg-options-btn').focus(); } });
    $('hg-voice-test').addEventListener('click', function () {
      if (!HZ.prefs.voice) HZ.setPref('voice', true);
      G.syncControls();
      HZ.voice.say(G.voiceLine('hgVoiceHello', {}));
    });
    HZ.on('pref', function (p) { if (p.name === 'voice' && p.value) HZ.voice.say(G.voiceLine('hgVoiceHello', {})); if (p.name === 'voice' || p.name === 'lang' || p.name === 'voiceName') G.voiceState(); });
    HZ.voice.attach($('hg-app')); // read aloud what is under the mouse or the keyboard focus
    HZ.on('voice:ready', G.voiceState);
    $('hg-finale-arch').addEventListener('click', function () { G.closeModal('hg-finale'); G.openModal('hg-arch'); });
    $('hg-finale-enc').addEventListener('click', function () { G.closeModal('hg-finale'); G.openModal('hg-enc'); });
    $('hg-finale-restart').addEventListener('click', function () { G.closeModal('hg-finale'); G.backHome(); });
    $('hg-finale-stay').addEventListener('click', function () { G.closeModal('hg-finale'); });
    G.bindSurvey();
    // touch / mouse direction pad: press and hold to keep walking
    document.querySelectorAll('.hg-pad[data-dir]').forEach(function (b) {
      var dir = b.getAttribute('data-dir');
      b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); HZ.engine.tryMove(dir); HZ.engine.hold(dir); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { HZ.engine.release(dir); }); });
      b.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); HZ.engine.tryMove(dir); } });
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (document.querySelector('dialog[open]')) return; // Esc belongs to the window on top (it closes itself)
        if (!$('hg-dialog').hidden) { ev.preventDefault(); G.closeElement(); return; }
        if (!$('hg-around').hidden) { G.closePanels(); $('hg-stage').focus(); return; }
        return; // open <dialog>s close themselves
      }
      if (!playing() || editable(ev.target) || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (!onStage(ev.target)) return;
      var dir = HZ.engine.KEYMAP[ev.key];
      if (dir) { ev.preventDefault(); if (!ev.repeat) HZ.engine.tryMove(dir); HZ.engine.hold(dir); return; }
      if (ev.key === 'e' || ev.key === 'E' || ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); HZ.engine.interact(); }
      if (ev.key === 'm' || ev.key === 'M') { ev.preventDefault(); G.openModal('hg-bag'); }
    });
    document.addEventListener('keyup', function (ev) { var dir = HZ.engine.KEYMAP[ev.key]; if (dir) HZ.engine.release(dir); });
    window.addEventListener('blur', function () { HZ.engine.release(); });
    document.querySelector('.hz-skip').addEventListener('click', function (ev) {
      ev.preventDefault();
      var target = !$('hg-play').hidden ? $('hg-stage') : !$('hg-welcome').hidden ? $('hg-welcome') : !$('hg-intro').hidden ? $('hg-intro') : $('hg-home');
      target.focus();
    });
  };


})(HZ.gc || (HZ.gc = {}));
