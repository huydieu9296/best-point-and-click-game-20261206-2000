// The Clockmaker's Attic — characters.js
// The two characters, drawn in code so they read by silhouette: Mara, the young
// clockmaker's apprentice with her red scarf and brass goggles, who walks to
// whatever you click; and Barnaby, the old clockwork owl who remembers what you
// did and only wakes when his music box plays again.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});
  var FLOOR = CA.config.floorY;

  /** Mara's walk: move toward her target, bobbing, and report arrival. */
  function updateMaraWalk(state, dtSeconds) {
    if (state.maraTargetX === null) return;
    var speed = CA.config.walkSpeed;
    var dx = state.maraTargetX - state.maraX;
    var step = speed * dtSeconds;
    if (Math.abs(dx) <= step) {
      state.maraX = state.maraTargetX;
      state.maraTargetX = null;
      state.maraWalkPhase = 0;
      if (state.pendingAction) {
        var action = state.pendingAction;
        state.pendingAction = null;
        action();
      }
      return;
    }
    state.maraFacing = dx > 0 ? 1 : -1;
    state.maraX += Math.sign(dx) * step;
    state.maraWalkPhase += dtSeconds * 11;
  }

  /** Send Mara walking to a floor position, then run `onArrive` when she gets there. */
  function walkMaraTo(state, floorX, onArrive) {
    state.maraTargetX = Math.max(60, Math.min(CA.config.width - 60, floorX));
    state.pendingAction = onArrive || null;
  }

  function drawMara(ctx, state, timeMs) {
    var x = state.maraX;
    var walking = state.maraTargetX !== null;
    var bob = walking ? Math.abs(Math.sin(state.maraWalkPhase)) * 5 : Math.sin(timeMs / 900) * 1.5;
    var y = FLOOR - bob;
    var f = state.maraFacing;
    ctx.save();
    ctx.translate(x, y);
    // Mara is drawn a little larger than life: she has to read at a glance,
    // even with the dialogue box over her feet.
    ctx.scale(1.25, 1.25);
    // Shadow.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, bob, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs and boots.
    var legSwing = walking ? Math.sin(state.maraWalkPhase) * 9 : 0;
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-6, -52);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -52);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    ctx.fillStyle = '#241608';
    ctx.fillRect(-12 + legSwing, -6, 14, 7);
    ctx.fillRect(0 - legSwing, -6, 14, 7);
    // Dress: deep teal, flared, with a cream apron.
    ctx.fillStyle = '#2e6a5e';
    ctx.beginPath();
    ctx.moveTo(-8, -118);
    ctx.lineTo(8, -118);
    ctx.lineTo(20, -52);
    ctx.lineTo(-20, -52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath();
    ctx.moveTo(-6, -112);
    ctx.lineTo(6, -112);
    ctx.lineTo(12, -60);
    ctx.lineTo(-12, -60);
    ctx.closePath();
    ctx.fill();
    // Arms.
    ctx.strokeStyle = '#2e6a5e';
    ctx.lineWidth = 7;
    var armSwing = walking ? Math.sin(state.maraWalkPhase) * 7 : 2;
    ctx.beginPath();
    ctx.moveTo(-8, -112);
    ctx.lineTo(-16, -78 + armSwing);
    ctx.moveTo(8, -112);
    ctx.lineTo(16, -78 - armSwing);
    ctx.stroke();
    // Head, hair and brass goggles.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(0, -132, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.arc(0, -136, 15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-15, -136, 6, 26);
    ctx.fillRect(9, -136, 6, 26);
    // Goggles pushed up on her forehead.
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, -146, 6, 0, Math.PI * 2);
    ctx.arc(6, -146, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, -146);
    ctx.lineTo(12, -146);
    ctx.stroke();
    // The red scarf — Mara's silhouette.
    ctx.strokeStyle = '#b03a2a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-12, -120);
    ctx.quadraticCurveTo(0, -114, 12, -120);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, -118);
    ctx.quadraticCurveTo(18 + f * 4, -104, 14 + f * 8, -92);
    ctx.stroke();
    ctx.restore();
  }

  function drawBarnaby(ctx, state, timeMs) {
    // Perched on the crown of the grandfather clock.
    var x = 160;
    var y = 148;
    var awake = CA.flag(state, 'owlAwake');
    var blink = (timeMs % 3600) < 140;
    ctx.save();
    ctx.translate(x, y);
    // Barnaby is drawn larger and lighter than the clock he perches on, so he
    // reads as a character instead of a smudge on the wood.
    ctx.scale(1.35, 1.35);
    // Tail feathers.
    ctx.fillStyle = '#4a3a28';
    ctx.beginPath();
    ctx.moveTo(-10, 18);
    ctx.lineTo(-16, 34);
    ctx.lineTo(-4, 30);
    ctx.closePath();
    ctx.fill();
    // Body.
    var bodyGrad = ctx.createLinearGradient(0, -22, 0, 30);
    bodyGrad.addColorStop(0, '#a8825a');
    bodyGrad.addColorStop(1, '#7a5a36');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 4, 20, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Belly.
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.ellipse(0, 12, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wings.
    ctx.fillStyle = '#6b4a2c';
    ctx.beginPath();
    ctx.ellipse(-18, 4, 7, 18, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(18, 4, 7, 18, -0.25, 0, Math.PI * 2);
    ctx.fill();
    // Head tufts.
    ctx.fillStyle = '#5a4226';
    ctx.beginPath();
    ctx.moveTo(-14, -20);
    ctx.lineTo(-18, -32);
    ctx.lineTo(-8, -24);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -20);
    ctx.lineTo(18, -32);
    ctx.lineTo(8, -24);
    ctx.closePath();
    ctx.fill();
    // Eyes: shut while he sleeps, wide and gold once awake.
    if (awake && !blink) {
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.arc(-8, -14, 6, 0, Math.PI * 2);
      ctx.arc(8, -14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241608';
      ctx.beginPath();
      ctx.arc(-8, -14, 2.5, 0, Math.PI * 2);
      ctx.arc(8, -14, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#241608';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13, -14);
      ctx.lineTo(-3, -14);
      ctx.moveTo(3, -14);
      ctx.lineTo(13, -14);
      ctx.stroke();
    }
    // Beak.
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.lineTo(4, -8);
    ctx.lineTo(0, -2);
    ctx.closePath();
    ctx.fill();
    // A "Z" floats off him while he sleeps.
    if (!awake) {
      ctx.fillStyle = 'rgba(247, 232, 200, 0.85)';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      var floatY = Math.sin(timeMs / 600) * 3;
      ctx.fillText('z', 34, -30 + floatY);
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText('z', 46, -44 + floatY);
    }
    ctx.restore();
  }

  CA.characters = {
    updateMaraWalk: updateMaraWalk,
    walkMaraTo: walkMaraTo,
    drawMara: drawMara,
    drawBarnaby: drawBarnaby,
  };
})();
