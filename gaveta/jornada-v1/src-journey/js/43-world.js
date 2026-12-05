/* The journey world: one WebGL renderer, one THREE.Scene, a camera that moves only between the
   poses declared in data/experience.json (scene.camera), and a scene manager that switches visual
   groups on and off instead of rebuilding them. Layout is data-driven: each scene region sits at
   its camera.lookAt (projected to the ground); the route that links the regions is the flow of
   data → tokens → … → actions, drawn as a fixed path with particles moving along it ("à frente =
   próxima etapa", proposal §5). Animation is time-based; with reduced motion or pause, nothing
   moves on its own and the camera cuts instead of travelling. Everything is disposed on dispose(). */
HZ.world = (function () {
  var W = { ready: false, building: false, failed: false };
  var renderer = null, scene = null, camera = null, root = null, sky = null;
  var container = null, labelLayer = null;
  var raf = 0, last = 0, time = 0, needsRender = true, running = false;
  var instances = {}, regions = [], activeId = null, activeStop = null;
  var curve = null, flow = null;
  var pose = null, tr = null;
  var quality = null, frameLog = [], lastDowngrade = 0;
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };

  // ---------- quality: adaptive particle budget and pixel ratio (§12, §14.5) ----------
  var QUALITY = [
    { name: 'low', particles: 420, ratio: 1 },
    { name: 'medium', particles: 1000, ratio: 1.5 },
    { name: 'high', particles: 1800, ratio: 2 }
  ];
  function initialQuality() {
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var small = Math.min(window.innerWidth, window.innerHeight) < 600;
    var cores = navigator.hardwareConcurrency || 4;
    var mem = navigator.deviceMemory || 4;
    if (cores <= 2 || mem <= 2 || (coarse && small)) return 0;
    if (coarse || cores <= 4) return 1;
    return 2;
  }
  function applyQuality(level) {
    quality = { level: level, preset: QUALITY[level] };
    if (renderer) renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.preset.ratio));
    if (flow) flow.geometry.setDrawRange(0, Math.min(flow.count, quality.preset.particles));
  }
  // downgrade when the frame time stays high while things animate
  function sampleFrame(ms) {
    frameLog.push(ms);
    if (frameLog.length < 90) return;
    var avg = frameLog.reduce(function (a, b) { return a + b; }, 0) / frameLog.length;
    frameLog = [];
    var now = performance.now();
    if (avg > 34 && quality.level > 0 && now - lastDowngrade > 4000) {
      lastDowngrade = now;
      applyQuality(quality.level - 1);
      if (window.console) console.info('[hz] quality lowered to ' + quality.preset.name + ' (avg frame ' + avg.toFixed(1) + ' ms)');
    }
  }

  // ---------- layout ----------
  function sceneCenter(sc) {
    var l = sc.camera.lookAt;
    return V(l[0], 0, l[2]);
  }
  function fnColor(visual) {
    return HZ.gfx.PALETTE[HZ.gfx.VISUAL_FUNCTION[visual] || 'structure'];
  }

  // ---------- environment ----------
  function buildSky() {
    var geo = new THREE.SphereGeometry(1500, 32, 24);
    var pos = geo.attributes.position, colors = [];
    var top = new THREE.Color(0x05070f), band = new THREE.Color(0x1b2440), below = new THREE.Color(0x03040a), c = new THREE.Color();
    for (var i = 0; i < pos.count; i++) {
      var y = pos.getY(i) / 1500; // -1..1
      if (y >= 0) c.copy(band).lerp(top, Math.min(1, Math.pow(y * 5, 0.7)));
      else c.copy(band).lerp(below, Math.min(1, -y * 14));
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    var mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
    sky = new THREE.Mesh(geo, mat);
    sky.renderOrder = -10;
    scene.add(sky);
  }
  // ground grid: a stable horizon and a sense of distance; fixed lines = structure, not flow
  function buildGround(minZ, maxZ) {
    var pts = [], step = 8, half = 200;
    for (var x = -half; x <= half; x += step) pts.push(x, 0, maxZ, x, 0, minZ);
    for (var z = maxZ; z >= minZ; z -= step) pts.push(-half, 0, z, half, 0, z);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    var grid = new THREE.LineSegments(g, HZ.gfx.line(HZ.gfx.PALETTE.ground, 0.9));
    root.add(grid);
  }
  // the route: fixed path (architecture) + moving particles (flow)
  function buildRoute() {
    if (!regions.length) return;
    var pts = [];
    var first = regions[0].center, lastC = regions[regions.length - 1].center;
    pts.push(V(first.x, 0.3, first.z + 50));
    regions.forEach(function (r) { pts.push(V(r.center.x, 0.3, r.center.z)); });
    pts.push(V(lastC.x, 0.3, lastC.z - 90));
    pts.push(V(lastC.x * 0.5, 0.3, lastC.z - 220));
    curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    var M = 1600;
    var lut = curve.getSpacedPoints(M);
    var cols = lut.map(function (p) { return colorAtZ(p.z); });
    // fixed route line
    var lg = new THREE.BufferGeometry().setFromPoints(lut);
    var lc = [];
    cols.forEach(function (c) { lc.push(c.r * 0.55, c.g * 0.55, c.b * 0.55); });
    lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
    var routeLine = new THREE.Line(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }));
    root.add(routeLine);
    // flow particles
    var n = QUALITY[2].particles;
    var positions = new Float32Array(n * 3), colors = new Float32Array(n * 3);
    var state = [];
    for (var i = 0; i < n; i++) {
      state.push({ u: Math.random(), sp: 0.006 + Math.random() * 0.006, ox: (Math.random() - 0.5) * 1.6, oy: Math.random() * 0.45 });
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    var mat = new THREE.PointsMaterial({
      size: 0.15, map: HZ.gfx.dotTexture(), vertexColors: true, transparent: true, opacity: 0.95,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    });
    var pts3 = new THREE.Points(geo, mat);
    pts3.frustumCulled = false;
    root.add(pts3);
    flow = { geometry: geo, points: pts3, state: state, lut: lut, cols: cols, M: M, count: n };
    updateFlow(0);
  }
  function colorAtZ(z) {
    var c = new THREE.Color();
    if (z >= regions[0].center.z) return c.setHex(regions[0].color);
    for (var i = 0; i < regions.length - 1; i++) {
      var a = regions[i], b = regions[i + 1];
      if (z <= a.center.z && z >= b.center.z) {
        var t = (a.center.z - z) / (a.center.z - b.center.z);
        var s = t < 0.35 ? 0 : t > 0.65 ? 1 : (t - 0.35) / 0.3;
        return c.setHex(a.color).lerp(new THREE.Color(b.color), s);
      }
    }
    return c.setHex(regions[regions.length - 1].color);
  }
  function updateFlow(dt) {
    if (!flow) return;
    var p = flow.geometry.attributes.position.array, col = flow.geometry.attributes.color.array;
    var n = Math.min(flow.count, quality.preset.particles), M = flow.M;
    for (var i = 0; i < n; i++) {
      var s = flow.state[i];
      s.u = (s.u + s.sp * dt) % 1;
      var k = Math.floor(s.u * M);
      var q = flow.lut[k], c = flow.cols[k];
      p[i * 3] = q.x + s.ox; p[i * 3 + 1] = q.y + s.oy; p[i * 3 + 2] = q.z;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    flow.geometry.attributes.position.needsUpdate = true;
    flow.geometry.attributes.color.needsUpdate = true;
  }

  // ---------- camera poses ----------
  // panels (guide on the left, card on the right) cover part of the canvas: the camera's principal
  // point is moved to the centre of the free area (setViewOffset) and framing uses the free width
  var insets = { left: 0, right: 0 };
  function screenW() { return (container && container.clientWidth) || window.innerWidth; }
  function screenH() { return (container && container.clientHeight) || window.innerHeight; }
  function freeAspect() { return Math.max(0.3, (screenW() - insets.left - insets.right) / Math.max(1, screenH())); }
  function vfov() { return freeAspect() < 0.9 ? 68 : 55; }
  function applyProjection() {
    var w = screenW(), h = screenH(), s = Math.round((insets.left - insets.right) / 2);
    camera.fov = vfov();
    if (Math.abs(s) < 2) { camera.aspect = w / Math.max(1, h); camera.clearViewOffset(); }
    else {
      var full = w + 2 * Math.abs(s);
      camera.aspect = full / Math.max(1, h);
      camera.setViewOffset(full, h, s > 0 ? 0 : 2 * Math.abs(s), 0, w, h);
    }
    camera.updateProjectionMatrix();
  }
  function scenePose(sc) {
    var c = sc.camera;
    var pos = V(c.position[0], c.position[1], c.position[2]);
    var target = V(c.lookAt[0], c.lookAt[1], c.lookAt[2]);
    var inst = instances[sc.id];
    // narrow (portrait) screens: step back along the view line until the scene's content fits
    if (inst && !inst.vantage && camera) {
      var focus = inst.focus || 6, width = inst.frameWidth || 7;
      var hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(vfov()) / 2) * freeAspect());
      var needed = (width / 2) / Math.tan(hfov / 2);
      if (needed > focus) {
        var dir = pos.clone().sub(target); dir.y = 0; dir.normalize();
        pos.addScaledVector(dir, needed - focus);
        pos.y += Math.min(1.2, (needed - focus) * 0.08);
      }
    }
    return { pos: pos, target: target };
  }
  var curTarget = null; // where the camera is looking right now (also mid-travel)
  function applyPose(p) {
    if (!curTarget) curTarget = V(0, 0, 0);
    curTarget.copy(p.target);
    camera.position.copy(p.pos);
    camera.up.set(0, 1, 0); // never roll: the horizon stays level
    camera.lookAt(p.target);
    // see far from the overlook, keep the air denser at eye level
    var h = HZ.clamp((p.pos.y - 1.7) / 18, 0, 1);
    scene.fog.near = 6 + h * 74;
    scene.fog.far = 115 + h * 1150;
    sky.position.copy(camera.position);
  }
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function stepTransition(now) {
    var k = HZ.clamp((now - tr.t0) / tr.dur, 0, 1), e = ease(k);
    var p = {
      pos: tr.from.pos.clone().lerp(tr.to.pos, e),
      target: tr.from.target.clone().lerp(tr.to.target, e)
    };
    p.pos.y += Math.sin(Math.PI * e) * tr.lift; // hop over the structures between regions
    applyPose(p);
    if (k >= 1) { var done = tr.done; pose = tr.to; tr = null; if (done) done(); }
  }

  // ---------- scene switching ----------
  function setVisible(id, on) {
    var inst = instances[id];
    if (!inst) return;
    if (inst.detail) inst.detail.visible = on;
    if (inst.landmark) inst.landmark.visible = inst.detail ? !on : true;
  }
  function go(sceneId, opts) {
    var sc = HZ.scene(sceneId);
    if (!sc || !W.ready) return;
    var o = opts || {};
    var prev = activeId;
    var target = scenePose(sc);
    if (prev === sceneId && !o.force) { return; }
    // a travel interrupted by a new destination: retire the scene it was leaving right away
    if (tr && tr.leaving && tr.leaving !== sceneId) {
      setVisible(tr.leaving, false);
      try { if (instances[tr.leaving] && instances[tr.leaving].exit) instances[tr.leaving].exit(); } catch (e) { HZ.reportError(e); }
    }
    activeId = sceneId;
    activeStop = null;
    var nextInst = instances[sceneId];
    setVisible(sceneId, true);
    try { if (nextInst && nextInst.enter) nextInst.enter(); } catch (e) { HZ.reportError(e); }
    var finishPrev = function () {
      if (prev && prev !== activeId) {
        setVisible(prev, false);
        try { if (instances[prev] && instances[prev].exit) instances[prev].exit(); } catch (e) { HZ.reportError(e); }
      }
      needsRender = true;
    };
    var dist = pose ? pose.pos.distanceTo(target.pos) : Infinity;
    if (!pose || o.instant || !HZ.motionOn() || dist > 260) {
      // cut: no travel. The app shows a short fade (none while paused) to keep the change legible.
      tr = null;
      pose = target;
      applyPose(target);
      finishPrev();
      HZ.emit('world:arrived', sceneId);
      return;
    }
    var dur = HZ.clamp(1.1 + dist / 45, 1.2, 3.4) * 1000;
    tr = {
      from: { pos: camera.position.clone(), target: curTarget.clone() },
      to: target, t0: performance.now(), dur: dur, leaving: prev,
      lift: dist > 20 ? Math.min(9, dist * 0.12) : 0,
      done: function () { finishPrev(); HZ.emit('world:arrived', sceneId); }
    };
  }
  function setStop(stopId) {
    activeStop = stopId || null;
    var inst = instances[activeId];
    try { if (inst && inst.onStop) inst.onStop(activeStop); } catch (e) { HZ.reportError(e); }
    needsRender = true;
  }

  // ---------- loop ----------
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    var motion = HZ.motionOn();
    var busy = false;
    if (tr) { stepTransition(now); busy = true; }
    if (motion) { time += dt; updateFlow(dt); busy = true; }
    Object.keys(instances).forEach(function (id) {
      var inst = instances[id];
      if (!inst.update || (id !== activeId && !inst.always)) return;
      try { if (inst.update(dt, time, motion)) busy = true; } catch (e) { HZ.reportError(e); }
    });
    if (busy || needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
      HZ.emit('world:rendered');
      // frame-to-frame time while animating drives the adaptive quality
      if (busy && dt > 0) sampleFrame(dt * 1000);
    }
  }
  function start() {
    if (running || !W.ready) return;
    running = true; last = 0; needsRender = true;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function resize() {
    if (!renderer || !container) return;
    renderer.setSize(screenW(), screenH(), false);
    applyProjection();
    if (activeId && !tr) { pose = scenePose(HZ.scene(activeId)); applyPose(pose); }
    needsRender = true;
  }
  function setInsets(left, right) {
    left = Math.max(0, Math.round(left || 0)); right = Math.max(0, Math.round(right || 0));
    if (left === insets.left && right === insets.right) return;
    insets = { left: left, right: right };
    if (!renderer) return;
    applyProjection();
    if (!activeId) { needsRender = true; return; }
    var target = scenePose(HZ.scene(activeId));
    if (tr) { tr.to = target; return; }
    if (HZ.motionOn() && pose) {
      // a short re-framing glide, no lift: the visitor stays in place
      tr = { from: { pos: camera.position.clone(), target: curTarget.clone() }, to: target, t0: performance.now(), dur: 450, lift: 0, leaving: null,
        done: function () { needsRender = true; } };
    } else { pose = target; applyPose(target); needsRender = true; }
  }

  function project(v) {
    var p = v.clone().project(camera);
    var w = container.clientWidth, h = container.clientHeight;
    var behind = p.z > 1;
    return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, visible: !behind && p.x > -1.1 && p.x < 1.1 && p.y > -1.1 && p.y < 1.1 };
  }
  function viewWidthAt(dist) {
    return 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * freeAspect();
  }

  // ---------- build (chunked, with real progress) ----------
  function build(containerEl, labelsEl, onProgress, onDone) {
    if (W.ready || W.building) { if (W.ready && onDone) onDone(true); return; }
    W.building = true; W.failed = false;
    container = containerEl; labelLayer = labelsEl;
    var scenes = HZ.data.scenes;
    var steps = [];
    steps.push(function () {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(HZ.gfx.PALETTE.fog, 1);
      applyQuality(initialQuality());
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.className = 'hz-canvas';
      renderer.domElement.addEventListener('webglcontextlost', function (e) {
        e.preventDefault(); stop(); W.ready = false; W.failed = true; HZ.emit('world:lost');
      });
      container.insertBefore(renderer.domElement, container.firstChild);
      scene = new THREE.Scene();
      scene.fog = new THREE.Fog(HZ.gfx.PALETTE.fog, 20, 360);
      camera = new THREE.PerspectiveCamera(55, 1, 0.1, 3000);
      root = new THREE.Group();
      scene.add(root);
      regions = [];
      scenes.forEach(function (sc) {
        var f = HZ.visualFactories[sc.visual];
        if (f && f.vantage) return;
        regions.push({ scene: sc, center: sceneCenter(sc), color: fnColor(sc.visual), fn: HZ.gfx.VISUAL_FUNCTION[sc.visual] });
      });
    });
    steps.push(buildSky);
    steps.push(function () {
      var zs = regions.map(function (r) { return r.center.z; }).concat([60]);
      buildGround(Math.min.apply(null, zs) - 320, Math.max.apply(null, zs) + 40);
    });
    steps.push(buildRoute);
    scenes.forEach(function (sc) {
      steps.push(function () {
        var factory = HZ.visualFactories[sc.visual] || HZ.visualFactories.__generic;
        if (!HZ.visualFactories[sc.visual]) HZ.reportError(new Error('no renderer registered for visual "' + sc.visual + '" — using the generic one'));
        var region = regions.filter(function (r) { return r.scene === sc; })[0] || null;
        var ctx = {
          scene: sc, region: region, center: region ? region.center : null,
          color: fnColor(sc.visual), regions: regions, curve: curve, root: root,
          labelLayer: labelLayer, camera: camera,
          invalidate: function () { needsRender = true; },
          project: project, viewWidthAt: viewWidthAt
        };
        var inst = factory(ctx) || {};
        instances[sc.id] = inst;
        if (inst.landmark) root.add(inst.landmark);
        if (inst.detail) { inst.detail.visible = false; root.add(inst.detail); }
      });
    });
    steps.push(function () { resize(); });
    var i = 0;
    (function next() {
      if (!W.building) return; // disposed meanwhile
      try {
        steps[i]();
      } catch (e) {
        HZ.reportError(e);
        W.building = false; W.failed = true;
        dispose();
        if (onDone) onDone(false);
        return;
      }
      i++;
      if (onProgress) onProgress(i / steps.length);
      if (i < steps.length) setTimeout(next, 0);
      else {
        W.building = false; W.ready = true;
        start();
        if (onDone) onDone(true);
      }
    })();
  }

  function dispose() {
    stop();
    W.building = false;
    Object.keys(instances).forEach(function (id) {
      try { if (instances[id].dispose) instances[id].dispose(); } catch (e) { HZ.reportError(e); }
    });
    if (scene) HZ.gfx.disposeTree(scene);
    HZ.gfx.disposeShared();
    if (renderer) {
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch (e) { /* ignore */ }
      if (renderer.domElement && renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
    if (labelLayer) labelLayer.innerHTML = '';
    renderer = scene = camera = root = sky = null;
    instances = {}; regions = []; curve = null; flow = null;
    activeId = null; activeStop = null; pose = null; tr = null; curTarget = null;
    W.ready = false;
  }

  function each(fn) { Object.keys(instances).forEach(function (id) { try { fn(instances[id], id); } catch (e) { HZ.reportError(e); } }); needsRender = true; }

  W.build = build;
  W.dispose = dispose;
  W.go = go;
  W.setStop = setStop;
  W.resize = resize;
  W.setInsets = setInsets;
  W.start = start;
  W.stop = stop;
  W.invalidate = function () { needsRender = true; };
  W.instance = function (id) { return instances[id] || null; };
  W.activeScene = function () { return activeId; };
  W.each = each;
  // jump to the end of a camera travel (pause pressed mid-flight, or reduced motion switched on)
  W.finishTransition = function () {
    if (!tr) return;
    var to = tr.to, done = tr.done; tr = null; pose = to; applyPose(to); if (done) done();
  };
  W.quality = function () { return quality && quality.preset.name; };
  W.info = function () {
    return { ready: W.ready, scene: activeId, stop: activeStop, quality: quality && quality.preset.name, calls: renderer ? renderer.info.render.calls : 0, geometries: renderer ? renderer.info.memory.geometries : 0, textures: renderer ? renderer.info.memory.textures : 0 };
  };
  return W;
})();
