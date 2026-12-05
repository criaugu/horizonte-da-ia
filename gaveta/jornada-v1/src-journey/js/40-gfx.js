/* Graphics foundation for the journey world: WebGL detection, the functional palette (proposal §6.3),
   a registry of shared geometries/materials/textures (reused, and disposed together when the visitor
   leaves for the atlas) and canvas text sprites. Every 3D label is also present in the DOM. */
HZ.gfx = (function () {
  var supported = null;
  function webglSupported() {
    if (supported !== null) return supported;
    try {
      if (!window.THREE || !window.WebGLRenderingContext) return (supported = false);
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
      supported = !!gl;
      if (gl && gl.getExtension('WEBGL_lose_context')) gl.getExtension('WEBGL_lose_context').loseContext();
    } catch (e) { supported = false; }
    return supported;
  }

  // Colour encodes function, never chapter (§6.3). Shapes and DOM labels always accompany it.
  var PALETTE = {
    data: 0x4cc9f0,           // dados: azul-ciano
    representation: 0xa78bfa, // representação e arquitetura: violeta
    learning: 0xf4b740,       // aprendizado e atualização: âmbar
    alignment: 0xe46fc0,      // alinhamento: magenta controlado
    inference: 0x3ddc97,      // inferência: verde-água
    evaluation: 0xff7b6b,     // avaliação e risco: coral
    agents: 0xf5e1a4,         // ação e agentes: branco-dourado
    structure: 0x8d97b5,      // fixed architecture lines, ground grid
    ground: 0x1a2235,
    fog: 0x060912
  };
  // which function each scene visual stands for (used by landmarks and the flow colour along the route)
  var VISUAL_FUNCTION = {
    dataNebula: 'data', tokenGate: 'data', semanticField: 'representation', transformerTower: 'representation',
    trainingForge: 'learning', alignmentChamber: 'alignment', inferenceLine: 'inference',
    safetyPerimeter: 'evaluation', agentBridge: 'agents'
  };

  // ---------- shared resources ----------
  var store = { geo: {}, mat: {}, tex: {} };
  function shared(kind, key, make) {
    if (!store[kind][key]) store[kind][key] = make();
    return store[kind][key];
  }
  function disposeShared() {
    ['geo', 'mat', 'tex'].forEach(function (k) {
      Object.keys(store[k]).forEach(function (key) { try { store[k][key].dispose(); } catch (e) { /* ignore */ } });
      store[k] = {};
    });
  }
  function basic(color, opts) {
    var o = opts || {};
    var key = 'basic:' + color + ':' + (o.opacity === undefined ? 1 : o.opacity) + ':' + (o.additive ? 1 : 0) + ':' + (o.side || 0) + ':' + (o.wire ? 1 : 0);
    return shared('mat', key, function () {
      return new THREE.MeshBasicMaterial({
        color: color, transparent: o.opacity !== undefined && o.opacity < 1, opacity: o.opacity === undefined ? 1 : o.opacity,
        blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !(o.opacity < 1),
        side: o.side || THREE.FrontSide, wireframe: !!o.wire
      });
    });
  }
  function line(color, opacity) {
    var key = 'line:' + color + ':' + (opacity === undefined ? 1 : opacity);
    return shared('mat', key, function () {
      return new THREE.LineBasicMaterial({ color: color, transparent: opacity !== undefined && opacity < 1, opacity: opacity === undefined ? 1 : opacity });
    });
  }
  // soft round dot for particles
  function dotTexture() {
    return shared('tex', 'dot', function () {
      var c = document.createElement('canvas');
      c.width = c.height = 64;
      var g = c.getContext('2d');
      var grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.35, 'rgba(255,255,255,0.7)');
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 64, 64);
      var t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
  }
  // box outline (edges) built once per size key
  function edgesOf(geometry, key) {
    return shared('geo', 'edges:' + key, function () { return new THREE.EdgesGeometry(geometry); });
  }

  // ---------- text sprites (canvas). Textures are per-sprite and disposed with the sprite. ----------
  var FONT_MONO = "'IBM Plex Mono', ui-monospace, 'Cascadia Mono', Consolas, monospace";
  function cssHex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }
  // lines: [{ text, size (px), color (int), weight }]; returns a Sprite whose height is `height` world units
  function textSprite(lines, opts) {
    var o = opts || {};
    var pad = o.pad === undefined ? 18 : o.pad;
    var c = document.createElement('canvas');
    var g = c.getContext('2d');
    var widths = lines.map(function (ln) {
      g.font = (ln.weight || 600) + ' ' + ln.size + 'px ' + FONT_MONO;
      return g.measureText(ln.text).width;
    });
    var w = Math.ceil(Math.max.apply(null, widths) + pad * 2);
    var h = Math.ceil(lines.reduce(function (a, ln) { return a + ln.size * 1.25; }, 0) + pad * 2);
    c.width = Math.max(8, w); c.height = Math.max(8, h);
    if (o.bg !== undefined) {
      g.fillStyle = o.bgCss || 'rgba(8,12,22,0.82)';
      roundRect(g, 1, 1, c.width - 2, c.height - 2, 12); g.fill();
      g.lineWidth = o.borderWidth || 3;
      g.strokeStyle = cssHex(o.bg);
      if (o.dashed) g.setLineDash([10, 7]);
      roundRect(g, 1.5, 1.5, c.width - 3, c.height - 3, 12); g.stroke();
      g.setLineDash([]);
    }
    var y = pad;
    lines.forEach(function (ln) {
      g.font = (ln.weight || 600) + ' ' + ln.size + 'px ' + FONT_MONO;
      g.fillStyle = cssHex(ln.color === undefined ? 0xe8e4d9 : ln.color);
      g.textBaseline = 'top';
      g.textAlign = 'center';
      g.fillText(ln.text, c.width / 2, y + ln.size * 0.1);
      y += ln.size * 1.25;
    });
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: o.fog !== false });
    var s = new THREE.Sprite(mat);
    var height = o.height || 0.4;
    s.scale.set(height * c.width / c.height, height, 1);
    s.userData.ownTexture = true;
    s.userData.aspect = c.width / c.height;
    return s;
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function disposeSprite(s) {
    if (!s) return;
    if (s.parent) s.parent.remove(s);
    if (s.material) { if (s.material.map) s.material.map.dispose(); s.material.dispose(); }
  }

  // dispose everything under an object that is not shared (shared resources go with disposeShared)
  function disposeTree(root) {
    var sharedGeo = Object.keys(store.geo).map(function (k) { return store.geo[k]; });
    var sharedMat = Object.keys(store.mat).map(function (k) { return store.mat[k]; });
    root.traverse(function (o) {
      if (o.geometry && sharedGeo.indexOf(o.geometry) === -1) o.geometry.dispose();
      var mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach(function (m) {
        if (sharedMat.indexOf(m) !== -1) return;
        if (m.map && o.userData && o.userData.ownTexture) m.map.dispose();
        m.dispose();
      });
    });
  }

  return {
    webglSupported: webglSupported, PALETTE: PALETTE, VISUAL_FUNCTION: VISUAL_FUNCTION,
    shared: shared, disposeShared: disposeShared, basic: basic, line: line, dotTexture: dotTexture, edgesOf: edgesOf,
    textSprite: textSprite, disposeSprite: disposeSprite, disposeTree: disposeTree, cssHex: cssHex
  };
})();

// ---------- visual registry: every scene.visual in data/experience.json needs one (scripts/lib.js VISUALS) ----------
HZ.visualFactories = {};
HZ.registerVisual = function (name, factory) { HZ.visualFactories[name] = factory; };
