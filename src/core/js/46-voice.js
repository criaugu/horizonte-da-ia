/* Read aloud on hover, for accessibility: with narration on, the text under the mouse (or under the
   keyboard focus) is read by the browser's own speech synthesis, at the speed the visitor chooses.
   Only voices installed on this computer are used (localService): a network voice would send the
   text, name included, to a third party, and nothing leaves the computer here.
   Off by default and never restored on (audio only after a gesture on this visit, WCAG 1.4.2);
   with a screen reader the two voices would talk over each other, so the setting says so.
   The speed and the chosen voice are kept between visits.
   HZ.voiceDesign is pure (tested in Node by scripts/smoke-test.js); HZ.voice is the engine. */
HZ.voiceDesign = (function () {
  var RATE = { min: 0.5, max: 2.5, step: 0.1, start: 1 };
  var BETTER = /natural|neural|premium|enhanced|online/i; // names some systems give to their best voices
  function local(voices, lang) {
    var want = lang === 'en' ? /^en/i : /^pt/i;
    return (voices || []).filter(function (v) { return v && v.localService && want.test(v.lang || ''); });
  }
  // the chosen voice if it is installed here, else the best local one for the language (pt-BR, en-GB first)
  function pick(voices, lang, preferred) {
    var list = local(voices, lang), best = lang === 'en' ? /^en[-_]GB/i : /^pt[-_]BR/i;
    if (preferred) { var p = list.filter(function (v) { return v.name === preferred; })[0]; if (p) return p; }
    return list.filter(function (v) { return BETTER.test(v.name) && best.test(v.lang); })[0]
      || list.filter(function (v) { return best.test(v.lang); })[0] || list[0] || null;
  }
  function rate(v) { var n = parseFloat(v); return isFinite(n) ? Math.min(RATE.max, Math.max(RATE.min, Math.round(n * 10) / 10)) : RATE.start; }
  // the text to read for an element under the mouse: its accessible name, else its visible text
  function textOf(label, text) { return String(label || text || '').replace(/\s+/g, ' ').trim().slice(0, 600); }
  return { RATE: RATE, local: local, pick: pick, rate: rate, textOf: textOf };
})();

HZ.voice = (function () {
  var D = HZ.voiceDesign;
  var synth = (typeof window !== 'undefined' && window.speechSynthesis) || null;
  var voices = [];
  function load() { try { voices = synth ? synth.getVoices() : []; } catch (e) { voices = []; } HZ.emit('voice:ready'); }
  if (synth) {
    load();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', load); else synth.onvoiceschanged = load;
  }
  function current() { return D.pick(voices, HZ.prefs.lang, HZ.prefs.voiceName); }
  function available() { return !!synth && !!current(); }
  function stop() { if (synth) try { synth.cancel(); } catch (e) { /* ignore */ } }
  // say a list of sentences in order; a new reading replaces the one still going
  function say(parts) {
    if (!HZ.prefs.voice || !synth) return false;
    var v = current();
    if (!v) return false;
    stop();
    (Array.isArray(parts) ? parts : [parts]).filter(function (p) { return p && String(p).trim(); }).forEach(function (p) {
      var u = new window.SpeechSynthesisUtterance(String(p));
      u.voice = v; u.lang = v.lang;
      u.pitch = 1; u.rate = D.rate(HZ.prefs.voiceRate); u.volume = 1;
      synth.speak(u);
    });
    return true;
  }

  // ---------- reading what is under the mouse or the keyboard focus ----------
  var READABLE = 'h1, h2, h3, h4, p, li, label, legend, summary, figcaption, button, a, th, td, blockquote, [data-voice]';
  var lastEl = null, timer = 0;
  function readableFrom(target, root) {
    if (!target || !target.closest) return null;
    var el = target.closest(READABLE);
    if (!el || !root.contains(el) || el.closest('[aria-hidden="true"]')) return null;
    return el;
  }
  function textFor(el) {
    var label = el.getAttribute('aria-label');
    if (el.matches('label') && el.control && el.control.type === 'range') label = el.textContent + ' ' + (el.control.getAttribute('aria-valuetext') || el.control.value);
    return D.textOf(label, el.innerText || el.textContent);
  }
  function readSoon(el, delay) {
    clearTimeout(timer);
    if (!el || el === lastEl) return;
    timer = setTimeout(function () {
      var t = textFor(el);
      if (t && say(t)) lastEl = el;
    }, delay);
  }
  function attach(root) {
    root.addEventListener('mouseover', function (ev) { if (HZ.prefs.voice) readSoon(readableFrom(ev.target, root), 280); });
    root.addEventListener('focusin', function (ev) {
      if (!HZ.prefs.voice) return;
      var t = ev.target, el = t.id ? root.querySelector('label[for="' + t.id + '"]') : null;
      readSoon(el || readableFrom(t, root) || (t.getAttribute && t.getAttribute('aria-label') ? t : null), 120);
    });
    root.addEventListener('mouseleave', function () { clearTimeout(timer); lastEl = null; });
  }

  HZ.on('pref', function (p) {
    if ((p.name === 'voice' && !p.value) || p.name === 'lang') { stop(); lastEl = null; }
  });
  return {
    supported: function () { return !!synth; }, available: available, say: say, stop: stop, attach: attach,
    // the voices of this computer for the language now in use (for the voice picker)
    voices: function () { return D.local(voices, HZ.prefs.lang); }, current: current
  };
})();
