// The Clockmaker's Attic — audio.js
// All sound is synthesized with WebAudio: no audio files, no network. A soft
// click for every tap, a chime for a pickup, a little arpeggio when a puzzle
// step lands, and a music-box melody when the box is fixed. The context is
// created on the first user gesture, so the game never complains on load.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});

  var context = null;
  var master = null;

  function ensureContext() {
    if (context) return context;
    var AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0.22;
    master.connect(context.destination);
    return context;
  }

  /** Call from any user gesture: unlocks audio and resumes a suspended context. */
  function unlockAudio() {
    var ctx = ensureContext();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function note(frequency, startAt, duration, type, volume) {
    if (!context || !master) return;
    var osc = context.createOscillator();
    var gain = context.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume || 0.5, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.05);
  }

  function playWhenOn(state, fn) {
    if (!state || !state.soundOn) return;
    unlockAudio();
    if (context) fn(context.currentTime);
  }

  function playClick(state) {
    playWhenOn(state, function (t) { note(660, t, 0.07, 'triangle', 0.35); });
  }

  function playPickup(state) {
    playWhenOn(state, function (t) {
      note(523.25, t, 0.18, 'sine', 0.5);
      note(783.99, t + 0.09, 0.25, 'sine', 0.5);
    });
  }

  function playStepSolved(state) {
    playWhenOn(state, function (t) {
      note(523.25, t, 0.16, 'triangle', 0.5);
      note(659.25, t + 0.1, 0.16, 'triangle', 0.5);
      note(783.99, t + 0.2, 0.3, 'triangle', 0.55);
    });
  }

  function playDenied(state) {
    playWhenOn(state, function (t) { note(196, t, 0.16, 'square', 0.18); });
  }

  /** The music box, fixed at last: a slow music-box waltz in C major. */
  function playMusicBox(state) {
    playWhenOn(state, function (t) {
      var melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 523.25];
      for (var i = 0; i < melody.length; i += 1) {
        note(melody[i], t + i * 0.22, 0.4, 'sine', 0.45);
        note(melody[i] * 2, t + i * 0.22, 0.2, 'sine', 0.12);
      }
    });
  }

  /** The attic clock, ticking again after the cog goes home. */
  function playTick(state) {
    playWhenOn(state, function (t) { note(1200, t, 0.04, 'square', 0.12); });
  }

  /** The finale: a rising fanfare as the constellation lights up. */
  function playFanfare(state) {
    playWhenOn(state, function (t) {
      var chord = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < chord.length; i += 1) note(chord[i], t + i * 0.12, 0.6, 'triangle', 0.5);
      note(1318.5, t + 0.55, 0.9, 'sine', 0.5);
    });
  }

  CA.audio = {
    unlockAudio: unlockAudio,
    playClick: playClick,
    playPickup: playPickup,
    playStepSolved: playStepSolved,
    playDenied: playDenied,
    playMusicBox: playMusicBox,
    playTick: playTick,
    playFanfare: playFanfare,
  };
})();
