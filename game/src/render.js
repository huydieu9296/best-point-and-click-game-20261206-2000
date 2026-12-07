// The Clockmaker's Attic — render.js
// One frame, in order: the painted scene, the characters, the hotspot markers,
// the dialogue box, the inventory strip, and the chrome around it — the title,
// the score and timer, the toast, the help overlay and the win screen. Nothing
// here changes the state; it only paints what the state says.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});
  var P = CA.palette;

  function formatTime(ms) {
    var total = Math.floor(ms / 1000);
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return (minutes < 10 ? '0' : '') + minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
  }

  function drawTitleBar(ctx, state) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(24, 14, 6, 0.55)';
    CA.scene.roundRect(ctx, 12, 12, 430, 56, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('The Clockmaker’s Attic', 24, 38);
    ctx.fillStyle = '#c9a86a';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('A point-and-click adventure in two scenes', 24, 58);
  }

  function drawHud(ctx, state) {
    var elapsed = state.won ? state.elapsedMs : Date.now() - state.startedAt;
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(24, 14, 6, 0.55)';
    CA.scene.roundRect(ctx, 880, 12, 232, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('Score ' + state.score + '   ·   ' + formatTime(elapsed), 1100, 35);
    // Sound and help buttons.
    var buttons = CA.hudButtons;
    var sound = buttons.sound;
    var help = buttons.help;
    ctx.fillStyle = state.hoverButton === 'sound' ? '#4a3416' : 'rgba(24, 14, 6, 0.55)';
    CA.scene.roundRect(ctx, sound.x, sound.y, sound.w, sound.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.soundOn ? 'Sound' : 'Muted', sound.x + sound.w / 2, sound.y + 22);
    ctx.fillStyle = state.hoverButton === 'help' ? '#4a3416' : 'rgba(24, 14, 6, 0.55)';
    CA.scene.roundRect(ctx, help.x, help.y, help.w, help.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('Help', help.x + help.w / 2, help.y + 22);
    ctx.textAlign = 'left';
  }

  function drawToast(ctx, state) {
    if (!state.toast || Date.now() > state.toastUntilMs) return;
    ctx.font = 'bold 17px Georgia, serif';
    var tw = ctx.measureText(state.toast).width;
    var x = (CA.config.width - tw) / 2 - 14;
    ctx.fillStyle = 'rgba(24, 14, 6, 0.88)';
    CA.scene.roundRect(ctx, x, 84, tw + 28, 36, 18);
    ctx.fill();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, CA.config.width / 2, 108);
    ctx.textAlign = 'left';
  }

  function drawCursorTooltip(ctx, state) {
    var verb = null;
    if (state.hoverButton === 'sound') verb = state.soundOn ? 'Mute the sound' : 'Turn the sound on';
    else if (state.hoverButton === 'help') verb = 'Show the controls';
    else if (state.hoverSlot) {
      var item = state.hoverSlot.item;
      verb = CA.itemDefs[item].name + ' — ' + CA.itemDefs[item].blurb;
    } else if (state.hoverHotspot) {
      var hotspot = CA.hotspots.hotspotById(state, state.hoverHotspot);
      if (hotspot) verb = CA.puzzles.cursorVerb(state, hotspot);
    }
    if (!verb) return;
    ctx.font = 'italic 15px Georgia, serif';
    var tw = ctx.measureText(verb).width;
    var x = Math.max(8, Math.min(CA.config.width - tw - 24, (state.mouseX || 640) + 14));
    var y = Math.min(CA.config.inventoryTop - 34, (state.mouseY || 300) + 18);
    ctx.fillStyle = 'rgba(24, 14, 6, 0.9)';
    CA.scene.roundRect(ctx, x, y, tw + 20, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.textAlign = 'left';
    ctx.fillText(verb, x + 10, y + 18);
  }

  function drawHelpOverlay(ctx, state) {
    if (!state.showHelp) return;
    ctx.fillStyle = 'rgba(10, 6, 2, 0.78)';
    ctx.fillRect(0, 0, CA.config.width, CA.config.height);
    var x = 340;
    var y = 130;
    var w = 600;
    var h = 420;
    ctx.fillStyle = '#2e1c10';
    CA.scene.roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('How to play', 640, y + 48);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = '18px Georgia, serif';
    var lines = [
      'Click a hotspot and Mara walks over and uses it.',
      'Click an inventory item, then click a hotspot, to use it there.',
      '',
      'Tab / Shift+Tab — move between hotspots',
      'Enter — use the focused hotspot',
      '1–9 — jump to a hotspot',
      'I — pick the next inventory item',
      'M — sound on / off    Esc — close this help',
      '',
      'Wake the attic: key → clock → cog → music box →',
      'Barnaby’s star chart → the telescope upstairs.',
    ];
    for (var i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], 640, y + 92 + i * 30);
    }
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = '#c9a86a';
    ctx.fillText('Click Help or press Esc to close.', 640, y + h - 24);
    ctx.textAlign = 'left';
  }

  function drawWinScreen(ctx, state) {
    if (!state.won) return;
    ctx.fillStyle = 'rgba(10, 6, 2, 0.72)';
    ctx.fillRect(0, 0, CA.config.width, CA.config.height);
    // Firework stars.
    for (var i = 0; i < 40; i += 1) {
      var sx = 200 + ((i * 173) % 880);
      var sy = 90 + ((i * 97) % 220);
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() / 400 + i);
      ctx.fillStyle = i % 3 === 0 ? '#ffd98a' : '#f7e8c8';
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    var x = 290;
    var y = 150;
    var w = 700;
    var h = 380;
    ctx.fillStyle = '#2e1c10';
    CA.scene.roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Attic Ticks Again!', 640, y + 72);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Mara read the Clockwork Constellation, and every', 640, y + 122);
    ctx.fillText('clock in the house woke at once.', 640, y + 150);
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('Score  ' + state.score + '     ·     Time  ' + formatTime(state.elapsedMs), 640, y + 212);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#c9a86a';
    ctx.fillText('Solved in ' + state.steps + ' steps — thank you for playing!', 640, y + 252);
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Press R to play again.', 640, y + 300);
    ctx.textAlign = 'left';
  }

  /** Paint one whole frame from the state. */
  function drawFrame(ctx, state, timeMs) {
    ctx.clearRect(0, 0, CA.config.width, CA.config.height);
    if (state.scene === CA.scenes.TERRACE) {
      CA.scene.drawTerrace(ctx, state, timeMs);
    } else {
      CA.scene.drawAttic(ctx, state, timeMs);
    }
    if (state.scene === CA.scenes.ATTIC) CA.characters.drawBarnaby(ctx, state, timeMs);
    CA.characters.drawMara(ctx, state, timeMs);
    CA.hotspots.drawHotspotMarkers(ctx, state, timeMs);
    CA.dialogue.drawDialogueBox(ctx, state);
    CA.inventory.drawInventoryStrip(ctx, state);
    drawTitleBar(ctx, state);
    drawHud(ctx, state);
    drawToast(ctx, state);
    drawCursorTooltip(ctx, state);
    drawHelpOverlay(ctx, state);
    drawWinScreen(ctx, state);
  }

  CA.render = {
    formatTime: formatTime,
    drawFrame: drawFrame,
  };
})();
