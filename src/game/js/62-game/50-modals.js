/* Game controller: panels and modals (open, close, focus return). */
(function (G) {
  var $ = HZ.dom.$, el = HZ.dom.el;
  // ---------- panels and modals ----------
  G.togglePanel = function togglePanel(id, btnId) {
    var p = $(id), open = p.hidden;
    G.closePanels();
    p.hidden = !open;
    $(btnId).setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var f = p.querySelector('button, input'); if (f) f.focus(); }
  };
  G.closePanels = function closePanels() {
    [['hg-around', 'hg-around-btn']].forEach(function (pair) { $(pair[0]).hidden = true; $(pair[1]).setAttribute('aria-expanded', 'false'); });
  };
  G.renderAround = function renderAround() {
    var list = HZ.dom.clear($('hg-around-list')), w = G.world();
    if (!w) return;
    // in journey order, each with its number and where it stands (done, next, or after which step)
    var route = G.routeOf(w), cur = G.currentStep();
    route.concat(G.extrasOf(w)).forEach(function (e) {
      var i = route.indexOf(e), before = G.blockedBy(e), parts = [];
      if (i >= 0 && w.kind === 'world') parts.push(HZ.t('hgStepN', { n: i + 1 }));
      if (i < 0) parts.push(HZ.t(before ? 'hgExtraLocked' : 'hgExtra'));
      if (e.type === 'element') parts.push(G.levelLabel(e.level) + (e.main ? ' · ' + HZ.t('hgMainTag') : ''));
      if (e.type === 'portal') parts.push(HZ.t('hgPortalState_' + G.portalState(e.to)));
      if (G.stepDone(e) && e.type !== 'portal') parts.push(HZ.t('hgStepDone'));
      else if (cur && cur.id === e.id) parts.push(HZ.t('hgStepNext'));
      else if (before) parts.push(HZ.t('hgStepAfter', { name: before.type === 'portal' ? G.worldName(before.to) : G.elementName(before) }));
      var state = parts.join(' · ');
      list.appendChild(el('li', { class: 'hg-list-item' + (cur && cur.id === e.id ? ' is-current' : '') }, [
        el('span', { class: 'hg-list-name', text: e.type === 'portal' ? G.elementName(e) + ': ' + G.worldName(e.to) : G.elementName(e) }),
        el('span', { class: 'hz-note', text: state }),
        el('span', { class: 'hg-list-actions' }, [
          before || (e.type === 'portal' && G.portalState(e.to) !== 'open') ? null : el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hgGoTo'), onclick: function () { HZ.engine.goTo(e); G.closePanels(); $('hg-stage').focus(); } }),
          el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hgAction'), 'aria-label': HZ.t('hgInteractWith', { name: G.elementName(e) }), onclick: function () { if (!G.blockedBy(e)) HZ.engine.goTo(e); G.closePanels(); G.openElement(e); } })
        ])
      ]));
    });
    (w.exits || []).filter(function (x, i, all) { return all.findIndex(function (y) { return y.to === x.to; }) === i; }).forEach(function (ex) {
      list.appendChild(el('li', { class: 'hg-list-item' }, [
        el('span', { class: 'hg-list-name', text: HZ.t('hgExitTo', { world: G.worldName(ex.to) }) }),
        el('span', { class: 'hg-list-actions' }, [el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hgExitTo', { world: G.worldName(ex.to) }), onclick: function () { G.closePanels(); HZ.emit('cue', 'forward'); G.enterWorld(ex.to, ex.spawn); } })])
      ]));
    });
  };
  G.modalOpeners = [];
  G.openModal = function openModal(id) {
    var d = $(id);
    G.modalOpeners.push(document.activeElement);
    if (id === 'hg-arch') renderArch();
    if (id === 'hg-enc') { $('hg-enc-q').value = ''; G.renderEnc(null); }
    if (id === 'hg-quick') G.renderQuick();
    if (id === 'hg-bag') { $('hg-bag-q').value = ''; G.renderBag(null); }
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
    var f = d.querySelector('[data-close], button');
    if (f && id !== 'hg-reward') f.focus();
    else if (id === 'hg-reward') $('hg-reward-back').focus();
    if (id === 'hg-finale') $('hg-finale-arch').focus();
  };
  G.closeModal = function closeModal(id) { var d = $(id); if (d.open) d.close(); else d.removeAttribute('open'); if (['hg-story', 'hg-reward', 'hg-finale'].indexOf(id) !== -1) HZ.voice.stop(); };
  function renderArch() {
    var list = HZ.dom.clear($('hg-arch-list'));
    G.PIECES.forEach(function (p, i) {
      var have = G.progress.pieces.indexOf(p) !== -1;
      list.appendChild(el('li', { class: 'hg-arch-piece' + (have ? ' is-have' : '') }, [
        el('span', { class: 'hg-arch-mark', 'aria-hidden': 'true', text: have ? '■' : '□' }),
        el('span', { class: 'hg-arch-name', text: (i + 1) + '. ' + HZ.t('hgPiece_' + p) }),
        el('span', { class: 'hz-note', text: HZ.t(have ? 'hgPieceHave' : 'hgPieceMissing') })
      ]));
    });
  }
  G.fold = function fold(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  G.matches = function matches(q, parts) { return !q || G.fold(parts.join(' ')).indexOf(q) !== -1; };
  G.found = function found(kind, n) { $('hg-' + kind + '-found').textContent = $('hg-' + kind + '-q').value.trim() ? HZ.t('hgSearchFound', { n: n }) : ''; };
  G.encSelected = null;
  G.bagSelected = null;
  G.renderEnc = function renderEnc(selected) {
    G.encSelected = selected;
    var body = HZ.dom.clear($('hg-enc-body')), q = G.fold($('hg-enc-q').value.trim()), hits = 0;
    var c = G.countElements();
    body.appendChild(el('p', { class: 'hz-lab-count', text: HZ.t('hgEncCount', { n: c.found, m: c.total }) }));
    Object.keys(G.WORLDS).filter(function (id) { return G.WORLDS[id].kind === 'world'; }).forEach(function (id) {
      var w = G.WORLDS[id];
      // with a search, only the elements already found that match it (an unknown one has no name to search for)
      var list = (w.elements || []).filter(function (e) {
        if (e.type !== 'element') return false;
        if (!q) return true;
        var t = G.tx(e);
        return !!G.progress.found[e.id] && G.matches(q, [t.name, t.comoSeFosse, t.comoE, t.ponte, G.levelLabel(e.level), G.tx(w).name]);
      });
      hits += list.length;
      if (!list.length) return;
      body.appendChild(el('h3', { class: 'hz-label', text: G.tx(w).name }));
      body.appendChild(el('ul', { class: 'hg-enc-list' }, list.map(function (e) {
        var known = !!G.progress.found[e.id];
        return el('li', null, [known
          ? el('button', { type: 'button', class: 'hz-linklike', 'data-enc': e.id, 'aria-expanded': selected === e.id ? 'true' : 'false', text: G.elementName(e) + ' · ' + G.levelLabel(e.level), onclick: function () { G.renderEnc(selected === e.id ? null : e.id); var b = $('hg-enc-body').querySelector('[data-enc="' + e.id + '"]'); if (b) b.focus(); } })
          : el('span', { class: 'hz-note', text: HZ.t('hgUnknown') + ' · ' + G.levelLabel(e.level) + ' · ' + HZ.t('hgNotFound') }),
        known && selected === e.id ? el('div', { class: 'hg-enc-entry' }, [
          el('p', { class: 'hg-if', text: G.tx(e).comoSeFosse }), el('p', { text: G.tx(e).comoE }), el('p', { class: 'hz-note', text: G.tx(e).ponte })
        ].concat(e.stop && HZ.stop(e.stop) ? G.ficha(e) : [])) : null]);
      })));
    });
    if (q && !hits) body.appendChild(el('p', { class: 'hz-note', text: HZ.t('hgSearchNone') }));
    G.found('enc', hits);
  };


})(HZ.gc || (HZ.gc = {}));
