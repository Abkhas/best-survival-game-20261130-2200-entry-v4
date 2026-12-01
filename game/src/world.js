// GREYMAW v4a "THE WORLD IS THE FIRE" — world.js
// The pine-island valley, laid out in metres. The camp is fixed at the
// centre; the lake is east, the ruined cabin west, the stone circle north,
// the beacon south. Everything the sheets show is placed here, once, from
// the seed — the shots and the live game read the same layout.
//
// Coordinates: x east, y south, metres. The campfire is the origin of the
// hunt: the firelight ring is centred on it, and every wolf distance is
// measured from it.

import { GAME, WOLVES } from './config.js';
import { mulberry32, rollInt, roll } from './random.js';

const CX = GAME.campX;
const CY = GAME.campY;

// --- Structures (drawn, not labelled — only the fire + beacon carry a
// label, because only they have a CHANGING state) ---
export const STRUCTURES = [
  { id: 'campfire', name: 'CAMPFIRE', x: CX, y: CY, r: 1.2 },
  { id: 'shelter', name: 'SHELTER', x: CX - 7, y: CY + 2, r: 2.2 },
  { id: 'palisade', name: 'PALISADE', x: CX, y: CY, r: 13, ring: true },
  { id: 'spiketrap', name: 'SPIKE TRAP', x: CX + 7, y: CY + 9, r: 1.4 },
  { id: 'dryingrack', name: 'DRYING RACK', x: CX - 9, y: CY + 7, r: 1.6 },
  { id: 'workbench', name: 'WORKBENCH', x: CX + 9, y: CY + 7, r: 1.8 },
  { id: 'smokehouse', name: 'SMOKEHOUSE', x: CX + 11, y: CY + 1, r: 2.0 },
  { id: 'beacon', name: 'BEACON', x: CX + 6, y: CY - 10, r: 1.6 },
  { id: 'woodpile', name: 'WOODPILE', x: CX - 3, y: CY - 2, r: 1.4 },
  { id: 'lamppost1', name: 'LAMP POST', x: CX - 12, y: CY + 3, r: 0.8 },
  { id: 'lamppost2', name: 'LAMP POST', x: CX + 14, y: CY - 5, r: 0.8 },
  { id: 'watchtower', name: 'WATCH TOWER', x: CX - 11, y: CY - 7, r: 1.8 },
  { id: 'runecircle', name: 'RUNE CIRCLE', x: CX, y: CY - 15, r: 3.2 },
  { id: 'sign', name: 'FIRELIGHT SHRINKS', x: CX + 3, y: CY + 11, r: 1.0 },
];

// --- Landmarks ---
export const LANDMARKS = {
  lake: { name: 'THE LAKE', x: CX + 26, y: CY + 2, rx: 12, ry: 8 },
  cabin: { name: 'RUINED CABIN', x: CX - 20, y: CY - 6, w: 8, h: 6 },
  stones: { name: 'STONE CIRCLE', x: CX, y: CY - 15, r: 3.2 },
};

// --- Gather nodes (the sim gathers from these; the live game too) ---
export const NODES = [
  { kind: 'wood', name: 'PINE', x: CX - 16, y: CY + 10 },
  { kind: 'wood', name: 'PINE', x: CX + 14, y: CY + 12 },
  { kind: 'wood', name: 'PINE', x: CX - 18, y: CY - 12 },
  { kind: 'wood', name: 'PINE', x: CX + 18, y: CY - 14 },
  { kind: 'stone', name: 'BOULDER', x: CX - 14, y: CY - 16 },
  { kind: 'stone', name: 'BOULDER', x: CX + 16, y: CY + 16 },
  { kind: 'berries', name: 'BERRY BUSH', x: CX - 20, y: CY + 2 },
  { kind: 'berries', name: 'BERRY BUSH', x: CX + 20, y: CY - 2 },
  { kind: 'herbs', name: 'HERB BED', x: CX - 6, y: CY - 14 },
  { kind: 'herbs', name: 'HERB BED', x: CX + 6, y: CY + 14 },
  { kind: 'fish', name: 'FISHING SPOT', x: CX + 22, y: CY + 4 },
  { kind: 'fish', name: 'FISHING SPOT', x: CX + 24, y: CY - 2 },
];

