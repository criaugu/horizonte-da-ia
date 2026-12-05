/* 16-bit pixel art (the Super Nintendo look) for the prototype of the village and world 1
   (auditoria/horizonte/brief-2d.md). Same idea as 60-pixel.js (every picture is drawn by code, no image
   files), but at 32 × 32 art pixels per block, twice the detail, and with volume:
     - every colour becomes a ramp of tones (outline, shadow, base, light, shine), shadows shifted towards
       blue and lights towards yellow, built from the SAME base colours as the pixel art;
     - light always comes from the top left: round parts are shaded as spheres or cylinders, flat parts get a
       bevel (light on the top and left edges, shadow on the bottom and right ones);
     - selective outline: drawn around the shape in the darkest tone of its own colour (never pure black),
       a little lighter on the lit side; glows and sparkles have none;
     - ordered dithering (4 × 4 Bayer), only where two tones meet.
   A drawing is a small program on a grid (ellipses, rounded boxes, polygons, single pixels) that writes,
   per pixel, a material (a letter) and a tone; the palette turns materials into colours.
   The person is 32 × 32, the same block as the objects: a taller one would stand above the doors and portals.
   Pure data + canvas, nothing runs at load. */
HZ.snes = (function () {
  var S = 32, cache = {}, rampCache = {};
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return BAYER[(y & 3) * 4 + (x & 3)] / 16; }
  function hash(x, y, s) { var n = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // ---------- colour ramps ----------
  function rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function hex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(a, b, k) { var p = rgb(a), q = rgb(b); return hex(p.map(function (v, i) { return v + (q[i] - v) * k; })); }
  function hsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0;
    if (mx !== mn) {
      var d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function fromHsl(h, s, l) {
    s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    var f = function (t) { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return hex([f(h / 360 + 1 / 3) * 255, f(h / 360) * 255, f(h / 360 - 1 / 3) * 255]);
  }
  function toward(h, target, k) { var d = ((target - h + 540) % 360) - 180; return (h + d * k + 360) % 360; }
  // [outline, shadow, base, light, shine, outline on the lit side]
  function ramp(base) {
    if (rampCache[base]) return rampCache[base];
    var c = hsl(rgb(base)), h = c[0], s = c[1], l = c[2], grey = s < 0.12;
    var r = [
      fromHsl(grey ? 232 : toward(h, 245, 0.18), grey ? 0.22 : s * 0.85 + 0.1, l * 0.34),
      fromHsl(grey ? 228 : toward(h, 240, 0.08), grey ? Math.max(s, 0.14) : s * 0.92 + 0.04, l * 0.72),
      base,
      fromHsl(grey ? h : toward(h, 55, 0.1), s * 0.95, l + (1 - l) * 0.3),
      fromHsl(grey ? h : toward(h, 55, 0.2), s * 0.85, l + (1 - l) * 0.65)
    ];
    r.push(mix(r[0], r[1], 0.5));
    rampCache[base] = r;
    return r;
  }

  // ---------- the grid: a material and a tone per pixel ----------
  // tone: 0..4 (outline, shadow, base, light, shine); -1 = bevel (decided by the neighbours); -2 = sunken bevel
  function Grid(w, h) { this.w = w; this.h = h; this.m = []; this.t = []; for (var i = 0; i < w * h; i++) { this.m.push(''); this.t.push(-1); } }
  Grid.prototype = {
    at: function (x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? '' : this.m[y * this.w + x]; },
    set: function (x, y, m, t) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      var i = y * this.w + x; this.m[i] = m; this.t[i] = t === undefined || t === null ? -1 : t;
    },
    // paint every pixel whose centre is inside; m and tone may be functions of the pixel
    shape: function (inside, m, tone, x0, y0, x1, y1) {
      for (var y = Math.max(0, Math.floor(y0)); y <= Math.min(this.h - 1, Math.ceil(y1)); y++) for (var x = Math.max(0, Math.floor(x0)); x <= Math.min(this.w - 1, Math.ceil(x1)); x++) {
        if (!inside(x + 0.5, y + 0.5)) continue;
        var mm = typeof m === 'function' ? m(x, y) : m;
        if (mm === null) continue;
        this.set(x, y, mm, typeof tone === 'function' ? tone(x, y) : tone);
      }
      return this;
    },
    rect: function (x, y, w, h, m, tone) { return this.shape(function () { return true; }, m, tone, x, y, x + w - 1, y + h - 1); },
    rrect: function (x, y, w, h, r, m, tone, clip) {
      return this.shape(function (px, py) {
        if (px < x || px > x + w || py < y || py > y + h) return false;
        var qx = Math.max(x + r, Math.min(x + w - r, px)), qy = Math.max(y + r, Math.min(y + h - r, py));
        return (px - qx) * (px - qx) + (py - qy) * (py - qy) <= r * r && (!clip || clip(px, py));
      }, m, tone, x, y, x + w - 1, y + h - 1);
    },
    ell: function (cx, cy, rx, ry, m, tone, clip) {
      return this.shape(function (px, py) { var a = (px - cx) / rx, b = (py - cy) / ry; return a * a + b * b <= 1 && (!clip || clip(px, py)); }, m, tone, cx - rx - 1, cy - ry - 1, cx + rx, cy + ry);
    },
    poly: function (pts, m, tone) {
      var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
      return this.shape(function (px, py) {
        var inside = false;
        for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          var a = pts[i], b = pts[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }, m, tone, Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys));
    },
    px: function (x, y, m, t) { this.set(x, y, m, t); return this; },
    line: function (x0, y0, x1, y1, m, t) {
      var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
      for (var k = 0; k < 200; k++) {
        this.set(x0, y0, m, t);
        if (x0 === x1 && y0 === y1) break;
        var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; }
      }
      return this;
    }
  };

  // ---------- light ----------
  var LL = Math.sqrt(0.25 + 0.3844 + 0.36), L = [-0.5 / LL, -0.62 / LL, 0.6 / LL];
  function shade(i, x, y, gloss, dith) {
    var v = i + (bayer(x, y) - 0.5) * (dith === undefined ? 0.16 : dith);
    return v < 0.16 ? 1 : v < 0.58 ? 2 : v < (gloss ? 0.9 : 9) ? 3 : 4;
  }
  function lambert(nx, ny, x, y, gloss, dith) {
    var q = 1 - nx * nx - ny * ny, nz = q > 0 ? Math.sqrt(q) : 0, len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    return shade((nx * L[0] + ny * L[1] + nz * L[2]) / len, x, y, gloss, dith);
  }
  function sph(cx, cy, rx, ry, gloss, dith) { return function (x, y) { return lambert((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry, x, y, gloss, dith); }; }
  // skin and hair: clean bands of tone, no dithering (dots on a face read as dirt)
  function soft(cx, cy, rx, ry, gloss) { return sph(cx, cy, rx, ry, gloss, 0); }
  function cyl(cx, rx, gloss) { return function (x, y) { return lambert(Math.max(-1, Math.min(1, (x + 0.5 - cx) / rx)), -0.3, x, y, gloss); }; }
  function cylH(cy, ry, gloss) { return function (x, y) { return lambert(-0.3, Math.max(-1, Math.min(1, (y + 0.5 - cy) / ry)), x, y, gloss); }; }
  // a tone function plus a little texture (curls, grain): some pixels one tone darker or lighter
  function grain(fn, dark, light, seed) {
    return function (x, y) { var t = fn(x, y), h = hash(x, y, seed || 3); return h < dark ? Math.max(1, t - 1) : h > 1 - light ? Math.min(3, t + 1) : t; };
  }

  // bevel: light on the edges facing the top left, shadow on the ones facing the bottom right
  function resolve(G) {
    var out = G.t.slice();
    for (var y = 0; y < G.h; y++) for (var x = 0; x < G.w; x++) {
      var i = y * G.w + x, m = G.m[i], t = G.t[i];
      if (!m || t >= 0) continue;
      var lit = G.at(x, y - 1) !== m || G.at(x - 1, y) !== m, dark = G.at(x, y + 1) !== m || G.at(x + 1, y) !== m;
      if (t === -2) { var k = lit; lit = dark; dark = k; }
      out[i] = lit && dark ? 2 : lit ? 3 : dark ? 1 : 2;
      // a softer second band of shadow along the bottom of large parts
      if (out[i] === 2 && t === -1 && G.at(x, y + 2) !== m && G.at(x, y - 2) === m && (x + y) % 2) out[i] = 1;
    }
    return out;
  }
  // palette entry: P(base) = shaded ramp with outline; P(base, {flat: true}) = a single colour; {line: false} = no outline
  function P(base, opt) { opt = opt || {}; return { r: ramp(base), flat: opt.flat ? base : null, line: opt.line !== false }; }
  var rgbCache = {};
  function rgbOf(h) { return rgbCache[h] || (rgbCache[h] = rgb(h)); }
  function render(G, pal, flip, tones) {
    var w = G.w, h = G.h, c = canvas(w, h), g = c.getContext('2d'), tt = tones || resolve(G);
    var img = g.createImageData(w, h), d = img.data;
    var put = function (x, y, col) { var i = (y * w + (flip ? w - 1 - x : x)) * 4, p = rgbOf(col); d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255; };
    var filled = function (x, y) { var m = G.at(x, y); return m && pal[m] && pal[m].line ? pal[m] : null; };
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = y * w + x, m = G.m[i];
      if (m) { var e = pal[m]; if (e) put(x, y, e.flat || e.r[Math.max(0, Math.min(4, tt[i]))]); continue; }
      // the outline: an empty pixel touching a shape; lighter where the light comes from (above and to the left)
      var dark = filled(x, y - 1) || filled(x - 1, y), lit = filled(x, y + 1) || filled(x + 1, y);
      if (dark) put(x, y, dark.r[0]); else if (lit) put(x, y, lit.r[5]);
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  // half size (the deep dive shown above a door): the most common material of each 2 × 2 block
  function half(G, tones) {
    var H = new Grid(G.w / 2, G.h / 2);
    for (var y = 0; y < H.h; y++) for (var x = 0; x < H.w; x++) {
      var count = {}, sum = {}, best = '', n = 0;
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (o) {
        var i = (y * 2 + o[1]) * G.w + x * 2 + o[0], m = G.m[i];
        if (!m) return;
        n++; count[m] = (count[m] || 0) + 1; sum[m] = (sum[m] || 0) + tones[i];
        if (!best || count[m] > count[best]) best = m;
      });
      if (n >= 2) { H.set(x, y, best, Math.round(sum[best] / count[best])); }
    }
    return H;
  }

  // ---------- objects ----------
  // stones of an arch: alternating materials (same colour), so the bevel shades every stone on its own
  function stones(cx, cy, seg, a, b) {
    return function (x, y) {
      var px = x + 0.5, py = y + 0.5;
      if (py < cy) { var k = Math.floor((Math.atan2(py - cy, px - cx) + Math.PI) / (Math.PI / seg)); return k % 2 ? a : b; }
      var row = Math.floor((py - cy) / 5);
      return (row + (px < cx ? 0 : 1)) % 2 ? a : b;
    };
  }
  var DEFS = {};
  DEFS.sign = function (G) {
    G.rect(14, 17, 4, 12, 'd', cyl(16, 2.5));
    G.ell(16, 29.5, 4.5, 1.6, 'D', 1);
    G.rrect(3, 4, 26, 14, 2, 'w', grain(function () { return -1; }, 0, 0));
    G.rrect(6, 7, 20, 8, 1, 'd', -2);
    // two lines of writing, in words
    [[8, 9, 6], [15, 9, 4], [20, 9, 4], [8, 12, 9], [18, 12, 5]].forEach(function (l) { G.rect(l[0], l[1], l[2], 1, 'l', 3); G.rect(l[0], l[1] + 1, l[2], 1, 'L', 1); });
    // wood grain on the frame, and four nails
    for (var x = 5; x < 27; x++) if (hash(x, 1, 5) < 0.3) G.px(x, 5, 'w', 2);
    [[5, 6], [26, 6], [5, 15], [26, 15]].forEach(function (n) { G.px(n[0], n[1], 'n', 3); });
    return { w: P('#8a5a2b'), d: P('#5e3c1c'), D: P('#5e3c1c'), l: P('#f5e1a4', { line: false }), L: P('#5e3c1c', { line: false }), n: P('#c0c7d6', { line: false }) };
  };
  DEFS.portal = function (G, state) {
    var open = state === 'open';
    var stone = open ? '#8d97b5' : '#5c6684', dark = open ? '#5c6684' : '#3d4a6b', inner = '#263049';
    G.shape(function (px, py) { return (py >= 13 && py <= 28.5 && px >= 2 && px <= 30) || ((px - 16) * (px - 16) / 196 + (py - 13) * (py - 13) / 144 <= 1); }, stones(16, 13, 6, 's', 'S'), -1, 0, 0, 31, 28);
    var opening = function (px, py) { return (py >= 13 && py <= 28.5 && px >= 7 && px <= 25) || ((px - 16) * (px - 16) / 81 + (py - 13) * (py - 13) / 64 <= 1); };
    if (open) {
      // a spiral of light turning towards the centre
      G.shape(opening, function (x, y) { var r = Math.hypot(x + 0.5 - 16, y + 0.5 - 17); return r < 2.6 ? 'G' : 'g'; }, function (x, y) {
        var dx = x + 0.5 - 16, dy = y + 0.5 - 17, r = Math.hypot(dx, dy);
        if (r < 2.6) return 4;
        if (G.at(x, y - 1) === 's' || G.at(x, y - 1) === 'S' || G.at(x - 1, y) === 's' || G.at(x - 1, y) === 'S') return 1;
        var v = Math.atan2(dy, dx) / (2 * Math.PI) + r / 7 + (bayer(x, y) - 0.5) * 0.12;
        return [1, 2, 3][((Math.floor(v * 3) % 3) + 3) % 3];
      }, 7, 4, 25, 28);
      [[11, 10], [21, 9], [12, 23], [21, 22], [18, 7]].forEach(function (p, i) {
        G.px(p[0], p[1], 'x'); if (i % 2 === 0) { G.px(p[0] - 1, p[1], 'G', 3); G.px(p[0] + 1, p[1], 'G', 3); G.px(p[0], p[1] - 1, 'G', 3); G.px(p[0], p[1] + 1, 'G', 3); }
      });
    } else {
      G.shape(opening, 'g', -2, 7, 4, 25, 28);
      if (state === 'locked') {
        G.ell(16, 14, 4.5, 4.5, 'm', sph(14, 12, 5, 5, true), function (px, py) { return py < 15.5 && (px - 16) * (px - 16) + (py - 14) * (py - 14) >= 6.5; });
        G.rrect(10, 15, 12, 9, 2, 'y', sph(14, 17, 9, 8, true));
        G.rect(14, 18, 4, 2, 'k', 0); G.rect(15, 20, 2, 2, 'k', 0);
      } else if (state === 'building') {
        G.rect(9, 6, 2, 22, 'p', cyl(10, 1.5)); G.rect(21, 6, 2, 22, 'p', cyl(22, 1.5));
        G.poly([[4, 23], [7, 26], [28, 15], [25, 12]], 'W', -1);
        G.rrect(3, 10, 26, 4, 1, 'w', grain(function () { return -1; }, 0, 0));
        for (var x = 4; x < 28; x++) if (hash(x, 2, 9) < 0.35) G.px(x, 12, 'w', 1);
        [[5, 11], [26, 11], [7, 23], [25, 15]].forEach(function (n) { G.px(n[0], n[1], 'n', 3); });
      } else {
        // closed: a striped barrier across the way
        G.rrect(4, 15, 24, 5, 1, function (x, y) { return Math.floor((x + y) / 3) % 2 ? 'z' : 'q'; }, -1);
        G.rect(6, 20, 2, 9, 'p', cyl(7, 1.5)); G.rect(24, 20, 2, 9, 'p', cyl(25, 1.5));
      }
    }
    G.rrect(1, 28, 30, 3, 1, 'd', -1);
    return {
      s: P(stone), S: P(stone), d: P(dark), g: P(open ? '#b9a4ff' : inner), G: P('#e4dcff', { line: false }), x: P('#ffffff', { flat: true, line: false }),
      m: P('#c0c7d6'), y: P('#f4b740'), k: P('#14110a', { flat: true }), w: P('#8a5a2b'), W: P('#8a5a2b'), p: P('#5e3c1c'), n: P('#c0c7d6', { line: false }),
      q: P('#c0c7d6'), z: P('#3d4a6b')
    };
  };
  DEFS.horizon = function (G) {
    [-90, -62, -118, -36, -144, -14, -166].forEach(function (a, i) {
      var r0 = i < 3 ? 11 : 10.5, r1 = i < 3 ? 15 : 13.5, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
      for (var r = r0; r <= r1; r += 0.5) G.px(Math.floor(16 + c * r), Math.floor(17 + s * r), 'r', r > r1 - 1 ? 4 : 3);
    });
    G.ell(16, 17, 9, 9, 'y', function (x, y) { var r = Math.hypot(x + 0.5 - 15.5, y + 0.5 - 15.5) + (bayer(x, y) - 0.5) * 1.4; return r < 4.5 ? 4 : r < 7 ? 3 : 2; }, function (px, py) { return py < 17; });
    G.ell(15.5, 15, 2.6, 2, 'w', 4, function (px, py) { return py < 17; });
    G.rect(0, 17, 32, 1, 'l', 4);
    for (var y = 18; y <= 24; y++) {
      var hw = 9.5 - (y - 18) * 1.15;
      for (var x = Math.ceil(16 - hw); x < 16 + hw; x++) if ((x * 3 + y * 2) % 7) G.px(x, y, y % 2 ? 'o' : 'y', y % 2 ? 2 : 3);
    }
    G.shape(function (px, py) { return py >= 25.5 + Math.round(Math.sin(px * 0.45)) * 0.5; }, 'g', function (x, y) { return y > 27 && (x + y) % 3 === 0 ? 1 : -1; }, 0, 25, 31, 30);
    return { r: P('#ffd76a', { line: false }), y: P('#ffd76a', { line: false }), w: P('#fff0c4', { line: false }), l: P('#f5e1a4', { line: false }), o: P('#f4a259', { line: false }), g: P('#6b7a9e') };
  };
  DEFS.door = function (G) {
    G.shape(function (px, py) { return (py >= 10 && py <= 28.5 && px >= 6 && px <= 26) || ((px - 16) * (px - 16) / 100 + (py - 10) * (py - 10) / 81 <= 1); }, stones(16, 10, 5, 's', 'S'), -1, 5, 0, 26, 28);
    G.shape(function (px, py) { return (py >= 11 && py <= 28.5 && px >= 9 && px <= 23) || ((px - 16) * (px - 16) / 49 + (py - 11) * (py - 11) / 49 <= 1); }, 'd', 1, 8, 3, 23, 28);
    G.shape(function (px, py) { return (py >= 12 && py <= 28.5 && px >= 10 && px <= 22) || ((px - 16) * (px - 16) / 36 + (py - 12) * (py - 12) / 36 <= 1); },
      function (x) { return Math.floor((x - 10) / 3) % 2 ? 'w' : 'W'; }, grain(function () { return -1; }, 0, 0), 9, 5, 22, 28);
    for (var y = 7; y < 29; y++) for (var x = 10; x < 22; x++) if ((G.at(x, y) === 'w' || G.at(x, y) === 'W') && hash(x, y, 4) < 0.1) G.px(x, y, G.at(x, y), 1);
    G.rect(10, 15, 12, 1, 'k', 2); G.rect(10, 24, 12, 1, 'k', 2);
    [[11, 15], [20, 15], [11, 24], [20, 24]].forEach(function (n) { G.px(n[0], n[1], 'n', 3); });
    G.ell(19.5, 20, 1.4, 1.4, 'y', sph(19, 19.5, 1.6, 1.6, true));
    G.rrect(4, 29, 24, 2, 1, 's', -1);
    return { s: P('#8d97b5'), S: P('#8d97b5'), d: P('#3d4a6b'), w: P('#8a5a2b'), W: P('#8a5a2b'), k: P('#5e3c1c'), n: P('#c0c7d6', { line: false }), y: P('#f5e1a4') };
  };
  DEFS.scroll = function (G) {
    G.rrect(3, 27, 26, 4, 1, 'd', -1);
    G.rrect(4, 20, 24, 7, 1, 'p', -1);
    [[7, 22, 9], [17, 22, 8], [7, 24, 14]].forEach(function (l) { G.rect(l[0], l[1], l[2], 1, 'l', 2); });
    G.rrect(6, 14, 20, 6, 1, 'q', -1);
    [[9, 16, 7], [17, 16, 6], [9, 18, 11]].forEach(function (l) { G.rect(l[0], l[1], l[2], 1, 'l', 2); });
    // the rolled scroll on top, with its curled ends
    G.rrect(8, 7, 16, 7, 3, 'r', cylH(9.5, 4.5, true));
    G.ell(8.5, 10.5, 2.6, 3.6, 'R', sph(7.5, 9.5, 3, 4)); G.px(8, 10, 'l', 1); G.px(9, 11, 'l', 1);
    G.ell(23.5, 10.5, 2.6, 3.6, 'R', sph(22.5, 9.5, 3, 4)); G.px(23, 10, 'l', 1); G.px(24, 11, 'l', 1);
    return { d: P('#5c6684'), p: P('#ece8de'), q: P('#ece8de'), r: P('#ece8de'), R: P('#ece8de'), l: P('#97a2b8', { line: false }) };
  };
  DEFS.sieve = function (G) {
    // the bowl: a metal mesh, round, with the holes showing
    G.ell(16, 9, 12.5, 10.5, function (x, y) { return x % 3 === 1 && y % 3 === 1 ? 'h' : 'm'; }, sph(11, 10, 13, 10.5), function (px, py) { return py > 9; });
    G.ell(16, 9, 14, 4, 'f', -1);
    G.ell(16, 9, 11.5, 2.4, function (x, y) { return (x + y) % 2 ? 'h' : 'M'; }, 2);
    G.px(9, 8, 'f', 4); G.px(10, 7, 'f', 4);
    [[11, 21, 'a'], [18, 22, 'b'], [14, 25, 'a'], [21, 26, 'a'], [9, 27, 'b'], [16, 28, 'b']].forEach(function (p) {
      G.rect(p[0], p[1], 2, 2, p[2], 1); G.px(p[0], p[1], p[2], 4); G.px(p[0] + 1, p[1], p[2], 2); G.px(p[0], p[1] + 1, p[2], 2);
    });
    return { m: P('#c0c7d6'), M: P('#c0c7d6'), h: P('#2b3550', { flat: true }), f: P('#8a5a2b'), a: P('#4cc9f0'), b: P('#f4b740') };
  };
  DEFS.megaphone = function (G) {
    G.rrect(9, 18, 4, 8, 1, 'h', -1);
    G.rrect(2, 12, 5, 7, 2, 'H', cylH(15, 3.5));
    G.poly([[6, 12], [6, 19], [21, 26.5], [21, 4.5]], 'm', function (x, y) { var ry = 3.5 + (x + 0.5 - 6) / 15 * 11; return lambert(-0.25, Math.max(-1, Math.min(1, (y + 0.5 - 15.5) / ry)), x, y, true); });
    G.ell(21.5, 15.5, 2.6, 11.2, 'M', sph(20.5, 11, 3.2, 11.5, true));
    G.ell(22.3, 15.5, 1.1, 9, 'i', 0);
    [[4.6, 0.6], [7.6, 0.68]].forEach(function (w, k) {
      G.shape(function (px, py) { var dx = px - 22.5, dy = py - 15.5, r = Math.hypot(dx, dy); return dx > 2 && Math.abs(r - w[0]) < 0.8 && Math.abs(Math.atan2(dy, dx)) < w[1]; }, 'w', k ? 2 : 3, 22, 4, 31, 27);
    });
    return { h: P('#5c6684'), H: P('#5c6684'), m: P('#ff8a7a'), M: P('#ff8a7a'), i: P('#7a2f3a', { flat: true }), w: P('#f5e1a4', { line: false }) };
  };
  DEFS.bot = function (G) {
    G.rect(15, 2, 2, 4, 'M', cyl(16, 1.5));
    G.ell(16, 2.2, 2.1, 2.1, 'a', sph(15.2, 1.4, 2.2, 2.2, true));
    G.rrect(4, 8, 3, 6, 1, 'E', -1); G.rrect(25, 8, 3, 6, 1, 'E', -1);
    G.rrect(7, 5, 18, 12, 4, 'm', sph(12.5, 8, 12, 9, true));
    G.rrect(9, 8, 14, 5, 2, 'k', -2);
    G.rrect(11, 9, 4, 3, 1, 'v', sph(12, 9.5, 2.5, 2, true)); G.rrect(17, 9, 4, 3, 1, 'v', sph(18, 9.5, 2.5, 2, true));
    G.rect(13, 14, 6, 1, 'k', 1);
    // what it writes: a speech card with lines of text and a cursor
    G.rrect(3, 19, 26, 11, 2, 'p', -1);
    G.poly([[13, 19.5], [19, 19.5], [16, 16.5]], 'p', -1);
    [[6, 22, 13], [20, 22, 5], [6, 24, 8], [15, 24, 10], [6, 26, 11]].forEach(function (l) { G.rect(l[0], l[1], l[2], 1, 'l', 2); });
    G.rect(18, 26, 1, 2, 'c', 3);
    return { M: P('#9aa7b8'), m: P('#9aa7b8'), E: P('#9aa7b8'), a: P('#f5e1a4'), k: P('#2b2350'), v: P('#4cc9f0', { line: false }), p: P('#ece8de'), l: P('#97a2b8', { line: false }), c: P('#4cc9f0', { line: false }) };
  };
  DEFS.exam = function (G) {
    G.shape(function (px, py) { return px >= 6 && px <= 26 && py >= 2 && py <= 30 && !(px - 21 > py - 2); }, 'p', -1, 6, 2, 26, 30);
    G.poly([[21, 2], [21, 7.5], [26.5, 7.5]], 'f', -1);
    G.rect(9, 5, 10, 2, 'k', 2);
    for (var i = 0; i < 4; i++) {
      var y = 10 + i * 5;
      G.rect(9, y, 3, 3, 'l', 1); G.px(10, y + 1, 'p', 3);
      G.rect(14, y + 1, i % 2 ? 7 : 9, 1, 'l', 2);
      if (i > 0) { [[9, y + 1], [10, y + 2], [11, y + 1], [12, y], [13, y - 1]].forEach(function (p) { G.px(p[0], p[1], 'c', 2); G.px(p[0], p[1] + 1, 'c', 1); }); }
    }
    return { p: P('#ece8de'), f: P('#ece8de'), k: P('#14110a'), l: P('#97a2b8', { line: false }), c: P('#ff8a7a', { line: false }) };
  };
  DEFS['blurred-photo'] = function (G) {
    G.rrect(2, 2, 28, 27, 1, 'f', -1);
    G.rect(4, 4, 24, 12, 's', function (x, y) { return y < 7 ? 3 : y < 8 && bayer(x, y) < 0.5 ? 3 : 2; });
    // two people with their faces blurred into a mosaic
    [[6, 'o'], [20, 'O']].forEach(function (p) {
      G.rect(p[0], 6, 6, 6, function (x, y) { return (Math.floor((x - p[0]) / 3) + Math.floor(y / 3)) % 2 ? 'b' : 'B'; }, 2);
      G.rrect(p[0] - 1, 12, 8, 4, 2, p[1], -1);
    });
    G.rect(4, 16, 24, 8, 'g', function (x, y) { return y === 16 ? 3 : y === 20 && x % 4 < 2 ? 4 : 2; });
    G.rrect(10, 15, 11, 4, 2, 'c', -1);
    G.rrect(7, 17, 18, 5, 2, 'C', -1);
    G.rect(12, 16, 7, 2, 's', 3);
    G.rect(13, 19, 6, 2, function (x, y) { return (Math.floor(x / 2) + y) % 2 ? 'P' : 'q'; }, 2);
    G.ell(10.5, 22, 2.1, 2.1, 'w', sph(10, 21.5, 2.2, 2.2, true)); G.ell(21.5, 22, 2.1, 2.1, 'w', sph(21, 21.5, 2.2, 2.2, true));
    return { f: P('#ece8de'), s: P('#9ad1e8'), b: P('#c68b59'), B: P('#e0b48c'), o: P('#4c8df0'), O: P('#4c8df0'), g: P('#8d97b5'), c: P('#ff8a7a'), C: P('#ff8a7a'), P: P('#ffffff'), q: P('#c0c7d6'), w: P('#14110a') };
  };
  DEFS.media = function (G) {
    G.rrect(1, 4, 21, 16, 1, 'f', -1);
    G.rect(3, 6, 17, 12, 's', function (x, y) { return y < 9 ? 3 : y < 10 && bayer(x, y) < 0.5 ? 3 : 2; });
    G.ell(15, 9.5, 2.3, 2.3, 'y', sph(14.4, 8.8, 2.4, 2.4, true));
    var inScreen = function (px, py) { return px >= 3 && px <= 20 && py >= 6 && py <= 18; };
    G.ell(7, 19, 7, 6, 'g', sph(5, 15, 7, 6), inScreen); G.ell(16, 20, 7, 5.5, 'G', sph(14, 17, 7, 5.5), inScreen);
    G.rect(27, 6, 2, 15, 'n', cyl(28, 1.5));
    G.poly([[28.5, 5.5], [31, 8.5], [31, 12], [28.5, 9]], 'n', -1);
    G.ell(24.8, 21.5, 3.3, 2.5, 'N', sph(24, 20.5, 3.3, 2.6, true));
    return { f: P('#8a5a2b'), s: P('#4cc9f0'), y: P('#f4b740'), g: P('#3ddc97'), G: P('#3ddc97'), n: P('#e46fc0'), N: P('#e46fc0') };
  };

  function build(name, state) {
    var key = 'g|' + name + '|' + (state || '');
    if (cache[key]) return cache[key];
    // a tall drawing (def.tall = true, like the tokenizer gate) is 32 wide × 64 high
    var G = new Grid(S, DEFS[name].tall ? 2 * S : S), pal = DEFS[name](G, state);
    cache[key] = { G: G, pal: pal, tones: resolve(G) };
    return cache[key];
  }
  function object(name, state) {
    var key = 'obj|' + name + '|' + (state || '');
    if (cache[key]) return cache[key];
    var c;
    if (DEFS[name]) { var b = build(name, state); c = render(b.G, b.pal, false, b.tones); c.tall = !!DEFS[name].tall; }
    else {
      // no 16-bit drawing yet: the pixel art, twice as big, crisp
      var src = HZ.pixel.object(name, state);
      c = canvas(src.width * 2, src.height * 2);
      var g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
      c.tall = !!src.tall;
    }
    cache[key] = c;
    return c;
  }
  function mini(name, state) {
    var key = 'mini|' + name + '|' + (state || '');
    if (cache[key]) return cache[key];
    if (!DEFS[name]) return (cache[key] = HZ.pixel.object(name, state));
    var b = build(name, state), H = half(b.G, b.tones);
    return (cache[key] = render(H, b.pal, false, H.t));
  }

  // ---------- characters ----------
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
  var curls = function (fn) { return grain(fn, 0.22, 0.1, 11); };
  // side view, facing right; frame 1 is the stride
  function side(G, p, f) {
    var hair = p.robot ? 'none' : p.hair;
    if (hair === 'long') G.rrect(7, 7, 8, 15, 3, 'H', cyl(10, 5));
    if (hair === 'afro') G.ell(14.5, 8.5, 11, 9, 'H', curls(sph(11, 5, 12, 10)));
    if (f) { G.rrect(10, 18, 3, 5, 1, 'O', 1); G.ell(11.5, 23.5, 1.6, 1.6, 'J', 1); }
    if (!f) {
      G.rect(13, 25, 3, 3, 'P', 1); G.rrect(12, 28, 5, 3, 1, 'B', 1);
      G.rect(16, 25, 4, 3, 'p', cyl(17.5, 3)); G.rrect(16, 28, 6, 3, 1, 'b', -1);
    } else {
      G.poly([[13, 25], [16, 25], [13, 28.5], [10, 28.5]], 'P', 1); G.rrect(8, 28, 6, 3, 1, 'B', 1);
      G.poly([[16, 25], [20, 25], [22, 28.5], [18, 28.5]], 'p', cyl(19, 3)); G.rrect(18, 28, 6, 3, 1, 'b', -1);
    }
    G.rrect(11, 17, 11, 9, 3, 'o', cyl(15, 7));
    G.rect(12, 24, 9, 2, 'p', cyl(15.5, 6));
    G.rect(15, 16, 3, 2, 's', 1);
    if (p.robot) {
      G.rect(13, 2, 2, 4, 'M', cyl(14, 1.5)); G.ell(14, 1.8, 1.8, 1.8, 'a', sph(13.3, 1.2, 2, 2, true));
      G.rrect(8, 5, 16, 12, 5, 's', sph(13.5, 8, 10.5, 9, true));
      G.rrect(16, 8, 8, 5, 2, 'V', -2); G.rect(19, 9, 3, 2, 'v', sph(19.5, 9.2, 2, 1.6, true));
      G.ell(12, 11, 2, 2, 'M', sph(11.4, 10.4, 2, 2, true));
    } else {
      G.ell(16, 10, 8, 7.5, 's', soft(17, 7, 12.5, 12, hair === 'bald'));
      G.px(24, 11, 's', 2); G.px(24, 12, 's', 1);
      if (hair === 'short' || hair === 'long') {
        G.ell(15, 8.5, 9.5, 7.5, 'h', soft(12, 5, 10.5, 9, true), function (px, py) { return py < 7.5 || (px < 13.5 && py < 13.5) || (px < 15 && py < 9.5); });
        G.px(17, 8, 'h', 2); G.px(20, 8, 'h', 2); G.px(23, 8, 'h', 1);
      } else if (hair === 'afro') {
        G.ell(14.5, 8.5, 11, 9, 'h', curls(sph(11, 5, 12, 10)), function (px, py) { return py < 6.5 || px < 13.5; });
      } else if (hair === 'bun') {
        G.ell(15, 9, 9.3, 7.3, 'h', soft(12, 5, 10.5, 9, true), function (px, py) { return py < 6.5 || (px < 13 && py < 12.5); });
        G.ell(9.5, 4.5, 3.6, 3.6, 'H', soft(8.5, 3.5, 3.8, 3.8, true));
        G.px(11, 6, 'h', 0); G.px(12, 6, 'h', 0);
      }
      G.ell(13.3, 11, 1.5, 2, 'r', -1); G.px(13, 11, 'r', 1);
      if (p.glasses) { G.rect(20, 10, 2, 2, 'e', 0); G.px(20, 9, 'L'); G.px(21, 9, 'L'); } else { G.rect(20, 9, 2, 3, 'e', 0); G.px(20, 9, 'w', 0); }
      if (hair !== 'bald') G.rect(20, 7, 2, 1, 'h', 1);
      G.px(21, 14, 'n'); G.px(22, 14, 'n');
      G.px(19, 12, 'c'); G.px(20, 13, 'c');
      if (p.glasses) { G.rect(19, 8, 4, 1, 'g'); G.rect(19, 12, 4, 1, 'g'); G.rect(19, 8, 1, 5, 'g'); G.rect(22, 8, 1, 5, 'g'); G.rect(15, 9, 4, 1, 'g'); }
    }
    if (!f) { G.rrect(15, 18, 4, 5, 2, 'q', cyl(16, 2.5)); G.rect(16, 23, 2, 2, 'j', 2); G.px(16, 23, 'j', 3); }
    else { G.poly([[15, 18], [19, 18], [21.5, 22], [18.5, 23]], 'q', cyl(17, 3)); G.rect(20, 22, 2, 2, 'j', 2); G.px(20, 22, 'j', 3); }
  }
  // front view (down) and back view (up)
  function front(G, p, f, back) {
    var hair = p.robot ? 'none' : p.hair;
    if (hair === 'long' && !back) G.rrect(6, 6, 20, 16, 4, 'H', cyl(14, 11));
    if (hair === 'afro') G.ell(16, 8.5, 12, 9.5, 'H', curls(sph(12, 5, 13, 10)));
    var lift = f ? 1 : 0;
    G.rect(11, 25 - lift, 4, 3, 'p', cyl(12.5, 2.5)); G.rrect(10, 28 - lift, 6, 3, 1, 'b', -1);
    G.rect(17, 25, 4, 3, 'P', cyl(18.5, 2.5)); G.rrect(16, 28, 6, 3, 1, 'B', -1);
    G.rrect(7, 18 + lift, 3, 6, 1, 'q', -1); G.rrect(22, 18, 3, 6, 1, 'Q', -1);
    G.ell(8.5, 24.5 + lift, 1.6, 1.6, 'j', sph(8, 24, 2, 2)); G.ell(23.5, 24.5, 1.6, 1.6, 'J', sph(23, 24, 2, 2));
    G.rrect(10, 17, 12, 9, 3, 'o', cyl(14.5, 8));
    G.rect(11, 24, 10, 2, 'p', cyl(15, 7));
    G.rect(15, 16, 2, 2, 's', 1);
    if (p.robot) {
      G.rect(15, 2, 2, 4, 'M', cyl(16, 1.5)); G.ell(16, 1.8, 1.8, 1.8, 'a', sph(15.3, 1.2, 2, 2, true));
      G.rrect(7, 5, 18, 12, 5, 's', sph(13, 8, 11.5, 9, true));
      if (!back) { G.rrect(9, 8, 14, 5, 2, 'V', -2); G.rect(11, 9, 3, 2, 'v', 3); G.rect(18, 9, 3, 2, 'v', 3); }
      else G.rrect(11, 8, 10, 4, 1, 'M', -2);
      return;
    }
    G.ell(16, 10, 8.5, 7.5, 's', soft(15, 7, 13, 12, hair === 'bald'));
    G.px(7, 10, 'r', 2); G.px(7, 11, 'r', 1); G.px(24, 10, 'r', 2); G.px(24, 11, 'r', 1);
    if (back) {
      if (hair !== 'bald') G.ell(16, 9.5, 9.2, 8.2, hair === 'afro' ? 'h' : 'h', hair === 'afro' ? curls(sph(12, 5, 12, 10)) : sph(12.5, 5, 10.5, 9.5, true), function (px, py) { return py < 15.5; });
      if (hair === 'long') G.ell(16, 13, 8.5, 9.5, 'h', cyl(14, 10), function (px, py) { return py > 12; });
      if (hair === 'bun') G.ell(16, 3, 3.6, 3, 'H', soft(15, 2, 3.8, 3.4, true));
      return;
    }
    if (hair === 'short' || hair === 'long') {
      G.ell(16, 8.5, 9.5, 7.5, 'h', soft(12.5, 5, 10.5, 9, true), function (px, py) { return py < 6.5 || ((px < 9.5 || px > 22.5) && py < 12); });
      G.rect(9, 7, 14, 1, 'h', 2); [9, 10, 15, 22].forEach(function (x) { G.px(x, 8, 'h', 1); });
    } else if (hair === 'afro') {
      G.ell(16, 8.5, 12, 9.5, 'h', curls(sph(12, 5, 13, 10)), function (px, py) { return py < 6.5 || px < 8.5 || px > 23.5; });
    } else if (hair === 'bun') {
      G.ell(16, 8.5, 9.2, 7, 'h', soft(12.5, 5, 10.5, 9, true), function (px, py) { return py < 6.5 || ((px < 9 || px > 23) && py < 11); });
      G.ell(16, 2.5, 3.6, 2.8, 'H', soft(15, 1.8, 3.8, 3.2, true));
    }
    [11, 19].forEach(function (x) { G.rect(x, 10, 2, 2, 'e', 0); if (p.glasses) { G.px(x, 9, 'L'); G.px(x + 1, 9, 'L'); } else G.px(x, 10, 'w', 0); });
    G.px(15, 14, 'n'); G.px(16, 14, 'n'); G.px(10, 12, 'c'); G.px(21, 12, 'c');
    if (p.glasses) {
      [[10, 8], [18, 8]].forEach(function (o) { G.rect(o[0], o[1], 4, 1, 'g'); G.rect(o[0], o[1] + 4, 4, 1, 'g'); G.rect(o[0], o[1], 1, 5, 'g'); G.rect(o[0] + 3, o[1], 1, 5, 'g'); });
      G.rect(14, 9, 4, 1, 'g');
    }
  }
  // stages of building yourself: data (cyan), then the lilac silhouette, then the real colours part by part
  var UNLOCK = { b: 4, B: 4, p: 4, P: 4, o: 5, O: 5, q: 5, Q: 5, k: 5, s: 6, j: 6, J: 6, r: 6, M: 6, n: 6, c: 6, h: 7, H: 7, e: 8, w: 8, g: 8, L: 8, v: 8, V: 8, a: 8 };
  function charPal(p, stage) {
    var skin = p.robot ? p.metal : SKIN[p.skin], hairC = p.hairColor || '#000000';
    var real = {
      s: P(skin), j: P(skin), J: P(skin), r: P(skin), h: P(hairC), H: P(hairC), o: P(p.outfit), O: P(p.outfit), q: P(p.outfit), Q: P(p.outfit),
      p: P(p.pants), P: P(p.pants), b: P('#262630'), B: P('#262630'), e: P('#1b1b1b', { flat: true, line: false }), w: P('#ffffff', { flat: true, line: false }),
      n: P(ramp(skin)[0], { flat: true, line: false }), c: P(mix(skin, '#ff5a6a', 0.35), { flat: true, line: false }), g: P('#141414', { flat: true }), L: P('#cfe3ff', { flat: true, line: false }),
      M: P(p.metal || '#9aa7b8'), v: P('#4cc9f0', { line: false }), V: P('#1b2a3a'), a: P('#f5e1a4'), k: P('#f5e1a4', { flat: true, line: false }), K: P('#fff0c4', { flat: true, line: false })
    };
    if (stage >= 9) return real;
    var ghost = P('#b9a4ff'), out = {};
    Object.keys(real).forEach(function (m) { out[m] = stage >= (UNLOCK[m] || 9) ? real[m] : stage >= 3 ? (real[m].flat ? P(ramp('#b9a4ff')[1], { flat: true, line: false }) : ghost) : P('#4cc9f0', { line: false }); });
    return out;
  }
  function particle(color) {
    var G = new Grid(S, S);
    G.ell(16, 20, 8, 8, function (x, y) { return bayer(x, y) < 0.5 ? 'y' : null; }, 3);
    G.ell(16, 20, 5.5, 5.5, function (x, y) { return bayer(x, y) < 0.85 ? 'y' : null; }, 3);
    G.ell(16, 20, 3.6, 3.6, 'o', sph(15, 19, 3.8, 3.8, true));
    G.rect(15, 19, 2, 2, 'w', 0);
    [[16, 9], [16, 31], [5, 20], [27, 20]].forEach(function (s) { G.px(s[0], s[1], 'z'); G.px(s[0] - 1, s[1], 'Z'); G.px(s[0] + 1, s[1], 'Z'); G.px(s[0], s[1] - 1, 'Z'); G.px(s[0], s[1] + 1, 'Z'); });
    return render(G, { y: P('#ffd76a', { flat: true, line: false }), o: P(color), w: P('#ffffff', { flat: true, line: false }), z: P('#ffffff', { flat: true, line: false }), Z: P('#fff0c4', { flat: true, line: false }) });
  }
  function character(index, dir, frame, pieces) {
    var p = PRESETS[index] || PRESETS[0], stage = pieces === undefined || pieces === null ? 10 : pieces;
    var key = 'chr|' + index + '|' + dir + '|' + (frame ? 1 : 0) + '|' + stage;
    if (cache[key]) return cache[key];
    if (stage <= 0) return (cache[key] = particle(p.outfit));
    var G = new Grid(S, S), f = frame ? 1 : 0;
    if (dir === 'down' || dir === 'up') front(G, p, f, dir === 'up'); else side(G, p, f);
    // pieces of the architecture appear as lit points on the chest: you visibly put yourself together
    if (stage >= 5) {
      var lit = Math.min(stage, 8);
      for (var i = 0; i < lit; i++) {
        if (dir === 'down') G.px(12 + i, 21, i % 2 ? 'K' : 'k', 0);
        else if (dir !== 'up') G.px(13 + i, 21, i % 2 ? 'K' : 'k', 0);
      }
    }
    var tones = resolve(G);
    if (stage < 3) {
      // a sparse cloud of data shaped like you
      var keep = stage === 1 ? 0.32 : 0.62;
      for (var j = 0; j < G.m.length; j++) if (G.m[j] && hash(j % S, Math.floor(j / S), 7) >= keep) G.m[j] = '';
      tones = tones.map(function (t, j) { return hash(j, 3, 5) < 0.3 ? 4 : 3; });
    }
    return (cache[key] = render(G, charPal(p, stage), dir === 'left', tones));
  }

  // ---------- the ground: 32 × 32 tiles that repeat sideways ----------
  // "top": 40 tall (8 rows of grass tufts above the ground line, then the surface over the soil); "soil"; "deep"
  function tile(kind, theme, variant) {
    var key = 'tile|' + kind + '|' + variant + '|' + theme.floor + theme.floorAlt + theme.wall;
    if (cache[key]) return cache[key];
    var Y = kind === 'top' ? 8 : 0, c = canvas(S, S + Y), g = c.getContext('2d'), img = g.createImageData(S, S + Y), d = img.data;
    var put = function (x, y, col) { var i = (y * S + x) * 4, p = rgbOf(col); d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255; };
    var base = kind === 'deep' ? ramp(theme.floorAlt)[1] : theme.floorAlt, soil = ramp(base), stone = ramp(mix(base, '#c0c7d6', 0.3));
    var v = variant || 0, TAU = Math.PI * 2;
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      // layers of earth (wavy lines that join from tile to tile), and specks
      var w1 = Math.round(1.3 * Math.sin(x / S * TAU * 2 + v)), w2 = Math.round(1.2 * Math.sin(x / S * TAU + v * 2));
      var col = soil[2], h = hash(x, y, 20 + v);
      if (y === 11 + w1 || y === 25 + w2) col = soil[1];
      else if ((y === 10 + w1 || y === 24 + w2) && bayer(x, y) < 0.5) col = soil[3];
      else if (h < 0.05) col = soil[1];
      else if (h > 0.975) col = soil[3];
      if (kind === 'deep' && bayer(x, y) < 0.25 && y > 20) col = soil[1];
      put(x, y + Y, col);
    }
    // pebbles, lit from the top left, with a shadow under them
    for (var k = 0; k < (kind === 'top' ? 1 : 2); k++) {
      var cx = 3 + Math.floor(hash(k, v, 31) * 26), cy = (kind === 'top' ? 17 : 3) + Math.floor(hash(v, k, 32) * (kind === 'top' ? 11 : 25)), rx = 1.5 + hash(k, v, 33) * 1.5, ry = 1 + hash(k, v, 34);
      for (var py = Math.floor(cy - ry - 1); py <= cy + ry + 1; py++) for (var px = Math.floor(cx - rx - 1); px <= cx + rx + 1; px++) {
        if (px < 0 || px >= S || py < 0 || py >= S) continue;
        var a = (px + 0.5 - cx) / rx, b = (py + 0.5 - cy) / ry, q = a * a + b * b;
        if (q <= 1) put(px, py + Y, stone[lambert(a, b, px, py, true)]);
        else if (q <= 1.9 && b > 0.3) put(px, py + Y, soil[0]);
      }
    }
    if (kind === 'top') {
      var grassy = (function (c) { var r = rgbOf(c); return r[1] > r[0] && r[1] >= r[2]; })(theme.floor);
      var top = ramp(theme.floor), tuft = ramp(grassy ? theme.floor : theme.wall);
      for (var x2 = 0; x2 < S; x2++) {
        // the surface: a light rim on top, texture, and a scalloped lower edge with a dark line under it
        var kk = ((x2 + v * 2) % 8) - 3.5, e = (grassy ? 7 : 5) + Math.round(2.6 * Math.sqrt(Math.max(0, 1 - (kk / 4.2) * (kk / 4.2))));
        for (var y2 = 0; y2 <= e; y2++) {
          var col2;
          if (y2 === e) col2 = top[0];
          else if (y2 === e - 1) col2 = top[1];
          else if (y2 === 0) col2 = hash(x2, v, 40) < 0.15 ? top[4] : top[3];
          else if (y2 === 1) col2 = bayer(x2, y2) < 0.5 ? top[3] : top[2];
          else {
            var hh = hash(x2, y2, 41 + v);
            col2 = grassy ? (hh < 0.18 && y2 < e - 2 ? top[3] : hh > 0.9 ? top[1] : top[2]) : (hh < 0.08 ? top[1] : hh > 0.9 ? top[3] : top[2]);
            if (grassy && y2 > 2 && G_BLADE(x2, y2, v)) col2 = top[3];
          }
          put(x2, y2 + Y, col2);
        }
      }
      // tufts sticking up over the ground line
      var tufts = grassy ? 3 : 1;
      for (var t = 0; t < tufts; t++) {
        var tx = 2 + Math.floor(hash(t, v, 50) * 27), tall = 2 + Math.floor(hash(v, t, 51) * 3);
        for (var r = 1; r <= tall; r++) put(tx, Y - r, r === tall ? tuft[3] : tuft[2]);
        for (var r2 = 1; r2 < tall; r2++) { put(tx - 1, Y - r2, r2 === tall - 1 ? tuft[2] : tuft[1]); }
        put(tx + 1, Y - 1, tuft[1]); if (tall > 2) put(tx + 2, Y - 2, tuft[2]);
        put(tx - 2, Y - 1, tuft[0]); put(tx + 2, Y - 1, tuft[0]);
      }
    }
    g.putImageData(img, 0, 0);
    cache[key] = c;
    return c;
  }
  function G_BLADE(x, y, v) { return (x * 7 + v * 3) % 5 === 0 && y % 3 !== 0; }

  // ---------- clouds: round puffs, shaded each on its own, with a flat, darker bottom ----------
  function cloud(variant, base) {
    var key = 'cloud|' + variant + '|' + base;
    if (cache[key]) return cache[key];
    var w = 50 + variant * 14, G = new Grid(w, 24), n = 3 + variant, bottom = 21;
    G.rrect(3, bottom - 8, w - 6, 8, 4, 'c', 2);
    for (var i = 0; i < n; i++) {
      var mid = 1 - Math.abs(i / (n - 1) - 0.5) * 2, r = 6 + hash(i, variant, 60) * 3 + mid * 4, cx = 10 + (w - 20) * (i / (n - 1)), cy = bottom - 6 - r * 0.45;
      G.ell(cx, cy, r, r * 0.85, 'c', sph(cx - r * 0.3, cy - r * 0.45, r * 1.25, r * 1.1), function (px, py) { return py < bottom; });
    }
    for (var x = 0; x < w; x++) for (var y = bottom - 3; y < bottom; y++) if (G.at(x, y)) G.px(x, y, 'c', y === bottom - 3 ? (bayer(x, y) < 0.5 ? 1 : 2) : 1);
    return (cache[key] = render(G, { c: P(base, { line: false }) }));
  }

  // ---------- the barrier (a gate that rises when its step is done): three bars and two rails ----------
  function barrier(color) {
    var key = 'bar|' + color;
    if (cache[key]) return cache[key];
    var G = new Grid(S, 2 * S);
    [6, 14, 22].forEach(function (x) { G.rect(x, 4, 4, 60, 'g', cyl(x + 1.6, 2.4, true)); G.ell(x + 2, 4, 2.2, 2.2, 'g', sph(x + 1.4, 3.4, 2.4, 2.4, true)); });
    G.rrect(3, 1, 26, 5, 2, 'd', -1); G.rrect(4, 31, 24, 3, 1, 'D', -1);
    [7, 15, 23].forEach(function (x) { G.px(x + 1, 3, 'n', 3); G.px(x + 1, 32, 'n', 3); });
    var dark = mix(color, '#000000', 0.4);
    return (cache[key] = render(G, { g: P(color), d: P(dark), D: P(dark), n: P('#ffffff', { flat: true, line: false }) }));
  }

  // ---------- badges of the journey: done, waiting, deep dive, step number, the way on ----------
  var D5 = {
    0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
    2: ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'], 3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
    4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], 5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
    6: ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'], 7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
    8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], 9: ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..']
  };
  function badge(kind, num) {
    var key = 'badge|' + kind + '|' + (num || '');
    if (cache[key]) return cache[key];
    var G, pal;
    if (kind === 'arrow') {
      G = new Grid(16, 18);
      G.rect(5, 1, 6, 7, 'y', cyl(7.2, 3.5, true));
      G.poly([[0.5, 7.5], [15.5, 7.5], [8, 16]], 'y', function (x, y) { return y === 7 ? 3 : lambert((x + 0.5 - 6.5) / 7, 0.1, x, y, true); });
      return (cache[key] = render(G, { y: P('#ffd76a') }));
    }
    var label = kind === 'number' ? String(num) : '', w = kind === 'number' ? Math.max(18, label.length * 6 + 9) : 18;
    G = new Grid(w, 18);
    G.rrect(1, 1, w - 2, 16, 8, 'b', sph(w / 2 - 2, 6, w / 2, 9, true));
    // the icon has a dark drop shadow so it reads on the disc
    var ink = function (fn) { fn(1, 'z'); fn(0, null); };
    if (kind === 'check') ink(function (o, m) { [[4, 9], [5, 10], [6, 11], [7, 12], [8, 11], [9, 10], [10, 9], [11, 8], [12, 7], [13, 6]].forEach(function (p) { G.px(p[0] + o, p[1] + o, m || 'c', 3); G.px(p[0] + o, p[1] + 1 + o, m || 'c', 2); }); });
    else if (kind === 'plus') ink(function (o, m) { G.rect(8 + o, 4 + o, 2, 10, m || 'y', 3); G.rect(4 + o, 8 + o, 10, 2, m || 'y', 3); });
    else if (kind === 'lock') {
      G.ell(9, 7.5, 3.6, 3.6, 'm', sph(8, 6.5, 4, 4, true), function (px, py) { return py < 8.5 && (px - 9) * (px - 9) + (py - 7.5) * (py - 7.5) >= 3; });
      G.rrect(4, 8, 10, 7, 1, 'l', sph(7, 9.5, 7, 6, true)); G.rect(8, 10, 2, 2, 'k', 0); G.px(8, 12, 'k', 0); G.px(9, 12, 'k', 0);
    } else {
      var x0 = Math.round((w - (label.length * 6 - 1)) / 2);
      ink(function (o, m) { label.split('').forEach(function (dg, i) { D5[dg].forEach(function (row, ry) { row.split('').forEach(function (ch, rx) { if (ch === '#') G.px(x0 + i * 6 + rx + o, 5 + ry + o, m || 'y', 3); }); }); }); });
    }
    pal = { b: P('#1c2550'), z: P('#060912', { flat: true, line: false }), c: P('#3ddc97', { line: false }), y: P('#f5e1a4', { line: false }), m: P('#c0c7d6', { line: false }), l: P('#f4b740', { line: false }), k: P('#14110a', { flat: true, line: false }) };
    return (cache[key] = render(G, pal));
  }

  return {
    T: S, object: object, mini: mini, character: character, tile: tile, cloud: cloud, barrier: barrier, badge: badge,
    ramp: ramp, mix: mix, bayer: bayer, has: function (name) { return !!DEFS[name]; }, PRESETS: PRESETS.length,
    // more drawings, in other files (60i-*.js): HZ.snes.add(name, function (G, state) { ...; return palette; }), with the tools in kit;
    // a tall object sets def.tall = true before add (its grid is 32 × 64)
    add: function (name, def) { DEFS[name] = def; },
    kit: { P: P, sph: sph, soft: soft, cyl: cyl, cylH: cylH, grain: grain, stones: stones, hash: hash, bayer: bayer, mix: mix }
  };
})();
