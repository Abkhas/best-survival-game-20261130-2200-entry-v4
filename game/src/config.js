// GREYMAW v4a "THE WORLD IS THE FIRE" — config.js
// The single source of truth. Every number the sheets show comes from here
// (or from the sim, which sums to these totals). Nothing is invented at
// render time: the cover, the night, the proof screen and the dawn all read
// the same save state, DAY 7, so the four shots are one run.
//
// The game: Ash, a woodcutter-forager, holds a pine-island camp through
// seven nights against a pack of EIGHT NAMED wolves. The firelight is a
// glowing circle on the ground; it shrinks as fuel burns (12m -> 9m -> 6m
// -> 3m) and the wolves close in as it shrinks. The pack is the game.
//
// v4a changes one thing about the pack: each wolf is a DIFFERENT SHAPE.
// The shape lives here, next to the name — body profile, tail, ears,
// posture, size, coat and eye colour — so the renderer draws eight
// silhouettes you can tell apart without reading a single label.

export const GAME = {
  title: 'GREYMAW',
  quote: 'THE NIGHT IS OURS TO HOLD.',
  hero: 'ASH',
  seed: 7,
  // World size in metres; the camp sits at the centre.
  worldW: 90,
  worldH: 64,
  campX: 45,
  campY: 32,
};

// One save state, DAY 7 — every shot reads these numbers.
export const SAVE = {
  day: 7,
  night: 7,
  // Vitals at dusk of night 7 (cover + night). Dawn reads the dawn values.
  vitals: { health: 87, hunger: 78, warmth: 76 },
  dawnVitals: { health: 82, hunger: 64, warmth: 71 },
  // What Ash carries at dusk of DAY 7, 20:00.
  pack: { wood: 24, stone: 17, berries: 12, herbs: 9, fish: 6, meat: 4, hide: 5, bone: 3, resin: 2, charcoal: 4 },
  // The run's REAL totals — the sim sums to exactly these.
  totals: {
    wood: 118, stone: 74, berries: 63, herbs: 31, fish: 24, meat: 18,
    crafted: 14, wolvesRepelled: 12, nightsSurvived: 6, beacon: 3, beaconMax: 5,
    steps: 1680, trapsSprung: 4, bossHits: 3,
  },
  // The firelight ladder, carved on the wooden sign in the camp.
  fireLadder: [12, 9, 6, 3],
  // Cover / night state: dusk of night 7, 20:00. Dawn: 06:00, day 8.
  cover: { firelight: 9, wolvesAt: 11, dawnIn: '1:58', time: '20:00' },
  night: { firelight: 9, wolvesAt: 11, dawnIn: '1:58', time: '20:00' },
  dawn: { firelight: 3, time: '06:00', nightsSurvived: 7 },
};

