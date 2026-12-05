/* Chapter map (proposal §9.4): the route from data to agent in rows, with three lanes that show
   at the same time which chapters are inside the model, which belong to the lifecycle and which
   are the system around it. Each dimension has a shape and a written name, never colour alone.
   A line (SVG) links the chapter markers in route order. */
HZ.map = (function () {
  var el = HZ.dom.el;
  var ROW_H = 46;
  function lanes() { return HZ.DIMENSIONS; }
  function build() {
    var legend = HZ.dom.clear(HZ.dom.$('hz-map-legend'));
    HZ.data.dimensions.forEach(function (d) {
      var t = HZ.tx(d);
      legend.appendChild(el('div', { class: 'hz-map-legend-item' }, [
        HZ.dom.dimMark(d.id),
        el('span', null, [el('strong', { text: t.name }), el('span', { class: 'hz-note', text: ' ' + t.question })])
      ]));
    });
    var grid = HZ.dom.clear(HZ.dom.$('hz-map-grid'));
    var head = el('div', { class: 'hz-map-row hz-map-header', 'aria-hidden': 'true' }, [el('span', { class: 'hz-map-cell-title' })]
      .concat(lanes().map(function (l) { var d = HZ.dimension(l); return el('span', { class: 'hz-map-lane-head', text: d ? HZ.tx(d).name : l }); })));
    grid.appendChild(head);
    var list = el('ol', { class: 'hz-map-list' });
    var current = HZ.app.currentScene();
    var points = [];
    HZ.data.scenes.forEach(function (sc, i) {
      var t = HZ.tx(sc), dim = HZ.dimension(sc.dimension);
      var isCur = sc.id === current;
      var btn = el('button', {
        type: 'button', class: 'hz-map-go', 'aria-current': isCur ? 'step' : null,
        onclick: function () { close(); HZ.app.goScene(sc.id); }
      }, [
        el('span', { class: 'hz-map-num', text: String(sc.chapter) }), ' ', t.title,
        el('span', { class: 'hz-sr', text: ' — ' + (dim ? HZ.tx(dim).name : HZ.t('hzOverview')) + (isCur ? ' (' + HZ.t('hzYouAreHere') + ')' : '') })
      ]);
      var cells = lanes().map(function (l) {
        var on = sc.dimension === l || !sc.dimension;
        return el('span', { class: 'hz-map-lane' + (on ? ' is-on' : ''), 'aria-hidden': 'true' }, [on ? HZ.dom.dimMark(sc.dimension) : null]);
      });
      list.appendChild(el('li', { class: 'hz-map-row' + (isCur ? ' is-current' : '') }, [el('span', { class: 'hz-map-cell-title' }, [btn])].concat(cells)));
      var lane = sc.dimension ? lanes().indexOf(sc.dimension) : 1;
      points.push([lane, i]);
    });
    var bodyEl = el('div', { class: 'hz-map-body' }, [list]);
    grid.appendChild(bodyEl);
    // route line through the markers
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'hz-map-route');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 300 ' + (points.length * ROW_H));
    svg.setAttribute('preserveAspectRatio', 'none');
    var pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    pl.setAttribute('points', points.map(function (p) { return (p[0] * 100 + 50) + ',' + (p[1] * ROW_H + ROW_H / 2); }).join(' '));
    pl.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.appendChild(pl);
    bodyEl.appendChild(svg);
  }
  var opener = null, bound = false;
  function restoreFocus() {
    if (opener && document.body.contains(opener) && opener.offsetParent !== null) try { opener.focus(); } catch (e) { /* ignore */ }
    opener = null;
  }
  function open() {
    var d = HZ.dom.$('hz-map');
    // Esc closes a native modal dialog by itself; focus must still return to whoever opened it (WCAG 2.4.3)
    if (!bound) { d.addEventListener('close', function () { HZ.emit('cue', 'mapClose'); restoreFocus(); }); bound = true; }
    opener = document.activeElement;
    build();
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
    else d.setAttribute('open', '');
    HZ.emit('cue', 'mapOpen');
    var cur = d.querySelector('[aria-current="step"]') || d.querySelector('.hz-map-go');
    if (cur) cur.focus();
  }
  function close() {
    var d = HZ.dom.$('hz-map');
    if (typeof d.close === 'function' && d.open) d.close(); // fires 'close' → cue + focus
    else { d.removeAttribute('open'); restoreFocus(); }
  }
  function isOpen() { var d = HZ.dom.$('hz-map'); return !!(d && (d.open || d.hasAttribute('open'))); }
  return { open: open, close: close, isOpen: isOpen, refresh: function () { if (isOpen()) build(); } };
})();
