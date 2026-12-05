/* Region landmarks: the far-view form of each stage, standing at the region centre. Each form
   shows the mechanism of its stage (proposal §6.2), not a celestial body:
   - dataNebula: a cloud of raw material fed by three kinds of source, and a filter ring it must pass;
   - tokenGate: a gate (representation changes when crossing it);
   - semanticField: points grouped by proximity (constellations) plus the trail of word order;
   - transformerTower: identical floors around a central column (repeated blocks + residual stream);
   - trainingForge: a block where the guess is made, with a return arc (the correction travels back);
   - alignmentChamber: a dome around the model, with demonstration panels beside it;
   - inferenceLine: a line with a loop that brings the output back to the input;
   - safetyPerimeter: a fence of test pylons around the answer, with one gap (failures do slip through);
   - agentBridge: a platform with a probe, a loop around it and tools at the edge.
   Fixed structures are translucent volumes with solid edges; only the route particles move. */
HZ.landmarks = (function () {
  var G = HZ.gfx;
  function box(w, h, d) { return G.shared('geo', 'box:' + w + ':' + h + ':' + d, function () { return new THREE.BoxGeometry(w, h, d); }); }
  // translucent solid + crisp outline, at (x, y, z) inside group g
  function block(g, color, w, h, d, x, y, z, fillOpacity) {
    var geo = box(w, h, d);
    var m = new THREE.Mesh(geo, G.basic(color, { opacity: fillOpacity === undefined ? 0.16 : fillOpacity }));
    m.position.set(x, y, z);
    g.add(m);
    var e = new THREE.LineSegments(G.edgesOf(geo, 'box:' + w + ':' + h + ':' + d), G.line(color, 0.95));
    e.position.copy(m.position);
    g.add(e);
    return m;
  }
  function group(ctx) {
    var g = new THREE.Group();
    if (ctx.center) g.position.copy(ctx.center);
    return g;
  }
  function points(list, color, size) {
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(list, 3));
    var mat = G.shared('mat', 'pts:' + color + ':' + size, function () {
      return new THREE.PointsMaterial({ color: color, size: size, map: G.dotTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    });
    return new THREE.Points(geo, mat);
  }
  function polyline(pts, color, opacity) {
    var geo = new THREE.BufferGeometry().setFromPoints(pts);
    return new THREE.Line(geo, G.line(color, opacity === undefined ? 0.8 : opacity));
  }
  function arc(radius, tube, color, opacity) {
    var geo = G.shared('geo', 'arc:' + radius + ':' + tube, function () { return new THREE.TorusGeometry(radius, tube, 6, 64, Math.PI); });
    return new THREE.Mesh(geo, G.basic(color, { opacity: opacity === undefined ? 0.9 : opacity }));
  }
  function ring(radius, y, color, segments) {
    var pts = [];
    for (var i = 0; i <= (segments || 64); i++) {
      var a = i / (segments || 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius));
    }
    return polyline(pts, color, 0.7);
  }
  var rnd = (function () { var s = 7; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();

  var L = {};
  L.dataNebula = function (ctx) {
    var g = group(ctx), c = ctx.color, list = [];
    for (var i = 0; i < 320; i++) {
      var u = rnd() * Math.PI * 2, v = Math.acos(2 * rnd() - 1), r = Math.cbrt(rnd());
      list.push(Math.sin(v) * Math.cos(u) * 6 * r, 4.6 + Math.cos(v) * 2.6 * r, Math.sin(v) * Math.sin(u) * 4 * r + 2);
    }
    g.add(points(list, c, 0.32));
    // three kinds of source with different forms: text (stacked slabs), image (frame), sound (rings)
    block(g, c, 1.4, 0.18, 1, -7, 1.2, 4); block(g, c, 1.4, 0.18, 1, -7, 1.5, 4);
    var frame = new THREE.LineSegments(G.edgesOf(box(1.6, 1.2, 0.05), 'box:1.6:1.2:0.05'), G.line(c, 0.95));
    frame.position.set(7, 1.6, 4); g.add(frame);
    [0.4, 0.7, 1.0].forEach(function (r) { var rr = ring(r, 0, c, 32); rr.rotation.x = Math.PI / 2; rr.position.set(0, 8.4, 1); g.add(rr); });
    // the filter the material passes through before moving on
    var filter = new THREE.Mesh(G.shared('geo', 'torus:2.2', function () { return new THREE.TorusGeometry(2.2, 0.08, 8, 64); }), G.basic(c, { opacity: 0.95 }));
    filter.position.set(0, 1.6, -3);
    g.add(filter);
    return g;
  };
  L.tokenGate = function (ctx) {
    var g = group(ctx), c = HZ.gfx.PALETTE.representation;
    block(g, c, 0.5, 8, 0.6, -3.6, 4, 0); block(g, c, 0.5, 8, 0.6, 3.6, 4, 0); block(g, c, 7.7, 0.5, 0.6, 0, 8.2, 0);
    var membrane = new THREE.Mesh(G.shared('geo', 'plane:6.7:7.8', function () { return new THREE.PlaneGeometry(6.7, 7.8); }),
      G.basic(HZ.gfx.PALETTE.data, { opacity: 0.08, additive: true, side: THREE.DoubleSide }));
    membrane.position.set(0, 4, 0);
    g.add(membrane);
    return g;
  };
  L.semanticField = function (ctx) {
    var g = group(ctx), c = ctx.color, centers = [[-4, 3, 1], [3.5, 4.5, -1], [-1, 6, -3], [4, 2, 3]], all = [], trail = [];
    centers.forEach(function (cc) {
      var cl = [];
      for (var i = 0; i < 9; i++) {
        var p = new THREE.Vector3(cc[0] + (rnd() - 0.5) * 2.4, cc[1] + (rnd() - 0.5) * 1.6, cc[2] + (rnd() - 0.5) * 2.4);
        cl.push(p); all.push(p.x, p.y, p.z);
      }
      // constellation: each point linked to its cluster's first point (nearness = similar meaning)
      var segs = [];
      cl.slice(1).forEach(function (p) { segs.push(cl[0], p); });
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segs), G.line(c, 0.45)));
      trail.push(cl[1]);
    });
    g.add(points(all, c, 0.4));
    // the order of a sentence draws a trail through the field
    g.add(polyline(new THREE.CatmullRomCurve3(trail).getPoints(40), HZ.gfx.PALETTE.data, 0.9));
    return g;
  };
  L.transformerTower = function (ctx) {
    var g = group(ctx), c = ctx.color;
    for (var i = 0; i < 6; i++) block(g, c, 6, 0.3, 6, 0, 0.6 + i * 1.3, 0, 0.1);
    // residual stream: the column every floor reads from and writes back to
    var col = new THREE.Mesh(G.shared('geo', 'cyl:0.35:8', function () { return new THREE.CylinderGeometry(0.35, 0.35, 8, 16, 1, true); }), G.basic(HZ.gfx.PALETTE.data, { opacity: 0.35, additive: true }));
    col.position.set(0, 4, 0);
    g.add(col);
    return g;
  };
  L.trainingForge = function (ctx) {
    var g = group(ctx), c = ctx.color;
    block(g, c, 3.2, 1.6, 2.4, 0, 0.8, 0, 0.2);
    // the correction travels back over the structure (backpropagation)
    var a = arc(3.6, 0.07, c, 0.95);
    a.rotation.y = Math.PI / 2;
    a.position.set(0, 1.6, 0);
    g.add(a);
    // regulator: how big each adjustment is (learning rate)
    var dial = ring(0.8, 0, c, 32); dial.position.set(0, 1.65, 0); g.add(dial);
    block(g, c, 0.12, 0.12, 0.9, 0.35, 1.7, 0.2, 0.9);
    return g;
  };
  L.alignmentChamber = function (ctx) {
    var g = group(ctx), c = ctx.color;
    var dome = new THREE.Mesh(G.shared('geo', 'dome:5', function () { return new THREE.SphereGeometry(5, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2); }), G.basic(c, { opacity: 0.35, wire: true }));
    g.add(dome);
    block(g, HZ.gfx.PALETTE.representation, 1.4, 1.8, 1.4, 0, 0.9, 0, 0.25);
    [-2.6, 0, 2.6].forEach(function (x, i) { block(g, c, 1, 0.7, 0.05, x, 2.6 + (i === 1 ? 0.6 : 0), 2.2, 0.25); });
    return g;
  };
  L.inferenceLine = function (ctx) {
    var g = group(ctx), c = ctx.color;
    block(g, c, 9, 0.25, 0.8, 0, 0.6, 0, 0.3);
    block(g, HZ.gfx.PALETTE.representation, 1.6, 2, 1.6, 0, 1.75, 0, 0.18);
    // the output goes back to the input: one piece at a time
    var a = arc(4.2, 0.06, c, 0.95);
    a.position.set(0, 0.8, 0);
    g.add(a);
    return g;
  };
  L.safetyPerimeter = function (ctx) {
    var g = group(ctx), c = ctx.color, n = 14;
    for (var i = 0; i < n; i++) {
      if (i === 3) continue; // the gap: some failures slip through
      var a = i / n * Math.PI * 2;
      block(g, c, 0.35, 3.6, 0.35, Math.cos(a) * 6, 1.8, Math.sin(a) * 6, 0.3);
    }
    g.add(ring(6, 0.05, c));
    g.add(ring(6, 3.6, c));
    block(g, HZ.gfx.PALETTE.inference, 1.2, 0.8, 0.2, 0, 1.4, 0, 0.3);
    return g;
  };
  L.agentBridge = function (ctx) {
    var g = group(ctx), c = ctx.color;
    var plat = new THREE.Mesh(G.shared('geo', 'plat:5', function () { return new THREE.CylinderGeometry(5, 5, 0.3, 40); }), G.basic(c, { opacity: 0.12 }));
    plat.position.y = 0.15;
    g.add(plat);
    g.add(ring(5, 0.3, c));
    // probe = the agent (model + loop + tools), never the model alone
    var probe = new THREE.Mesh(G.shared('geo', 'oct:0.7', function () { return new THREE.OctahedronGeometry(0.7); }), G.basic(c, { opacity: 0.9 }));
    probe.position.y = 3;
    g.add(probe);
    g.add(ring(3.4, 2.2, c, 48));
    for (var i = 0; i < 4; i++) {
      var a = i / 4 * Math.PI * 2 + Math.PI / 4;
      var f = new THREE.LineSegments(G.edgesOf(box(1, 1, 1), 'box:1:1:1'), G.line(c, 0.95));
      f.position.set(Math.cos(a) * 4.4, 1.2, Math.sin(a) * 4.4);
      g.add(f);
    }
    return g;
  };
  // fallback for a visual with no renderer (should not happen: smoke test checks the registry)
  L.__generic = function (ctx) {
    var g = group(ctx);
    block(g, HZ.gfx.PALETTE.structure, 3, 3, 3, 0, 1.5, 0, 0.12);
    return g;
  };
  return L;
})();
