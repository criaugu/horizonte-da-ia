/* Chapter "inference-line": the context enters the model on the left, probability bars for the
   next piece appear on the right, one piece is drawn, travels back along the return arc and is
   appended to the context; the loop repeats. Interaction (DOM lab, HZ.labs.inferenceLine): a
   temperature control that visibly reshapes the distribution, and a button that runs one step.
   Scores are illustrative (data/ui/<lang>.json → hzDemoInference); softmax and sampling are real.
   Local frame: camera at +9 on z, eye height 1.7; the line stands on the plane z = 4. */
HZ.registerVisual('inferenceLine', function (ctx) {
  var G = HZ.gfx, P = G.PALETTE, S = HZ.labState.inference;
  var landmark = HZ.landmarks.inferenceLine(ctx);
  var detail = new THREE.Group();
  detail.position.copy(ctx.center);
  var Z = 4, CTX_END = -1.35, BAR_X0 = 1.25, BAR_DX = 0.72, BAR_BASE = 0.75, BAR_MAX = 2.0;
  var own = []; // non-shared resources to dispose

  // ---------- fixed structure ----------
  var modelGeo = new THREE.BoxGeometry(1.3, 1.5, 1.0); own.push(modelGeo);
  var model = new THREE.Mesh(modelGeo, G.basic(P.representation, { opacity: 0.18 }));
  model.position.set(0, 1.6, Z);
  detail.add(model);
  var modelEdges = new THREE.LineSegments(new THREE.EdgesGeometry(modelGeo), G.line(P.representation, 1));
  own.push(modelEdges.geometry);
  modelEdges.position.copy(model.position);
  detail.add(modelEdges);
  // conveyor under the line (fixed), and the fixed return path above it
  var rail = new THREE.Mesh(G.shared('geo', 'box:9:0.08:0.5', function () { return new THREE.BoxGeometry(9, 0.08, 0.5); }), G.basic(P.inference, { opacity: 0.25 }));
  rail.position.set(0, 0.45, Z);
  detail.add(rail);
  function returnCurve(fromX) {
    return new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(fromX, BAR_BASE + BAR_MAX + 0.45, Z),
      new THREE.Vector3((fromX + CTX_END) / 2, 4.3, Z),
      new THREE.Vector3(CTX_END - 0.3, 2.25, Z));
  }
  var arcGeo = new THREE.BufferGeometry().setFromPoints(returnCurve(BAR_X0 + 2 * BAR_DX).getPoints(48)); own.push(arcGeo);
  var arcMat = new THREE.LineBasicMaterial({ color: P.inference, transparent: true, opacity: 0.45 }); own.push(arcMat);
  detail.add(new THREE.Line(arcGeo, arcMat));

  var labels = [];
  function label(text, x, y, color, h) {
    var s = G.textSprite([{ text: text, size: 30, color: color || 0xcfd6e6, weight: 500 }], { height: h || 0.3 });
    s.position.set(x, y, Z);
    detail.add(s);
    labels.push(s);
    return s;
  }
  function buildLabels() {
    labels.forEach(G.disposeSprite); labels = [];
    label(HZ.t('hzInfModelLabel'), 0, 0.62, P.representation);
    label(HZ.t('hzInfContextLabel'), (CTX_END - 3.9) / 2 + 0.6, 2.75, P.data);
    label(HZ.t('hzInfOutputLabel'), BAR_X0 + 2 * BAR_DX, 3.3, P.inference);
  }

  // ---------- context tiles (moving information) ----------
  var tiles = [], cacheBoxes = [];
  function buildContext(highlightLast) {
    tiles.forEach(G.disposeSprite); tiles = [];
    cacheBoxes.forEach(function (b) { detail.remove(b); }); cacheBoxes = [];
    var words = S.words();
    var shown = words.slice(-6);
    var x = CTX_END;
    for (var i = shown.length - 1; i >= 0; i--) {
      var isNew = highlightLast && i === shown.length - 1 && S.history.length;
      var s = G.textSprite([{ text: shown[i], size: 40, color: 0xffffff }], { height: 0.36, bg: isNew ? P.inference : P.data });
      s.position.set(x - s.scale.x / 2, 1.85, Z);
      s.material.opacity = i < shown.length - 5 ? 0.5 : 1;
      x -= s.scale.x + 0.08;
      detail.add(s);
      tiles.push(s);
      // KV cache: one stored block per piece already processed (shown at the serving stop)
      var cb = new THREE.Mesh(G.shared('geo', 'box:0.3:0.3:0.3', function () { return new THREE.BoxGeometry(0.3, 0.3, 0.3); }), G.basic(P.learning, { opacity: 0.55 }));
      cb.position.set(s.position.x, 1.3, Z);
      cb.visible = stop === 'serving-kv-cache';
      detail.add(cb);
      cacheBoxes.push(cb);
    }
    if (cacheLabel) cacheLabel.visible = stop === 'serving-kv-cache';
  }
  var cacheLabel = null;

  // ---------- probability bars ----------
  var bars = [], barLabels = [], marker = null;
  var barGeo = G.shared('geo', 'box:1:1:1', function () { return new THREE.BoxGeometry(1, 1, 1); });
  function clearBars() {
    bars.forEach(function (b) { detail.remove(b.mesh); detail.remove(b.edges); b.mat.dispose(); });
    barLabels.forEach(G.disposeSprite);
    bars = []; barLabels = [];
    G.disposeSprite(marker); marker = null;
  }
  function buildBars() {
    clearBars();
    var cands = S.cands();
    if (!cands.length) return;
    var probs = S.probs(), pct = HZ.sampling.percents(probs);
    cands.forEach(function (c, i) {
      var mat = new THREE.MeshBasicMaterial({ color: P.inference, transparent: true, opacity: 0.85 });
      var mesh = new THREE.Mesh(barGeo, mat);
      var edges = new THREE.LineSegments(G.edgesOf(barGeo, 'box:1:1:1'), G.line(0xffffff, 0.6));
      var x = BAR_X0 + i * BAR_DX;
      mesh.position.set(x, BAR_BASE, Z);
      edges.position.copy(mesh.position);
      detail.add(mesh); detail.add(edges);
      bars.push({ mesh: mesh, edges: edges, mat: mat, x: x, h: 0.06 + probs[i] * BAR_MAX, cur: 0.06 + probs[i] * BAR_MAX });
      var name = G.textSprite([{ text: c.t, size: 32, color: 0xffffff }], { height: 0.26 });
      // alternate rows so long candidates never overlap their neighbours
      name.position.set(x, BAR_BASE - 0.22 - (i % 2) * 0.3, Z + 0.05);
      detail.add(name); barLabels.push(name);
      var pl = G.textSprite([{ text: pct[i] + '%', size: 30, color: P.inference, weight: 500 }], { height: 0.26 });
      pl.position.set(x, 0, Z + 0.05);
      pl.userData.bar = i;
      detail.add(pl); barLabels.push(pl);
    });
    layoutBars(1);
  }
  function layoutBars(k) {
    bars.forEach(function (b, i) {
      var h = Math.max(0.02, b.h * k);
      b.mesh.scale.set(0.42, h, 0.3); b.edges.scale.copy(b.mesh.scale);
      b.mesh.position.y = b.edges.position.y = BAR_BASE + h / 2;
      var pl = barLabels[i * 2 + 1];
      if (pl) pl.position.y = BAR_BASE + h + 0.18;
    });
  }
  function markChosen(i) {
    G.disposeSprite(marker); marker = null;
    if (i < 0 || !bars[i]) { bars.forEach(function (b) { b.mat.opacity = 0.85; }); return; }
    bars.forEach(function (b, j) { b.mat.opacity = j === i ? 1 : 0.3; });
    // the chosen bar is marked by a labelled pointer, not only by brightness
    marker = G.textSprite([{ text: '▼ ' + HZ.t('hzInfChosenShort'), size: 30, color: 0xffffff }], { height: 0.24, bg: P.inference });
    marker.position.set(bars[i].x, BAR_BASE + bars[i].h + 0.5, Z + 0.1);
    detail.add(marker);
  }

  // ---------- emphasis brackets for stops (outline = form, not colour only) ----------
  var brackets = {};
  function bracket(key, x0, x1, y0, y1) {
    var pts = [x0, y0, Z + 0.3, x1, y0, Z + 0.3, x1, y0, Z + 0.3, x1, y1, Z + 0.3, x1, y1, Z + 0.3, x0, y1, Z + 0.3, x0, y1, Z + 0.3, x0, y0, Z + 0.3];
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); own.push(g);
    var l = new THREE.LineSegments(g, G.line(0xffffff, 0.75));
    l.visible = false;
    detail.add(l);
    brackets[key] = l;
  }
  bracket('context', -4.1, CTX_END + 0.1, 1.05, 2.55);
  bracket('bars', BAR_X0 - 0.4, BAR_X0 + 4 * BAR_DX + 0.4, 0.3, BAR_BASE + BAR_MAX + 0.5);
  bracket('loop', CTX_END - 0.4, BAR_X0 + 4 * BAR_DX + 0.4, 2.5, 4.5);
  var stop = null;
  function applyStop() {
    brackets.context.visible = stop === 'prompt-contexto' || stop === 'serving-kv-cache';
    brackets.bars.visible = stop === 'softmax-amostragem';
    brackets.loop.visible = stop === 'geracao-passo-a-passo';
    arcMat.opacity = stop === 'geracao-passo-a-passo' ? 0.95 : 0.45;
    cacheBoxes.forEach(function (b) { b.visible = stop === 'serving-kv-cache'; });
    if (cacheLabel) cacheLabel.visible = stop === 'serving-kv-cache';
    ctx.invalidate();
  }
  function buildCacheLabel() {
    G.disposeSprite(cacheLabel);
    cacheLabel = G.textSprite([{ text: HZ.t('hzInfCacheLabel'), size: 28, color: P.learning, weight: 500 }], { height: 0.2 });
    cacheLabel.position.set(-4.4, 1.3, Z);
    cacheLabel.visible = stop === 'serving-kv-cache';
    detail.add(cacheLabel);
  }

  // ---------- one generation step: compute → distribution → choose → append ----------
  var pulseGeo = new THREE.BufferGeometry(); own.push(pulseGeo);
  var pulsePos = new Float32Array(24 * 3);
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
  var pulse = new THREE.Points(pulseGeo, new THREE.PointsMaterial({ color: P.data, size: 0.14, map: G.dotTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  own.push(pulse.material);
  pulse.visible = false;
  detail.add(pulse);
  var traveller = null, run = null; // run = { t, snapshot }

  function onLab(ev) {
    if (ev.type === 'generate') {
      if (!HZ.motionOn()) { finishRun(); buildContext(true); buildBars(); markChosen(-1); ctx.invalidate(); return; }
      // the bars on screen are the ones the pick was drawn from (S already advanced)
      run = { t: 0, pick: ev.pick, token: ev.token, x: bars[ev.pick] ? bars[ev.pick].x : BAR_X0 };
      pulse.visible = true;
    } else if (ev.type === 'temperature') {
      if (!run) { buildBars(); ctx.invalidate(); }
    } else if (ev.type === 'reset') {
      finishRun(); buildContext(false); buildBars(); markChosen(-1); ctx.invalidate();
    }
  }
  HZ.on('lab:inference', onLab);

  function finishRun() {
    run = null; pulse.visible = false;
    G.disposeSprite(traveller); traveller = null;
  }
  function stepRun(dt) {
    run.t += dt;
    var t = run.t;
    // A: context flows into the model
    if (t < 0.7) {
      for (var i = 0; i < 24; i++) {
        var k = ((t / 0.7) + i / 24) % 1;
        pulsePos[i * 3] = CTX_END + k * (0 - CTX_END - 0.65);
        pulsePos[i * 3 + 1] = 1.85 + Math.sin(i * 1.7) * 0.25 * (1 - k);
        pulsePos[i * 3 + 2] = Z;
      }
      pulseGeo.attributes.position.needsUpdate = true;
      layoutBars(1 - t / 0.7);
    } else if (t < 1.25) {
      pulse.visible = false;
      layoutBars((t - 0.7) / 0.55); // B: the distribution comes out
    } else if (t < 1.9) {
      layoutBars(1);
      if (!marker) markChosen(run.pick); // C: one piece is drawn
    } else if (t < 3.1) {
      if (!traveller) {
        traveller = G.textSprite([{ text: run.token, size: 40, color: 0xffffff }], { height: 0.36, bg: P.inference });
        detail.add(traveller);
      }
      var c = returnCurve(run.x).getPoint(HZ.clamp((t - 1.9) / 1.2, 0, 1)); // D: it returns to the input
      traveller.position.copy(c);
    } else {
      finishRun();
      buildContext(true); buildBars(); markChosen(-1);
    }
  }

  buildLabels(); buildCacheLabel(); buildContext(false); buildBars(); applyStop();

  return {
    landmark: landmark,
    detail: detail,
    focus: 5, frameWidth: 8.8,
    enter: function () { finishRun(); buildContext(S.history.length > 0); buildBars(); markChosen(-1); applyStop(); },
    exit: function () { finishRun(); },
    onStop: function (id) { stop = id; applyStop(); },
    onLang: function () { finishRun(); buildLabels(); buildCacheLabel(); buildContext(false); buildBars(); markChosen(-1); applyStop(); },
    update: function (dt, time, motion) {
      if (!run) return false;
      if (!motion) { finishRun(); buildContext(true); buildBars(); markChosen(-1); return true; }
      stepRun(dt);
      return true;
    },
    dispose: function () {
      HZ.off('lab:inference', onLab);
      finishRun(); clearBars();
      labels.forEach(G.disposeSprite); tiles.forEach(G.disposeSprite); G.disposeSprite(cacheLabel);
      own.forEach(function (r) { r.dispose(); });
    }
  };
});
