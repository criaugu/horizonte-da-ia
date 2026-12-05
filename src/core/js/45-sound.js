/* Sound (proposal §11). Optional, OFF by default, and never the only carrier of information: every
   cue mirrors something already on screen and in text (WCAG 1.1.1 / 1.3.3), so nobody needs to hear
   it. Synthesised with the Web Audio API — no audio files, the build stays offline and small.
   Two buses the visitor controls separately: AMBIENT (one bed per scene, its texture chosen by the
   mechanism the scene shows) and EFFECTS (navigation and lab cues). Nothing is created until the
   visitor turns sound on, which is a user gesture, so autoplay rules and WCAG 1.4.2 are met.
   HZ.soundDesign is pure data (tested in Node by scripts/smoke-test.js); HZ.sound is the engine and
   touches no browser API before enable(). */
HZ.soundDesign = (function () {
  // equal-tempered pitch: semitones relative to A3 = 220 Hz
  function hz(semi) { return 220 * Math.pow(2, semi / 12); }
  // pentatonic degrees sound consonant in any combination (token clicks, probability chords)
  var PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  // one bed per scene visual. texture = the mechanism heard (proposal §11):
  // data → broad diffuse texture; tokenization → discrete cuts; attention → brief directional tones;
  // training → pulses that go and come back; inference → a unit cadence; safety → dry signals;
  // agents → action and return. room = reverb length in seconds; wet = reverb level; rate = events/s.
  var PROFILES = {
    overlook:         { root: -12, room: 4.5, wet: 0.45, texture: 'wind',    rate: 0 },
    dataNebula:       { root: -10, room: 3.5, wet: 0.40, texture: 'nebula',  rate: 0 },
    tokenGate:        { root: -7,  room: 1.8, wet: 0.22, texture: 'cuts',    rate: 0.55 },
    semanticField:    { root: -5,  room: 4.0, wet: 0.55, texture: 'sparkle', rate: 1.1 },
    transformerTower: { root: -9,  room: 5.0, wet: 0.50, texture: 'beams',   rate: 0.9 },
    trainingForge:    { root: -14, room: 2.5, wet: 0.30, texture: 'pulses',  rate: 0.38 },
    alignmentChamber: { root: -8,  room: 3.5, wet: 0.50, texture: 'pad',     rate: 0 },
    inferenceLine:    { root: -3,  room: 1.8, wet: 0.22, texture: 'cadence', rate: 1.25 },
    safetyPerimeter:  { root: -11, room: 0.6, wet: 0.04, texture: 'dry',     rate: 0.45 },
    agentBridge:      { root: -6,  room: 2.5, wet: 0.30, texture: 'confirm', rate: 0.28 },
    horizonReframed:  { root: -12, room: 4.5, wet: 0.45, texture: 'wind',    rate: 0 }
  };
  var TEXTURES = ['wind', 'nebula', 'cuts', 'sparkle', 'beams', 'pulses', 'pad', 'cadence', 'dry', 'confirm'];
  // interface cues: notes in semitones above the scene root, pan -1 (left) .. 1 (right), seconds.
  // forward rises and leans right (ahead), back falls and leans left (behind) — the same spatial
  // grammar as the scenes (proposal §5). The card opens on the right, where it appears on screen.
  var CUES = {
    forward:   { notes: [0, 7],         gap: 0.07,  dur: 0.18, wave: 'sine',     gain: 0.5,  pan: 0.35,  sweep: 'up' },
    back:      { notes: [7, 0],         gap: 0.07,  dur: 0.18, wave: 'sine',     gain: 0.5,  pan: -0.35, sweep: 'down' },
    arrive:    { notes: [12, 19],       gap: 0.06,  dur: 0.9,  wave: 'sine',     gain: 0.32, pan: 0 },
    boundary:  { notes: [-12],          gap: 0,     dur: 0.25, wave: 'triangle', gain: 0.45, pan: 0 },
    cardOpen:  { notes: [12, 16, 19],   gap: 0.045, dur: 0.14, wave: 'sine',     gain: 0.34, pan: 0.5 },
    cardClose: { notes: [19, 12],       gap: 0.045, dur: 0.12, wave: 'sine',     gain: 0.3,  pan: 0.5 },
    mapOpen:   { notes: [5, 12],        gap: 0.06,  dur: 0.16, wave: 'triangle', gain: 0.3,  pan: 0,     sweep: 'up' },
    mapClose:  { notes: [12, 5],        gap: 0.06,  dur: 0.14, wave: 'triangle', gain: 0.28, pan: 0 },
    toggleOn:  { notes: [14],           gap: 0,     dur: 0.07, wave: 'square',   gain: 0.1,  pan: 0 },
    toggleOff: { notes: [9],            gap: 0,     dur: 0.07, wave: 'square',   gain: 0.1,  pan: 0 },
    reset:     { notes: [12, 7, 0],     gap: 0.05,  dur: 0.1,  wave: 'triangle', gain: 0.3,  pan: 0 },
    done:      { notes: [0, 4, 7, 12],  gap: 0.07,  dur: 0.6,  wave: 'sine',     gain: 0.3,  pan: 0 },
    // game: soft footsteps (never swallow other cues), a step unlocked, a piece of your architecture won,
    // a new term in the backpack (a short bright "plink", leaning left where the backpack button is; it
    // mirrors the counter bump and the live-region message, and is never throttled by the cue before it)
    step:      { notes: [-5],           gap: 0,     dur: 0.045, wave: 'triangle', gain: 0.07, pan: 0,     quiet: true },
    unlock:    { notes: [12, 16, 19, 24], gap: 0.06, dur: 0.22, wave: 'sine',     gain: 0.3,  pan: 0 },
    piece:     { notes: [0, 4, 7, 12, 16, 19, 24], gap: 0.08, dur: 0.7, wave: 'triangle', gain: 0.3, pan: 0 },
    bag:       { notes: [19, 24, 31],   gap: 0.045, dur: 0.1,  wave: 'triangle', gain: 0.36, pan: -0.55, priority: true }
  };
  // probability chord: louder note = more likely candidate. Low temperature → one clear note;
  // high temperature → a cluster. The sound repeats the bars on screen, it adds nothing new.
  function chord(probs) {
    return probs.map(function (p, i) { return { semi: 12 + PENTA[i % PENTA.length], gain: 0.05 + 0.4 * p }; });
  }
  // token clicks: pitch from the token id, byte fallbacks sound rougher
  function tokenNotes(tokens, max) {
    return tokens.slice(0, max || 24).map(function (t) {
      return { semi: 24 + PENTA[Math.abs(t.id || 0) % PENTA.length], wave: t.kind === 'byte' ? 'square' : 'triangle' };
    });
  }
  return { hz: hz, PENTA: PENTA, PROFILES: PROFILES, TEXTURES: TEXTURES, CUES: CUES, chord: chord, tokenNotes: tokenNotes };
})();

