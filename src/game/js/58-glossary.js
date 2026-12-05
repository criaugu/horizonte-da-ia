/* Glossary of the technical layer ("Inside"): every term listed in data/glossary.json becomes, at its
   first appearance in a paragraph, a button. Pressing it asks the game ("gloss:open") to show the term in
   a window at the left corner, with a plain-language definition and the source to read more; when that
   window closes, the term goes into the backpack, the knowledge base you carry (62-game/54-backpack.js). */
HZ.glossary = (function () {
  var el = HZ.dom.el;
  function terms() { return window.GLOSSARY || []; }
  function byId(id) { return terms().filter(function (t) { return t.id === id; })[0] || null; }
  function lang() { return HZ.prefs.lang === 'en' ? 'en' : 'pt'; }
  function escape(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // one pattern per language: longest forms first, never inside another word
  var cache = {};
  function pattern(lg) {
    if (cache[lg]) return cache[lg];
    var forms = [];
    terms().forEach(function (t) { ((t[lg] || {}).match || []).forEach(function (m) { forms.push({ m: m, t: t }); }); });
    forms.sort(function (a, b) { return b.m.length - a.m.length; });
    var re = forms.length ? new RegExp('(^|[^\\p{L}\\p{N}])(' + forms.map(function (f) { return escape(f.m); }).join('|') + ')(?=$|[^\\p{L}\\p{N}])', 'giu') : null;
    cache[lg] = { re: re, forms: forms };
    return cache[lg];
  }
  function find(lg, text) {
    var p = pattern(lg), low = text.toLowerCase();
    for (var i = 0; i < p.forms.length; i++) if (p.forms[i].m.toLowerCase() === low) return p.forms[i].t;
    return null;
  }
  function term(t) { return (t[lang()] || t.pt).term; }
  // the definition of a term and its source, for the term window and the backpack
  function definition(t) {
    var lg = lang(), x = HZ.tx(t), s = t.source;
    return [
      el('p', { class: 'hz-gloss-def', text: x.def }),
      s ? el('p', { class: 'hz-gloss-src' }, [HZ.t('hgGlossMore') + ' ',
        el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', lang: s.lang && s.lang !== lg ? (s.lang === 'pt' ? 'pt-BR' : s.lang) : null }, [s.title, el('span', { class: 'hz-sr', text: ' (' + HZ.t('hgOpensNewTab') + ')' })]),
        s.authors ? el('span', { class: 'hz-source-meta', text: ' ' + [s.authors, s.year].filter(Boolean).join(' · ') }) : null]) : null
    ].filter(Boolean);
  }
  // a paragraph with its terms as buttons
  function paragraph(text, cls) {
    var lg = lang(), p = pattern(lg);
    var para = el('p', { class: cls || null }), done = {}, last = 0, m;
    if (p.re) {
      p.re.lastIndex = 0;
      while ((m = p.re.exec(text))) {
        var start = m.index + m[1].length, word = m[2], t = find(lg, word);
        if (!t || done[t.id]) continue;
        done[t.id] = true;
        if (start > last) para.appendChild(document.createTextNode(text.slice(last, start)));
        (function (t, word) {
          var btn = el('button', { type: 'button', class: 'hz-gloss', 'aria-haspopup': 'dialog', 'data-term': t.id }, [word, el('span', { class: 'hz-sr', text: ' (' + HZ.t('hgGlossWhat') + ')' })]);
          btn.addEventListener('click', function () { HZ.emit('gloss:open', { id: t.id, from: btn }); });
          para.appendChild(btn);
        })(t, word);
        last = start + word.length;
      }
    }
    if (last < text.length) para.appendChild(document.createTextNode(text.slice(last)));
    var wrap = el('div', { class: 'hz-gloss-wrap' }, [para]);
    wrap.glossCount = Object.keys(done).length;
    return wrap;
  }
  return { paragraph: paragraph, definition: definition, term: term, get: byId, count: function () { return terms().length; } };
})();
