// The Clockmaker's Attic — config.js
// Every fixed number the game runs on: the canvas size, the warm attic palette,
// the item catalogue and the points each puzzle step is worth. One place, so a
// tweak here never has to be hunted through the drawing code.
(function () {
  'use strict';

  var CA = window.CA || (window.CA = {});

  CA.config = {
    width: 1280,
    height: 720,
    // The painted scene lives above the inventory strip; the dialogue box floats
    // over the scene's lower edge.
    inventoryTop: 652,
    inventoryHeight: 68,
    floorY: 600,
    walkSpeed: 240,
    // Points: a finished game is 3 puzzle steps + the finale.
    points: { pickup: 25, clockOpen: 100, musicBox: 100, owlChart: 100, finale: 150 },
  };

  CA.palette = {
    wallDark: '#3a2417',
    wall: '#5a3a22',
    wallLight: '#7a5230',
    floorDark: '#2e1c10',
    floor: '#4a2f1c',
    floorLight: '#6b4a2c',
    beam: '#2a180c',
    gold: '#e8b64c',
    goldLight: '#ffd98a',
    brass: '#c9973f',
    cream: '#f7e8c8',
    ink: '#241608',
    dialogueBg: 'rgba(24, 14, 6, 0.92)',
    dialogueEdge: '#c9973f',
    inventoryBg: '#241608',
    inventoryEdge: '#6b4a2c',
    skyNight: '#1b2340',
    skyDusk: '#4a3a6e',
    moon: '#f4ead0',
    teal: '#3f8f7a',
    rust: '#b45a2e',
  };

  // The four objects the player can carry. Each has a short name for the strip
  // and a one-line description the tooltip shows.
  CA.itemDefs = {
    lantern: { name: 'Lantern', blurb: 'Warm light for dark corners.' },
    notebook: { name: 'Notebook', blurb: 'Mara’s notes: “The clock stopped at midnight.”' },
    brassKey: { name: 'Brass Key', blurb: 'Small, warm, and shaped like a tiny gear.' },
    cog: { name: 'Clockwork Cog', blurb: 'A toothed wheel, still humming faintly.' },
    starChart: { name: 'Star Chart', blurb: 'Barnaby’s map of the winter sky.' },
  };

  // The three scenes the story walks through, in order.
  CA.scenes = { ATTIC: 'attic', TERRACE: 'terrace' };
})();
