/* Chapter "token-gate": a whole sentence approaches a gate, crosses it and comes out as numbered
   pieces that continue along the route. Interaction: edit the sentence and watch the split change.
   The split is made by HZ.toyTokenizer (a tiny fixed-merge BPE, labelled as illustrative).
   Local frame: the camera stands at +9 on z, eye height 1.7, looking at the region centre. */
HZ.registerVisual('tokenGate', function (ctx) {
  var G = HZ.gfx, P = G.PALETTE;
  var landmark = HZ.landmarks.tokenGate(ctx);
  var detail = new THREE.Group();
  detail.position.copy(ctx.center);

  var PORTAL_Z = 4.6, TOKENS_Z = 3.0, SENT_START = new THREE.Vector3(0, 1.95, 6.4), SENT_END = new THREE.Vector3(0, 1.9, PORTAL_Z + 0.15);
  var SENT_STATIC = new THREE.Vector3(0, 2.6, 6.1), GATE_CENTER = new THREE.Vector3(0, 1.6, PORTAL_Z - 0.1);

  // ---------- fixed structure: the gate ----------
  function post(w, h, x, y) {
    var geo = G.shared('geo', 'tg:' + w + ':' + h, function () { return new THREE.BoxGeometry(w, h, 0.28); });
    var m = new THREE.Mesh(geo, G.basic(P.representation, { opacity: 0.3 }));
    m.position.set(x, y, PORTAL_Z);
    var e = new THREE.LineSegments(G.edgesOf(geo, 'tg:' + w + ':' + h), G.line(P.representation, 1));
    e.position.copy(m.position);
    detail.add(m); detail.add(e);
  }
  post(0.18, 3.1, -2.3, 1.55); post(0.18, 3.1, 2.3, 1.55); post(4.78, 0.18, 0, 3.1);
  var membraneMat = new THREE.MeshBasicMaterial({ color: P.data, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  var membrane = new THREE.Mesh(new THREE.PlaneGeometry(4.42, 3.0), membraneMat);
  membrane.position.set(0, 1.55, PORTAL_Z);
  detail.add(membrane);
  var sign = null;
  function buildSign() {
    G.disposeSprite(sign);
    sign = G.textSprite([{ text: HZ.t('hzTokGateSign'), size: 34, color: P.representation }], { height: 0.26 });
    sign.position.set(0, 3.5, PORTAL_Z);
    detail.add(sign);
  }

  // ---------- moving information: the sentence and its pieces ----------
  var sentence = null, pieces = [], encoded = [];
  var anim = { t: 0, playing: false, staticSet: false };
  var emphasis = null;

  function currentText() { return HZ.labState.tokenGate.text(); }
  function rebuild() {
    G.disposeSprite(sentence);
    pieces.forEach(function (p) { G.disposeSprite(p.sprite); });
    pieces = [];
    var text = currentText();
    encoded = HZ.toyTokenizer.encode(text);
    if (text.trim()) {
      sentence = G.textSprite([{ text: text, size: 44, color: 0xffffff }], { height: 0.3, bg: P.data });
      detail.add(sentence);
    } else sentence = null;
    // pieces wrap into rows that fit the screen width at their distance
    var rowW = Math.min(4.3, ctx.viewWidthAt(9 - TOKENS_Z) * 0.82), gap = 0.1, h = 0.42;
    var sprites = encoded.map(function (tk) {
      var s = G.textSprite([
        { text: tk.text, size: 44, color: 0xffffff },
        { text: '#' + tk.id, size: 30, color: tk.kind === 'byte' ? P.evaluation : P.representation, weight: 500 }
      ], { height: h, bg: tk.kind === 'byte' ? P.evaluation : P.representation, dashed: tk.kind === 'byte' });
      detail.add(s);
      return s;
    });
    var rows = [[]], widths = [0];
    sprites.forEach(function (s) {
      var w = s.scale.x;
      var r = rows.length - 1;
      if (rows[r].length && widths[r] + gap + w > rowW) { rows.push([]); widths.push(0); r++; }
      widths[r] += (rows[r].length ? gap : 0) + w;
      rows[r].push(s);
    });
    rows.forEach(function (row, ri) {
      var x = -widths[ri] / 2;
      row.forEach(function (s) {
        var target = new THREE.Vector3(x + s.scale.x / 2, 1.95 - ri * (h + 0.14), TOKENS_Z);
        pieces.push({ sprite: s, target: target, base: s.scale.clone() });
        x += s.scale.x + gap;
      });
    });
    anim.t = 0; anim.staticSet = false;
    applyEmphasis();
    ctx.invalidate();
  }

  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var easeInOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var T_APPROACH = 1.8, STAGGER = 0.07, T_SPLIT = 0.8, T_HOLD = 4.5;
  function cycleLength() { return T_APPROACH + pieces.length * STAGGER + T_SPLIT + T_HOLD; }

  function setStatic() {
    if (sentence) { sentence.visible = true; sentence.position.copy(SENT_STATIC); sentence.material.opacity = 0.75; }
    pieces.forEach(function (p) { p.sprite.visible = true; p.sprite.position.copy(p.target); p.sprite.scale.copy(p.base); p.sprite.material.opacity = 1; });
    anim.staticSet = true;
    applyEmphasis();
  }
  function setAt(t) {
    anim.staticSet = false;
    if (sentence) {
      var k = HZ.clamp(t / T_APPROACH, 0, 1);
      sentence.visible = k < 1;
      sentence.material.opacity = 1;
      sentence.position.copy(SENT_START).lerp(SENT_END, easeInOut(k));
    }
    pieces.forEach(function (p, i) {
      var k = HZ.clamp((t - T_APPROACH - i * STAGGER) / T_SPLIT, 0, 1);
      p.sprite.visible = k > 0;
      var e = easeOut(k);
      p.sprite.position.copy(GATE_CENTER).lerp(p.target, e);
      var s = 0.25 + 0.75 * e;
      p.sprite.scale.set(p.base.x * s, p.base.y * s, 1);
      var fadeOut = t > cycleLength() - 0.6 ? HZ.clamp((cycleLength() - t) / 0.6, 0, 1) : 1;
      p.sprite.material.opacity = fadeOut;
    });
    applyEmphasis();
  }

  // stops: the gate (tokenisation) or the pieces (token) get an outline-level emphasis, not just colour
  function applyEmphasis() {
    membraneMat.opacity = emphasis === 'gate' ? 0.16 : 0.07;
    if (emphasis === 'pieces') pieces.forEach(function (p) { if (p.sprite.visible && anim.staticSet) p.sprite.scale.set(p.base.x * 1.12, p.base.y * 1.12, 1); });
  }

  // the sentence is owned by the DOM lab (HZ.labState), which also works without WebGL
  function replay() { anim.t = 0; anim.staticSet = false; ctx.invalidate(); }
  function onLab() { rebuild(); if (HZ.motionOn()) replay(); else setStatic(); }
  HZ.on('lab:tokenGate', onLab);

  buildSign();
  rebuild();
  setStatic();

  return {
    landmark: landmark,
    detail: detail,
    focus: 6, frameWidth: 6.6,
    enter: function () { rebuild(); if (HZ.motionOn()) setAt(0); else setStatic(); },
    exit: function () { },
    onStop: function (stopId) {
      emphasis = stopId === 'tokenizacao' ? 'gate' : stopId === 'token' ? 'pieces' : null;
      if (!HZ.motionOn()) setStatic(); else applyEmphasis();
    },
    onLang: function () { buildSign(); rebuild(); if (!HZ.motionOn()) setStatic(); },
    update: function (dt, time, motion) {
      if (!motion) { if (!anim.staticSet) { setStatic(); return true; } return false; }
      anim.t += dt;
      if (anim.t > cycleLength()) anim.t = 0;
      setAt(anim.t);
      return true;
    },
    dispose: function () {
      HZ.off('lab:tokenGate', onLab);
      G.disposeSprite(sentence); G.disposeSprite(sign);
      pieces.forEach(function (p) { G.disposeSprite(p.sprite); });
      pieces = [];
    }
  };
});
