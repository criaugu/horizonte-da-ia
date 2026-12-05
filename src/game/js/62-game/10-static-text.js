/* Game controller: static text (data-i18n) and the language switch. */
(function (G) {
  var $ = HZ.dom.$, el = HZ.dom.el;
  // ---------- static text ----------
  G.applyStaticText = function applyStaticText() {
    document.documentElement.lang = HZ.prefs.lang === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('#hg-app [data-i18n]').forEach(function (n) { n.textContent = HZ.t(n.getAttribute('data-i18n')); });
    document.querySelectorAll('#hg-app [data-i18n-aria]').forEach(function (n) { var s = n.getAttribute('data-i18n-aria').split(':'); n.setAttribute(s[0], HZ.t(s[1])); });
    document.title = HZ.t('hgDocTitle');
    G.buildCharacters();
    var mark = $('hg-brand-mark');
    if (mark) G.drawInto(mark, G.art().character(G.profile ? G.profile.character : 0, 'down', 0, 0));
    G.recommend();
    G.syncControls();
    HZ.intro.refresh();
    G.showStep(G.wizardStep, false);
    if (G.worldId) { G.renderHud(); G.renderAround(); if (G.openEl) G.renderElement(G.openEl, true); }
    if ($('hg-quick').open) G.renderQuick();
  };
  // speed and voice, shown under the narration switch while narration is on
  function voicePanels() {
    var D = HZ.voiceDesign, list = HZ.voice.voices(), cur = HZ.voice.current();
    document.querySelectorAll('[data-voice-panel]').forEach(function (box) {
      var k = box.getAttribute('data-voice-panel');
      if (box.contains(document.activeElement) && box.firstChild && HZ.prefs.voice) return; // the panel in use keeps its focus
      HZ.dom.clear(box);
      box.hidden = !HZ.prefs.voice || !HZ.voice.supported();
      if (box.hidden) return;
      var rate = D.rate(HZ.prefs.voiceRate), txt = function (v) { return HZ.t('hzVoiceRateValue', { v: v.toFixed(1).replace('.', HZ.prefs.lang === 'pt' ? ',' : '.') }); };
      var out = el('span', { class: 'hz-voice-rate-value', text: txt(rate) });
      var range = el('input', { type: 'range', id: 'hz-voice-rate-' + k, min: String(D.RATE.min), max: String(D.RATE.max), step: String(D.RATE.step), value: String(rate), 'aria-valuetext': txt(rate) });
      range.addEventListener('input', function () {
        var v = D.rate(range.value);
        out.textContent = txt(v); range.setAttribute('aria-valuetext', txt(v));
        HZ.setPref('voiceRate', v);
      });
      range.addEventListener('change', function () { HZ.voice.say(HZ.t('hzVoiceRateSample', { v: txt(D.rate(range.value)) })); });
      box.appendChild(el('div', { class: 'hz-voice-field' }, [el('label', { for: range.id, class: 'hz-field-label' }, [HZ.t('hzVoiceRate') + ': ', out]), range]));
      if (list.length) {
        var sel = el('select', { id: 'hz-voice-name-' + k, class: 'hz-input hz-voice-select' });
        list.forEach(function (v) { var o = el('option', { value: v.name, text: v.name + ' (' + v.lang + ')' }); if (cur && v.name === cur.name) o.selected = true; sel.appendChild(o); });
        sel.addEventListener('change', function () { HZ.setPref('voiceName', sel.value); HZ.voice.say(G.voiceLine('hgVoiceHello', {})); });
        box.appendChild(el('div', { class: 'hz-voice-field' }, [el('label', { for: sel.id, class: 'hz-field-label', text: HZ.t('hzVoicePick') }), sel]));
      }
    });
  }
  G.voiceState = function voiceState() {
    voicePanels();
    var none = $('hg-voice-none');
    if (none) none.hidden = !HZ.prefs.voice || HZ.voice.available();
    document.querySelectorAll('.hz-voice-ctl').forEach(function (n) { n.hidden = !HZ.voice.supported(); });
  };
  G.syncControls = function syncControls() {
    document.querySelectorAll('[data-hz-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-hz-lang') === HZ.prefs.lang ? 'true' : 'false'); });
    document.querySelectorAll('[data-hz-pref]').forEach(function (c) { c.checked = !!HZ.prefs[c.getAttribute('data-hz-pref')]; });
    document.querySelectorAll('input[name="hg-style"], input[name="hg-style-opt"]').forEach(function (r) { r.checked = r.value === HZ.prefs.readStyle; });
    var canSound = HZ.sound.supported();
    document.querySelectorAll('.hz-sound-ctl').forEach(function (n) { n.hidden = !canSound; });
    document.body.classList.toggle('hz-large', !!HZ.prefs.largeText);
    document.body.classList.toggle('hz-reduced', !!HZ.prefs.reduceMotion);
    G.voiceState();
  };


})(HZ.gc || (HZ.gc = {}));
