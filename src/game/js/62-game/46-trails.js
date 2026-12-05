/* Game controller: links to the two public tracks this game is based on (roadmap.sh AI Engineer, AI Engineering from
   Scratch). Where a stop touches something they teach, it points straight at that topic or lesson (data/referencias/;
   the links are built by the build from the dated snapshot, never typed). Used by the element window and the quick trail. */
(function (G) {
  var el = HZ.dom.el;
  // the list of links of a stop (null when it has none); the titles are the tracks' own, in English
  G.trailLinks = function trailLinks(st) {
    var list = (st && st.trails) || [];
    if (!list.length) return null;
    return el('ul', { class: 'hz-sources hg-trails' }, list.map(function (r) {
      return el('li', { class: 'hz-source' }, [
        el('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer', lang: HZ.prefs.lang === 'en' ? null : 'en' }, [r.title, el('span', { class: 'hz-sr', text: HZ.t('hgAboutNewTab') })]),
        el('span', { class: 'hz-source-meta', text: r.label })
      ]);
    }));
  };
})(HZ.gc || (HZ.gc = {}));
