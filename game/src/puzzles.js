// The Clockmaker's Attic — puzzles.js
// The story, as rules: the three-step chain that wakes the attic, and what
// every hotspot does with or without an item in hand. Mara walks to the thing
// first, then the action runs on arrival — so a click always answers at once,
// and the walk is part of the feel, never a wait.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});
  var A = CA.audio;
  var D = CA.dialogue;

  /** Walk to a hotspot, then run its action the moment Mara arrives. */
  function walkAndDo(state, hotspot, action) {
    CA.characters.walkMaraTo(state, hotspot.floorX, action);
  }

  /** The whole game, one function per hotspot. `itemId` is the selected item, or null. */
  function doHotspotAction(state, hotspot, itemId) {
    if (state.won) return;
    var id = hotspot.id;

    if (id === 'brassKey') {
      walkAndDo(state, hotspot, function () {
        CA.setFlag(state, 'keyTaken');
        CA.addItem(state, 'brassKey');
        CA.addScore(state, CA.config.points.pickup);
        A.playPickup(state);
        D.say(state, 'Mara', '“A brass key, warm as a pocket watch. This must wind the old clock.”');
        CA.toast(state, 'Picked up the Brass Key  (+25)');
      });
      return;
    }

    if (id === 'cog') {
      walkAndDo(state, hotspot, function () {
        CA.setFlag(state, 'cogTaken');
        CA.addItem(state, 'cog');
        CA.addScore(state, CA.config.points.pickup);
        A.playPickup(state);
        D.say(state, 'Mara', '“The cog! It still hums. The music box on the bench is missing exactly this.”');
        CA.toast(state, 'Picked up the Clockwork Cog  (+25)');
      });
      return;
    }

    if (id === 'clock') {
      if (itemId === 'brassKey') {
        walkAndDo(state, hotspot, function () {
          CA.setFlag(state, 'clockOpen');
          CA.removeItem(state, 'brassKey');
          CA.addScore(state, CA.config.points.clockOpen);
          A.playStepSolved(state);
          D.say(state, 'Mara', '“Click! The clock door swings open — and there, inside, a loose cog.”');
          CA.toast(state, 'The clock is open  (+100)');
        });
      } else if (CA.flag(state, 'clockOpen')) {
        walkAndDo(state, hotspot, function () {
          D.say(state, 'Mara', '“The clock door stands open. Its cog is waiting to be taken.”');
        });
      } else {
        walkAndDo(state, hotspot, function () {
          D.say(state, 'Mara', '“Locked tight. The keyhole is shaped like a tiny gear — I need the brass key.”');
          A.playDenied(state);
        });
      }
      return;
    }

    if (id === 'musicBox') {
      if (itemId === 'cog') {
        walkAndDo(state, hotspot, function () {
          CA.setFlag(state, 'boxFixed');
          CA.setFlag(state, 'owlAwake');
          CA.removeItem(state, 'cog');
          CA.addScore(state, CA.config.points.musicBox);
          A.playMusicBox(state);
          D.say(state, 'Barnaby', '“The tune! Oh, the tune! I remember everything now, little clockmaker.”');
          CA.toast(state, 'The music box plays — Barnaby wakes!  (+100)');
        });
      } else if (CA.flag(state, 'boxFixed')) {
        walkAndDo(state, hotspot, function () {
          A.playMusicBox(state);
          D.say(state, 'Mara', '“The music box plays its waltz, soft as snowfall.”');
        });
      } else {
        walkAndDo(state, hotspot, function () {
          D.say(state, 'Mara', '“The music box is silent. A cog is missing from its works — where would one hide?”');
        });
      }
      return;
    }

    if (id === 'owl') {
      walkAndDo(state, hotspot, function () {
        if (CA.flag(state, 'chartGiven')) {
          D.say(state, 'Barnaby', D.owlGreeting(state));
          return;
        }
        if (CA.flag(state, 'boxFixed')) {
          CA.setFlag(state, 'chartGiven');
          CA.addItem(state, 'starChart');
          CA.addScore(state, CA.config.points.owlChart);
          A.playStepSolved(state);
          D.say(state, 'Barnaby', '“Take my star chart, Mara. The telescope upstairs will show you what the clock was counting.”');
          CA.toast(state, 'Barnaby gives you the Star Chart  (+100)');
        } else {
          D.say(state, 'Mara', D.owlGreeting(state));
        }
      });
      return;
    }

    if (id === 'window') {
      if (!CA.flag(state, 'chartGiven')) {
        walkAndDo(state, hotspot, function () {
          D.say(state, 'Mara', '“The round window looks onto the rooftop terrace — but I should finish here first. Barnaby may know something.”');
          A.playDenied(state);
        });
      } else {
        walkAndDo(state, hotspot, function () {
          CA.setFlag(state, 'windowOpen');
          state.scene = CA.scenes.TERRACE;
          state.maraX = 90;
          state.maraTargetX = null;
          state.focusedHotspot = null;
          A.playClick(state);
          D.say(state, 'Mara', '“Out onto the terrace! The whole town sleeps below — and the stars are out.”');
          CA.toast(state, 'The Round Window opens onto the terrace');
        });
      }
      return;
    }

    if (id === 'workbench') {
      walkAndDo(state, hotspot, function () {
        D.say(state, 'Mara', '“Gears, springs and oil — Grandfather’s bench. The music box waits for its missing cog.”');
      });
      return;
    }

    if (id === 'books') {
      walkAndDo(state, hotspot, function () {
        D.say(state, 'Mara', '“‘On the Keeping of Time’, ‘A Field Guide to Owls’ — Grandfather read everything twice.”');
      });
      return;
    }

    if (id === 'telescope') {
      if (itemId === 'starChart') {
        walkAndDo(state, hotspot, function () {
          CA.setFlag(state, 'finaleDone');
          CA.addScore(state, CA.config.points.finale);
          state.won = true;
          state.winAtMs = Date.now();
          state.elapsedMs = state.winAtMs - state.startedAt;
          A.playFanfare(state);
          D.say(state, 'Mara', '“There it is — the Clockwork Constellation! The attic ticks again!”');
          CA.toast(state, 'The constellation lights up!  (+150)');
        });
      } else if (CA.hasItem(state, 'starChart')) {
        walkAndDo(state, hotspot, function () {
          D.say(state, 'Mara', '“The telescope is aimed at the dark. I should use the star chart on it.”');
        });
      } else {
        walkAndDo(state, hotspot, function () {
          D.say(state, 'Mara', '“A brass telescope, pointed at a sky I cannot read — yet.”');
        });
      }
      return;
    }

    if (id === 'sundial') {
      walkAndDo(state, hotspot, function () {
        D.say(state, 'Mara', '“The sundial reads moonlight, not sun. Clever — or just old.”');
      });
      return;
    }

    if (id === 'vane') {
      walkAndDo(state, hotspot, function () {
        CA.setFlag(state, 'vaneSpun');
        A.playClick(state);
        D.say(state, 'Mara', '“The weather vane spins — north, south, and back to north. The wind is in a hurry tonight.”');
      });
      return;
    }

    if (id === 'pigeon') {
      walkAndDo(state, hotspot, function () {
        D.say(state, 'Pigeon', D.pigeonLine(state));
      });
      return;
    }

    if (id === 'stairsDown') {
      walkAndDo(state, hotspot, function () {
        state.scene = CA.scenes.ATTIC;
        state.maraX = 1010;
        state.maraTargetX = null;
        state.focusedHotspot = null;
        A.playClick(state);
        D.say(state, 'Mara', '“Back in the warm attic. The clock is still waiting.”');
      });
      return;
    }
  }

  /** What the cursor promises for a hotspot with the current item in hand. */
  function cursorVerb(state, hotspot) {
    if (!hotspot) return null;
    if (state.selectedItem) return 'Use ' + CA.itemDefs[state.selectedItem].name + ' on ' + hotspot.name;
    return hotspot.verb + ' ' + hotspot.name;
  }

  CA.puzzles = {
    doHotspotAction: doHotspotAction,
    cursorVerb: cursorVerb,
  };
})();
