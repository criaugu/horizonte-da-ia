/* 2D prototype (auditoria/horizonte/brief-2d.md): the village and world 1 drawn with smooth shapes
   (arcs, curves, gradients) instead of pixels, to compare before migrating the rest.
   Same interface as HZ.pixel for what the side engine (63-side.js) needs:
     HZ.flat.object(name, state)                      -> canvas (c.flat = true; c.tall for the tall ones)
     HZ.flat.character(index, dir, frame, pieces)     -> canvas (c.flat = true)
     HZ.flat.has(name), HZ.flat.K
   Every picture is drawn on the same 16 × 16 grid as the pixel art (16 × 32 for the tall ones), scaled by K,
   so size and the point that touches the ground stay the same; objects that stand on the ground touch the last line.
   Each drawing is the SAME object as its pixel version (same idea, same base colours from its palette).
   A name without a 2D drawing falls back to HZ.pixel.object (no "flat" flag: it is drawn crisp).
   Pure canvas 2D: no images, no fonts, no network. Rounded rectangles use arcTo (no native roundRect). */
HZ.flat = (function () {
  var K = 6, P = HZ.pixel, cache = {};
  var INK = '#14110a';

  // ---------- helpers ----------
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function sheet(tall) {
    var c = canvas(16 * K, (tall ? 32 : 16) * K), g = c.getContext('2d');
    g.scale(K, K); g.lineCap = 'round'; g.lineJoin = 'round';
    return { c: c, g: g };
  }
  function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); }); }
  // k < 0 mixes towards black, k > 0 towards white
  function tone(hex, k) {
    var t = k < 0 ? 0 : 255, a = Math.abs(k);
    return 'rgb(' + rgb(hex).map(function (v) { return Math.round(v + (t - v) * a); }).join(',') + ')';
  }
  function alpha(hex, a) { return 'rgba(' + rgb(hex).join(',') + ',' + a + ')'; }
  function hash(x, y, s) { var n = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  // a rounded rectangle path, with arcTo (works where the native roundRect does not exist)
  function rr(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath(); g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
  function ellipse(g, x, y, rx, ry, rot, a0, a1, ccw) {
    if (g.ellipse) { g.ellipse(x, y, rx, ry, rot || 0, a0 || 0, a1 === undefined ? Math.PI * 2 : a1, !!ccw); return; }
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(rx, ry); g.arc(0, 0, 1, a0 || 0, a1 === undefined ? Math.PI * 2 : a1, !!ccw); g.restore();
  }
  function oval(g, x, y, rx, ry, rot) { g.beginPath(); ellipse(g, x, y, rx, ry, rot); }
  function fill(g, style) { g.fillStyle = style; g.fill(); }
  function stroke(g, style, w) { g.strokeStyle = style; g.lineWidth = w; g.stroke(); }
  function line(g, pts, style, w) {
    g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    stroke(g, style, w);
  }
  function vgrad(g, y0, y1, stops) {
    var gr = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach(function (c, i) { gr.addColorStop(i / (stops.length - 1), c); });
    return gr;
  }
  function radial(g, x, y, r, stops) {
    var gr = g.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(function (c, i) { gr.addColorStop(i / (stops.length - 1), c); });
    return gr;
  }
  // a four-pointed sparkle
  function sparkle(g, x, y, r, col) {
    g.beginPath(); g.moveTo(x, y - r);
    g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r);
    g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r);
    fill(g, col);
  }
  // a dark contour around everything drawn on c (w in grid units): it keeps the drawing readable on any sky or ground
  function outline(c, w, col, a) {
    var tint = canvas(c.width, c.height), t = tint.getContext('2d');
    t.drawImage(c, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, c.width, c.height);
    var ring = canvas(c.width, c.height), r = ring.getContext('2d'), d = w * K;
    for (var i = 0; i < 16; i++) { var an = i * Math.PI / 8; r.drawImage(tint, Math.cos(an) * d, Math.sin(an) * d); }
    var out = canvas(c.width, c.height), g = out.getContext('2d');
    g.globalAlpha = a; g.drawImage(ring, 0, 0); g.globalAlpha = 1; g.drawImage(c, 0, 0);
    return out;
  }
  // back (glow, no contour) + body (with contour) + front (no contour)
  function render(def, st, tall) {
    var out = sheet(tall);
    if (def.back) { out.g.save(); def.back(out.g, st); out.g.restore(); }
    var b = sheet(tall);
    def.body(b.g, st);
    var body = def.ink === false ? b.c : outline(b.c, 0.3, INK, 0.7);
    out.g.save(); out.g.setTransform(1, 0, 0, 1, 0, 0); out.g.drawImage(body, 0, 0); out.g.restore();
    if (def.front) { out.g.save(); def.front(out.g, st); out.g.restore(); }
    out.c.flat = true; out.c.tall = !!tall;
    return out.c;
  }

  // ---------- objects ----------
  // an arch: straight sides from the bottom up to cy, then a half circle of radius r centred on x = 8
  function arch(g, r, cy, bottom) {
    g.beginPath(); g.moveTo(8 - r, bottom); g.lineTo(8 - r, cy);
    g.arc(8, cy, r, Math.PI, 0); g.lineTo(8 + r, bottom); g.closePath();
  }
  var OBJ = {};

  // the welcome sign (vila): a wooden board on a post, two lines of writing (pal w/d/l of 60-pixel.js)
  OBJ.sign = { body: function (g) {
    var w = '#8a5a2b', d = '#5e3c1c', l = '#f5e1a4';
    rr(g, 5.9, 14.6, 4.2, 1.4, 0.7); fill(g, d);
    rr(g, 7.1, 8, 1.8, 7.2, 0.5); fill(g, vgrad(g, 8, 15, [tone(d, 0.12), d]));
    rr(g, 1.4, 1.8, 13.2, 7.4, 1.3); fill(g, vgrad(g, 1.8, 9.2, [tone(w, 0.18), w]));
    rr(g, 2.4, 2.8, 11.2, 5.4, 0.8); fill(g, d);
    line(g, [4, 4.5, 12, 4.5], l, 0.9);
    line(g, [4, 6.6, 10.6, 6.6], l, 0.9);
    [[2.1, 2.5], [13.9, 2.5], [2.1, 8.5], [13.9, 8.5]].forEach(function (p) { circle(g, p[0], p[1], 0.32); fill(g, tone(d, -0.2)); });
  } };

  // a portal (vila; also the way in and out of every world): a stone arch around a glow.
  // Closed ones are grey, and the state is also told by shape: a striped barrier, a padlock, or scaffolding with a plank.
  OBJ.portal = {
    back: function (g, st) {
      if (st !== 'open') return;
      circle(g, 8, 9, 8); fill(g, radial(g, 8, 9, 8, ['rgba(228,220,255,0.45)', 'rgba(185,164,255,0.18)', 'rgba(185,164,255,0)']));
    },
    body: function (g, st) {
      var open = st === 'open';
      var c = open ? { s: '#8d97b5', d: '#5c6684', g: '#b9a4ff', G: '#e4dcff' } : { s: '#5c6684', d: '#3d4a6b', g: '#263049', G: '#3d4a6b' };
      // the stones
      arch(g, 7.5, 8, 14.6); fill(g, vgrad(g, 0.5, 14.6, [tone(c.s, 0.2), c.s]));
      g.strokeStyle = alpha(c.d, 0.8); g.lineWidth = 0.32;
      for (var i = 1; i < 7; i++) {
        var an = Math.PI + i * Math.PI / 7;
        line(g, [8 + Math.cos(an) * 5.8, 8 + Math.sin(an) * 5.8, 8 + Math.cos(an) * 7.4, 8 + Math.sin(an) * 7.4], alpha(c.d, 0.8), 0.32);
      }
      [10.2, 12.6].forEach(function (y) { line(g, [0.7, y, 2.1, y], alpha(c.d, 0.8), 0.32); line(g, [13.9, y, 15.3, y], alpha(c.d, 0.8), 0.32); });
      // the opening
      arch(g, 5.7, 8.3, 14.4);
      if (open) fill(g, radial(g, 8, 9.6, 7, [c.G, c.g, tone(c.g, -0.35)]));
      else fill(g, vgrad(g, 2.6, 14.4, [tone(c.g, 0.08), tone(c.g, -0.35)]));
      stroke(g, c.d, 0.7);
      if (open) {
        g.save(); arch(g, 5.4, 8.3, 14.4); g.clip();
        for (var k = 0; k < 3; k++) { g.beginPath(); g.arc(8, 9.6, 1.5 + k * 1.6, 0.6 + k * 1.3, 0.6 + k * 1.3 + 3.4); stroke(g, alpha(c.G, 0.75 - k * 0.15), 0.42); }
        [[4.6, 4.2, 0.8], [11.4, 4, 0.7], [12.9, 8.8, 0.6], [3.6, 10.6, 0.7], [10.8, 12.4, 0.8], [5.4, 13.2, 0.5]].forEach(function (s) { sparkle(g, s[0], s[1], s[2], '#ffffff'); });
        g.restore();
      }
      // the base
      rr(g, 0.1, 13.9, 15.8, 2.1, 0.6); fill(g, vgrad(g, 13.9, 16, [c.s, c.s, c.d, c.d]));
      if (st === 'locked') {
        g.beginPath(); g.moveTo(6.1, 10); g.lineTo(6.1, 8.1); g.arc(8, 8.1, 1.9, Math.PI, 0); g.lineTo(9.9, 10); stroke(g, '#c0c7d6', 0.85);
        rr(g, 5, 9.4, 6, 4.4, 0.9); fill(g, vgrad(g, 9.4, 13.8, ['#ffd76a', '#f4b740', '#c98e1f']));
        circle(g, 8, 11.1, 0.6); fill(g, INK); rr(g, 7.68, 11.2, 0.64, 1.5, 0.3); fill(g, INK);
      } else if (st === 'building') {
        // scaffolding on the left, a plank nailed across
        [[3.4, 3.4, 3.4, 14], [6.6, 3.4, 6.6, 14], [2.8, 4.4, 7.2, 4.4], [2.8, 12, 7.2, 12], [3.4, 12, 6.6, 4.4]].forEach(function (p) { line(g, p, '#c0c7d6', 0.5); });
        rr(g, 0.7, 7.3, 14.6, 2.5, 0.5); fill(g, vgrad(g, 7.3, 9.8, ['#a8743e', '#8a5a2b', '#5e3c1c']));
        line(g, [2, 8.2, 6, 8.2], alpha('#5e3c1c', 0.6), 0.25); line(g, [9, 8.9, 13.6, 8.9], alpha('#5e3c1c', 0.6), 0.25);
        circle(g, 4.2, 8.5, 0.42); fill(g, '#5e3c1c'); circle(g, 11.8, 8.5, 0.42); fill(g, '#5e3c1c');
      } else if (!open) {
        // the default closed portal: a striped barrier across the arch
        g.save(); rr(g, 1.1, 8.4, 13.8, 2.3, 0.6); g.clip(); g.fillStyle = '#c0c7d6'; g.fillRect(1, 8, 14, 3);
        for (var x = -1; x < 16; x += 2.2) line(g, [x, 11, x + 2.3, 8.2], '#263049', 0.9);
        g.restore(); rr(g, 1.1, 8.4, 13.8, 2.3, 0.6); stroke(g, '#3d4a6b', 0.3);
      }
    }
  };

  // the horizon at the end of the village road: the sun rising where the road meets the sky
  OBJ.horizon = {
    ink: false,
    back: function (g) {
      circle(g, 8, 9.2, 8); fill(g, radial(g, 8, 9.2, 8, ['rgba(255,240,196,0.6)', 'rgba(255,215,106,0.22)', 'rgba(255,215,106,0)']));
      for (var i = 0; i < 9; i++) {
        var an = Math.PI + (i + 0.5) * Math.PI / 9;
        line(g, [8 + Math.cos(an) * 4.8, 9.2 + Math.sin(an) * 4.8, 8 + Math.cos(an) * (i % 2 ? 6.2 : 7), 9.2 + Math.sin(an) * (i % 2 ? 6.2 : 7)], '#ffd76a', 0.6);
      }
    },
    body: function (g) {
      g.save(); g.beginPath(); g.rect(0, 0, 16, 9.3); g.clip();
      circle(g, 8, 9.3, 4); fill(g, radial(g, 8, 7.4, 4.6, ['#ffffff', '#fff0c4', '#ffd76a', '#f4a259']));
      g.restore();
      rr(g, 0, 9, 16, 0.75, 0.35); fill(g, '#f5e1a4');
      // the road, narrowing towards the sun
      g.beginPath(); g.moveTo(7, 9.7); g.lineTo(9, 9.7); g.lineTo(14.2, 13.3); g.lineTo(1.8, 13.3); g.closePath();
      fill(g, vgrad(g, 9.7, 13.3, ['#ffd76a', '#f4a259']));
      line(g, [8, 10.3, 8, 10.9], '#fff0c4', 0.32); line(g, [8, 11.7, 8, 12.6], '#fff0c4', 0.42);
      // the ground
      g.beginPath(); g.moveTo(0, 13.4); g.quadraticCurveTo(8, 12.8, 16, 13.4); g.lineTo(16, 16); g.lineTo(0, 16); g.closePath();
      fill(g, vgrad(g, 12.8, 16, ['#8d97b5', '#6b7a9e', '#4d5878']));
      g.beginPath(); g.moveTo(1.8, 13.15); g.lineTo(14.2, 13.15); g.lineTo(11, 16); g.lineTo(5, 16); g.closePath(); fill(g, alpha('#f4a259', 0.55));
    }
  };

  // a deep-dive door beside the path: a stone arch, a wooden door, a brass knob
  OBJ.door = { body: function (g) {
    var s = '#8d97b5', d = '#3d4a6b', w = '#8a5a2b', k = '#5e3c1c', y = '#f5e1a4';
    arch(g, 5.4, 6.3, 14.8); fill(g, vgrad(g, 0.9, 14.8, [tone(s, 0.2), s]));
    arch(g, 4.5, 6.4, 14.8); fill(g, d);
    arch(g, 3.8, 6.6, 14.8); fill(g, vgrad(g, 2.8, 14.8, [tone(w, 0.15), w]));
    arch(g, 3, 6.8, 14.2); fill(g, vgrad(g, 3.8, 14.2, [tone(k, 0.08), k]));
    [6.8, 9.2].forEach(function (x) { line(g, [x, 4.6, x, 14], alpha(w, 0.9), 0.3); });
    line(g, [5, 9.6, 11, 9.6], alpha(w, 0.9), 0.3);
    circle(g, 10.2, 9, 0.62); fill(g, y); circle(g, 10.05, 8.85, 0.22); fill(g, '#ffffff');
    rr(g, 1.6, 14.3, 12.8, 1.7, 0.5); fill(g, vgrad(g, 14.3, 16, [tone(s, 0.15), tone(s, -0.2)]));
  } };

  // world 1. The corpus: texts from different sources arriving — a pile of pages with a rolled scroll on top
  OBJ.scroll = { body: function (g) {
    var p = '#ece8de', l = '#97a2b8', d = '#5c6684';
    rr(g, 1.8, 10.9, 12.4, 1.4, 0.7); fill(g, d);
    g.save(); g.translate(8, 9); g.rotate(-0.05); rr(g, -6.2, -2.4, 12.4, 4.2, 0.5); fill(g, tone(p, -0.12)); g.restore();
    rr(g, 2, 6.8, 12, 4.4, 0.5); fill(g, p);
    line(g, [3.4, 8.3, 12.6, 8.3], l, 0.5); line(g, [3.4, 9.7, 10.8, 9.7], l, 0.5);
    g.save(); g.translate(8, 5.4); g.rotate(0.06); rr(g, -4.9, -1.5, 9.8, 3.1, 0.4); fill(g, p); g.restore();
    line(g, [4.4, 5.6, 11.4, 5.6], l, 0.5);
    // the scroll: a rolled sheet with curled ends
    rr(g, 4.2, 1.2, 7.6, 2.6, 0.4); fill(g, vgrad(g, 1.2, 3.8, [p, tone(p, -0.1)]));
    line(g, [5.4, 2.5, 10.6, 2.5], l, 0.45);
    oval(g, 4.2, 2.5, 0.75, 1.45); fill(g, tone(p, -0.18)); oval(g, 11.8, 2.5, 0.75, 1.45); fill(g, tone(p, -0.18));
    oval(g, 4.2, 2.5, 0.3, 0.6); fill(g, l); oval(g, 11.8, 2.5, 0.3, 0.6); fill(g, l);
  } };

  // the sieve: a wooden ring, a mesh bowl you can see through, and the small grains falling
  OBJ.sieve = { body: function (g) {
    var f = '#8a5a2b', m = '#c0c7d6', a = '#4cc9f0', b = '#f4b740';
    var bowl = function () {
      g.beginPath(); g.moveTo(2.1, 4.2);
      g.bezierCurveTo(2.5, 7.5, 5.2, 8.8, 8, 8.8); g.bezierCurveTo(10.8, 8.8, 13.5, 7.5, 13.9, 4.2); g.closePath();
    };
    var mesh = function (x0, x1, y0, y1, step, col, w) {
      for (var x = x0 - (y1 - y0); x < x1; x += step) { line(g, [x, y1, x + (y1 - y0), y0], col, w); line(g, [x, y0, x + (y1 - y0), y1], col, w); }
    };
    // the bowl: only the wires, so the sky shows through
    bowl(); fill(g, alpha('#3d4a6b', 0.45));
    g.save(); bowl(); g.clip(); mesh(1, 15, 3.5, 9.5, 1.15, m, 0.36); g.restore();
    bowl(); stroke(g, tone(m, -0.25), 0.4);
    // the ring seen from above: the inside of the sieve, with what did not pass
    oval(g, 8, 3, 6.6, 1.6); fill(g, tone(f, 0.22));
    oval(g, 8, 3.15, 5.7, 1.1); fill(g, '#3d4a6b');
    g.save(); oval(g, 8, 3.15, 5.7, 1.1); g.clip(); mesh(1, 15, 1.8, 4.6, 0.9, m, 0.22); g.restore();
    circle(g, 6, 3.3, 0.55); fill(g, '#8d97b5'); circle(g, 9.6, 3.05, 0.45); fill(g, '#97a2b8'); circle(g, 8.2, 3.6, 0.4); fill(g, '#6b7a9e');
    // the front of the wooden band
    g.beginPath(); g.moveTo(1.4, 3); g.lineTo(1.4, 4.3);
    ellipse(g, 8, 4.3, 6.6, 1.6, 0, Math.PI, 0, true); g.lineTo(14.6, 3);
    ellipse(g, 8, 3, 6.6, 1.6, 0, 0, Math.PI, false); g.closePath();
    fill(g, vgrad(g, 3, 5.9, [f, tone(f, -0.25)]));
    // the grains that passed, falling
    [[6.2, 9.6, a], [9.4, 9.9, b], [7.6, 11, a], [5.4, 11.8, b], [10.2, 11.6, a], [8.4, 12.9, a], [6.4, 13.6, a], [10.6, 13.5, b]].forEach(function (q) {
      line(g, [q[0], q[1] - 1.1, q[0], q[1] - 0.5], alpha(q[2], 0.45), 0.3);
      circle(g, q[0], q[1], 0.48); fill(g, q[2]);
    });
  } };

  // the loudspeaker that repeats the same announcement: a coral cone, a grey grip, the same wave three times
  OBJ.megaphone = { body: function (g) {
    var m = '#ff8a7a', h = '#5c6684', w = '#f5e1a4';
    rr(g, 4.6, 6, 1.5, 4.8, 0.6); fill(g, h);
    rr(g, 1.4, 4, 3.2, 2.1, 0.7); fill(g, h);
    g.beginPath(); g.moveTo(4.2, 4.1); g.lineTo(10.6, 1.1); g.lineTo(10.6, 8.9); g.lineTo(4.2, 6); g.closePath();
    fill(g, vgrad(g, 1.1, 8.9, [tone(m, 0.3), m, tone(m, -0.2)]));
    line(g, [6.2, 3.5, 6.2, 6.6], alpha('#ffffff', 0.35), 0.35);
    oval(g, 10.8, 5, 1.1, 3.95); fill(g, tone(m, -0.15));
    oval(g, 11, 5, 0.6, 3.2); fill(g, tone(m, -0.45));
  }, front: function (g) {
    for (var i = 0; i < 3; i++) { g.beginPath(); g.arc(10.6, 5, 2.4 + i * 1.2, -0.55, 0.55); stroke(g, '#f5e1a4', 0.6); }
  } };

  // the robot writing texts that go into the corpus: an AI head over a page, the last line being written
  OBJ.bot = { body: function (g) {
    var m = '#9aa7b8', v = '#4cc9f0', a = '#f5e1a4', p = '#ece8de', l = '#97a2b8';
    line(g, [7.8, 0.9, 7.8, 2.2], a, 0.45); circle(g, 7.8, 0.8, 0.6); fill(g, a);
    rr(g, 6.3, 5.4, 3, 1.8, 0.5); fill(g, tone(m, -0.2));
    rr(g, 4, 1.9, 7.6, 4, 1.3); fill(g, vgrad(g, 1.9, 5.9, [tone(m, 0.2), m]));
    rr(g, 5, 4.6, 5.6, 1.7, 0.8); fill(g, tone(m, -0.08));
    circle(g, 6.1, 3.5, 0.95); fill(g, alpha(v, 0.3)); circle(g, 9.5, 3.5, 0.95); fill(g, alpha(v, 0.3));
    circle(g, 6.1, 3.5, 0.62); fill(g, v); circle(g, 9.5, 3.5, 0.62); fill(g, v);
    line(g, [6.9, 5.3, 8.7, 5.3], tone(m, -0.35), 0.3);
    rr(g, 2, 7.1, 10.2, 5.3, 0.5); fill(g, p);
    line(g, [3.2, 8.4, 11, 8.4], l, 0.5); line(g, [3.2, 9.7, 11, 9.7], l, 0.5); line(g, [3.2, 11, 7.6, 11], l, 0.5);
    rr(g, 8.2, 10.3, 0.5, 1.4, 0.2); fill(g, v);
  } };

  // tomorrow's test hidden among the texts: a sheet with a dark title, two questions and a red tick
  OBJ.exam = { body: function (g) {
    var p = '#ece8de', l = '#97a2b8', c = '#ff8a7a', k = '#14110a';
    g.beginPath(); g.moveTo(3.4, 1); g.lineTo(11.2, 1); g.lineTo(12.8, 2.6); g.lineTo(12.8, 11.8); g.lineTo(3.4, 11.8); g.closePath(); fill(g, p);
    g.beginPath(); g.moveTo(11.2, 1); g.lineTo(11.2, 2.6); g.lineTo(12.8, 2.6); g.closePath(); fill(g, tone(p, -0.2));
    rr(g, 4.2, 1.9, 6.4, 1.3, 0.4); fill(g, k);
    line(g, [4.4, 4.5, 11.6, 4.5], l, 0.5);
    rr(g, 4.2, 5.8, 1.2, 1.2, 0.25); stroke(g, k, 0.3); line(g, [6.3, 6.4, 11.6, 6.4], l, 0.5);
    rr(g, 4.2, 7.8, 1.2, 1.2, 0.25); stroke(g, k, 0.3); line(g, [6.3, 8.4, 11, 8.4], l, 0.5);
    line(g, [5, 9.3, 6.8, 10.9, 10.7, 6.7], c, 0.85);
  } };

  // a photo with the faces and the car's number plate blurred before it is posted
  OBJ['blurred-photo'] = { body: function (g) {
    var f = '#ece8de', s = '#9ad1e8', b = '#c68b59', B = '#e0b48c', o = '#4c8df0', gr = '#8d97b5', c = '#ff8a7a', w = '#14110a';
    g.save(); g.translate(8, 7.4); g.rotate(-0.04); g.translate(-8, -7.4);
    rr(g, 0.8, 0.9, 14.4, 13.1, 0.6); fill(g, f);
    g.save(); rr(g, 1.8, 1.9, 12.4, 10.6, 0.3); g.clip();
    g.fillStyle = vgrad(g, 1.9, 8, [tone(s, -0.08), s, tone(s, 0.3)]); g.fillRect(1.8, 1.9, 12.4, 10.6);
    // two people with blurred faces
    [4.5, 11.5].forEach(function (x) {
      rr(g, x - 2, 6, 4, 3.2, 1.8); fill(g, o);
      circle(g, x, 4.2, 2.3); fill(g, radial(g, x, 4.2, 2.3, [B, b, alpha(b, 0.45), alpha(b, 0)]));
      for (var i = 0; i < 5; i++) { circle(g, x + (hash(i, x, 3) - 0.5) * 1.6, 4.2 + (hash(x, i, 4) - 0.5) * 1.6, 0.9); fill(g, alpha(i % 2 ? B : b, 0.35)); }
    });
    // the street and the car, seen from behind, with its number plate smudged
    g.fillStyle = gr; g.fillRect(1.8, 8.3, 12.4, 4.4);
    rr(g, 4.2, 7.9, 5.4, 1.9, 0.7); fill(g, tone(c, -0.15)); rr(g, 4.9, 8.3, 4, 1.1, 0.4); fill(g, alpha(s, 0.85));
    rr(g, 3, 9.2, 7.8, 2.6, 0.8); fill(g, c);
    rr(g, 3.6, 11.3, 1.5, 1.1, 0.35); fill(g, w); rr(g, 8.7, 11.3, 1.5, 1.1, 0.35); fill(g, w);
    rr(g, 5, 9.9, 3.8, 1.2, 0.3); fill(g, '#ffffff');
    rr(g, 5.4, 10.15, 3, 0.7, 0.35); fill(g, alpha('#c0c7d6', 0.55)); rr(g, 5.2, 10.3, 3.4, 0.4, 0.2); fill(g, alpha('#97a2b8', 0.4));
    circle(g, 3.6, 10, 0.32); fill(g, '#fff0c4'); circle(g, 10.2, 10, 0.32); fill(g, '#fff0c4');
    g.restore();
    rr(g, 1.8, 1.9, 12.4, 10.6, 0.3); stroke(g, alpha('#5c6684', 0.5), 0.2);
    g.restore();
  } };

  // the images, sounds and videos arriving with the text: a framed landscape and a musical note
  OBJ.media = { body: function (g) {
    var f = '#8a5a2b', s = '#4cc9f0', gg = '#3ddc97', y = '#f4b740', n = '#e46fc0';
    rr(g, 0.8, 0.8, 10.4, 7.4, 0.8); fill(g, vgrad(g, 0.8, 8.2, [tone(f, 0.18), f]));
    g.save(); rr(g, 1.8, 1.8, 8.4, 5.4, 0.35); g.clip();
    g.fillStyle = vgrad(g, 1.8, 7.2, [s, tone(s, 0.45)]); g.fillRect(1.8, 1.8, 8.4, 5.4);
    circle(g, 7.4, 3.4, 1.05); fill(g, y);
    g.beginPath(); g.moveTo(1.8, 7.2); g.quadraticCurveTo(3.6, 3.9, 6, 5.6); g.quadraticCurveTo(8, 4.2, 10.2, 5.2); g.lineTo(10.2, 7.2); g.closePath(); fill(g, gg);
    g.beginPath(); g.moveTo(1.8, 7.2); g.quadraticCurveTo(5, 5.6, 10.2, 6.6); g.lineTo(10.2, 7.2); g.closePath(); fill(g, tone(gg, -0.22));
    g.restore();
    // the note: head, stem and flag
    line(g, [13.6, 8.3, 13.6, 3], n, 0.6);
    g.beginPath(); g.moveTo(13.6, 3); g.quadraticCurveTo(14.4, 4.1, 15.3, 4.5); g.quadraticCurveTo(15.6, 5.6, 14.8, 6.4); stroke(g, n, 0.6);
    oval(g, 12.5, 8.6, 1.3, 0.95, -0.4); fill(g, n);
  } };

  function object(name, state) {
    var def = OBJ[name];
    if (!def) return P.object(name, state);
    var key = 'obj|' + name + '|' + (state || '');
    if (!cache[key]) cache[key] = render(def, state, P.isTall(name));
    return cache[key];
  }

  // ---------- characters ----------
  // Copied from 60-pixel.js (PRESETS and SKIN are not exported): keep both in sync.
  var SKIN = ['#f3d2b3', '#e0b48c', '#c68b59', '#a0673f', '#7a4a2a', '#5a3520'];
  var PRESETS = [
    { skin: 2, hair: 'short', hairColor: '#2b1b10', outfit: '#3ddc97', pants: '#2d3a5a' },
    { skin: 4, hair: 'afro', hairColor: '#1a120c', outfit: '#f4b740', pants: '#3b2f6b' },
    { skin: 0, hair: 'long', hairColor: '#8a5a2b', outfit: '#4c8df0', pants: '#2d3a5a' },
    { skin: 5, hair: 'bald', glasses: true, outfit: '#ff8a7a', pants: '#3a3a3a' },
    { skin: 1, hair: 'bun', hairColor: '#e0c070', outfit: '#e46fc0', pants: '#2d2d4d' },
    { skin: 3, hair: 'short', hairColor: '#c8c8c8', glasses: true, outfit: '#b9a4ff', pants: '#2a2a3a' },
    { skin: 2, hair: 'long', hairColor: '#111111', outfit: '#2bb3b3', pants: '#3a2d2d' },
    { robot: true, metal: '#9aa7b8', outfit: '#6b7a9e', pants: '#56607c' }
  ];
  // the stages follow the pixel art: a cloud of data (1-2), a lilac silhouette (3-4), then the colours part by part
  var GHOST = '#b9a4ff', DATA = '#4cc9f0', UNLOCK = { b: 4, p: 4, o: 5, k: 5, s: 6, m: 6, h: 7, e: 8, g: 8, v: 8, a: 8 };
  function colours(p, stage) {
    var pal = { s: p.robot ? p.metal : SKIN[p.skin], e: '#1b1b1b', h: p.hairColor || '#000000', o: p.outfit, p: p.pants, b: '#161616', g: '#141414', m: p.metal || '#9aa7b8', v: '#4cc9f0', a: '#f5e1a4', k: '#f5e1a4' };
    var C = { on: {} };
    Object.keys(pal).forEach(function (ch) { var on = stage >= (UNLOCK[ch] || 9); C[ch] = on ? pal[ch] : stage >= 3 ? GHOST : DATA; C.on[ch] = on; });
    return C;
  }
  // a limb: a thick round line
  function limb(g, x0, y0, x1, y1, col, w) { line(g, [x0, y0, x1, y1], col, w); }
  // the head's hair, clipped to a circle a little larger than the head
  function hairCap(g, cx, cy, r, path, col) { g.save(); circle(g, cx, cy, r); g.clip(); path(); fill(g, col); g.restore(); }

  // dir: 'side' (facing right), 'down' (front) or 'up' (back); C: the colours of this stage
  function person(g, p, dir, frame, C, stage) {
    var walk = !!frame, robot = !!p.robot, hair = robot ? 'none' : p.hair, skinD = C.on.s ? tone(C.s, -0.18) : C.s;
    var shade = function (col, k) { return col === GHOST || col === DATA ? col : tone(col, k); };
    if (dir === 'side') {
      var cx = 8, cy = 4.3, R = 3.35;
      if (walk) { limb(g, 8, 8.8, 6.1, 10.9, shade(C.o, -0.3), 1.3); circle(g, 6, 11.1, 0.62); fill(g, shade(C.s, -0.2)); }
      var legs = walk ? [[7.3, 5.5], [8.7, 10.5]] : [[7.4, 7.1], [8.6, 9.1]];
      legs.forEach(function (L, i) {
        var col = i ? C.p : shade(C.p, -0.22);
        limb(g, L[0], 12, L[1], 14.8, col, 1.8);
        oval(g, L[1] + 0.45, 15.25, 1.15, 0.7); fill(g, i ? C.b : shade(C.b, 0.1));
      });
      rr(g, 5.4, 11, 5.2, 2.1, 0.9); fill(g, C.p);
      if (hair === 'long') { rr(g, 4.2, 3.2, 3.4, 7.6, 1.6); fill(g, shade(C.h, -0.1)); }
      rr(g, 7.2, 6.4, 1.8, 1.8, 0.6); fill(g, skinD);
      rr(g, 5.3, 7.6, 5.4, 4.3, 1.5); fill(g, C.on.o ? vgrad(g, 7.6, 11.9, [tone(C.o, 0.15), C.o]) : C.o);
      var hand = walk ? [10.1, 10.8] : [8.6, 11.3];
      limb(g, 8.2, 8.7, hand[0], hand[1] - 0.3, shade(C.o, -0.12), 1.3); circle(g, hand[0], hand[1], 0.65); fill(g, C.s);
      if (stage >= 5) lights(g, 5.9, 9.6, 0.6, Math.min(stage, 8), C.k, 0.26);
      if (robot) {
        line(g, [6.6, 0.6, 6.6, 2], C.a, 0.45); circle(g, 6.6, 0.65, 0.55); fill(g, C.a);
        rr(g, 5.6, 5.3, 4.9, 1.9, 0.8); fill(g, shade(C.m, -0.12));
        rr(g, 4.6, 1.8, 6.9, 4.5, 1.4); fill(g, C.on.m ? vgrad(g, 1.8, 6.3, [tone(C.m, 0.2), C.m]) : C.m);
        if (C.on.v) { rr(g, 9.2, 3.4, 2.4, 1.4, 0.65); fill(g, C.v); }
        if (C.on.m) { circle(g, 6.9, 4.2, 0.5); fill(g, tone(C.m, -0.25)); line(g, [9.3, 5.4, 10.6, 5.4], tone(C.m, -0.35), 0.28); }
        return;
      }
      if (hair === 'afro') { circle(g, 7.3, 4, 3.9); fill(g, C.h); [[4, 2.4], [5.6, 0.6], [8, 0.3], [3.6, 5], [4.6, 7]].forEach(function (q) { circle(g, q[0], q[1], 1.1); fill(g, C.h); }); }
      if (hair === 'bun') { circle(g, 6.6, 1.1, 1.25); fill(g, C.h); }
      circle(g, cx, cy, R); fill(g, C.s);
      circle(g, 11.2, 5.2, 0.45); fill(g, C.s);
      if (hair !== 'bald') {
        hairCap(g, cx, cy, R + 0.22, function () {
          g.beginPath(); g.moveTo(12, 0); g.lineTo(12, 3); g.quadraticCurveTo(10.6, 2.3, 9.7, 3.3); g.quadraticCurveTo(8.8, 2.5, 7.7, 3.5);
          g.quadraticCurveTo(7, 4.8, 6.7, 6.8); g.lineTo(4, 7.4); g.lineTo(4, 0); g.closePath();
        }, C.h);
      } else if (C.on.s) { oval(g, 7, 2.2, 1, 0.5, -0.3); fill(g, 'rgba(255,255,255,0.3)'); }
      oval(g, 7.4, 4.9, 0.55, 0.75); fill(g, skinD);
      if (C.on.s) {
        circle(g, 9.7, 5.9, 0.55); fill(g, 'rgba(255,110,110,0.22)');
        g.beginPath(); g.arc(10.3, 5.9, 0.6, 0.5, 1.9); stroke(g, tone(C.s, -0.45), 0.25);
      }
      if (C.on.e) { oval(g, 10.1, 4.6, 0.4, 0.58); fill(g, C.e); }
      if (p.glasses && C.on.g) { circle(g, 10.1, 4.6, 0.95); stroke(g, C.g, 0.3); line(g, [9.15, 4.5, 7.8, 4.3], C.g, 0.3); }
      return;
    }
    // front (down) and back (up)
    var front = dir === 'down', HX = 8, HY = 4.25, HR = 3.55;
    var lx = walk ? [5.7, 10.3] : [6.4, 9.6], ly = walk ? [14.4, 14.8] : [14.8, 14.8];
    [0, 1].forEach(function (i) {
      limb(g, i ? 9 : 7, 12, lx[i], ly[i], C.p, 1.9);
      oval(g, lx[i], ly[i] + 0.45, 1.2, 0.7); fill(g, C.b);
    });
    rr(g, 4.6, 11, 6.8, 2.2, 0.9); fill(g, C.p);
    if (hair === 'long' && front) { rr(g, 3.7, 2.6, 8.6, 8.2, 2.8); fill(g, shade(C.h, -0.15)); }
    var hy = walk ? [10.7, 11.3] : [11.1, 11.1];
    limb(g, 4.8, 8.6, 3.8, hy[0] - 0.3, shade(C.o, -0.12), 1.35); circle(g, 3.75, hy[0], 0.68); fill(g, C.s);
    limb(g, 11.2, 8.6, 12.2, hy[1] - 0.3, shade(C.o, -0.12), 1.35); circle(g, 12.25, hy[1], 0.68); fill(g, C.s);
    rr(g, 7.1, 6.4, 1.8, 1.8, 0.6); fill(g, skinD);
    rr(g, 4.2, 7.6, 7.6, 4.3, 1.6); fill(g, C.on.o ? vgrad(g, 7.6, 11.9, [tone(C.o, 0.15), C.o]) : C.o);
    if (front && stage >= 5) lights(g, 4.85, 9.5, 0.9, Math.min(stage, 8), C.k, 0.34);
    if (robot) {
      line(g, [8, 0.6, 8, 2], C.a, 0.45); circle(g, 8, 0.65, 0.55); fill(g, C.a);
      circle(g, 4.2, 4.2, 0.6); fill(g, shade(C.m, -0.2)); circle(g, 11.8, 4.2, 0.6); fill(g, shade(C.m, -0.2));
      rr(g, 5.2, 5.3, 5.6, 1.9, 0.8); fill(g, shade(C.m, -0.12));
      rr(g, 4.2, 1.8, 7.6, 4.6, 1.5); fill(g, C.on.m ? vgrad(g, 1.8, 6.4, [tone(C.m, 0.2), C.m]) : C.m);
      if (front && C.on.v) { rr(g, 5, 3.4, 6, 1.4, 0.7); fill(g, C.v); }
      if (!front && C.on.m) { rr(g, 6, 3.2, 4, 1.6, 0.4); stroke(g, tone(C.m, -0.3), 0.28); }
      return;
    }
    if (hair === 'afro') { circle(g, 8, 4.1, 4.1); fill(g, C.h); [[4.2, 2], [6, 0.5], [10, 0.5], [11.8, 2], [3.9, 5], [12.1, 5]].forEach(function (q) { circle(g, q[0], q[1], 1.05); fill(g, C.h); }); }
    if (hair === 'bun') { circle(g, 8, 1.2, 1.25); fill(g, C.h); }
    [4.5, 11.5].forEach(function (x) { circle(g, x, 4.9, 0.6); fill(g, skinD); });
    circle(g, HX, HY, HR); fill(g, C.s);
    if (hair !== 'bald') {
      hairCap(g, HX, HY, HR + 0.22, front ? function () {
        g.beginPath(); g.moveTo(3, 0); g.lineTo(3, 5.6); g.lineTo(4.9, 5.6); g.quadraticCurveTo(4.9, 3.3, 6.5, 3.1);
        g.quadraticCurveTo(8, 3.7, 9.5, 3.1); g.quadraticCurveTo(11.1, 3.3, 11.1, 5.6); g.lineTo(13, 5.6); g.lineTo(13, 0); g.closePath();
      } : function () { g.beginPath(); g.rect(3, 0, 10, 6.6); }, C.h);
      if (!front && hair === 'long') { rr(g, 4.4, 3, 7.2, 7.4, 2.4); fill(g, C.h); }
      if (front && hair === 'long') { rr(g, 3.4, 3.8, 1.6, 6.6, 0.8); fill(g, C.h); rr(g, 11, 3.8, 1.6, 6.6, 0.8); fill(g, C.h); }
    } else if (C.on.s) { oval(g, 6.6, 2.2, 1, 0.5, -0.4); fill(g, 'rgba(255,255,255,0.3)'); }
    if (!front) return;
    if (C.on.s) {
      [5.7, 10.3].forEach(function (x) { circle(g, x, 5.9, 0.55); fill(g, 'rgba(255,110,110,0.22)'); });
      g.beginPath(); g.arc(8, 5.6, 0.75, 0.6, 2.55); stroke(g, tone(C.s, -0.45), 0.25);
    }
    if (C.on.e) { oval(g, 6.4, 4.7, 0.42, 0.6); fill(g, C.e); oval(g, 9.6, 4.7, 0.42, 0.6); fill(g, C.e); }
    if (p.glasses && C.on.g) {
      circle(g, 6.4, 4.7, 1); stroke(g, C.g, 0.3); circle(g, 9.6, 4.7, 1); stroke(g, C.g, 0.3);
      line(g, [7.4, 4.6, 8.6, 4.6], C.g, 0.3);
    }
  }
  // the pieces of the architecture, lit on the chest (one light per piece, up to 8)
  function lights(g, x0, y, step, count, col, r) {
    for (var i = 0; i < count; i++) {
      circle(g, x0 + i * step, y, r * 1.9); fill(g, 'rgba(255,215,106,0.35)');
      circle(g, x0 + i * step, y, r); fill(g, col);
    }
  }
  // stage 0: one number lighting up — a white core, a ring in the colour of the character, a golden glow, four sparks
  function particle(g, colour) {
    circle(g, 8, 10, 4.4); fill(g, radial(g, 8, 10, 4.4, ['rgba(255,215,106,0.9)', 'rgba(255,215,106,0.45)', 'rgba(255,215,106,0)']));
    circle(g, 8, 10, 2); fill(g, colour); stroke(g, 'rgba(255,255,255,0.6)', 0.25);
    circle(g, 8, 10, 1.05); fill(g, '#ffffff');
    [[8, 5.6], [8, 14.4], [3.6, 10], [12.4, 10]].forEach(function (q) { sparkle(g, q[0], q[1], 0.95, '#fff0c4'); });
  }
  // stages 1-2: a sparse cloud of data points with the shape of the body (the share of points follows the pixel art)
  function cloud(g, shape, keep) {
    var data = shape.getContext('2d').getImageData(0, 0, shape.width, shape.height).data, W = shape.width;
    var step = 0.7;
    for (var j = 0; j * step < 16; j++) for (var i = 0; i * step < 16; i++) {
      var x = (i + 0.5) * step + (hash(i, j, 11) - 0.5) * 0.35, y = (j + 0.5) * step + (hash(j, i, 12) - 0.5) * 0.35;
      var px = Math.min(W - 1, Math.floor(x * K)), py = Math.min(shape.height - 1, Math.floor(y * K));
      if (data[(py * W + px) * 4 + 3] < 128 || hash(i, j, 7) >= keep) continue;
      var r = 0.24 + 0.14 * hash(i, j, 3);
      circle(g, x, y, r * 2.2); fill(g, 'rgba(76,201,240,0.22)');
      circle(g, x, y, r); fill(g, DATA);
      circle(g, x - r * 0.3, y - r * 0.3, r * 0.35); fill(g, 'rgba(255,255,255,0.7)');
    }
  }
  function character(index, dir, frame, pieces) {
    var p = PRESETS[index] || PRESETS[0];
    var flip = dir === 'left', d = dir === 'left' || dir === 'right' ? 'side' : dir === 'up' ? 'up' : 'down';
    var stage = pieces === undefined || pieces === null ? 10 : pieces; // no count = the finished character
    var key = 'chr|' + index + '|' + dir + '|' + (frame ? 1 : 0) + '|' + stage;
    if (cache[key]) return cache[key];
    var out = sheet(false), g = out.g, c;
    if (flip) { g.translate(16, 0); g.scale(-1, 1); }
    if (stage <= 0) { particle(g, p.outfit); c = out.c; }
    else if (stage < 3) {
      var shape = sheet(false);
      if (flip) { shape.g.translate(16, 0); shape.g.scale(-1, 1); }
      person(shape.g, p, d, frame, colours(p, 1), 1);
      g.setTransform(K, 0, 0, K, 0, 0); // the shape is already mirrored: sample it as it is
      cloud(g, shape.c, stage === 1 ? 0.32 : 0.66);
      c = out.c;
    } else {
      person(g, p, d, frame, colours(p, stage), stage);
      c = outline(out.c, 0.3, INK, stage < 5 ? 0.45 : 0.7);
    }
    c.flat = true; c.tall = false;
    cache[key] = c;
    return c;
  }

  return { K: K, object: object, character: character, has: function (name) { return !!OBJ[name]; }, PRESETS: PRESETS.length };
})();