// The 8 NAMED wolves. Each is one individual: its own SHAPE first, then
// its colour, state and distance. The shape is what the eye reads:
//   body: 'massive' | 'broad' | 'stretched' | 'slim' | 'spiky' | 'arched' | 'sleek' | 'low'
//   tail: 'bushy' | 'down' | 'tucked' | 'high' | 'bristled' | 'raised' | 'long' | 'thin'
//   ears: 'torn' | 'upright' | 'back' | 'flat' | 'spiked' | 'up' | 'swept' | 'folded'
//   pose: 'circling' | 'prowling' | 'lunging' | 'stalking' | 'crouching' | 'howling' | 'perched' | 'slinking'
// GREYMAW is 1.5-2x the others, near-white, scarred, one ear torn.
// SABLE is small, dark, mid-lunge — the only wolf inside the ring's edge.
export const WOLVES = [
  { id: 'greymaw', name: 'GREYMAW', role: 'ALPHA', colour: '#ece9db', belly: '#cfc9b4', size: 1.8, body: 'massive', tail: 'bushy', ears: 'torn', pose: 'circling', mark: 'scar across the shoulder', state: 'CIRCLING', dist: 11, eye: '#ffb347', speed: 0.9 },
  { id: 'rust', name: 'RUST', role: 'PACK', colour: '#a5502a', belly: '#c98a5e', size: 1.25, body: 'broad', tail: 'down', ears: 'upright', pose: 'prowling', mark: 'rust blaze on the forehead', state: 'PROWLING', dist: 12, eye: '#ffd23e', speed: 1.2 },
  { id: 'sable', name: 'SABLE', role: 'PACK', colour: '#241f1c', belly: '#4a4238', size: 1.0, body: 'stretched', tail: 'tucked', ears: 'back', pose: 'lunging', mark: 'white chest patch', state: 'LUNGING', dist: 9.5, eye: '#ff5a3c', speed: 1.5 },
  { id: 'frost', name: 'FROST', role: 'PACK', colour: '#a8bdd0', belly: '#dbe7ef', size: 1.05, body: 'slim', tail: 'down', ears: 'flat', pose: 'stalking', mark: 'frost-white muzzle', state: 'STALKING', dist: 14, eye: '#7fe3ff', speed: 1.0 },
  { id: 'bristle', name: 'BRISTLE', role: 'PACK', colour: '#5e4630', belly: '#8a6b4d', size: 1.2, body: 'spiky', tail: 'bristled', ears: 'spiked', pose: 'crouching', mark: 'hackles raised like a brush', state: 'BRISTLING', dist: 12, eye: '#ffb347', speed: 0.8 },
  { id: 'ashen', name: 'ASHEN', role: 'PACK', colour: '#8a8578', belly: '#b5afa0', size: 1.0, body: 'arched', tail: 'raised', ears: 'up', pose: 'howling', mark: 'ash-grey, muzzle to the sky', state: 'HOWLING', dist: 16, eye: '#ffd23e', speed: 0.7 },
  { id: 'kraa', name: 'KRAA', role: 'PACK', colour: '#171312', belly: '#e8e2d4', size: 1.05, body: 'sleek', tail: 'long', ears: 'swept', pose: 'perched', mark: 'crow-black, white chest', state: 'CIRCLING', dist: 13, eye: '#ff5a3c', speed: 1.1 },
  { id: 'viper', name: 'VIPER', role: 'PACK', colour: '#4a5a3a', belly: '#7a8a5e', size: 0.9, body: 'low', tail: 'thin', ears: 'folded', pose: 'slinking', mark: 'pale stripe down the back', state: 'SLINKING', dist: 10, eye: '#a8ff7a', speed: 1.3 },
];

