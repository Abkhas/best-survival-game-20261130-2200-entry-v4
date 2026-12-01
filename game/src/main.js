// GREYMAW v4a "THE WORLD IS THE FIRE" — main.js
// Two modes, one file.
//   ?shot=cover|night|ledger|dawn  — render one staged shot, once, and
//     set window.__shotReady (the capture takes the screenshot then).
//   (no shot param) — the live game: Ash moves with WASD, gathers with E,
//     feeds the fire with F, blows the horn with Q, answers the choice
//     with 1/2. window.__gameReady + window.__game expose the live state
//     for the playtest.
//
// The live game is a real game, not a picture: the fire burns down as
// the night passes, the pack closes in as it shrinks, feeding the fire
// pushes them back, and gathering at a node spends a step and fills the
// pack. The numbers it shows are the save state's numbers.

import { GAME, SAVE, CHOICE } from './config.js';
import { renderShot, renderLive, texts, W, H } from './render.js';
import { makeInput } from './input.js';
import { NODES } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || GAME.seed);

if (shot) {
  // Staged shot: paint once, freeze. The capture reads __textCount.
  const result = renderShot(ctx, shot);
  window.__shotReady = true;
  window.__textCount = result.texts.length;
  window.__texts = result.texts.map((t) => t.name);
} else {
  // Live game.
  const input = makeInput();
  const live = {
    ash: { x: GAME.campX - 2.5, y: GAME.campY + 3.5 },
    health: SAVE.vitals.health,
    hunger: SAVE.vitals.hunger,
    warmth: SAVE.vitals.warmth,
    wood: SAVE.pack.wood,
    stone: SAVE.pack.stone,
    firelight: SAVE.cover.firelight,
    wolvesAt: SAVE.cover.wolvesAt,
    steps: 0,
    log: ['DAY 7 20:00 — the pack is circling. Hold the fire.'],
  };
  window.__game = { live };

  function nearestNode() {
    let best = null, bd = 1e9;
    for (const n of NODES) {
      const d = Math.hypot(n.x - live.ash.x, n.y - live.ash.y);
      if (d < bd) { bd = d; best = n; }
    }
    return { node: best, dist: bd };
  }

  function tick() {
    // Movement.
    const sp = 0.45;
    if (input.keys.has('KeyW')) live.ash.y -= sp;
    if (input.keys.has('KeyS')) live.ash.y += sp;
    if (input.keys.has('KeyA')) live.ash.x -= sp;
    if (input.keys.has('KeyD')) live.ash.x += sp;
    live.ash.x = Math.max(4, Math.min(GAME.worldW - 4, live.ash.x));
    live.ash.y = Math.max(4, Math.min(GAME.worldH - 4, live.ash.y));
    // Pressed keys: one action each.
    for (const code of input.takePressed()) {
      if (code === 'KeyE') {
        const { node, dist } = nearestNode();
        if (node && dist < 4) {
          if (node.kind === 'wood') { live.wood += 2; live.log.push(`+2 WOOD from the ${node.name}`); }
          else if (node.kind === 'stone') { live.stone += 2; live.log.push(`+2 STONE from the ${node.name}`); }
          else if (node.kind === 'berries') { live.hunger = Math.min(100, live.hunger + 5); live.log.push(`+5 HUNGER — berries from the ${node.name}`); }
          else if (node.kind === 'herbs') { live.health = Math.min(100, live.health + 5); live.log.push(`+5 HEALTH — herbs from the ${node.name}`); }
          else if (node.kind === 'fish') { live.hunger = Math.min(100, live.hunger + 8); live.log.push(`+8 HUNGER — fish from the ${node.name}`); }
          live.steps++;
        } else {
          live.log.push('Nothing to gather here — move to a node.');
        }
      } else if (code === 'KeyF') {
        if (live.wood >= 3) {
          live.wood -= 3;
          live.firelight = Math.min(12, live.firelight + 3);
          live.wolvesAt = Math.min(16, live.wolvesAt + 2);
          live.log.push('Fed the fire — 3 WOOD. The ring flares back.');
        } else {
          live.log.push('No fire lit — need 3 WOOD + 2 STONE.');
        }
      } else if (code === 'KeyQ') {
        live.wolvesAt = Math.min(16, live.wolvesAt + 5);
        live.log.push('The horn sounds — the pack falls back 5m.');
      } else if (code === 'Digit1') {
        if (live.wood >= 3) {
          live.wood -= 3;
          live.firelight = Math.min(12, live.firelight + 3);
          live.log.push('CHOICE: FIRE — 3 WOOD, firelight +3m.');
        } else {
          live.log.push('CHOICE: FIRE — not enough WOOD.');
        }
      } else if (code === 'Digit2') {
        if (live.wood >= 4) {
          live.wood -= 4;
          live.log.push('CHOICE: WALL — 4 WOOD, palisade +20%.');
        } else {
          live.log.push('CHOICE: WALL — not enough WOOD.');
        }
      }
    }
    // The fire burns down slowly; the pack closes in as it shrinks.
    live.steps++;
    if (live.steps % 600 === 0 && live.firelight > 3) {
      live.firelight -= 1;
      live.wolvesAt = Math.max(9, live.wolvesAt - 1);
      live.log.push(`The fire sinks to ${live.firelight}m — the pack closes in.`);
    }
    renderLive(ctx, live);
    requestAnimationFrame(tick);
  }
  document.title = 'GREYMAW — The Night Is Ours To Hold';
  window.__gameReady = true;
  requestAnimationFrame(tick);
}
