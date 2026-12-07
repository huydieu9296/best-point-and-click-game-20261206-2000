// The Clockmaker's Attic — main.js
// Boot and the game loop: size the canvas, build a fresh state, wire the
// input, and paint every frame. A ?shot= name in the URL stages one of the
// screenshot scenes instead of a fresh game, and sets window.__shotReady once
// the first frame is painted so a screenshot tool knows when to shoot.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var statusLine = document.getElementById('status');

  function fitCanvas() {
    canvas.width = CA.config.width;
    canvas.height = CA.config.height;
  }

  /** Start over from a fresh game, keeping the sound setting. */
  function restartGame(state) {
    var soundOn = state.soundOn;
    var fresh = CA.newGameState();
    fresh.soundOn = soundOn;
    fresh.startedAt = Date.now();
    for (var key in fresh) {
      if (Object.prototype.hasOwnProperty.call(fresh, key)) state[key] = fresh[key];
    }
    CA.dialogue.say(state, 'Mara', CA.dialogue.openingLine());
    if (statusLine) statusLine.textContent = 'The Clockmaker’s Attic: a new game has begun.';
  }

  CA.restartGame = restartGame;

  function boot() {
    fitCanvas();
    var state = CA.newGameState();
    var params = new URLSearchParams(window.location.search);
    var shot = params.get('shot');
    if (shot) {
      CA.shots.stageShot(shot, state);
    } else {
      CA.dialogue.say(state, 'Mara', CA.dialogue.openingLine());
    }
    state.titleUntilMs = Date.now() + 4000;
    CA.input.attachInput(canvas, state);

    // The loop: walk Mara, tick the clock once it is fixed, paint a frame.
    var lastMs = performance.now();
    var lastTickSecond = -1;
    function frame(nowMs) {
      var dt = Math.min(0.05, (nowMs - lastMs) / 1000);
      lastMs = nowMs;
      state.elapsedMs = state.won ? state.elapsedMs : Date.now() - state.startedAt;
      CA.characters.updateMaraWalk(state, dt);
      if (CA.flag(state, 'clockOpen') && !state.won) {
        var second = Math.floor(nowMs / 1000);
        if (second !== lastTickSecond) {
          lastTickSecond = second;
          CA.audio.playTick(state);
        }
      }
      CA.render.drawFrame(ctx, state, nowMs);
      if (statusLine && state.dialogue) {
        statusLine.textContent = state.dialogue.speaker + ': ' + state.dialogue.text;
      }
      if (!window.__shotReady) window.__shotReady = true;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // Exposed for play-testing and screenshots, never for the game itself.
    window.__clockAttic = { state: state, restartGame: restartGame };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
