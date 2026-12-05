/* ATLAS_BODY: the existing body viewer (src/viewer.html), built lazily on first visit by
   HZ_initAtlas() and paused (not rendering) while the journey is on screen. The journey renderer
   is disposed before the atlas starts, so only one WebGL scene works at a time.
   Without WebGL the atlas becomes a text index of every entry, rendered with the concept card. */
HZ.atlasBridge = (function () {
  var api = null, failed = false, el = HZ.dom.el;
  function available() { return HZ.gfx.webglSupported() && !failed && typeof window.HZ_initAtlas === 'function'; }
  function root() { return HZ.dom.$('atlas-root'); }

  function enter(concept) {
    if (!available()) { showText(concept); return; }
    hideText();
    root().hidden = false;
    if (!api) {
      try {
        api = window.HZ_initAtlas();
        // the journey intro already chose level and language: skip the atlas's own level picker
        var intro = document.getElementById('intro');
        if (intro) intro.classList.add('hidden');
        document.body.classList.remove('intro-visible');
      } catch (e) {
        HZ.reportError(e);
        failed = true; api = null;
        root().hidden = true;
        showText(concept);
        return;
      }
    } else api.resume();
    api.setLang(HZ.prefs.lang);
    api.setLevel(HZ.prefs.level === 'deep' ? 'advanced' : 'simple');
    if (!api.openConcept(concept) && concept) HZ.dom.announce(HZ.t('hzConceptMissing'));
  }
  function exit() {
    if (api) { api.pause(); api.openConcept(null); }
    if (root()) root().hidden = true;
    hideText();
  }
  function syncPrefs() {
    if (!api) return;
    api.setLang(HZ.prefs.lang);
    api.setLevel(HZ.prefs.level === 'deep' ? 'advanced' : 'simple');
  }

  // ---------- text atlas (no WebGL) ----------
  function showText(concept) {
    var sec = HZ.dom.$('hz-atlas-text'), list = HZ.dom.clear(HZ.dom.$('hz-atlas-text-list'));
    HZ.dom.$('hz-atlas-text-back').textContent = HZ.t('hzBackToJourney');
    var all = HZ.data.items.concat(HZ.data.aux);
    HZ.data.layers.forEach(function (layer, i) {
      var items = all.filter(function (m) { return m.phase === i + 1; });
      if (!items.length) return;
      list.appendChild(el('h3', { class: 'hz-label', text: (i + 1) + '. ' + (layer[HZ.prefs.lang] || layer.pt) }));
      list.appendChild(el('ul', { class: 'hz-atlas-text-items' }, items.map(function (m) {
        var t = HZ.itemText(m.id, HZ.prefs.lang, HZ.prefs.level);
        if (!t) return null;
        return el('li', null, [el('button', {
          type: 'button', class: 'hz-linklike', 'aria-current': concept === m.id ? 'true' : null,
          onclick: function () { HZ.router.navigate({ mode: 'atlas', concept: m.id }); }
        }, [t.ai]), el('span', { class: 'hz-related-anat', text: t.aux ? '' : ' — ' + t.anatomy })]);
      })));
    });
    sec.hidden = false;
    if (concept) {
      HZ.card.show(HZ.card.renderConcept(concept, HZ.t('hzBackToIndex'), function () { HZ.router.navigate({ mode: 'atlas' }); }));
    } else HZ.card.hide();
  }
  function hideText() {
    var sec = HZ.dom.$('hz-atlas-text');
    if (sec && !sec.hidden) { sec.hidden = true; HZ.card.hide(); }
  }
  return { enter: enter, exit: exit, available: available, syncPrefs: syncPrefs, textMode: function () { return !available(); } };
})();
