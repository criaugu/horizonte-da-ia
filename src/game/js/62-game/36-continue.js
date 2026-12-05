/* Game controller: the element you are next to, and "Continue": the next step of the route, always one button away. */
(function (G) {
  // on a phone there is no E key: the prompt says to tap (the prompt itself is a button)
  function touchFirst() { return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); }
  var $ = HZ.dom.$;
  // ---------- the element you are next to ----------
  G.nearText = function nearText(n) {
    var w = G.world();
    $('hg-near').textContent = HZ.t('hgMapLabel', { world: w ? G.tx(w).name : '', near: n ? HZ.t('hgNear', { name: labelFor(n) }) : HZ.t('hgNothingNear') });
    $('hg-prompt-btn').hidden = !n;
    if (n) $('hg-prompt-btn').textContent = HZ.t(touchFirst() ? 'hgTapToInteract' : 'hgPressToInteract', { name: labelFor(n) });
    G.renderContinue();
  };

  // ---------- "Continue": the next step of the route, always one button away ----------
  // the route of a world is its elements in file order, keeping only the levels of the trail;
  // in the village it is the sign, then the portals in world order
  G.routeOf = function routeOf(w) {
    if (w.kind === 'hub') {
      var stubOrder = function (e) { var s = (w.worlds || []).filter(function (x) { return x.id === e.to; })[0]; return s ? s.order : 99; };
      return (w.elements || []).filter(function (e) { return e.type === 'sign'; })
        .concat((w.elements || []).filter(function (e) { return e.type === 'portal'; }).sort(function (a, b) { return stubOrder(a) - stubOrder(b); }))
        .concat((w.elements || []).filter(function (e) { return e.type === 'horizon'; }));
    }
    return (w.elements || []).filter(function (e) { return e.type === 'sign' || (e.type === 'element' && G.allowed(e.level)); });
  };
  G.stepDone = function stepDone(e) {
    if (e.type === 'sign' || e.type === 'horizon') return !!G.progress.read[e.id];
    if (e.type === 'portal') return G.portalState(e.to) !== 'open' || !!G.progress.done[e.to];
    return G.elementDone(e);
  };
  // what comes after "fromId": the next unfinished step; at the end, a mission step left pending,
  // then the way back to the village (or, in the village, nothing open yet)
  // the journey is sequential, so "next" is always the current step; if that is the step you are on,
  // it is still pending (for example, the lab not tried yet)
  function nextStep(fromId) {
    var w = G.world(), cur = G.currentStep();
    if (cur) return { el: cur, pending: cur.id === fromId };
    if (w.kind === 'world') return { exit: true };
    return { none: true };
  }
  G.lastStepId = null;
  function continueLabel(step) {
    if (step.exit) return HZ.t('hgContinueTo', { name: HZ.t('hgBackToVillage') });
    if (step.none) return HZ.t('hgContinue');
    return HZ.t('hgContinueTo', { name: step.el.type === 'portal' ? G.worldName(step.el.to) : G.elementName(step.el) });
  }
  G.renderContinue = function renderContinue() {
    if (!G.worldId) return;
    var step = nextStep(G.openEl ? G.openEl.id : G.lastStepId), label = continueLabel(step);
    $('hg-continue-btn').textContent = HZ.t('hgContinue') + ' →';
    $('hg-continue-btn').setAttribute('aria-label', label);
    var inDialog = $('hg-dialog-continue');
    if (inDialog) { inDialog.textContent = HZ.t('hgContinue') + ' →'; inDialog.setAttribute('aria-label', label); }
  };
  G.continueStep = function continueStep() {
    if (G.pendingReward) { G.closeElement(); return; } // the piece won in this window is shown first
    var from = G.openEl ? G.openEl.id : G.lastStepId, step = nextStep(from);
    $('hg-step-note').textContent = '';
    if (step.none) { $('hg-step-note').textContent = HZ.t(G.journeyDone() ? 'hgJourneyDone' : 'hgHubAllBuilding'); G.closeElement(); return; }
    if (step.exit) {
      G.closeElement();
      HZ.emit('cue', 'forward');
      G.enterWorld('vila', G.villageSpawn(G.worldId));
      return;
    }
    var target = step.el;
    G.closeElement();
    HZ.engine.goTo(target);
    G.lastStepId = target.id;
    if (step.pending) $('hg-step-note').textContent = HZ.t('hgStepPending', { name: target.type === 'portal' ? G.worldName(target.to) : G.elementName(target) });
    if (target.type === 'portal') { HZ.emit('cue', 'forward'); G.enterWorld(target.to); return; }
    G.openElement(target);
  };
  function labelFor(e) {
    if (e.type === 'portal') return G.elementName(e) + ': ' + G.worldName(e.to) + ' (' + HZ.t('hgPortalState_' + G.portalState(e.to)) + ')';
    return G.elementName(e);
  }
  HZ.on('game:step', function () { HZ.emit('cue', 'step'); });
  HZ.on('game:near', function (n) { G.nearText(n); if (n) HZ.dom.announce(HZ.t('hgNear', { name: labelFor(n) })); });
  HZ.on('game:interact', function (e) { G.openElement(e); });
  HZ.on('game:exit', function (ex) { HZ.emit('cue', 'forward'); G.enterWorld(ex.to, ex.spawn || (ex.from ? G.villageSpawn(ex.from) : null)); });


})(HZ.gc || (HZ.gc = {}));
