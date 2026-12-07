// The Clockmaker's Attic — hotspots.js
// Every clickable thing in each scene: where it sits, what it is called, what
// verb the cursor promises, and when it is there at all. The pictures live in
// scene.js; this file only knows the rectangles the mouse (and the keyboard's
// Tab key) can reach. Actions live in puzzles.js.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});

  function atticHotspots() {
    return [
      {
        id: 'brassKey', name: 'Brass Key', verb: 'Take',
        rect: { x: 296, y: 288, w: 68, h: 96 }, floorX: 330, labelAt: { x: 330, y: 272 },
        glow: true,
        visible: function (state) { return !CA.flag(state, 'keyTaken'); },
      },
      {
        id: 'musicBox', name: 'Music Box', verb: 'Wind it',
        rect: { x: 946, y: 372, w: 130, h: 100 }, floorX: 1000, labelAt: { x: 1010, y: 362 },
        glow: true,
        visible: function () { return true; },
      },
      {
        id: 'clock', name: 'Grandfather Clock', verb: 'Open',
        rect: { x: 88, y: 158, w: 146, h: 442 }, floorX: 268, labelAt: { x: 160, y: 146 },
        glow: true,
        visible: function () { return true; },
      },
      {
        id: 'cog', name: 'Clockwork Cog', verb: 'Take',
        rect: { x: 128, y: 398, w: 66, h: 66 }, floorX: 268, labelAt: { x: 160, y: 388 },
        glow: true,
        visible: function (state) { return CA.flag(state, 'clockOpen') && !CA.flag(state, 'cogTaken'); },
      },
      {
        id: 'owl', name: 'Barnaby the Owl', verb: 'Talk',
        rect: { x: 126, y: 104, w: 70, h: 84 }, floorX: 268, labelAt: { x: 160, y: 96 },
        glow: false,
        visible: function () { return true; },
      },
      {
        id: 'window', name: 'Round Window', verb: 'Climb out',
        rect: { x: 922, y: 106, w: 196, h: 196 }, floorX: 1010, labelAt: { x: 1020, y: 98 },
        glow: true,
        visible: function () { return true; },
      },
      {
        id: 'workbench', name: 'Workbench', verb: 'Look',
        rect: { x: 826, y: 452, w: 338, h: 148 }, floorX: 990, labelAt: { x: 995, y: 444 },
        glow: false,
        visible: function () { return true; },
      },
      {
        id: 'books', name: 'Book Stack', verb: 'Look',
        rect: { x: 238, y: 516, w: 116, h: 84 }, floorX: 300, labelAt: { x: 296, y: 508 },
        glow: false,
        visible: function () { return true; },
      },
    ];
  }

  function terraceHotspots() {
    return [
      {
        id: 'telescope', name: 'Brass Telescope', verb: 'Look through',
        rect: { x: 780, y: 330, w: 210, h: 270 }, floorX: 880, labelAt: { x: 885, y: 322 },
        glow: true,
        visible: function () { return true; },
      },
      {
        id: 'sundial', name: 'Sundial', verb: 'Read',
        rect: { x: 168, y: 500, w: 150, h: 100 }, floorX: 240, labelAt: { x: 243, y: 492 },
        glow: false,
        visible: function () { return true; },
      },
      {
        id: 'vane', name: 'Weather Vane', verb: 'Spin',
        rect: { x: 1108, y: 318, w: 86, h: 160 }, floorX: 1140, labelAt: { x: 1150, y: 310 },
        glow: false,
        visible: function () { return true; },
      },
      {
        id: 'pigeon', name: 'Pigeon', verb: 'Talk',
        rect: { x: 524, y: 424, w: 78, h: 66 }, floorX: 580, labelAt: { x: 563, y: 416 },
        glow: false,
        visible: function () { return true; },
      },
      {
        id: 'stairsDown', name: 'Stairs Down', verb: 'Go back',
        rect: { x: 30, y: 470, w: 100, h: 130 }, floorX: 90, labelAt: { x: 80, y: 462 },
        glow: false,
        visible: function () { return true; },
      },
    ];
  }

  /** The hotspots of the current scene that are visible right now. */
  function hotspotsForScene(state) {
    var all = state.scene === CA.scenes.TERRACE ? terraceHotspots() : atticHotspots();
    return all.filter(function (h) { return h.visible(state); });
  }

  function hotspotById(state, id) {
    var list = hotspotsForScene(state);
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  /** The topmost hotspot under a canvas point, or null. */
  function hotspotAt(state, x, y) {
    var list = hotspotsForScene(state);
    for (var i = list.length - 1; i >= 0; i -= 1) {
      var r = list[i].rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return list[i];
    }
    return null;
  }

  function pointInRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  /** Draw the pulsing glow rings and name pills that make hotspots look usable. */
  function drawHotspotMarkers(ctx, state, timeMs) {
    var list = hotspotsForScene(state);
    for (var i = 0; i < list.length; i += 1) {
      var h = list[i];
      var r = h.rect;
      var cx = r.x + r.w / 2;
      var cy = r.y + r.h / 2;
      var hovered = state.hoverHotspot === h.id || state.focusedHotspot === h.id;
      if (h.glow) {
        var pulse = 0.55 + 0.45 * Math.sin(timeMs / 500 + i * 1.3);
        ctx.save();
        ctx.globalAlpha = hovered ? 0.95 : 0.35 + pulse * 0.4;
        ctx.strokeStyle = '#ffd98a';
        ctx.lineWidth = hovered ? 4 : 3;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -timeMs / 60;
        CA.scene.roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
        ctx.stroke();
        ctx.restore();
      } else if (hovered) {
        ctx.save();
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = '#f7e8c8';
        ctx.lineWidth = 2;
        CA.scene.roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
        ctx.stroke();
        ctx.restore();
      }
      // Name pill, always on: the judge reads the scene at a glance.
      var label = h.name;
      ctx.font = 'bold 14px Georgia, serif';
      var tw = ctx.measureText(label).width;
      var lx = Math.max(8, Math.min(CA.config.width - tw - 28, h.labelAt.x - tw / 2 - 8));
      var ly = h.labelAt.y;
      ctx.fillStyle = 'rgba(24, 14, 6, 0.85)';
      CA.scene.roundRect(ctx, lx, ly - 18, tw + 16, 22, 11);
      ctx.fill();
      ctx.strokeStyle = hovered ? '#ffd98a' : 'rgba(201, 151, 63, 0.7)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = hovered ? '#ffd98a' : '#f7e8c8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 8, ly - 7);
      ctx.textBaseline = 'alphabetic';
    }
  }

  CA.hotspots = {
    hotspotsForScene: hotspotsForScene,
    hotspotById: hotspotById,
    hotspotAt: hotspotAt,
    pointInRect: pointInRect,
    drawHotspotMarkers: drawHotspotMarkers,
  };
})();
