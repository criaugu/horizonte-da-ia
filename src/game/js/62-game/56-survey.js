/* Game controller: the satisfaction survey. Optional and short: how much you liked it, whether you understood AI
   better, what helped most, whether you would recommend it, and a comment. Offered at the end of the journey and
   always from "About". Sent to the author's own server (servidor/api/opiniao.php), never to third parties; only the
   answers and their context (language, reading style, trail, worlds done) travel, and no name or IP is kept.
   It only sends on the published site: opened from disk or in tests, it says so and sends nothing. */
(function (G) {
  var $ = HZ.dom.$, from = 'about', sent = false;
  var ENDPOINT = 'api/opiniao.php';
  function val(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : null; }
  G.openSurvey = function openSurvey(where) {
    from = where === 'finale' ? 'finale' : 'about';
    $('hg-sv-status').textContent = sent ? HZ.t('hgSurveyAlready') : '';
    G.openModal('hg-survey');
  };
  function payload() {
    var rating = val('hg-sv-rating');
    return {
      rating: rating ? +rating : null, learned: val('hg-sv-learned'), recommend: val('hg-sv-recommend'),
      helped: Array.prototype.map.call(document.querySelectorAll('input[name="hg-sv-helped"]:checked'), function (c) { return c.value; }),
      comment: $('hg-sv-comment').value.trim().slice(0, 600),
      lang: HZ.prefs.lang, style: HZ.prefs.readStyle, trail: G.profile ? G.profile.trail : null,
      worlds: Object.keys(G.progress.done || {}).length, from: from
    };
  }
  function send(ev) {
    ev.preventDefault();
    var p = payload(), status = $('hg-sv-status'), btn = $('hg-sv-send');
    if (!p.rating && !p.learned && !p.recommend && !p.helped.length && !p.comment) { status.textContent = HZ.t('hgSurveyEmpty'); return; }
    if (!HZ.measure.published()) { status.textContent = HZ.t('hgSurveyOffline'); return; }
    btn.disabled = true; status.textContent = HZ.t('hgSurveySending');
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p), credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function () {
        sent = true;
        status.textContent = HZ.t('hgSurveyThanks');
        $('hg-survey-form').reset();
        HZ.emit('cue', 'done');
      })
      .catch(function () { status.textContent = HZ.t('hgSurveyError'); })
      .then(function () { btn.disabled = false; });
  }
  G.bindSurvey = function bindSurvey() {
    $('hg-survey-form').addEventListener('submit', send);
    $('hg-about-survey').addEventListener('click', function () { G.openSurvey('about'); });
    $('hg-finale-survey').addEventListener('click', function () { G.openSurvey('finale'); });
  };
})(HZ.gc || (HZ.gc = {}));
