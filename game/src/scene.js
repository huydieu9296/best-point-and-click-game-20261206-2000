// The Clockmaker's Attic — scene.js
// The painted backgrounds, drawn entirely in code: the warm attic with its
// clock, workbench and round window, and the night terrace above it. No images,
// no network — gradients, planks, beams and a little deterministic sparkle, so
// the same scene always paints the same way.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});
  var P = CA.palette;
  var W = CA.config.width;
  var H = CA.config.height;
  var FLOOR = CA.config.floorY;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** Deterministic 0..1 from an integer seed, so stars and dust never flicker. */
  function seeded(index) {
    var v = Math.sin(index * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  function drawPlankFloor(ctx) {
    var grad = ctx.createLinearGradient(0, FLOOR, 0, H);
    grad.addColorStop(0, P.floorLight);
    grad.addColorStop(0.25, P.floor);
    grad.addColorStop(1, P.floorDark);
    ctx.fillStyle = grad;
    ctx.fillRect(0, FLOOR, W, H - FLOOR);
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.55)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 9; i += 1) {
      var y = FLOOR + 8 + i * 13;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.25)';
    for (var j = 0; j < 14; j += 1) {
      var x = ((j * 173) % W) + 40;
      ctx.beginPath();
      ctx.moveTo(x, FLOOR);
      ctx.lineTo(x - 24, H);
      ctx.stroke();
    }
  }

  function drawBeams(ctx) {
    ctx.fillStyle = P.beam;
    ctx.fillRect(0, 0, W, 26);
    ctx.save();
    ctx.translate(0, 0);
    ctx.rotate(0.0);
    ctx.fillRect(120, 26, 26, 190);
    ctx.fillRect(560, 26, 26, 150);
    ctx.fillRect(980, 26, 26, 190);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(W, 26);
    ctx.stroke();
  }

  function drawRug(ctx) {
    ctx.save();
    ctx.translate(640, 622);
    ctx.scale(1, 0.32);
    ctx.fillStyle = '#7a2e1e';
    ctx.beginPath();
    ctx.arc(0, 0, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a34a2a';
    ctx.beginPath();
    ctx.arc(0, 0, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(0, 0, 105, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a2e1e';
    ctx.beginPath();
    ctx.arc(0, 0, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGrandfatherClock(ctx, state) {
    var open = CA.flag(state, 'clockOpen');
    var x = 96;
    var y = 170;
    var w = 128;
    // Case.
    var grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#4a2c14');
    grad.addColorStop(0.5, '#6b4423');
    grad.addColorStop(1, '#3a2210');
    ctx.fillStyle = grad;
    roundRect(ctx, x, y, w, FLOOR - y, 14);
    ctx.fill();
    ctx.strokeStyle = '#241608';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Crown and finial.
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(x + w / 2, y - 8, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 8, y - 4, w - 16, 10);
    // Clock face.
    ctx.fillStyle = P.cream;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 78, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = P.ink;
    for (var i = 0; i < 12; i += 1) {
      var a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + w / 2 + Math.cos(a) * 36, y + 78 + Math.sin(a) * 36, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hands stopped at midnight — the whole mystery.
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 78);
    ctx.lineTo(x + w / 2, y + 78 - 30);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 78);
    ctx.lineTo(x + w / 2, y + 78 - 22);
    ctx.stroke();
    // Door: closed wood, or open to show the cog inside.
    if (open) {
      ctx.fillStyle = '#120a04';
      roundRect(ctx, x + 18, y + 170, w - 36, 190, 8);
      ctx.fill();
      if (!CA.flag(state, 'cogTaken')) {
        ctx.fillStyle = P.gold;
        ctx.beginPath();
        ctx.arc(x + w / 2, y + 260, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#120a04';
        ctx.beginPath();
        ctx.arc(x + w / 2, y + 260, 10, 0, Math.PI * 2);
        ctx.fill();
        for (var t = 0; t < 8; t += 1) {
          var ta = (t / 8) * Math.PI * 2;
          ctx.fillStyle = P.gold;
          ctx.save();
          ctx.translate(x + w / 2 + Math.cos(ta) * 30, y + 260 + Math.sin(ta) * 30);
          ctx.rotate(ta);
          ctx.fillRect(-4, -8, 8, 16);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = P.goldLight;
        ctx.font = 'italic 15px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty', x + w / 2, y + 265);
      }
    } else {
      ctx.fillStyle = '#5a3a22';
      roundRect(ctx, x + 18, y + 170, w - 36, 190, 8);
      ctx.fill();
      ctx.strokeStyle = P.brass;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = P.brass;
      ctx.beginPath();
      ctx.arc(x + w - 30, y + 265, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pendulum, still when the clock is stopped, swinging once it is fixed.
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 380);
    ctx.lineTo(x + w / 2, y + 430);
    ctx.stroke();
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 440, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawKeyHook(ctx, state) {
    var x = 330;
    var y = 300;
    ctx.fillStyle = '#8a6a3f';
    ctx.fillRect(x - 30, y - 6, 60, 10);
    ctx.fillStyle = P.beam;
    ctx.fillRect(x - 34, y - 10, 6, 10);
    ctx.fillRect(x + 28, y - 10, 6, 10);
    if (!CA.flag(state, 'keyTaken')) {
      ctx.strokeStyle = P.gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x, y + 26, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + 36);
      ctx.lineTo(x, y + 62);
      ctx.moveTo(x, y + 52);
      ctx.lineTo(x + 10, y + 52);
      ctx.moveTo(x, y + 62);
      ctx.lineTo(x + 10, y + 62);
      ctx.stroke();
    }
  }

  function drawWorkbench(ctx, state) {
    var x = 830;
    var y = 470;
    ctx.fillStyle = '#3a2210';
    ctx.fillRect(x, y, 330, 16);
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(x, y, 330, 8);
    ctx.fillStyle = '#2a180c';
    ctx.fillRect(x + 14, y + 16, 18, FLOOR - y - 16);
    ctx.fillRect(x + 298, y + 16, 18, FLOOR - y - 16);
    // Tools and gears scattered on the bench.
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(x + 60, y - 4, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 250, y - 4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 140, y - 2);
    ctx.lineTo(x + 200, y - 2);
    ctx.stroke();
    drawMusicBox(ctx, state, x + 175, y - 62);
  }

  function drawMusicBox(ctx, state, cx, baseY) {
    var fixed = CA.flag(state, 'boxFixed');
    // Little wooden box with a brass lid.
    ctx.fillStyle = fixed ? '#7a4a22' : '#5a3a22';
    roundRect(ctx, cx - 42, baseY, 84, 52, 6);
    ctx.fill();
    ctx.strokeStyle = '#241608';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = P.brass;
    ctx.fillRect(cx - 42, baseY, 84, 10);
    // The dancer on top, spinning once the box is fixed.
    ctx.fillStyle = P.goldLight;
    ctx.beginPath();
    ctx.arc(cx, baseY - 16, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c96a8a';
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 10);
    ctx.lineTo(cx - 12, baseY + 2);
    ctx.lineTo(cx + 12, baseY + 2);
    ctx.closePath();
    ctx.fill();
    if (fixed) {
      ctx.strokeStyle = 'rgba(255, 217, 138, 0.9)';
      ctx.lineWidth = 2;
      for (var i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(cx, baseY - 6, 18 + i * 9, -0.6, 0.9);
        ctx.stroke();
      }
    }
  }

  function drawRoundWindow(ctx, state, timeMs) {
    var cx = 1020;
    var cy = 205;
    var r = 92;
    var open = CA.flag(state, 'windowOpen');
    // Moonlight shaft across the floor when the window is open.
    if (open) {
      var shaft = ctx.createLinearGradient(cx, cy, cx - 260, FLOOR);
      shaft.addColorStop(0, 'rgba(244, 234, 208, 0.20)');
      shaft.addColorStop(1, 'rgba(244, 234, 208, 0.0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(cx - 60, cy + 40);
      ctx.lineTo(cx + 60, cy + 40);
      ctx.lineTo(cx - 120, FLOOR);
      ctx.lineTo(cx - 340, FLOOR);
      ctx.closePath();
      ctx.fill();
    }
    // Frame.
    ctx.fillStyle = '#2a180c';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    ctx.fill();
    var sky = ctx.createRadialGradient(cx - 20, cy - 20, 10, cx, cy, r);
    sky.addColorStop(0, '#5a6ea8');
    sky.addColorStop(1, '#1b2340');
    ctx.fillStyle = sky;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // Moon and stars behind the glass.
    ctx.fillStyle = P.moon;
    ctx.beginPath();
    ctx.arc(cx + 26, cy - 30, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8e0';
    for (var i = 0; i < 14; i += 1) {
      var sx = cx - r + 12 + seeded(i + 40) * (r * 2 - 24);
      var sy = cy - r + 12 + seeded(i + 90) * (r * 2 - 24);
      ctx.globalAlpha = 0.5 + seeded(i + 3) * 0.5;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Mullions.
    ctx.strokeStyle = '#2a180c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
    if (open) {
      ctx.fillStyle = 'rgba(244, 234, 208, 0.85)';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('open to the terrace', cx, cy + r + 26);
    }
  }

  function drawWallPoster(ctx) {
    // Grandfather's framed blueprint of the attic clock, filling the bare wall.
    var x = 480;
    var y = 130;
    var w = 170;
    var h = 130;
    ctx.fillStyle = '#241608';
    ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 62, y + 62, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 118, y + 78, 20, 0, Math.PI * 2);
    ctx.stroke();
    for (var i = 0; i < 8; i += 1) {
      var a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + 62 + Math.cos(a) * 34, y + 62 + Math.sin(a) * 34);
      ctx.lineTo(x + 62 + Math.cos(a) * 42, y + 62 + Math.sin(a) * 42);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a3a22';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Keeping of Time', x + w / 2, y + h - 10);
    ctx.textAlign = 'left';
  }

  function drawWallShelf(ctx) {
    // A shelf of oil jars and spare springs above the workbench side.
    var x = 700;
    var y = 250;
    ctx.fillStyle = '#2a180c';
    ctx.fillRect(x, y, 130, 10);
    var jarColors = ['#3f8f7a', '#b45a2e', '#c9973f'];
    for (var i = 0; i < 3; i += 1) {
      ctx.fillStyle = jarColors[i];
      ctx.fillRect(x + 12 + i * 42, y - 34, 26, 34);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(x + 16 + i * 42, y - 30, 6, 26);
    }
  }

  function drawBooksAndGears(ctx) {
    // A stack of books by the clock.
    var colors = ['#7a2e1e', '#2e5a4a', '#3f5a8a'];
    for (var i = 0; i < 3; i += 1) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(250, 566 - i * 16, 90 - i * 8, 14);
    }
    // Loose gears on the floor.
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(700, 628, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(760, 636, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDust(ctx, timeMs) {
    ctx.fillStyle = 'rgba(255, 230, 170, 0.5)';
    for (var i = 0; i < 26; i += 1) {
      var x = seeded(i + 200) * W;
      var y = 60 + seeded(i + 300) * 480;
      var drift = Math.sin(timeMs / 1400 + i) * 8;
      var twinkle = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(timeMs / 700 + i * 2.1));
      ctx.globalAlpha = twinkle;
      ctx.fillRect(x + drift, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawAttic(ctx, state, timeMs) {
    var wall = ctx.createLinearGradient(0, 0, 0, FLOOR);
    wall.addColorStop(0, P.wallDark);
    wall.addColorStop(0.55, P.wall);
    wall.addColorStop(1, P.wallLight);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, FLOOR);
    // Wall planks.
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.3)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 10; i += 1) {
      var y = 60 + i * 56;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    drawBeams(ctx);
    drawRoundWindow(ctx, state, timeMs);
    drawWallPoster(ctx);
    drawWallShelf(ctx);
    drawGrandfatherClock(ctx, state);
    drawKeyHook(ctx, state);
    drawWorkbench(ctx, state);
    drawBooksAndGears(ctx);
    drawPlankFloor(ctx);
    drawRug(ctx);
    drawDust(ctx, timeMs);
  }

  function drawTerrace(ctx, state, timeMs) {
    var sky = ctx.createLinearGradient(0, 0, 0, 460);
    sky.addColorStop(0, '#0e1330');
    sky.addColorStop(0.6, P.skyNight);
    sky.addColorStop(1, P.skyDusk);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 470);
    // Stars.
    for (var i = 0; i < 90; i += 1) {
      var sx = seeded(i + 500) * W;
      var sy = seeded(i + 700) * 380;
      var tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(timeMs / 900 + i));
      ctx.globalAlpha = tw;
      ctx.fillStyle = '#fff8e0';
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // The constellation, lit once the finale lands.
    if (CA.flag(state, 'finaleDone')) {
      var stars = [[640, 90], [700, 130], [760, 90], [820, 140], [700, 190], [640, 150]];
      ctx.strokeStyle = 'rgba(255, 217, 138, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(stars[0][0], stars[0][1]);
      for (var s = 1; s < stars.length; s += 1) ctx.lineTo(stars[s][0], stars[s][1]);
      ctx.closePath();
      ctx.stroke();
      for (var q = 0; q < stars.length; q += 1) {
        ctx.fillStyle = P.goldLight;
        ctx.beginPath();
        ctx.arc(stars[q][0], stars[q][1], 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Moon.
    ctx.fillStyle = P.moon;
    ctx.beginPath();
    ctx.arc(180, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9cba6';
    ctx.beginPath();
    ctx.arc(165, 100, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(195, 125, 7, 0, Math.PI * 2);
    ctx.fill();
    // Rooftops below.
    ctx.fillStyle = '#141024';
    var roofs = [[0, 430, 260, 90], [240, 400, 300, 120], [520, 440, 280, 80], [780, 410, 260, 110], [1020, 440, 260, 80]];
    for (var r = 0; r < roofs.length; r += 1) {
      ctx.fillRect(roofs[r][0], roofs[r][1], roofs[r][2], roofs[r][3]);
      ctx.beginPath();
      ctx.moveTo(roofs[r][0], roofs[r][1]);
      ctx.lineTo(roofs[r][0] + roofs[r][2] / 2, roofs[r][1] - 42);
      ctx.lineTo(roofs[r][0] + roofs[r][2], roofs[r][1]);
      ctx.closePath();
      ctx.fill();
    }
    // Warm windows in the town.
    ctx.fillStyle = 'rgba(255, 200, 100, 0.85)';
    for (var wnd = 0; wnd < 16; wnd += 1) {
      ctx.fillRect(40 + seeded(wnd + 11) * 1180, 430 + seeded(wnd + 31) * 60, 8, 10);
    }
    drawPlankFloor(ctx);
    // The terrace railing.
    ctx.fillStyle = '#2a180c';
    ctx.fillRect(0, 470, W, 10);
    for (var b = 0; b < 13; b += 1) ctx.fillRect(30 + b * 100, 480, 12, 120);
    drawSundial(ctx);
    drawTelescope(ctx, state);
    drawWeatherVane(ctx, state, timeMs);
    drawPigeon(ctx);
  }

  function drawSundial(ctx) {
    var cx = 240;
    var baseY = 560;
    ctx.fillStyle = '#8a8a7a';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 34, 62, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b5b5a5';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 28, 52, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.moveTo(cx - 8, baseY + 28);
    ctx.lineTo(cx + 26, baseY - 6);
    ctx.lineTo(cx + 8, baseY + 28);
    ctx.closePath();
    ctx.fill();
  }

  function drawTelescope(ctx, state) {
    var cx = 880;
    var baseY = 470;
    // Tripod.
    ctx.strokeStyle = '#2a180c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, baseY + 40);
    ctx.lineTo(cx - 34, FLOOR);
    ctx.moveTo(cx, baseY + 40);
    ctx.lineTo(cx + 34, FLOOR);
    ctx.moveTo(cx, baseY + 40);
    ctx.lineTo(cx, FLOOR);
    ctx.stroke();
    // Tube, tilted at the sky.
    ctx.save();
    ctx.translate(cx, baseY + 20);
    ctx.rotate(-0.5);
    var tube = ctx.createLinearGradient(-90, 0, 90, 0);
    tube.addColorStop(0, '#8a6a2f');
    tube.addColorStop(0.5, P.brass);
    tube.addColorStop(1, '#6b4a1f');
    ctx.fillStyle = tube;
    roundRect(ctx, -90, -16, 180, 32, 12);
    ctx.fill();
    ctx.fillStyle = '#1b2340';
    ctx.beginPath();
    ctx.arc(92, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (CA.flag(state, 'finaleDone')) {
      ctx.strokeStyle = 'rgba(255, 217, 138, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 90, baseY - 40);
      ctx.lineTo(cx + 190, baseY - 120);
      ctx.stroke();
    }
  }

  function drawWeatherVane(ctx, state, timeMs) {
    var x = 1150;
    var spun = CA.flag(state, 'vaneSpun');
    var sway = spun ? Math.sin(timeMs / 300) * 0.25 : Math.sin(timeMs / 2400) * 0.06;
    ctx.strokeStyle = '#1a1208';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 330);
    ctx.stroke();
    ctx.save();
    ctx.translate(x, 340);
    ctx.rotate(sway);
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(34, 0);
    ctx.lineTo(22, -8);
    ctx.lineTo(22, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(34, 0);
    ctx.lineTo(52, -10);
    ctx.lineTo(52, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.arc(x, 330, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPigeon(ctx) {
    var x = 560;
    var y = 462;
    ctx.fillStyle = '#7a8a9a';
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 20, y - 16, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.moveTo(x + 30, y - 18);
    ctx.lineTo(x + 40, y - 14);
    ctx.lineTo(x + 30, y - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(x + 23, y - 19, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  CA.scene = {
    roundRect: roundRect,
    drawAttic: drawAttic,
    drawTerrace: drawTerrace,
    drawMusicBox: drawMusicBox,
  };
})();
