/* Explicit application states (proposal §14.3). The route decides the view; the state is the
   single summary the rest of the code reacts to (CSS hooks on [data-state], render loop, HUD).
   PAUSED keeps the journey on screen with motion frozen; it remembers what to resume to. */
HZ.STATES = {
  INTRO: 'INTRO',
  JOURNEY_SCENE: 'JOURNEY_SCENE',
  CONCEPT_DETAIL: 'CONCEPT_DETAIL',
  ATLAS_BODY: 'ATLAS_BODY',
  PAUSED: 'PAUSED'
};

(function () {
  var S = HZ.STATES;
  var ALLOWED = {};
  ALLOWED[S.INTRO] = [S.INTRO, S.JOURNEY_SCENE, S.CONCEPT_DETAIL, S.ATLAS_BODY, S.PAUSED];
  ALLOWED[S.JOURNEY_SCENE] = [S.INTRO, S.JOURNEY_SCENE, S.CONCEPT_DETAIL, S.ATLAS_BODY, S.PAUSED];
  ALLOWED[S.CONCEPT_DETAIL] = [S.INTRO, S.JOURNEY_SCENE, S.CONCEPT_DETAIL, S.ATLAS_BODY, S.PAUSED];
  ALLOWED[S.ATLAS_BODY] = [S.INTRO, S.JOURNEY_SCENE, S.CONCEPT_DETAIL, S.ATLAS_BODY, S.PAUSED];
  ALLOWED[S.PAUSED] = [S.INTRO, S.JOURNEY_SCENE, S.CONCEPT_DETAIL, S.ATLAS_BODY, S.PAUSED];

  HZ.state = {
    current: S.INTRO,
    resumeTo: null, // JOURNEY_SCENE or CONCEPT_DETAIL while PAUSED
    can: function (next) { return (ALLOWED[this.current] || []).indexOf(next) !== -1; },
    // view = the state the route asks for; pause folds journey states into PAUSED
    resolve: function (view, paused) {
      var journey = view === S.JOURNEY_SCENE || view === S.CONCEPT_DETAIL;
      return journey && paused ? { state: S.PAUSED, resumeTo: view } : { state: view, resumeTo: null };
    },
    set: function (view, paused) {
      var r = this.resolve(view, paused);
      if (!S[r.state]) throw new Error('unknown state ' + r.state);
      if (!this.can(r.state)) throw new Error('transition ' + this.current + ' -> ' + r.state + ' not allowed');
      var from = this.current;
      this.current = r.state;
      this.resumeTo = r.resumeTo;
      if (from !== r.state || r.state === S.PAUSED) HZ.emit('state', { from: from, to: r.state, resumeTo: r.resumeTo });
      return r.state;
    },
    // the underlying journey view, whether paused or not
    view: function () { return this.current === S.PAUSED ? this.resumeTo : this.current; },
    inJourney: function () {
      var v = this.view();
      return v === S.JOURNEY_SCENE || v === S.CONCEPT_DETAIL;
    }
  };
})();
