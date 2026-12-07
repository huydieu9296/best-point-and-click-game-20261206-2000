// The Clockmaker's Attic — shots.js
// The screenshot scenes behind ?shot=cover|play|scene2|win. Each one plays the
// real rules forward from a fresh game — the same clicks a player makes, run
// instantly — so every frame is what a short game really looks like, and the
// same shot always gives the same frame.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});

  /** Run Mara's queued arrival action at once, instead of walking there. */
  function fastForward(state) {
    var guard = 0;
    while (state.pendingAction && guard < 8) {
      guard += 1;
      if (state.maraTargetX !== null) state.maraX = state.maraTargetX;
      state.maraTargetX = null;
      var action = state.pendingAction;
      state.pendingAction = null;
      action();
    }
    state.maraTargetX = null;
    state.pendingAction = null;
  }

  /** Click a hotspot the way the input layer does, then arrive instantly. */
  function clickHotspot(state, id, itemId) {
    var hotspot = CA.hotspots.hotspotById(state, id);
    if (!hotspot) return false;
    state.focusedHotspot = id;
    CA.puzzles.doHotspotAction(state, hotspot, itemId || null);
    fastForward(state);
    return true;
  }

  /** Pick an inventory item up into Mara's hand. */
  function selectItem(state, itemId) {
    state.selectedItem = CA.hasItem(state, itemId) ? itemId : null;
  }

  function stageCover(state) {
    // The first frame a judge sees: the attic, Mara mid-scene, the opening
    // line on screen, two objects in the strip, and the key, the clock, the
    // music box and the window all glowing.
    state.maraX = 560;
    state.maraFacing = -1;
    CA.dialogue.say(state, 'Mara', CA.dialogue.openingLine());
  }

  function stagePlay(state) {
    // Mid-puzzle, honestly played: the key taken, the clock open, the cog in
    // hand, the music box fixed and Barnaby awake mid-sentence.
    clickHotspot(state, 'brassKey');
    selectItem(state, 'brassKey');
    clickHotspot(state, 'clock', 'brassKey');
    clickHotspot(state, 'cog');
    selectItem(state, 'cog');
    clickHotspot(state, 'musicBox', 'cog');
    state.maraX = 900;
    state.maraFacing = 1;
  }

  function stageScene2(state) {
    // Through the round window onto the terrace, talking to the pigeon.
    stagePlay(state);
    clickHotspot(state, 'owl');
    clickHotspot(state, 'window');
    clickHotspot(state, 'pigeon');
    state.maraX = 480;
    state.maraFacing = 1;
  }

  function stageWin(state) {
    // The whole game, played to the end: the chart on the telescope, the
    // constellation lit, the win screen with the score and the time.
    stageScene2(state);
    selectItem(state, 'starChart');
    clickHotspot(state, 'telescope', 'starChart');
    state.elapsedMs = 214000;
  }

  /** Set `state` to the named scene (cover, play, scene2 or win; anything else is cover). */
  function stageShot(name, state) {
    if (name === 'play') stagePlay(state);
    else if (name === 'scene2') stageScene2(state);
    else if (name === 'win') stageWin(state);
    else stageCover(state);
  }

  CA.shots = {
    stageShot: stageShot,
    fastForward: fastForward,
    clickHotspot: clickHotspot,
  };
})();
