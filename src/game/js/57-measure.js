/* Measurement of use (Microsoft Clarity: heat maps and anonymous session recordings), so the author can see where the
   experience works and where it does not. It follows three rules, because the game may be played by children and says
   that nothing leaves the browser:
     1. it only exists on the published site (never on the file opened from disk, in tests or in a local server);
     2. nothing is loaded before the person says yes (a notice with two equal buttons; the choice stays in this browser
        and can be changed in Options at any time);
     3. whatever is typed is masked (inputs and text areas carry data-clarity-mask), and the masking mode of the Clarity
        project should be Strict (Clarity > Settings > Masking).
   The tag below is the one supplied by Clarity, unchanged except that it runs only after the person allows it. */
HZ.measure = (function () {
  var ID = 'z4itc0dy8f', HOSTS = ['thoai.augustobrasil.com'], KEY = 'hz-measure';
  var $ = HZ.dom.$, loaded = false, revealed = false;
  function published() { return HOSTS.indexOf(window.location.hostname) !== -1 && window.location.protocol === 'https:'; }
  function choice() { var v = HZ.store.get(KEY); return v === 'yes' || v === 'no' ? v : null; }

  function load() {
    if (loaded || !published() || choice() !== 'yes') return;
    loaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', ID);
  }
  // Clarity's own cookies are removed when the permission is taken back (the tag is not loaded again on the next visit)
  function clearCookies() {
    var host = window.location.hostname, parts = host.split('.'), parent = parts.length > 2 ? '.' + parts.slice(-2).join('.') : '.' + host;
    ['_clck', '_clsk', 'CLID', 'ANONCHK', 'SM', 'MR', 'MUID'].forEach(function (n) {
      [null, host, parent].forEach(function (d) { document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : ''); });
    });
  }
  // typed text is never part of a recording
  function maskInputs(root) {
    (root.querySelectorAll ? root.querySelectorAll('input, textarea') : []).forEach(function (n) { n.setAttribute('data-clarity-mask', 'True'); });
  }

  function sync() {
    var opt = $('hg-measure-opt');
    if (opt) opt.checked = choice() === 'yes';
    var row = document.querySelector('[data-measure-ctl]');
    if (row) row.hidden = !(published() || revealed);
  }
  function show() {
    revealed = true;
    $('hg-consent').hidden = false;
    sync();
  }
  function decide(yes) {
    HZ.store.set(KEY, yes ? 'yes' : 'no');
    $('hg-consent').hidden = true;
    if (yes) load(); else clearCookies();
    sync();
    HZ.dom.announce(HZ.t(yes ? 'hgMeasureOnDone' : 'hgMeasureOffDone'));
  }
  function init() {
    maskInputs(document);
    if (window.MutationObserver) new MutationObserver(function (list) {
      list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches('input, textarea')) n.setAttribute('data-clarity-mask', 'True'); maskInputs(n); } }); });
    }).observe(document.getElementById('hg-app') || document.body, { childList: true, subtree: true });
    $('hg-consent-yes').addEventListener('click', function () { decide(true); });
    $('hg-consent-no').addEventListener('click', function () { decide(false); });
    $('hg-measure-opt').addEventListener('change', function (ev) { decide(ev.target.checked); });
    sync();
    if (published()) { if (choice() === null) $('hg-consent').hidden = false; else load(); }
  }
  return { init: init, show: show, choice: choice, published: published, loaded: function () { return loaded; } };
})();
