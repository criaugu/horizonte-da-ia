/* Game controller: boot, and the public API (HZ.game) used by the page and by the tests. */
(function (G) {
  var $ = HZ.dom.$;
  // ---------- boot ----------
  function boot() {
    HZ.initData({ experience: window.EXPERIENCE, stops: window.STOPS, i18n: window.I18N_RESOURCES });
    (window.WORLDS || []).forEach(function (w) { G.WORLDS[w.id] = w; });
    if (!G.WORLDS.vila) throw new Error('WORLDS has no "vila"');
    var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    HZ.loadPrefs(mq && mq.matches);
    HZ.engine.mount($('hg-canvas'));
    // in a side level, the steps of your trail are stations on the path; the others are doors beside it
    HZ.engine.setLayoutRule(function (e) { return e.type !== 'element' || G.allowed(e.level); });
    G.bind();
    G.applyStaticText();
    HZ.emit('ambience', 'overlook');
    HZ.measure.init(); // the measurement notice (only on the published site)
    G.showWelcome();
  }
  HZ.game = {
    boot: boot,
    // read-only views used by the tests
    state: function () { return { world: G.worldId, profile: G.profile, progress: G.progress, open: G.openEl && G.openEl.id }; },
    enterWorld: G.enterWorld, openElement: G.openElement, showWizard: G.showWizard
  };
})(HZ.gc || (HZ.gc = {}));

window.addEventListener('error', function (e) { HZ.reportError(e.error || e.message); });
(function start() {
  var go = function () {
    try { HZ.game.boot(); } catch (e) { HZ.reportError(e); }
    document.documentElement.setAttribute('data-hz-booted', HZ.errors.length ? 'with-errors' : 'ok');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
