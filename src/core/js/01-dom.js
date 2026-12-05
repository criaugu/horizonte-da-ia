/* Small DOM helpers. All content text goes through textContent (never innerHTML), so data from
   the JSON files can't inject markup even if the validator's "no < or >" rule were bypassed. */
HZ.dom = (function () {
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.keys(v).forEach(function (d) { n.dataset[d] = v[d]; });
      else n.setAttribute(k, v === true ? '' : String(v));
    });
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  }
  function $(id) { return document.getElementById(id); }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); return n; }
  function show(n, on) { if (n) n.hidden = !on; }
  // announce to screen readers through the polite live region
  var liveTimer = 0;
  function announce(msg) {
    var live = $('hz-live');
    if (!live) return;
    clearTimeout(liveTimer);
    live.textContent = '';
    liveTimer = setTimeout(function () { live.textContent = msg; }, 60);
  }
  // shape marker for a dimension (form, not only colour — proposal §6.3 / WCAG 1.4.1)
  function dimMark(dim) {
    return el('span', { class: 'hz-dim-mark', 'data-dim': dim || 'overview', 'aria-hidden': 'true' });
  }
  return { el: el, $: $, clear: clear, show: show, announce: announce, dimMark: dimMark };
})();
