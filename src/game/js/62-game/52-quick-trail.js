/* Game controller: the quick trail, every concept in journey order, read without playing. */
(function (G) {
  var $ = HZ.dom.$, el = HZ.dom.el;
  // ---------- the quick trail: every concept in journey order, read without playing ----------
  // One card per element: its picture, "what it looks like" (the comparison), "what it is" and where the comparison
  // stops, then the examples and the glossary of the concept it belongs to (data/stops). Several elements share one
  // concept, so its examples and glossary appear once, on the first card of the concept; the other cards point to it.
  function quickSprite(e) {
    var img = G.art().object(e.sprite), c = document.createElement('canvas');
    c.width = img.width; c.height = img.height; c.className = 'hg-q-img' + (img.tall ? ' is-tall' : '');
    c.setAttribute('aria-hidden', 'true');
    c.getContext('2d').drawImage(img, 0, 0);
    return c;
  }
  function quickMore(title, children, open) {
    var d = el('details', { class: 'hz-card-details hg-q-more' }, [el('summary', null, [el('span', { text: title })])].concat(children));
    if (open) d.open = true;
    return d;
  }
  function quickGoTo(lead) {
    var card = $('hg-q-' + lead.id), world = card && card.closest('details');
    if (!card) return;
    if (world) world.open = true;
    card.scrollIntoView({ block: 'start' });
    card.querySelector('.hg-q-name').focus();
  }
  function quickCard(e, lead, openAll) {
    var t = G.tx(e), st = HZ.stop(e.stop), s = st ? G.tx(st) : {}, more = [];
    if (st && lead === e) {
      var ex = [];
      if (s.everydayExample) ex.push(el('p', { text: s.everydayExample }));
      var w = s.workedExample;
      if (w && w.steps && w.steps.length) {
        ex.push(el('div', { class: 'hg-q-worked' }, [
          el('p', { class: 'hg-term', text: w.title }),
          w.illustrative ? el('p', { class: 'hz-note', text: HZ.t('hzIllustrativeValues') }) : null,
          el('ol', { class: 'hg-q-steps' }, w.steps.map(function (x) { return el('li', { text: x }); }))
        ]));
      }
      if (ex.length) more.push(quickMore(HZ.t('hgQuickExamples'), ex, openAll));
      if (s.glossary && s.glossary.length) {
        var dl = el('dl', { class: 'hg-q-gloss' });
        s.glossary.forEach(function (g) { dl.appendChild(el('dt', { text: g.term })); dl.appendChild(el('dd', { text: g.def })); });
        more.push(quickMore(HZ.t('hzGlossary'), [dl], openAll));
      }
      var trails = G.trailLinks(st);
      if (trails) more.push(quickMore(HZ.t('hgFichaTrails'), [trails], openAll));
    } else if (st && lead) {
      more.push(el('p', { class: 'hz-note hg-q-same' }, [
        HZ.t('hgQuickSameAs', { name: G.elementName(lead) }) + ' ',
        el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hgQuickGoTo'), 'aria-label': HZ.t('hgQuickGoToAria', { name: G.elementName(lead) }), onclick: function () { quickGoTo(lead); } })
      ]));
    }
    return el('article', { class: 'hg-q-card', id: 'hg-q-' + e.id }, [
      quickSprite(e),
      el('div', { class: 'hg-q-main' }, [
        el('div', { class: 'hg-q-head' }, [
          el('h3', { class: 'hg-q-name', tabindex: '-1', text: t.name }),
          el('span', { class: 'hz-tag hg-level-' + e.level, text: G.levelLabel(e.level) })
        ]),
        el('div', { class: 'hg-q-cols' }, [
          el('section', { class: 'hg-sec' }, [el('h4', { class: 'hz-label', text: HZ.t('hgQuickLooks') }), el('p', { class: 'hg-if', text: t.comoSeFosse })]),
          el('section', { class: 'hg-sec' }, [
            el('h4', { class: 'hz-label', text: HZ.t('hgQuickIs') }),
            el('p', { text: t.comoE }),
            t.ponte ? el('p', { class: 'hz-note hg-q-bridge' }, [el('strong', { text: HZ.t('hgPonte') + '. ' }), t.ponte]) : null
          ])
        ])
      ].concat(more))
    ]);
  }
  // the examples and glossary of the cards stay open or closed together (kept when the list is drawn again)
  var quickExtrasOpen = false;
  G.quickSetWorlds = function quickSetWorlds(on) { document.querySelectorAll('#hg-quick-body .hg-quick-world').forEach(function (d) { d.open = on; }); };
  G.quickSetExtras = function quickSetExtras(on) { quickExtrasOpen = on; document.querySelectorAll('#hg-quick-body .hg-q-more').forEach(function (d) { d.open = on; }); };
  G.renderQuick = function renderQuick() {
    var all = $('hg-quick-all').checked, openAll = quickExtrasOpen, seen = {}, shown = 0, worlds = 0;
    var body = HZ.dom.clear($('hg-quick-body')), nav = HZ.dom.clear($('hg-quick-nav'));
    nav.appendChild(el('option', { value: '', text: HZ.t('hgQuickPick') }));
    Object.keys(G.WORLDS).map(function (id) { return G.WORLDS[id]; })
      .filter(function (w) { return w.kind === 'world'; })
      .sort(function (a, b) { return a.order - b.order; })
      .forEach(function (w) {
        // the order of the data is the journey order; "essential" is the default, the rest is one switch away
        var list = (w.elements || []).filter(function (e) { return e.type === 'element' && (all || e.level === 'E'); });
        if (!list.length) return;
        list.forEach(function (e) { if (!seen[e.stop]) seen[e.stop] = e; });
        shown += list.length; worlds++;
        var numbered = w.order >= 1 && w.order <= 10, name = G.tx(w).name;
        var det = el('details', { class: 'hg-quick-world', id: 'hg-q-w-' + w.id }, [
          el('summary', null, [
            el('span', { class: 'hg-q-wtitle', text: (numbered ? HZ.t('hgQuickWorld', { n: w.order }) : HZ.t('hgQuickExtra')) + ' · ' + name }),
            el('span', { class: 'hz-note', text: HZ.t('hgQuickWorldCount', { n: list.length }) })
          ]),
          el('div', { class: 'hg-q-list' }, list.map(function (e) { return quickCard(e, seen[e.stop], openAll); }))
        ]);
        det.open = true;
        body.appendChild(det);
        nav.appendChild(el('option', { value: w.id, text: (numbered ? w.order + '. ' : HZ.t('hgQuickExtra') + ': ') + name }));
      });
    $('hg-quick-count').textContent = HZ.t('hgQuickCount', { n: shown, m: worlds });
  };


})(HZ.gc || (HZ.gc = {}));
