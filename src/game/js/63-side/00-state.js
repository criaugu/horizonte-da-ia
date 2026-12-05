/* Side-scrolling level: a world seen from the side, walked from left to right towards the horizon.
   The level is built from the order of the elements in data/worlds/<id>.json:
     - an element of your trail is a STATION on the path, followed by a GATE that only rises once
       the station is done, so steps cannot be skipped: the order is the geography;
     - an element outside your trail is a DOOR beside the path (a deep dive you may enter or pass by);
     - a world starts at a portal back to the village and ends at a portal out, past the last gate;
     - the village is a level too: the sign, then the ten portals in world order, each followed by a gate
       that rises once its world is done (a portal still being built keeps its gate down: the road ends there),
       and, past the last gate, the horizon (the ending).
   Same interface as the map engine (61-engine.js), so the game controller drives both the same way.
   Layers (sky, horizon, hills) scroll at different speeds; everything moving stops with reduced motion.
   16-bit look (auditoria/horizonte/brief-2d.md): with the "flatArt" preference on (the default), every world
   are painted on a small canvas (32 art pixels per block) by HZ.snes, over a 16-bit scenery (sky in bands,
   shaded clouds, mountains and hills, ground tiles), and enlarged without smoothing. Off, the simple pixel art.

   The engine is split into the files of this folder (63-side/), which share one namespace, HZ.side: only what more than one file uses lives there. The interface is assembled in 90-api.js. */
(function (G) {
  G.T = HZ.pixel.T;
  G.P = HZ.pixel;
  G.ROWS = 12;
  G.GROUND = 9;
  G.STEP_MS = 150;
  G.WIPE_MS = 520;
  G.cv = null;
  G.g = null;
  G.world = null;
  G.items = [];
  G.length = 0;
  G.player = { x: 3, fromX: 3, t: 1, dir: 'right', step: 0 };
  G.scale = 3;
  G.camX = 0;
  G.offY = 0;
  G.held = null;
  G.dirty = true;
  G.raf = 0;
  G.last = 0;
  G.near = null;
  G.lastStep = 0;
  G.character = 0;
  G.pieces = 0;
  G.route = { order: {}, done: {}, locked: {}, current: null };
  G.isStation = function () { return true; };
  G.particles = [];
  G.wipeStart = 0;
  G.gateOpened = {};
  G.states = {};
  G.labels = {};

  G.now = function now() { return (window.performance && performance.now()) || Date.now(); };
  G.flatOn = function flatOn() { return !!(HZ.prefs.flatArt && HZ.snes && G.world); };
  G.art = function art() { return G.flatOn() ? HZ.snes : G.P; };
  // every drawing is pixel art: always crisp, on whole pixels
  G.put = function put(img, x, y, w, h) { G.g.imageSmoothingEnabled = false; G.g.drawImage(img, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // a filled pixel ellipse (no smoothing): shadows, glows, trail dots and sparks of the 16-bit scene
  G.blob = function blob(cx, cy, rx, ry) {
    for (var yy = -Math.ceil(ry); yy < Math.ceil(ry); yy++) {
      var k = (yy + 0.5) / ry, half = rx * Math.sqrt(Math.max(0, 1 - k * k));
      if (half >= 0.5) G.g.fillRect(Math.round(cx - half), Math.round(cy) + yy, Math.round(cx + half) - Math.round(cx - half), 1);
    }
  };
  G.mount = function mount(canvasEl) { G.cv = canvasEl; G.g = G.cv.getContext('2d'); window.addEventListener('resize', function () { if (G.world) G.resize(); }); };


})(HZ.side || (HZ.side = {}));