HZ.sound = (function () {
  var D = HZ.soundDesign;
  var ctx = null, master, ambBus, fxBus, verb, verbGain, noiseBuf = null;
  var bed = null, visual = null, room = null, lastCue = 0, lastLab = 0;

  function AC() { return (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) || null; }
  function supported() { return !!AC(); }
  function running() { return !!ctx && ctx.state === 'running' && HZ.prefs.sound; }
  function rootSemi() { return (D.PROFILES[visual] || D.PROFILES.overlook).root; }

  // smooth parameter change (no clicks)
  function ramp(param, value, secs) {
    var t = ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(Math.max(param.value, 0.0001), t);
    param.linearRampToValueAtTime(Math.max(value, 0.0001), t + Math.max(secs, 0.01));
  }
  function makeNoise(secs) {
    var len = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0;
    // softened white noise (one-pole low-pass): airy rather than hissy
    for (var i = 0; i < len; i++) { last = 0.97 * last + 0.03 * (Math.random() * 2 - 1) * 6; d[i] = last; }
    return buf;
  }
  function makeImpulse(secs) {
    var len = Math.max(1, Math.floor(ctx.sampleRate * secs)), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }
  function setRoom(secs, wet) {
    if (room === null || Math.abs(room - secs) > 0.4) { verb.buffer = makeImpulse(secs); room = secs; }
    ramp(verbGain.gain, wet, 1.2);
  }
  function panTo(node, pan, bus) {
    if (ctx.createStereoPanner) {
      var p = ctx.createStereoPanner();
      p.pan.value = HZ.clamp(pan || 0, -1, 1);
      node.connect(p); p.connect(bus);
    } else node.connect(bus);
  }
  function tone(semi, start, dur, opt) {
    var o = ctx.createOscillator(), g = ctx.createGain(), peak = Math.max(opt.gain || 0.3, 0.001);
    o.type = opt.wave || 'sine';
    o.frequency.setValueAtTime(D.hz(semi), start);
    if (opt.glide) o.frequency.exponentialRampToValueAtTime(D.hz(semi + opt.glide), start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + (opt.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g);
    panTo(g, opt.pan, opt.bus || fxBus);
    o.start(start);
    o.stop(start + dur + 0.05);
  }
  function noise(start, dur, opt) {
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; src.loop = true;
    f.type = opt.type || 'bandpass'; f.Q.value = opt.q || 1;
    f.frequency.setValueAtTime(opt.from || 800, start);
    if (opt.to) f.frequency.exponentialRampToValueAtTime(opt.to, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(Math.max(opt.gain || 0.05, 0.001), start + Math.min(0.05, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f); f.connect(g);
    panTo(g, opt.pan, opt.bus || fxBus);
    src.start(start, Math.random() * 1.5);
    src.stop(start + dur + 0.05);
  }

  // ---------- ambient bed ----------
  function startBed(vis) {
    var prof = D.PROFILES[vis] || D.PROFILES.overlook, t = ctx.currentTime;
    var b = { gain: ctx.createGain(), nodes: [], timer: 0, prof: prof, stopped: false };
    b.gain.gain.value = 0.0001;
    b.gain.connect(ambBus);
    // drone: root and fifth, slightly detuned, through a slowly breathing low-pass
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 380; lp.Q.value = 0.6; lp.connect(b.gain);
    [[0, 'sine', 0.09, -4], [7, 'triangle', 0.04, 5], [-12, 'sine', 0.06, 0]].forEach(function (v) {
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = v[1]; o.frequency.value = D.hz(prof.root + v[0]); o.detune.value = v[3];
      og.gain.value = v[2]; o.connect(og); og.connect(lp); o.start(t); b.nodes.push(o);
    });
    var lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
    lfo.frequency.value = 0.045; lfoGain.gain.value = 140;
    lfo.connect(lfoGain); lfoGain.connect(lp.frequency); lfo.start(t); b.nodes.push(lfo);
    // continuous textures
    if (prof.texture === 'wind' || prof.texture === 'nebula') {
      var src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(), l2 = ctx.createOscillator(), l2g = ctx.createGain();
      src.buffer = noiseBuf; src.loop = true;
      bp.type = 'bandpass'; bp.Q.value = prof.texture === 'wind' ? 0.6 : 1.4; bp.frequency.value = prof.texture === 'wind' ? 500 : 900;
      ng.gain.value = prof.texture === 'wind' ? 0.05 : 0.07;
      l2.frequency.value = prof.texture === 'wind' ? 0.07 : 0.13; l2g.gain.value = prof.texture === 'wind' ? 250 : 500;
      l2.connect(l2g); l2g.connect(bp.frequency);
      src.connect(bp); bp.connect(ng); ng.connect(b.gain);
      src.start(t); l2.start(t); b.nodes.push(src, l2);
    }
    if (prof.texture === 'pad') {
      [12, 16, 19].forEach(function (s, i) {
        var o = ctx.createOscillator(), og = ctx.createGain(), trem = ctx.createOscillator(), tg = ctx.createGain();
        o.type = 'sine'; o.frequency.value = D.hz(prof.root + s); o.detune.value = (i - 1) * 6;
        og.gain.value = 0.025; trem.frequency.value = 0.11 + i * 0.03; tg.gain.value = 0.015;
        trem.connect(tg); tg.connect(og.gain); o.connect(og); og.connect(b.gain);
        o.start(t); trem.start(t); b.nodes.push(o, trem);
      });
    }
    ramp(b.gain.gain, 1, 1.8);
    setRoom(prof.room, prof.wet);
    if (prof.rate) scheduleTexture(b);
    return b;
  }
  function stopBed(b, fade) {
    if (!b) return;
    b.stopped = true;
    clearTimeout(b.timer);
    ramp(b.gain.gain, 0.0001, fade);
    setTimeout(function () {
      b.nodes.forEach(function (n) { try { n.stop(); } catch (e) { /* already stopped */ } });
      try { b.gain.disconnect(); } catch (e) { /* ignore */ }
    }, fade * 1000 + 300);
  }
  function scheduleTexture(b) {
    if (b.stopped) return;
    // motion paused → the scene's events pause too (the drone stays, quiet)
    if (running() && !HZ.prefs.paused) { try { textureEvent(b.prof); } catch (e) { HZ.reportError(e); } }
    var base = 1000 / b.prof.rate;
    var jitter = b.prof.texture === 'cadence' ? 0 : base * 0.7 * (Math.random() - 0.35);
    b.timer = setTimeout(function () { scheduleTexture(b); }, Math.max(120, base + jitter));
  }
  function textureEvent(prof) {
    var t = ctx.currentTime + 0.02, r = prof.root, P = D.PENTA, rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    switch (prof.texture) {
      case 'cuts': // a word being cut: 3 to 6 discrete clicks
        for (var i = 0, n = 3 + Math.floor(Math.random() * 4); i < n; i++) {
          noise(t + i * 0.085, 0.03, { type: 'highpass', from: 2500, gain: 0.05, pan: -0.5 + i * 0.2, bus: ambBus });
          tone(r + 24 + rnd(P), t + i * 0.085, 0.06, { wave: 'triangle', gain: 0.03, pan: -0.5 + i * 0.2, bus: ambBus });
        }
        break;
      case 'sparkle': // points lighting up across the field
        tone(r + 24 + rnd(P), t, 1.4, { gain: 0.035, pan: Math.random() * 1.6 - 0.8, attack: 0.05, bus: ambBus });
        break;
      case 'beams': // a beam searching from one side to the other
        var side = Math.random() < 0.5 ? -0.8 : 0.8;
        tone(r + 19 + rnd(P), t, 0.35, { gain: 0.04, pan: side, glide: 2, bus: ambBus });
        tone(r + 19 + rnd(P), t + 0.12, 0.3, { gain: 0.03, pan: -side * 0.5, bus: ambBus });
        break;
      case 'pulses': // forward pass (rising, right) then correction coming back (falling, left)
        tone(r + 12, t, 0.5, { wave: 'triangle', gain: 0.05, pan: 0.5, glide: 7, bus: ambBus });
        tone(r + 19, t + 0.8, 0.6, { wave: 'triangle', gain: 0.04, pan: -0.5, glide: -7, bus: ambBus });
        break;
      case 'cadence': // one unit at a time
        tone(r + 24, t, 0.05, { wave: 'triangle', gain: 0.035, bus: ambBus });
        break;
      case 'dry': // inspection: short, dry, no alarm
        tone(r + 26, t, 0.03, { wave: 'square', gain: 0.012, bus: ambBus });
        break;
      case 'confirm': // action → return
        tone(r + 12, t, 0.18, { gain: 0.045, pan: 0.4, bus: ambBus });
        tone(r + 17, t + 0.12, 0.2, { gain: 0.04, pan: 0.4, bus: ambBus });
        tone(r + 12, t + 0.75, 0.25, { gain: 0.03, pan: -0.3, bus: ambBus });
        break;
    }
  }

  // ---------- public ----------
  function init() {
    if (ctx) return true;
    var C = AC();
    if (!C) return false;
    try { ctx = new C(); } catch (e) { return false; }
    master = ctx.createGain();
    var comp = ctx.createDynamicsCompressor(); // stacked cues never clip
    master.connect(comp); comp.connect(ctx.destination);
    var dry = ctx.createGain(); dry.connect(master);
    verb = ctx.createConvolver(); verbGain = ctx.createGain(); verbGain.gain.value = 0.3;
    verb.connect(verbGain); verbGain.connect(master);
    ambBus = ctx.createGain(); fxBus = ctx.createGain();
    [ambBus, fxBus].forEach(function (b) { b.connect(dry); b.connect(verb); });
    noiseBuf = makeNoise(3);
    applyLevels();
    // a hidden tab stays silent and doesn't queue events
    document.addEventListener('visibilitychange', function () {
      if (!ctx || !HZ.prefs.sound) return;
      if (document.hidden) ctx.suspend(); else ctx.resume();
    });
    return true;
  }
  function applyLevels() {
    if (!ctx) return;
    var v = HZ.prefs.soundVolume;
    ramp(master.gain, 0.9 * v * v, 0.15); // perceptual curve
    ramp(ambBus.gain, HZ.prefs.soundAmbient ? 0.75 : 0.0001, 0.4);
    ramp(fxBus.gain, HZ.prefs.soundEffects ? 1 : 0.0001, 0.15);
  }
  // the screen in front of the visitor says which bed should play (HZ.emit('ambience', profile))
  var ambience = 'overlook';
  function wantedVisual() { return ambience; }
  function setAmbience(profile) {
    ambience = profile && D.PROFILES[profile] ? profile : null;
    setVisual(ambience);
  }
  function setVisual(vis) {
    if (vis === visual && (bed || !vis)) return;
    visual = vis;
    if (!running()) return;
    stopBed(bed, 1.6);
    bed = vis ? startBed(vis) : null;
  }
  function enable() {
    if (!init()) { HZ.setPref('sound', false); HZ.dom.announce(HZ.t('hzSoundUnsupported')); return; }
    var go = function () {
      visual = null;
      setVisual(wantedVisual());
      cue('toggleOn', true);
    };
    if (ctx.state !== 'running') ctx.resume().then(go, function () { HZ.dom.announce(HZ.t('hzSoundUnsupported')); });
    else go();
  }
  function disable() {
    if (!ctx) return;
    stopBed(bed, 0.4);
    bed = null; visual = null;
    setTimeout(function () { if (!HZ.prefs.sound && ctx) ctx.suspend(); }, 600);
  }
  function cue(name, force) {
    if (!running() || !HZ.prefs.soundEffects) return;
    var c = D.CUES[name], nowMs = Date.now();
    if (!c) return;
    // one gesture, one cue: a step that also opens a card shouldn't stack two sounds
    if (!c.quiet) {
      if (!force && !c.priority && nowMs - lastCue < 180) return;
      lastCue = nowMs;
    }
    var t = ctx.currentTime + 0.01, r = rootSemi() + 12;
    c.notes.forEach(function (n, i) { tone(r + n, t + i * c.gap, c.dur, { wave: c.wave, gain: c.gain * 0.5, pan: c.pan }); });
    if (c.sweep) noise(t, 0.4, { from: c.sweep === 'up' ? 350 : 2600, to: c.sweep === 'up' ? 2600 : 350, q: 0.9, gain: 0.07, pan: c.pan });
  }
  function labTokens() {
    var nowMs = Date.now();
    if (!running() || !HZ.prefs.soundEffects || nowMs - lastLab < 300 || !HZ.toyTokenizer) return;
    lastLab = nowMs;
    var t = ctx.currentTime + 0.02, notes = D.tokenNotes(HZ.toyTokenizer.encode(HZ.labState.tokenGate.text()), 24);
    notes.forEach(function (n, i) {
      var pan = notes.length > 1 ? -0.6 + 1.2 * i / (notes.length - 1) : 0;
      noise(t + i * 0.08, 0.025, { type: 'highpass', from: 3000, gain: 0.06, pan: pan });
      tone(rootSemi() + n.semi, t + i * 0.08, 0.09, { wave: n.wave, gain: 0.08, pan: pan });
    });
  }
  function labInference(ev) {
    if (!running() || !HZ.prefs.soundEffects) return;
    var S = HZ.labState.inference, t = ctx.currentTime + 0.02, r = rootSemi();
    if (ev.type === 'temperature') {
      var nowMs = Date.now();
      if (nowMs - lastLab < 160) return;
      lastLab = nowMs;
      D.chord(S.finished ? [] : S.probs()).forEach(function (n) { tone(r + n.semi, t, 0.45, { gain: n.gain * 0.35, attack: 0.03 }); });
    } else if (ev.type === 'generate') {
      noise(t, 0.03, { type: 'highpass', from: 2800, gain: 0.05 });
      tone(r + 12 + D.PENTA[(ev.pick || 0) % D.PENTA.length], t + 0.04, 0.5, { gain: 0.16 });
      if (S.finished) setTimeout(function () { cue('done', true); }, 450);
    } else if (ev.type === 'reset') cue('reset', true);
  }

  HZ.on('pref', function (ev) {
    if (ev.name === 'sound') { if (ev.value) enable(); else disable(); }
    else if (ev.name === 'soundVolume' || ev.name === 'soundAmbient' || ev.name === 'soundEffects') applyLevels();
  });
  HZ.on('ambience', setAmbience);
  HZ.on('cue', function (name) { cue(name); });
  HZ.on('lab:tokenGate', labTokens);
  HZ.on('lab:inference', labInference);

  return { supported: supported, cue: cue, isOn: running };
})();
