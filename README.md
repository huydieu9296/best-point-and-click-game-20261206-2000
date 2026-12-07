# The Clockmaker's Attic

[![Point and Click](https://img.shields.io/badge/genre-point--and--click-gold)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Offline](https://img.shields.io/badge/plays-offline-brightgreen)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Node 22](https://img.shields.io/badge/node-%3E%3D22.18-blue)](https://nodejs.org/en/download)

A complete, original point-and-click adventure that runs offline in a desktop
browser from static files. Mara, the young clockmaker's apprentice, wakes her
grandfather's attic: the clock stopped at midnight, and so did the whole house.

## How to play

Serve `game/` and open it in desktop Chrome:

```sh
node serve.ts
# game/ is on http://localhost:8080
```

- **Click a hotspot** — Mara walks over and uses it.
- **Click an inventory item, then a hotspot** — use the item there.
- **Tab / Shift+Tab** — move between hotspots · **Enter** — use the focused one
- **1–9** — jump to a hotspot · **I** — pick the next inventory item
- **M** — sound on/off · **Esc** — help · **R** — play again after the win

## The story in three steps

1. Take the **Brass Key** and open the **Grandfather Clock** — a cog waits inside.
2. Fit the **Cog** into the **Music Box** — Barnaby the clockwork owl wakes and
   remembers everything, and hands Mara his **Star Chart**.
3. Climb out the **Round Window** to the rooftop terrace and use the chart on
   the **Brass Telescope** to read the Clockwork Constellation.

Two scenes (the attic, the terrace), eight attic hotspots and five on the
terrace, an NPC who remembers what you did, a walking heroine, a cursor that
tells you what each click will do, and WebAudio sound synthesized in code —
no files, no network, no build step.

## Layout

| File | One job |
| --- | --- |
| `game/index.html` | The page: canvas plus the scripts, in load order |
| `game/src/config.js` | Sizes, palette, items, points |
| `game/src/state.js` | A fresh game state and its small helpers |
| `game/src/audio.js` | All sound, synthesized with WebAudio |
| `game/src/scene.js` | The painted attic and terrace backgrounds |
| `game/src/characters.js` | Mara's walk and Barnaby the owl |
| `game/src/hotspots.js` | Every clickable thing, and its markers |
| `game/src/dialogue.js` | Lines, memory, and the dialogue box |
| `game/src/inventory.js` | The inventory strip |
| `game/src/puzzles.js` | The three-step chain and every hotspot's action |
| `game/src/input.js` | Mouse and keyboard |
| `game/src/render.js` | One frame, in order |
| `game/src/shots.js` | The staged screenshot scenes |
| `game/src/main.js` | Boot and the game loop |
| `main.ts` | The hand-in program: copies `game/` + `screenshots/`, writes `dossier.json` |
| `serve.ts` | A tiny static server for local play |

## Screenshots

Four real renders of the game, taken in Chromium at 1280×720 —
`1-cover.jpg` (the attic, dialogue on screen, two objects in the strip),
`2-play.jpg` (mid-puzzle), `3-scene2.jpg` (the terrace), `4-win.jpg` (the win).

## License

MIT — see [LICENSE](LICENSE).
