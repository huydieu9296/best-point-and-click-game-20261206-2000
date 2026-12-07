// The Clockmaker's Attic — input.js
// Mouse and keyboard, the two ways in: clicking a hotspot (or an inventory
// item, then a hotspot) walks Mara over and acts on arrival; Tab cycles the
// hotspots, Enter uses the focused one, 1–9 jump straight to one, I cycles the
// inventory, Esc opens help, M mutes, R restarts after the win.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});

  // The two small buttons drawn at the top-right of the canvas.
  CA.hudButtons = {
    sound: { x: 1124, y: 12, w: 66, h: 34 },
    help: { x: 1198, y: 12, w: 66, h: 34 },
  };

  function canvasPoint(canvas, event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (CA.config.width / rect.width),
      y: (event.clientY - rect.top) * (CA.config.height / rect.height),
    };
  }

  function hudButtonAt(x, y) {
    var buttons = CA.hudButtons;
    if (CA.hotspots.pointInRect(x, y, buttons.sound)) return 'sound';
    if (CA.hotspots.pointInRect(x, y, buttons.help)) return 'help';
    return null;
  }

  function cycleHotspot(state, direction) {
    var list = CA.hotspots.hotspotsForScene(state);
    if (list.length === 0) return;
    var at = -1;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === state.focusedHotspot) at = i;
    }
    var next = (at + direction + list.length) % list.length;
    state.focusedHotspot = list[next].id;
  }

  function cycleInventory(state) {
    if (state.inventory.length === 0) return;
    var at = state.inventory.indexOf(state.selectedItem);
    var next = (at + 1) % state.inventory.length;
    state.selectedItem = state.inventory[next];
    CA.audio.playClick(state);
  }

  function useFocusedHotspot(state) {
    var hotspot = null;
    if (state.focusedHotspot) hotspot = CA.hotspots.hotspotById(state, state.focusedHotspot);
    if (!hotspot) {
      var list = CA.hotspots.hotspotsForScene(state);
      if (list.length === 0) return;
      hotspot = list[0];
      state.focusedHotspot = hotspot.id;
    }
    CA.audio.playClick(state);
    CA.puzzles.doHotspotAction(state, hotspot, state.selectedItem);
  }

  function attachInput(canvas, state) {
    canvas.addEventListener('mousemove', function (event) {
      var p = canvasPoint(canvas, event);
      state.mouseX = p.x;
      state.mouseY = p.y;
      var hotspot = CA.hotspots.hotspotAt(state, p.x, p.y);
      state.hoverHotspot = hotspot ? hotspot.id : null;
      state.hoverSlot = CA.inventory.slotAt(state, p.x, p.y);
      var button = hudButtonAt(p.x, p.y);
      state.hoverButton = button;
      if (button) {
        canvas.style.cursor = 'pointer';
      } else if (state.hoverSlot) {
        canvas.style.cursor = 'pointer';
      } else if (hotspot) {
        canvas.style.cursor = 'pointer';
      } else {
        canvas.style.cursor = 'default';
      }
    });

    canvas.addEventListener('mouseleave', function () {
      state.hoverHotspot = null;
      state.hoverSlot = null;
      state.hoverButton = null;
    });

    canvas.addEventListener('click', function (event) {
      CA.audio.unlockAudio();
      var p = canvasPoint(canvas, event);
      var button = hudButtonAt(p.x, p.y);
      if (button === 'sound') {
        state.soundOn = !state.soundOn;
        CA.audio.playClick(state);
        return;
      }
      if (button === 'help') {
        state.showHelp = !state.showHelp;
        CA.audio.playClick(state);
        return;
      }
      var slot = CA.inventory.slotAt(state, p.x, p.y);
      if (slot) {
        state.selectedItem = state.selectedItem === slot.item ? null : slot.item;
        CA.audio.playClick(state);
        return;
      }
      var hotspot = CA.hotspots.hotspotAt(state, p.x, p.y);
      if (hotspot) {
        state.focusedHotspot = hotspot.id;
        CA.audio.playClick(state);
        CA.puzzles.doHotspotAction(state, hotspot, state.selectedItem);
        return;
      }
      // Empty floor: Mara just walks there. It keeps the game feeling alive.
      if (p.y < CA.config.inventoryTop && !state.won) {
        CA.characters.walkMaraTo(state, p.x, null);
      }
    });

    window.addEventListener('keydown', function (event) {
      if (event.key === 'Tab') {
        event.preventDefault();
        cycleHotspot(state, event.shiftKey ? -1 : 1);
        CA.audio.playClick(state);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        useFocusedHotspot(state);
        return;
      }
      if (event.key === 'Escape') {
        state.showHelp = !state.showHelp;
        return;
      }
      if (event.key === 'm' || event.key === 'M') {
        state.soundOn = !state.soundOn;
        return;
      }
      if ((event.key === 'r' || event.key === 'R') && state.won) {
        CA.restartGame(state);
        return;
      }
      if (event.key === 'i' || event.key === 'I') {
        cycleInventory(state);
        return;
      }
      var digit = parseInt(event.key, 10);
      if (digit >= 1 && digit <= 9) {
        var list = CA.hotspots.hotspotsForScene(state);
        if (digit <= list.length) {
          state.focusedHotspot = list[digit - 1].id;
          CA.audio.playClick(state);
          CA.puzzles.doHotspotAction(state, list[digit - 1], state.selectedItem);
        }
      }
    });
  }

  CA.input = { attachInput: attachInput, cycleHotspot: cycleHotspot };
})();
