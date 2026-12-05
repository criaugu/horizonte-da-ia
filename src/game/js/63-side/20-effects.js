/* Side-scrolling level: effects (bursts of sparks). */
(function (G) {
  // ---------- effects ----------
  var BURST = ['#f5e1a4', '#b9a4ff', '#4cc9f0', '#3ddc97', '#e46fc0', '#ffffff'];
  G.burst = function burst(tx, n, big) {
    if (!HZ.motionOn()) return;
    var t0 = G.now();
    for (var i = 0; i < n; i++) {
      var a = -Math.PI * Math.random(), v = (big ? 70 : 40) * (0.4 + Math.random());
      G.particles.push({ x: (tx + 0.5) * G.T, y: (G.GROUND - 0.6) * G.T, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (big ? 40 : 20), c: BURST[i % BURST.length], t0: t0, life: big ? 1300 : 800, size: big && i % 3 === 0 ? 2 : 1 });
    }
    G.invalidate();
  };


})(HZ.side || (HZ.side = {}));
