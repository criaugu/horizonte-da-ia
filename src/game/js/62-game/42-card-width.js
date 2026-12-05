/* Game controller: the element window grows to the left, up to the left edge of the screen, and starts under the header. */
(function (G) {
  var $ = HZ.dom.$;
  // ---------- the element window can grow to the left, up to the left edge of the screen; it starts under the
  // header, so the logo is never covered ----------
  var CARD_MIN = 360, CARD_BASE = 440, cardW = CARD_BASE;
  function cardMax() { return Math.max(CARD_MIN, window.innerWidth); }
  function setCardWidth(w) {
    cardW = Math.round(Math.max(CARD_MIN, Math.min(cardMax(), w)));
    $('hg-app').style.setProperty('--hg-card-w', cardW + 'px');
    var grip = $('hg-card-grip'), wide = cardW >= cardMax() - 4;
    grip.setAttribute('aria-valuemin', CARD_MIN); grip.setAttribute('aria-valuemax', cardMax()); grip.setAttribute('aria-valuenow', cardW);
    grip.setAttribute('aria-valuetext', HZ.t('hgCardWidth', { n: cardW }));
    $('hg-dialog-wide').setAttribute('aria-pressed', wide ? 'true' : 'false');
    $('hg-dialog-wide').querySelector('span').innerHTML = wide ? '&#8677;' : '&#8676;';
  }
  G.bindCardGrip = function bindCardGrip() {
    var grip = $('hg-card-grip'), dragging = false;
    grip.addEventListener('pointerdown', function (ev) { dragging = true; grip.setPointerCapture(ev.pointerId); grip.classList.add('is-dragging'); ev.preventDefault(); });
    grip.addEventListener('pointermove', function (ev) { if (dragging) setCardWidth(window.innerWidth - ev.clientX); });
    ['pointerup', 'pointercancel'].forEach(function (t) { grip.addEventListener(t, function () { dragging = false; grip.classList.remove('is-dragging'); }); });
    grip.addEventListener('keydown', function (ev) {
      var step = ev.shiftKey ? 120 : 40, k = ev.key;
      if (k === 'ArrowLeft') setCardWidth(cardW + step);
      else if (k === 'ArrowRight') setCardWidth(cardW - step);
      else if (k === 'Home') setCardWidth(CARD_MIN);
      else if (k === 'End') setCardWidth(cardMax());
      else return;
      ev.preventDefault();
    });
    $('hg-dialog-wide').addEventListener('click', function () { setCardWidth(cardW >= cardMax() - 4 ? CARD_BASE : cardMax()); });
    window.addEventListener('resize', function () { setCardWidth(cardW); });
    setCardWidth(cardW);
  };
  G.closeElement = function closeElement() {
    if ($('hg-dialog').hidden) return;
    G.unmountLab();
    $('hg-dialog').hidden = true;
    $('hg-prompt').hidden = false;
    G.openEl = null;
    HZ.emit('cue', 'cardClose');
    if (G.worldId) $('hg-stage').focus();
    if (G.pendingReward) G.showReward();
  };


})(HZ.gc || (HZ.gc = {}));