// 42 recipes — kiencx has 40, we must not look small. Four kinds.
// Shown as in-world variety (the camp's structures, Ash's tools, the food)
// and as the proof screen's big-number banner (shot 3). Every recipe has a
// real cost and a real effect in the sim.
export const RECIPES = [
  // TOOLS (10) — what Ash carries and swings.
  { id: 'axe', kind: 'TOOLS', name: 'WOOD AXE', cost: '3 WOOD + 2 STONE', effect: '+2 WOOD per chop' },
  { id: 'knife', kind: 'TOOLS', name: 'BONE KNIFE', cost: '2 BONE + 1 RESIN', effect: 'skin HIDE from wolves' },
  { id: 'spear', kind: 'TOOLS', name: 'HUNT SPEAR', cost: '4 WOOD + 2 STONE + 1 RESIN', effect: 'hit −12, keeps wolves at 3m' },
  { id: 'torch', kind: 'TOOLS', name: 'PINE TORCH', cost: '2 WOOD + 1 RESIN', effect: 'light 4m, wolves keep 2m' },
  { id: 'rod', kind: 'TOOLS', name: 'FISHING ROD', cost: '3 WOOD + 2 BONE', effect: 'fish the lake at dusk' },
  { id: 'hammer', kind: 'TOOLS', name: 'STONE HAMMER', cost: '4 STONE + 2 WOOD', effect: 'build 2x faster' },
  { id: 'snare', kind: 'TOOLS', name: 'SNARE WIRE', cost: '2 BONE + 1 RESIN', effect: 'trap a rabbit a night' },
  { id: 'lantern', kind: 'TOOLS', name: 'STORM LANTERN', cost: '3 WOOD + 2 CHARCOAL + 1 RESIN', effect: 'light 6m, never blows out' },
  { id: 'bow', kind: 'TOOLS', name: 'SHORT BOW', cost: '4 WOOD + 2 BONE', effect: 'hit −8 at 15m' },
  { id: 'spade', kind: 'TOOLS', name: 'DIGGING SPADE', cost: '3 WOOD + 2 STONE', effect: 'dig roots +2 HERBS' },
  // STRUCTURES (12) — what stands in the camp.
  { id: 'campfire', kind: 'STRUCTURES', name: 'CAMPFIRE', cost: '5 WOOD + 3 STONE', effect: 'firelight 12m — wolves will not cross it' },
  { id: 'shelter', kind: 'STRUCTURES', name: 'SHELTER', cost: '8 WOOD + 4 HIDE', effect: 'sleep safe, +10 WARMTH' },
  { id: 'palisade', kind: 'STRUCTURES', name: 'PALISADE', cost: '12 WOOD + 6 STONE', effect: 'joined stakes take −35% damage' },
  { id: 'spiketrap', kind: 'STRUCTURES', name: 'SPIKE TRAP', cost: '4 WOOD + 2 STONE', effect: 'a lunging wolf takes −10' },
  { id: 'dryingrack', kind: 'STRUCTURES', name: 'DRYING RACK', cost: '4 WOOD + 2 RESIN', effect: 'meat keeps 3 nights' },
  { id: 'workbench', kind: 'STRUCTURES', name: 'WORKBENCH', cost: '6 WOOD + 2 STONE', effect: 'craft tools at half cost' },
  { id: 'smokehouse', kind: 'STRUCTURES', name: 'SMOKEHOUSE', cost: '8 WOOD + 4 STONE', effect: 'smoke 4 MEAT a night' },
  { id: 'beacon', kind: 'STRUCTURES', name: 'SIGNAL BEACON', cost: '10 WOOD + 6 STONE + 4 RESIN', effect: 'rescue at dawn — 3/5 lit' },
  { id: 'woodpile', kind: 'STRUCTURES', name: 'WOODPILE', cost: '2 WOOD', effect: 'stores 20 WOOD by the fire' },
  { id: 'lamppost', kind: 'STRUCTURES', name: 'LAMP POST', cost: '3 WOOD + 1 CHARCOAL', effect: 'light 5m, holds the ring' },
  { id: 'watchtower', kind: 'STRUCTURES', name: 'WATCH TOWER', cost: '10 WOOD + 4 STONE', effect: 'see the pack at 25m' },
  { id: 'stonecircle', kind: 'STRUCTURES', name: 'RUNE CIRCLE', cost: '6 STONE', effect: 'old stones — wolves will not cross' },
  // FOOD (10) — what Ash eats and drinks.
  { id: 'roastmeat', kind: 'FOOD', name: 'ROAST MEAT', cost: '2 MEAT + 1 WOOD', effect: '+30 HUNGER' },
  { id: 'berrytea', kind: 'FOOD', name: 'BERRY TEA', cost: '3 BERRIES + 1 HERB', effect: '+20 HUNGER, +10 WARMTH' },
  { id: 'herbtea', kind: 'FOOD', name: 'HERB TEA', cost: '2 HERBS + 1 BERRY', effect: '+15 HEALTH' },
  { id: 'smokedfish', kind: 'FOOD', name: 'SMOKED FISH', cost: '2 FISH + 1 WOOD', effect: '+25 HUNGER, keeps 3 nights' },
  { id: 'poultice', kind: 'FOOD', name: 'HERBAL POULTICE', cost: '3 HERBS + 2 BERRIES', effect: '+30 HEALTH' },
  { id: 'charcoal', kind: 'FOOD', name: 'CHARCOAL', cost: '3 WOOD (in fire)', effect: 'fuel — firelight +3m' },
  { id: 'driedmeat', kind: 'FOOD', name: 'DRIED MEAT', cost: '2 MEAT (on rack)', effect: '+20 HUNGER, keeps 3 nights' },
  { id: 'rootstew', kind: 'FOOD', name: 'ROOT STEW', cost: '2 HERBS + 2 BERRIES + 1 FISH', effect: '+35 HUNGER, +10 HEALTH' },
  { id: 'pinebread', kind: 'FOOD', name: 'PINE BREAD', cost: '4 BERRIES + 2 HERBS', effect: '+25 HUNGER' },
  { id: 'bonebroth', kind: 'FOOD', name: 'BONE BROTH', cost: '2 BONE + 2 HERBS', effect: '+25 HEALTH, +15 WARMTH' },
  // GEAR (10) — what Ash wears and carries.
  { id: 'cloak', kind: 'GEAR', name: 'WOLF CLOAK', cost: '4 HIDE + 2 RESIN', effect: '+15 WARMTH at night' },
  { id: 'boots', kind: 'GEAR', name: 'HIDE BOOTS', cost: '3 HIDE + 1 RESIN', effect: 'move 20% faster' },
  { id: 'gloves', kind: 'GEAR', name: 'WORK GLOVES', cost: '2 HIDE', effect: 'gather +1 per node' },
  { id: 'satchel', kind: 'GEAR', name: 'FORAGER SATCHEL', cost: '3 HIDE + 2 WOOD', effect: 'carry +10 WOOD' },
  { id: 'quiver', kind: 'GEAR', name: 'BONE QUIVER', cost: '2 BONE + 2 HIDE', effect: 'carry +12 arrows' },
  { id: 'charm', kind: 'GEAR', name: 'RUNE CHARM', cost: '1 STONE + 1 RESIN', effect: 'wolves keep 1m further' },
  { id: 'waterskin', kind: 'GEAR', name: 'WATERSKIN', cost: '2 HIDE + 1 RESIN', effect: 'drink from the lake' },
  { id: 'bedroll', kind: 'GEAR', name: 'BEDROLL', cost: '3 HIDE + 2 WOOD', effect: 'sleep anywhere, +10 HEALTH' },
  { id: 'goggles', kind: 'GEAR', name: 'EMBER GOGGLES', cost: '2 CHARCOAL + 1 RESIN', effect: 'see in the dark 10m' },
  { id: 'horn', kind: 'GEAR', name: 'SIGNAL HORN', cost: '2 BONE + 1 WOOD', effect: 'scare the pack back 5m' },
];

