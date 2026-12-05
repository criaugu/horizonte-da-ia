/* Scenes not yet built in detail (Phase 2–3 of the proposal) use their landmark as the scene:
   the form already shows the stage's mechanism (see 50-landmarks.js), the route particles pass
   through it, and the HUD says the 3D is simplified while the full text is available.
   Each name is registered explicitly so scripts/smoke-test.js can check the registry. */
(function () {
  function generic(name) {
    var f = function (ctx) {
      return { landmark: HZ.landmarks[name](ctx), detail: null, focus: 9, frameWidth: 11 };
    };
    f.simplified = true; // the HUD reads this even when there is no WebGL
    return f;
  }
  HZ.registerVisual('dataNebula', generic('dataNebula'));
  HZ.registerVisual('semanticField', generic('semanticField'));
  HZ.registerVisual('transformerTower', generic('transformerTower'));
  HZ.registerVisual('trainingForge', generic('trainingForge'));
  HZ.registerVisual('alignmentChamber', generic('alignmentChamber'));
  HZ.registerVisual('safetyPerimeter', generic('safetyPerimeter'));
  HZ.registerVisual('agentBridge', generic('agentBridge'));
  // fallback only (not a VISUALS entry): used if experience.json ever names an unregistered visual
  HZ.visualFactories.__generic = generic('__generic');
})();
