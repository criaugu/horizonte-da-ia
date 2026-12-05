/* Vantage points: the overlook (chapter 0) and the horizon reframed (last chapter) look at the
   whole route from above. Region labels are DOM buttons projected onto the landmarks, so they are
   readable, focusable and translatable; overlapping labels are pushed apart with a leader line.
   - overlook: only the chapter number and the dimension shape (the names come as you travel);
   - horizonReframed: number, name and dimension of every region (the system, now named). */
(function () {
  function vantage(mode) {
    var factory = function (ctx) {
      var active = false, labels = [];
      function build() {
        HZ.dom.clear(ctx.labelLayer);
        labels = ctx.regions.map(function (r) {
          var sc = r.scene, t = HZ.tx(sc), dim = HZ.dimension(sc.dimension);
          var dimName = dim ? HZ.tx(dim).name : '';
          var b = HZ.dom.el('button', {
            type: 'button', class: 'hz-region-label hz-region-' + mode, tabindex: '-1',
            title: HZ.t('hzRegionAria', { n: sc.chapter, title: t.title, dimension: dimName }),
            onclick: function () { HZ.app.goScene(sc.id); }
          }, [
            HZ.dom.dimMark(sc.dimension),
            HZ.dom.el('span', { class: 'hz-region-num', text: String(sc.chapter) }),
            mode === 'full' ? HZ.dom.el('span', { class: 'hz-region-title', text: t.title }) : null,
            mode === 'full' ? HZ.dom.el('span', { class: 'hz-region-dim', text: dimName }) : null
          ]);
          var leader = HZ.dom.el('span', { class: 'hz-region-leader', 'aria-hidden': 'true' });
          ctx.labelLayer.appendChild(leader);
          ctx.labelLayer.appendChild(b);
          return { region: r, el: b, leader: leader, anchor: r.center.clone().setY(mode === 'full' ? 9.5 : 9) };
        });
        place();
      }
      function place() {
        if (!active) return;
        var placed = [];
        labels.forEach(function (l) {
          var p = ctx.project(l.anchor);
          l.el.hidden = l.leader.hidden = !p.visible;
          if (!p.visible) return;
          placed.push({ l: l, x: p.x, y: p.y, ty: p.y - 18, w: l.el.offsetWidth || 40, h: l.el.offsetHeight || 26 });
        });
        // nearer regions sit lower on screen; push far labels up so none overlap (simple 1-D relaxation)
        placed.sort(function (a, b) { return b.y - a.y; });
        for (var i = 1; i < placed.length; i++) {
          for (var j = 0; j < i; j++) {
            var a = placed[i], b = placed[j];
            var overlapX = Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 6;
            if (overlapX && a.ty > b.ty - b.h - 6) a.ty = b.ty - b.h - 6;
          }
        }
        placed.forEach(function (p) {
          p.l.el.style.transform = 'translate(' + Math.round(p.x - p.w / 2) + 'px,' + Math.round(p.ty - p.h) + 'px)';
          var len = Math.max(0, p.y - p.ty);
          p.l.leader.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.ty) + 'px)';
          p.l.leader.style.height = len + 'px';
        });
      }
      HZ.on('world:rendered', place);
      return {
        vantage: true,
        always: false,
        landmark: null,
        detail: null,
        enter: function () { active = true; build(); },
        exit: function () { active = false; HZ.dom.clear(ctx.labelLayer); labels = []; },
        onLang: function () { if (active) build(); },
        update: function () { return false; },
        dispose: function () { active = false; labels = []; HZ.off('world:rendered', place); }
      };
    };
    factory.vantage = true;
    return factory;
  }
  HZ.registerVisual('overlook', vantage('numbers'));
  HZ.registerVisual('horizonReframed', vantage('full'));
})();