// The companion: BISCUIT, the camp dog. One line of dialogue.
export const COMPANION = { name: 'BISCUIT', kind: 'DOG', line: 'WOOF! — the pack is circling.' };

// The live keypress choice: a tradeoff asked as a question with 2 keys,
// the resource count in the question — not a panel.
export const CHOICE = { text: 'WOOD 9: FIRE OR WALL?', keys: '[F] FIRE / [B] WALL', cost: 'FIRE: −3 WOOD, firelight +3m · WALL: −4 WOOD, palisade +20%' };

// Radar: the circular threat radar (range + threat counts).
export const RADAR = { range: 25, boss: 'GREYMAW', packNear: 7, packTotal: 8 };

// The pack roster for the proof screen: each wolf + its state + repels.
export const PACK_ROSTER = [
  { name: 'GREYMAW', state: 'CIRCLING 11m', repelled: 3, hits: 3 },
  { name: 'RUST', state: 'PROWLING 12m', repelled: 2, hits: 1 },
  { name: 'SABLE', state: 'LUNGING 9.5m', repelled: 2, hits: 2 },
  { name: 'FROST', state: 'STALKING 14m', repelled: 1, hits: 0 },
  { name: 'BRISTLE', state: 'BRISTLING 12m', repelled: 1, hits: 1 },
  { name: 'ASHEN', state: 'HOWLING 16m', repelled: 1, hits: 0 },
  { name: 'KRAA', state: 'CIRCLING 13m', repelled: 1, hits: 0 },
  { name: 'VIPER', state: 'SLINKING 10m', repelled: 1, hits: 1 },
];

export const recipeCount = RECIPES.length; // 42 — kiencx has 40, we do not look small.
export const creatureCount = WOLVES.length; // 8 — all named, all shaped.
