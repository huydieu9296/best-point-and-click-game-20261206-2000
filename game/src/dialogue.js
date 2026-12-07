// The Clockmaker's Attic — dialogue.js
// Everything anybody says: Mara's narration, Barnaby the owl's lines, and the
// pigeon's. Barnaby remembers what you did — his greeting changes once his
// music box plays again and once he has handed you the star chart. A line stays
// on screen for a few seconds, or until the next one replaces it.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});

  var LINE_MS = 5200;

  /** Show a line in the dialogue box, spoken by `speaker`. */
  function say(state, speaker, text) {
    state.dialogue = { speaker: speaker, text: text };
    state.dialogueUntilMs = Date.now() + LINE_MS;
  }

  /** The line currently on screen, or null once it has expired. */
  function currentLine(state) {
    if (!state.dialogue) return null;
    if (Date.now() > state.dialogueUntilMs) {
      state.dialogue = null;
      return null;
    }
    return state.dialogue;
  }

  /** What Barnaby says when Mara talks to him — he remembers the music box. */
  function owlGreeting(state) {
    if (!CA.flag(state, 'boxFixed')) {
      return 'Barnaby sleeps on, dreaming of the tune his music box used to play.';
    }
    if (!CA.flag(state, 'chartGiven')) {
      return '“The tune! I remember now — the stars are out, Mara. Take my chart and look through the telescope.”';
    }
    return '“The chart is yours, little clockmaker. The sky is waiting through the round window.”';
  }

  /** What the terrace pigeon says. She only coos until the finale. */
  function pigeonLine(state) {
    if (CA.flag(state, 'finaleDone')) {
      return '“Coo! The whole town can hear the attic ticking again.”';
    }
    return '“Coo-coo. (She eyes the telescope. Something up there is waiting.)”';
  }

  /** The opening narration, shown when the game starts. */
  function openingLine() {
    return '“The clock stopped at midnight — and so did the whole house. Time to wind it back.”';
  }

  /** Wrap a line to fit the dialogue box, at most two lines. */
  function wrapLine(ctx, text, maxWidth) {
    var words = text.split(' ');
    var lines = [];
    var current = '';
    for (var i = 0; i < words.length; i += 1) {
      var next = current === '' ? words[i] : current + ' ' + words[i];
      if (ctx.measureText(next).width > maxWidth && current !== '') {
        lines.push(current);
        current = words[i];
      } else {
        current = next;
      }
      if (lines.length === 2) break;
    }
    if (lines.length < 2 && current !== '') lines.push(current);
    return lines.slice(0, 2);
  }

  function drawDialogueBox(ctx, state) {
    var line = currentLine(state);
    if (!line) return;
    var W = CA.config.width;
    var boxX = 90;
    var boxW = W - 180;
    var boxY = 512;
    var boxH = 118;
    ctx.fillStyle = CA.palette.dialogueBg;
    CA.scene.roundRect(ctx, boxX, boxY, boxW, boxH, 12);
    ctx.fill();
    ctx.strokeStyle = CA.palette.dialogueEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Speaker's portrait dot: gold for Barnaby, teal for Mara, grey for the pigeon.
    var dot = line.speaker.indexOf('Barnaby') === 0 ? '#ffd98a'
      : line.speaker.indexOf('Pigeon') === 0 ? '#9aa8b8' : '#3f8f7a';
    ctx.fillStyle = dot;
    ctx.beginPath();
    ctx.arc(boxX + 34, boxY + 34, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(line.speaker.charAt(0), boxX + 34, boxY + 39);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(line.speaker, boxX + 60, boxY + 30);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = '20px Georgia, serif';
    var lines = wrapLine(ctx, line.text, boxW - 90);
    for (var i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], boxX + 60, boxY + 62 + i * 28);
    }
  }

  CA.dialogue = {
    say: say,
    currentLine: currentLine,
    owlGreeting: owlGreeting,
    pigeonLine: pigeonLine,
    openingLine: openingLine,
    drawDialogueBox: drawDialogueBox,
  };
})();
