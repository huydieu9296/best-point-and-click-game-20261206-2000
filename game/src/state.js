// The Clockmaker's Attic — state.js
// One fresh game state, and the small helpers that move it: starting a new game,
// adding and removing inventory items, and stamping the clock. Every other file
// reads and writes this one object, so a screenshot stage or a replay can rebuild
// the exact same state by calling the same functions the player triggers.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});

  /** A brand-new game: Mara in the attic, lantern and notebook already packed. */
  function newGameState() {
    return {
      scene: CA.scenes.ATTIC,
      startedAt: Date.now(),
      elapsedMs: 0,
      score: 0,
      steps: 0,
      won: false,
      winAtMs: 0,
      // Where Mara stands, and where she is walking to (null when still).
      maraX: 300,
      maraTargetX: null,
      maraFacing: 1,
      maraWalkPhase: 0,
      // What Mara does the moment she arrives (null when nothing is queued).
      pendingAction: null,
      // The puzzle flags, in story order.
      flags: {
        keyTaken: false,
        clockOpen: false,
        cogTaken: false,
        boxFixed: false,
        owlAwake: false,
        chartGiven: false,
        windowOpen: false,
        vaneSpun: false,
        finaleDone: false,
      },
      // Mara starts with two objects, so the inventory strip is never empty.
      inventory: ['lantern', 'notebook'],
      selectedItem: null,
      // The dialogue line on screen, or null when nobody is speaking.
      dialogue: null,
      dialogueUntilMs: 0,
      // Which hotspot the keyboard has focused (Tab cycles it).
      focusedHotspot: null,
      hoverHotspot: null,
      showHelp: false,
      soundOn: true,
      titleUntilMs: 0,
      toast: null,
      toastUntilMs: 0,
      dustSeed: 7,
    };
  }

  function hasItem(state, itemId) {
    return state.inventory.indexOf(itemId) !== -1;
  }

  function addItem(state, itemId) {
    if (!hasItem(state, itemId)) state.inventory.push(itemId);
  }

  function removeItem(state, itemId) {
    var at = state.inventory.indexOf(itemId);
    if (at !== -1) state.inventory.splice(at, 1);
    if (state.selectedItem === itemId) state.selectedItem = null;
  }

  function addScore(state, amount) {
    state.score += amount;
    state.steps += 1;
  }

  function flag(state, name) {
    return !!state.flags[name];
  }

  function setFlag(state, name) {
    state.flags[name] = true;
  }

  /** A short-lived note at the top of the scene ("Picked up the Brass Key"). */
  function toast(state, text, ms) {
    state.toast = text;
    state.toastUntilMs = Date.now() + (ms || 2600);
  }

  CA.newGameState = newGameState;
  CA.hasItem = hasItem;
  CA.addItem = addItem;
  CA.removeItem = removeItem;
  CA.addScore = addScore;
  CA.flag = flag;
  CA.setFlag = setFlag;
  CA.toast = toast;
})();
