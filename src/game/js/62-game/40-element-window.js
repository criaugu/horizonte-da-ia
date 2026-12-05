/* Game controller: the element window (as if it were → what it is → where the comparison stops, lab, encyclopedia). */
(function (G) {
  var $ = HZ.dom.$, el = HZ.dom.el;
  // ---------- element window ----------
  G.openElement = function openElement(e) {
    // a step ahead of the journey does not open: it says what comes first, and "Continue" leads there
    var before = G.blockedBy(e);
    if (before) {
      HZ.emit('cue', 'boundary');
      showWindow(e, [el('p', { class: 'hg-locked', text: HZ.t('hgStepLocked', { name: before.type === 'portal' ? G.worldName(before.to) : G.elementName(before) }) })]);
      return;
    }
    if (e.type === 'portal') {
      var st = G.portalState(e.to);
      if (st === 'open') { HZ.emit('cue', 'forward'); G.enterWorld(e.to); return; }
      showWindow(e, [el('p', { text: HZ.t(st === 'building' ? 'hgPortalBuilding' : 'hgPortalLocked', { world: G.worldName(e.to) }) })]);
      return;
    }
    if (e.type === 'horizon') {
      G.closeElement();
      G.progress.read[e.id] = true;
      progressChanged();
      G.showFinale(e);
      return;
    }
    if (e.type === 'sign') {
      G.progress.read[e.id] = true;
      showWindow(e, [el('p', { class: 'hg-sign-text', text: G.tx(e).text })]);
      progressChanged();
      return;
    }
    G.progress.found[e.id] = true;
    G.renderElement(e, false);
    progressChanged();
  };
  // every bit of progress redraws the journey: numbers, the current step, the trail, the lists
  function progressChanged() {
    G.refreshEngineState();
    G.renderHud(); G.renderAround(); G.renderContinue();
    G.checkWorld();
  }
  function showWindow(e, body) {
    G.unmountLab();
    G.openEl = e;
    var d = $('hg-dialog'), b = HZ.dom.clear($('hg-dialog-body'));
    var kicker = e.type === 'sign' ? HZ.t('hgSign') : e.type === 'portal' ? G.worldName(e.to) : null;
    if (kicker) b.appendChild(el('p', { class: 'hz-label', text: kicker }));
    b.appendChild(el('h2', { id: 'hg-dialog-title', class: 'hg-dialog-title', tabindex: '-1', text: G.elementName(e) }));
    body.forEach(function (n) { if (n) b.appendChild(n); });
    b.appendChild(continueFoot());
    d.hidden = false;
    $('hg-prompt').hidden = true; // one Continue at a time: the window's own
    G.lastStepId = e.id;
    G.renderContinue();
    HZ.emit('cue', 'cardOpen');
    setTimeout(function () { var t = $('hg-dialog-title'); if (t) t.focus(); }, 0);
  }
  function continueFoot() {
    return el('div', { class: 'hg-dialog-foot' }, [
      el('p', { id: 'hg-dialog-note', class: 'hg-dialog-note', 'aria-live': 'polite', hidden: !G.pendingReward, text: G.pendingReward ? G.pieceReadyText() : '' }),
      el('button', { type: 'button', id: 'hg-dialog-continue', class: 'hz-btn hz-btn-primary', onclick: G.continueStep }, [HZ.t('hgContinue') + ' →'])
    ]);
  }
  G.renderElement = function renderElement(e, keepFocus) {
    if (e.type !== 'element') { if (e.type === 'sign') showWindow(e, [el('p', { class: 'hg-sign-text', text: G.tx(e).text })]); return; }
    var t = G.tx(e), body = [];
    body.push(el('p', { class: 'hg-kicker' }, [
      el('span', { class: 'hz-tag hg-level-' + e.level, text: G.levelLabel(e.level) }),
      e.main ? el('span', { class: 'hz-tag hg-main-tag', text: HZ.t('hgMainTag') }) : null
    ]));
    body.push(el('section', { class: 'hg-sec hg-sec-if' }, [el('h3', { class: 'hz-label', text: HZ.t('hgComoSeFosse') }), el('p', { class: 'hg-if', text: t.comoSeFosse })]));
    body.push(el('section', { class: 'hg-sec hg-sec-is' }, [el('h3', { class: 'hz-label', text: HZ.t('hgComoE') }), el('p', { text: t.comoE })]));
    body.push(el('section', { class: 'hg-sec hg-sec-bridge' }, [el('h3', { class: 'hz-label', text: HZ.t('hgPonte') }), el('p', { text: t.ponte })]));
    var actions = el('div', { class: 'hg-actions' });
    var labBox = el('div', { class: 'hg-lab', id: 'hg-lab' });
    var deepBox = el('div', { class: 'hg-deep', id: 'hg-deep', hidden: true });
    if (e.stop && HZ.stop(e.stop)) {
      var deepBtn = el('button', { type: 'button', class: 'hz-btn hz-btn-small', 'aria-expanded': 'false', 'aria-controls': 'hg-deep', text: HZ.t('hgDeepen') });
      deepBtn.addEventListener('click', function () {
        G.deepOpen = deepBox.hidden;
        deepBox.hidden = !G.deepOpen;
        deepBtn.setAttribute('aria-expanded', G.deepOpen ? 'true' : 'false');
        deepBtn.textContent = HZ.t(G.deepOpen ? 'hgDeepenHide' : 'hgDeepen');
        if (G.deepOpen && !deepBox.firstChild) G.ficha(e).forEach(function (n) { deepBox.appendChild(n); });
      });
      actions.appendChild(deepBtn);
    }
    // the lab opens right away, as in the segmentation gate the visitor liked: mess with it and see it respond
    if (e.lab && HZ.labs[e.lab]) body.push(el('p', { class: 'hg-lab-status hz-note', id: 'hg-lab-status', text: HZ.t(G.progress.tried[e.id] ? 'hgExperimentDone' : 'hgExperimentHint') }));
    body.push(G.guessBox(e), labBox, actions, deepBox);
    if (!keepFocus || !G.openEl || G.openEl.id !== e.id) showWindow(e, body);
    else { // language change: rebuild in place
      var b = HZ.dom.clear($('hg-dialog-body'));
      b.appendChild(el('h2', { id: 'hg-dialog-title', class: 'hg-dialog-title', tabindex: '-1', text: G.elementName(e) }));
      body.forEach(function (n) { b.appendChild(n); });
      b.appendChild(continueFoot());
      G.renderContinue();
    }
    if (e.lab && HZ.labs[e.lab]) mountLab(e, labBox);
  };
  // the deeper layers come from the stop the element is tied to (data/stops)
  G.ficha = function ficha(e) {
    var st = HZ.stop(e.stop), t = G.tx(st), out = [], deepTrail = G.profile && G.profile.trail === 'deep';
    out.push(el('section', { class: 'hg-sec' }, [el('h3', { class: 'hz-label', text: HZ.t('hgFichaIdea') }), el('p', { text: t.intuition })]));
    if (t.technical) {
      // the technical terms open a plain definition and a source (data/glossary.json)
      var glossed = HZ.glossary.paragraph(t.technical.def);
      var tech = [el('p', { class: 'hg-term', text: t.technical.term })]
        .concat(glossed.glossCount ? [el('p', { class: 'hz-note hz-gloss-hint', text: HZ.t('hgGlossHint') })] : [], [glossed]);
      // what "Inside" holds is said right next to its name (a visible hint, not a tooltip: it also works by touch and screen reader)
      var insideHint = el('span', { class: 'hg-inside-hint', text: HZ.t('hgFichaInsideHint') });
      out.push(deepTrail ? el('section', { class: 'hg-sec' }, [el('h3', { class: 'hz-label', text: HZ.t('hgFichaInside') }), el('p', { class: 'hz-note', text: HZ.t('hgFichaInsideHint') })].concat(tech))
        : el('details', { class: 'hz-card-details' }, [el('summary', null, [el('span', { text: HZ.t('hgFichaInside') }), insideHint])].concat(tech)));
    }
    if (t.misconceptions && t.misconceptions.length) {
      out.push(el('section', { class: 'hg-sec' }, [el('h3', { class: 'hz-label', text: HZ.t('hgFichaMyths') }), el('ul', { class: 'hz-myths' }, t.misconceptions.map(function (m) {
        return el('li', null, [el('p', null, [el('strong', { text: HZ.t('hgMyth') + ' ' }), m.myth]), el('p', null, [el('strong', { text: HZ.t('hgFact') + ' ' }), m.fact])]);
      }))]));
    }
    if (st.sources && st.sources.length) {
      out.push(el('section', { class: 'hg-sec' }, [el('h3', { class: 'hz-label', text: HZ.t('hgFichaSources') }), el('ul', { class: 'hz-sources' }, st.sources.map(function (s) {
        return el('li', { class: 'hz-source' }, [
          el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', lang: s.lang && s.lang !== HZ.prefs.lang ? (s.lang === 'pt' ? 'pt-BR' : s.lang) : null }, [s.title, el('span', { class: 'hz-sr', text: ' (' + HZ.t('hgOpensNewTab') + ')' })]),
          el('span', { class: 'hz-source-meta', text: [s.authors, s.year].filter(Boolean).join(' · ') })
        ]);
      }))]));
    }
    var trails = G.trailLinks(st);
    if (trails) out.push(el('section', { class: 'hg-sec' }, [el('h3', { class: 'hz-label', text: HZ.t('hgFichaTrails') }), trails]));
    return out;
  };
  function mountLab(e, box) {
    G.unmountLab();
    HZ.dom.clear(box);
    G.labMountedAt = Date.now();
    // labMode (data/worlds): opens a lab shared by several elements at the part this element is about
    try { G.labCleanup = HZ.labs[e.lab](box, { mode: e.labMode || null, element: e.id }); } catch (err) { HZ.reportError(err); }
  }
  G.unmountLab = function unmountLab() {
    if (typeof G.labCleanup === 'function') try { G.labCleanup(); } catch (err) { HZ.reportError(err); }
    G.labCleanup = null;
  };
  // a lab counts as tried when the visitor actually changes something (not when it first renders)
  Object.keys(G.LAB_EVENTS).forEach(function (lab) {
    HZ.on(G.LAB_EVENTS[lab], function () {
      if (!G.openEl || G.openEl.lab !== lab || Date.now() - G.labMountedAt < 400 || G.progress.tried[G.openEl.id]) return;
      G.progress.tried[G.openEl.id] = true;
      var status = $('hg-lab-status');
      if (status) status.textContent = HZ.t('hgExperimentDone');
      G.guessReveal(G.openEl);
      progressChanged();
    });
  });

})(HZ.gc || (HZ.gc = {}));
