// The Clockmaker's Attic — inventory.js
// The inventory strip along the bottom of the screen: the objects Mara carries,
// drawn as little icons with their names, and the click-to-select that lets her
// use one on a hotspot. The strip always shows at least the lantern and the
// notebook she starts with.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});
  var P = CA.palette;
  var SLOT_W = 148;
  var SLOT_H = 52;

  /** The strip's slot rectangles, laid out from the left in inventory order. */
  function slotRects(state) {
    var top = CA.config.inventoryTop + 8;
    var rects = [];
    for (var i = 0; i < state.inventory.length; i += 1) {
      rects.push({ x: 16 + i * (SLOT_W + 10), y: top, w: SLOT_W, h: SLOT_H, item: state.inventory[i] });
    }
    return rects;
  }

  function slotAt(state, x, y) {
    var rects = slotRects(state);
    for (var i = 0; i < rects.length; i += 1) {
      if (CA.hotspots.pointInRect(x, y, rects[i])) return rects[i];
    }
    return null;
  }

  function drawItemIcon(ctx, itemId, cx, cy, scale) {
    var s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    if (itemId === 'lantern') {
      ctx.strokeStyle = P.gold;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -8, 5, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(-11, -8, 22, 24);
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(-7, -4, 14, 15);
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(-13, 16, 26, 4);
    } else if (itemId === 'notebook') {
      ctx.fillStyle = '#7a2e1e';
      ctx.fillRect(-11, -14, 22, 28);
      ctx.fillStyle = '#f7e8c8';
      ctx.fillRect(-8, -11, 16, 22);
      ctx.strokeStyle = '#7a2e1e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, -4);
      ctx.lineTo(4, -4);
      ctx.moveTo(-4, 2);
      ctx.lineTo(4, 2);
      ctx.moveTo(-4, 8);
      ctx.lineTo(2, 8);
      ctx.stroke();
    } else if (itemId === 'brassKey') {
      ctx.strokeStyle = P.gold;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-6, -6, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(12, 12);
      ctx.moveTo(8, 8);
      ctx.lineTo(13, 3);
      ctx.moveTo(12, 12);
      ctx.lineTo(16, 8);
      ctx.stroke();
    } else if (itemId === 'cog') {
      ctx.fillStyle = P.gold;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241608';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      for (var i = 0; i < 8; i += 1) {
        var a = (i / 8) * Math.PI * 2;
        ctx.save();
        ctx.translate(Math.cos(a) * 14, Math.sin(a) * 14);
        ctx.rotate(a);
        ctx.fillStyle = P.gold;
        ctx.fillRect(-2.5, -5, 5, 10);
        ctx.restore();
      }
    } else if (itemId === 'starChart') {
      ctx.fillStyle = '#1b2340';
      ctx.fillRect(-12, -15, 24, 30);
      ctx.strokeStyle = P.goldLight;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-12, -15, 24, 30);
      ctx.fillStyle = '#fff8e0';
      ctx.beginPath();
      ctx.arc(-5, -6, 2, 0, Math.PI * 2);
      ctx.arc(5, -2, 2, 0, Math.PI * 2);
      ctx.arc(0, 7, 2, 0, Math.PI * 2);
      ctx.arc(7, 9, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 217, 138, 0.8)';
      ctx.beginPath();
      ctx.moveTo(-5, -6);
      ctx.lineTo(5, -2);
      ctx.lineTo(0, 7);
      ctx.lineTo(7, 9);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInventoryStrip(ctx, state) {
    var top = CA.config.inventoryTop;
    ctx.fillStyle = P.inventoryBg;
    ctx.fillRect(0, top, CA.config.width, CA.config.height - top);
    ctx.strokeStyle = P.inventoryEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.lineTo(CA.config.width, top);
    ctx.stroke();
    ctx.fillStyle = '#c9973f';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 16, top - 8 + 0);
    var rects = slotRects(state);
    for (var i = 0; i < rects.length; i += 1) {
      var r = rects[i];
      var selected = state.selectedItem === r.item;
      ctx.fillStyle = selected ? '#4a3416' : '#31200f';
      CA.scene.roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffd98a' : '#6b4a2c';
      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.stroke();
      drawItemIcon(ctx, r.item, r.x + 26, r.y + r.h / 2, 1);
      ctx.fillStyle = selected ? '#ffd98a' : '#f7e8c8';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(CA.itemDefs[r.item].name, r.x + 48, r.y + 22);
      ctx.fillStyle = '#c9a86a';
      ctx.font = '12px Georgia, serif';
      ctx.fillText(selected ? 'Selected — click a hotspot' : 'Click to select', r.x + 48, r.y + 40);
    }
    // The hint on the right of the strip.
    ctx.fillStyle = '#c9a86a';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Tab: next hotspot  •  Enter: use  •  Esc: help', CA.config.width - 16, top + 40);
    ctx.textAlign = 'left';
  }

  CA.inventory = {
    slotRects: slotRects,
    slotAt: slotAt,
    drawItemIcon: drawItemIcon,
    drawInventoryStrip: drawInventoryStrip,
  };
})();
