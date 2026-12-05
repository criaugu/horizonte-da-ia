/* Game controller: the backpack, the terms you have read, a knowledge base you carry through the journey. */
(function (G) {
  var $ = HZ.dom.$, el = HZ.dom.el;
  // ---------- the backpack: the terms you have read, a knowledge base you carry through the journey ----------
  var termOpen = null;
  G.openTerm = function openTerm(ev) {
    var t = HZ.glossary.get(ev.id);
    if (!t) return;
    termOpen = { id: t.id, world: G.worldId };
    $('hg-term-title').textContent = HZ.glossary.term(t);
    var body = HZ.dom.clear($('hg-term-body'));
    HZ.glossary.definition(t).forEach(function (n) { body.appendChild(n); });
    G.openModal('hg-term');
  };
  // the window closed: the term flies from where the window was into the backpack button
  G.termToBag = function termToBag() {
    if (!termOpen) return;
    var id = termOpen.id, isNew = !G.progress.bag[id], t = HZ.glossary.get(id), name = HZ.glossary.term(t);
    if (isNew) G.progress.bag[id] = { world: termOpen.world || 'vila', n: Object.keys(G.progress.bag).length + 1 };
    termOpen = null;
    var btn = $('hg-bag-btn'), from = $('hg-term').getBoundingClientRect();
    var done = function () {
      G.renderHud();
      if (isNew) HZ.emit('cue', 'bag'); // something new landed in the backpack: a little sound (only when it is new)
      btn.classList.remove('hg-bump'); void btn.offsetWidth; btn.classList.add('hg-bump');
      HZ.dom.announce(HZ.t(isNew ? 'hgBagAdded' : 'hgBagAlready', { term: name }));
    };
    if (!HZ.motionOn() || !btn.offsetParent || !from.width) { done(); return; }
    var to = btn.getBoundingClientRect();
    var fly = el('div', { class: 'hg-fly', 'aria-hidden': 'true', text: name });
    fly.style.left = (from.left + 22) + 'px'; fly.style.top = (from.top + 22) + 'px';
    document.body.appendChild(fly);
    HZ.emit('cue', 'forward');
    requestAnimationFrame(function () {
      fly.style.transform = 'translate(' + Math.round(to.left + to.width / 2 - from.left - 40) + 'px, ' + Math.round(to.top + to.height / 2 - from.top - 34) + 'px) scale(0.25)';
      fly.style.opacity = '0.15';
    });
    setTimeout(function () { fly.remove(); done(); }, 720);
  };
  G.renderBag = function renderBag(selected) {
    G.bagSelected = selected;
    var body = HZ.dom.clear($('hg-bag-body')), all = Object.keys(G.progress.bag), q = G.fold($('hg-bag-q').value.trim());
    body.appendChild(el('p', { class: 'hz-lab-count', text: HZ.t('hgBagCount', { n: all.length, m: HZ.glossary.count() }) }));
    if (!all.length) { body.appendChild(el('p', { class: 'hz-note', text: HZ.t('hgBagEmpty') })); G.found('bag', 0); return; }
    var ids = all.filter(function (id) {
      var t = HZ.glossary.get(id);
      return t && G.matches(q, [HZ.glossary.term(t), (t[HZ.prefs.lang] || t.pt).def, ((t[HZ.prefs.lang] || t.pt).match || []).join(' ')]);
    });
    G.found('bag', ids.length);
    if (!ids.length) { body.appendChild(el('p', { class: 'hz-note', text: HZ.t('hgSearchNone') })); return; }
    // grouped by the world where you read them, in the order of the journey
    var order = Object.keys(G.WORLDS).sort(function (a, b) { return (G.WORLDS[a].order || 0) - (G.WORLDS[b].order || 0); });
    order.forEach(function (wid) {
      var mine = ids.filter(function (id) { return G.progress.bag[id].world === wid; }).sort(function (a, b) { return G.progress.bag[a].n - G.progress.bag[b].n; });
      if (!mine.length) return;
      body.appendChild(el('h3', { class: 'hz-label', text: G.tx(G.WORLDS[wid]).name }));
      body.appendChild(el('ul', { class: 'hg-enc-list' }, mine.map(function (id) {
        var t = HZ.glossary.get(id);
        return el('li', null, [
          el('button', { type: 'button', class: 'hz-linklike', 'data-bag': id, 'aria-expanded': selected === id ? 'true' : 'false', text: HZ.glossary.term(t),
            onclick: function () { G.renderBag(selected === id ? null : id); var b = $('hg-bag-body').querySelector('[data-bag="' + id + '"]'); if (b) b.focus(); } }),
          selected === id ? el('div', { class: 'hg-enc-entry' }, HZ.glossary.definition(t)) : null
        ]);
      })));
    });
  };


})(HZ.gc || (HZ.gc = {}));