// --- Pines: a seeded scatter ring around the clearing ---
// The clearing (r < 20m from the fire) stays open so the pack reads; the
// forest closes in beyond it, denser to the north and west.
export function buildPines(seed = GAME.seed) {
  const rng = mulberry32(seed * 331 + 7);
  const pines = [];
  for (let i = 0; i < 90; i++) {
    const ang = rng() * Math.PI * 2;
    const r = 20 + rng() * 26;
    const x = CX + Math.cos(ang) * r;
    const y = CY + Math.sin(ang) * r * 0.72;
    if (x < 2 || x > GAME.worldW - 2 || y < 2 || y > GAME.worldH - 2) continue;
    // Keep the lake clear.
    const lx = x - LANDMARKS.lake.x, ly = y - LANDMARKS.lake.y;
    if ((lx * lx) / (LANDMARKS.lake.rx * LANDMARKS.lake.rx) + (ly * ly) / (LANDMARKS.lake.ry * LANDMARKS.lake.ry) < 1.3) continue;
    pines.push({ x, y, h: roll(rng, 5, 9), w: roll(rng, 2.2, 3.4), lean: roll(rng, -0.12, 0.12), tier: rollInt(rng, 3, 5) });
  }
  return pines;
}

// --- Ground texture: seeded speckles (grass, moss, fallen needles) ---
export function buildGround(seed = GAME.seed) {
  const rng = mulberry32(seed * 571 + 29);
  const dots = [];
  for (let i = 0; i < 900; i++) {
    dots.push({
      x: roll(rng, 0, GAME.worldW), y: roll(rng, 0, GAME.worldH),
      r: roll(rng, 0.15, 0.6), tone: rollInt(rng, 0, 3),
    });
  }
  return dots;
}

// --- Wolf placements for each shot, in world metres from the fire ---
// Cover: the pack closing in, SABLE mid-lunge at the ring's edge.
// Night: wider — GREYMAW lunges now, the pack spread wider.
// Dawn: all eight retreating toward the treeline, tails to the camp.
export const SHOT_WOLVES = {
  cover: [
    { id: 'greymaw', x: CX - 11, y: CY - 9, face: 1 },
    { id: 'rust', x: CX + 12, y: CY - 6, face: -1 },
    { id: 'sable', x: CX + 9.5, y: CY + 4, face: -1, lunge: true },
    { id: 'frost', x: CX - 13, y: CY + 8, face: 1 },
    { id: 'bristle', x: CX + 12, y: CY + 10, face: -1 },
    { id: 'ashen', x: CX - 15, y: CY - 2, face: 1 },
    { id: 'kraa', x: CX + 13, y: CY - 11, face: -1 },
    { id: 'viper', x: CX - 10, y: CY + 12, face: 1 },
  ],
  night: [
    { id: 'greymaw', x: CX - 9.5, y: CY + 3, face: 1, lunge: true },
    { id: 'rust', x: CX + 14, y: CY - 8, face: -1 },
    { id: 'sable', x: CX - 12, y: CY - 10, face: 1 },
    { id: 'frost', x: CX + 11, y: CY + 12, face: -1 },
    { id: 'bristle', x: CX - 14, y: CY + 11, face: 1 },
    { id: 'ashen', x: CX + 16, y: CY + 2, face: -1 },
    { id: 'kraa', x: CX - 16, y: CY - 8, face: 1 },
    { id: 'viper', x: CX + 10, y: CY - 13, face: -1 },
  ],
  dawn: [
    { id: 'greymaw', x: CX - 16, y: CY - 12, face: -1, retreat: true },
    { id: 'rust', x: CX + 17, y: CY - 9, face: 1, retreat: true },
    { id: 'sable', x: CX + 15, y: CY + 8, face: 1, retreat: true },
    { id: 'frost', x: CX - 18, y: CY + 10, face: -1, retreat: true },
    { id: 'bristle', x: CX + 18, y: CY + 12, face: 1, retreat: true },
    { id: 'ashen', x: CX - 20, y: CY - 4, face: -1, retreat: true },
    { id: 'kraa', x: CX + 19, y: CY - 14, face: 1, retreat: true },
    { id: 'viper', x: CX - 14, y: CY + 15, face: -1, retreat: true },
  ],
};

export function wolfById(id) {
  return WOLVES.find((w) => w.id === id);
}
