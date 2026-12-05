/* Hash routing (proposal §14.3):
     #/                                        intro
     #/journey/<scene>[?stop=<stop>&concept=<item>]
     #/atlas/body[?concept=<item>]
   Pushing uses location.hash (one history entry per step, so the browser Back button walks the
   route back); replacing uses location.replace. Both fire "hashchange", the single entry point.
   pushState is avoided on purpose: it throws on file:// in some browsers. parse/format are pure. */
HZ.router = (function () {
  function parseQuery(q) {
    var out = {};
    (q || '').split('&').forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf('=');
      var k = i === -1 ? pair : pair.slice(0, i);
      var v = i === -1 ? '' : pair.slice(i + 1);
      try { v = decodeURIComponent(v); } catch (e) { v = ''; }
      if (HZ.isSlug(v)) out[k] = v;
    });
    return out;
  }

  function parse(hash) {
    var h = String(hash || '').replace(/^#/, '');
    var qi = h.indexOf('?');
    var path = qi === -1 ? h : h.slice(0, qi);
    var q = parseQuery(qi === -1 ? '' : h.slice(qi + 1));
    var parts = path.split('/').filter(Boolean);
    if (parts[0] === 'journey') {
      return { mode: 'journey', scene: HZ.isSlug(parts[1]) ? parts[1] : null, stop: q.stop || null, concept: q.concept || null };
    }
    if (parts[0] === 'atlas') {
      return { mode: 'atlas', view: parts[1] === 'body' || !parts[1] ? 'body' : parts[1], concept: q.concept || null };
    }
    return { mode: 'intro' };
  }

  function format(r) {
    if (!r || r.mode === 'intro') return '#/';
    var q = [];
    if (r.mode === 'atlas') {
      if (r.concept) q.push('concept=' + encodeURIComponent(r.concept));
      return '#/atlas/body' + (q.length ? '?' + q.join('&') : '');
    }
    if (r.stop) q.push('stop=' + encodeURIComponent(r.stop));
    if (r.concept) q.push('concept=' + encodeURIComponent(r.concept));
    return '#/journey/' + (r.scene || '') + (q.length ? '?' + q.join('&') : '');
  }

  function same(a, b) { return format(a) === format(b); }

  function current() { return parse(window.location.hash); }

  function navigate(r, opts) {
    var h = format(r);
    if (h === (window.location.hash || '#/')) { HZ.emit('route', parse(h)); return; }
    if (opts && opts.replace) {
      var base = window.location.href.split('#')[0];
      window.location.replace(base + h);
    } else {
      window.location.hash = h;
    }
  }

  return { parse: parse, format: format, same: same, current: current, navigate: navigate };
})();
