/* Concept card (proposal §9.3): renders the explanation scenarios of a stop (docs/matriz-de-cenarios.md)
   in the order phenomenon → intuition → term → precision → mirror → limit, plus misconceptions,
   self-check, glossary and sources. Essential shows intuition and the everyday example; Deep adds the
   technical term, the evidence list and keeps the intuition one click away. Also renders a single
   atlas entry (verbete) when a concept is opened. All text comes from the JSON via textContent. */
HZ.card = (function () {
  var el = HZ.dom.el;
  function section(cls, labelKey, children, labelId) {
    return el('section', { class: 'hz-card-sec ' + (cls || '') }, [
      el('h3', { class: 'hz-label', id: labelId || null, text: HZ.t(labelKey) })
    ].concat(children));
  }
  function p(text, cls) { return text ? el('p', { class: cls || null, text: text }) : null; }
  function accessLabel(a) { return HZ.t(a === 'open' ? 'hzAccessOpen' : a === 'partial' ? 'hzAccessPartial' : 'hzAccessPaywall'); }

  function sourcesList(sources) {
    return el('ul', { class: 'hz-sources' }, sources.map(function (s) {
      return el('li', { class: 'hz-source' }, [
        // the title keeps the source's own language (WCAG 3.1.2); a new tab is said in the name (3.2.5)
        el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', lang: s.lang && s.lang !== HZ.prefs.lang ? (s.lang === 'pt' ? 'pt-BR' : s.lang) : null }, [
          s.title, el('span', { class: 'hz-sr', lang: HZ.prefs.lang === 'en' ? 'en' : 'pt-BR', text: ' (' + HZ.t('hzOpensNewTab') + ')' })
        ]),
        el('span', { class: 'hz-source-meta', text: [s.authors, s.year, HZ.t('hzKind_' + s.kind)].filter(Boolean).join(' · ') }),
        el('span', { class: 'hz-access hz-access-' + s.access }, [
          el('span', { class: 'hz-access-mark', 'aria-hidden': 'true', text: s.access === 'open' ? '○' : s.access === 'partial' ? '◐' : '●' }),
          ' ' + accessLabel(s.access) + (s.lang ? ' · ' + s.lang.toUpperCase() : '')
        ])
      ]);
    }));
  }

  function itemButton(id, label) {
    return el('button', { type: 'button', class: 'hz-linklike', onclick: function () { HZ.app.openConcept(id); } }, [label]);
  }

  // ---------- a stop ----------
  function renderStop(stop, sceneId) {
    var t = HZ.tx(stop), deep = HZ.prefs.level === 'deep', body = [];
    var list = HZ.stopsOf(sceneId, HZ.prefs.level), idx = list.indexOf(stop);
    var dim = HZ.dimension(stop.dimension);
    body.push(el('p', { class: 'hz-card-kicker' }, [
      HZ.dom.dimMark(stop.dimension), ' ',
      (idx >= 0 ? HZ.t('hzStopNofM', { n: idx + 1, m: list.length }) + ' · ' : '') + (dim ? HZ.tx(dim).name : ''),
      stop.essential ? null : el('span', { class: 'hz-tag', text: HZ.t('hzDeepDive') })
    ]));
    body.push(el('h2', { id: 'hz-card-title', class: 'hz-card-title', tabindex: '-1', text: t.title }));
    body.push(p(t.question, 'hz-card-q'));
    body.push(p(t.takeaway, 'hz-card-take'));

    if (deep && t.technical) {
      body.push(section('hz-sec-tech', 'hzTechnicalTerm', [el('p', { class: 'hz-term', text: t.technical.term }), p(t.technical.def)]));
    }
    var intuition = [section('hz-sec-intuition', 'hzIntuition', [p(t.intuition)]), section('hz-sec-everyday', 'hzEveryday', [p(t.everydayExample)])];
    if (deep) body.push(el('details', { class: 'hz-card-details' }, [el('summary', { text: HZ.t('hzIntuitionAndEveryday') })].concat(intuition)));
    else body = body.concat(intuition);

    body.push(section('hz-sec-phen', 'hzWhatYouSee', [p(t.phenomenon)]));

    var we = t.workedExample;
    if (we && we.steps) {
      body.push(section('hz-sec-worked', 'hzWorkedExample', [
        el('p', { class: 'hz-worked-title' }, [we.title, we.illustrative ? el('span', { class: 'hz-badge-illustrative hz-inline', text: HZ.t('hzIllustrativeValues') }) : null]),
        el('ol', { class: 'hz-steps' }, we.steps.map(function (s) { return el('li', { text: s }); }))
      ]));
    }

    if (stop.mirror) {
      var mt = HZ.itemText(stop.mirror, HZ.prefs.lang, HZ.prefs.level);
      body.push(section('hz-sec-mirror', 'hzMirror', [
        mt ? el('p', { class: 'hz-mirror-name' }, [mt.anatomy, el('span', { class: 'hz-mirror-arrow', text: ' → ' + mt.ai })]) : null,
        p(t.mirror),
        el('div', { class: 'hz-card-actions' }, [
          el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzReadEntry'), onclick: function () { HZ.app.openConcept(stop.mirror); } }),
          el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzOpenInAtlas'), onclick: function () { HZ.app.goAtlas(stop.mirror); } })
        ])
      ]));
    }

    body.push(section('hz-sec-limit', 'hzLimit', [p(t.limit)]));

    if (t.misconceptions && t.misconceptions.length) {
      body.push(section('hz-sec-myths', 'hzMisconceptions', [el('ul', { class: 'hz-myths' }, t.misconceptions.map(function (m) {
        return el('li', null, [
          el('p', { class: 'hz-myth' }, [el('strong', { text: HZ.t('hzMyth') + ' ' }), m.myth]),
          el('p', { class: 'hz-fact' }, [el('strong', { text: HZ.t('hzFact') + ' ' }), m.fact])
        ]);
      }))]));
    }

    if (t.check) {
      var ans = el('p', { class: 'hz-check-answer', id: 'hz-check-answer', hidden: true, text: t.check.answer });
      var btn = el('button', { type: 'button', class: 'hz-btn hz-btn-small', 'aria-expanded': 'false', 'aria-controls': 'hz-check-answer', text: HZ.t('hzShowAnswer') });
      btn.addEventListener('click', function () {
        var open = ans.hidden;
        ans.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = HZ.t(open ? 'hzHideAnswer' : 'hzShowAnswer');
      });
      body.push(section('hz-sec-check', 'hzCheck', [p(t.check.question, 'hz-check-q'), btn, ans]));
    }

    if (t.glossary && t.glossary.length) {
      var dl = el('dl', { class: 'hz-glossary' });
      t.glossary.forEach(function (g) { dl.appendChild(el('dt', { text: g.term })); dl.appendChild(el('dd', { text: g.def })); });
      body.push(section('hz-sec-gloss', 'hzGlossary', [dl]));
    }

    var related = (stop.itemIds || []).filter(function (id) { return id !== stop.mirror; });
    if (related.length) {
      body.push(section('hz-sec-related', 'hzRelatedEntries', [el('ul', { class: 'hz-related' }, related.map(function (id) {
        var it = HZ.itemText(id, HZ.prefs.lang, HZ.prefs.level);
        return it ? el('li', null, [itemButton(id, it.ai), el('span', { class: 'hz-related-anat', text: ' — ' + it.anatomy })]) : null;
      }))]));
    }

    if (deep && stop.evidence && stop.evidence.length) {
      var byId = {};
      (stop.sources || []).forEach(function (s, i) { byId[s.id] = i + 1; });
      body.push(section('hz-sec-evidence', 'hzEvidence', [el('ul', { class: 'hz-evidence' }, stop.evidence.map(function (ev) {
        return el('li', null, [HZ.tx(ev) || ev[HZ.prefs.lang] || ev.pt, el('span', { class: 'hz-evidence-refs', text: ' [' + (ev.sources || []).map(function (s) { return byId[s] || s; }).join(', ') + ']' })]);
      }))]));
    }
    if (stop.sources && stop.sources.length) body.push(section('hz-sec-sources', 'hzSources', [sourcesList(stop.sources)]));
    if (stop.status !== 'revisado') body.push(p(HZ.t('hzDraftNote'), 'hz-note'));
    return body;
  }

  // ---------- a single atlas entry (verbete) ----------
  function renderConcept(id, backLabel, onBack) {
    var it = HZ.itemText(id, HZ.prefs.lang, HZ.prefs.level), body = [];
    if (!it) return [el('h2', { id: 'hz-card-title', class: 'hz-card-title', tabindex: '-1', text: HZ.t('hzConceptMissing') })];
    var layer = HZ.data.layers[(it.meta.phase || 1) - 1];
    body.push(el('p', { class: 'hz-card-kicker', text: HZ.t('hzAtlasEntry') + (layer ? ' · ' + (layer[HZ.prefs.lang] || layer.pt) : '') }));
    body.push(el('h2', { id: 'hz-card-title', class: 'hz-card-title', tabindex: '-1', text: it.ai }));
    if (!it.aux) body.push(el('p', { class: 'hz-mirror-name' }, [HZ.t('hzBodyMirror') + ' ', el('strong', { text: it.anatomy })]));
    if (it.meta.validity) body.push(el('p', { class: 'hz-tag hz-validity hz-v-' + it.meta.validity, text: HZ.t('hzValidity_' + it.meta.validity) }));
    body.push(section('', 'hzInAI', [p(it.aiDef)]));
    if (!it.aux) body.push(section('', 'hzInBody', [p(it.func)]));
    body.push(section('', 'hzWhyHelps', [p(it.why)]));
    body.push(section('hz-sec-limit', 'hzLimit', [p(it.gap)]));
    var src = it.meta.sources || {};
    var links = [];
    var newTab = function () { return el('span', { class: 'hz-sr', text: ' (' + HZ.t('hzOpensNewTab') + ')' }); };
    if (src.bio) links.push(el('li', null, [el('a', { href: src.bio, target: '_blank', rel: 'noopener noreferrer' }, [HZ.t('hzSourceBio'), newTab()])]));
    if (src.ai) links.push(el('li', null, [el('a', { href: src.ai, target: '_blank', rel: 'noopener noreferrer' }, [HZ.t('hzSourceAi'), newTab()])]));
    if (links.length) body.push(section('hz-sec-sources', 'hzSources', [el('ul', { class: 'hz-sources' }, links)]));
    var actions = [];
    if (onBack) actions.push(el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: backLabel, onclick: onBack }));
    if (!it.aux && HZ.atlasBridge.available()) actions.push(el('button', { type: 'button', class: 'hz-btn hz-btn-small', text: HZ.t('hzOpenInAtlas'), onclick: function () { HZ.app.goAtlas(id); } }));
    if (actions.length) body.push(el('div', { class: 'hz-card-actions' }, actions));
    return body;
  }

  function show(nodes) {
    var card = HZ.dom.$('hz-card'), bodyEl = HZ.dom.$('hz-card-body');
    HZ.dom.clear(bodyEl);
    nodes.forEach(function (n) { if (n) bodyEl.appendChild(n); });
    card.hidden = false;
    bodyEl.scrollTop = 0;
    card.scrollTop = 0;
    document.body.classList.add('hz-card-open');
  }
  function hide() {
    var card = HZ.dom.$('hz-card');
    if (card) card.hidden = true;
    document.body.classList.remove('hz-card-open');
  }
  function focusTitle() {
    var h = HZ.dom.$('hz-card-title');
    if (h) try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
  }
  return { renderStop: renderStop, renderConcept: renderConcept, show: show, hide: hide, focusTitle: focusTitle };
})();
