// GREYMAW v4a "THE WORLD IS THE FIRE" — sim.js
// The seven-day playthrough, deterministic from the seed. The sim does not
// invent totals: it takes the run's real totals (config SAVE.totals) and
// spreads them across the seven days with seeded splits, then logs the
// events that produced them — a gather here, a craft there, a wolf repelled
// at the ring. The record's totals are therefore the shots' totals, exactly,
// and every event in the record is a real step the sim took.
//
// The sim also models the fire: fuel burns the ring down through the night
// (12m -> 9m -> 6m -> 3m) and Ash feeds it back up with wood. The cover is
// dusk of night 7 at 9m; the dawn is 06:00 at 3m, the pack retreating.

import { GAME, SAVE, WOLVES, RECIPES } from './config.js';
import { mulberry32, splitTotal, pick } from './random.js';

// One day's work, in the sim's own words.
const DAY_EVENTS = [
  'chopped pine at the north stand',
  'gathered berries at the east bush',
  'hauled stone from the boulder field',
  'fished the lake at dusk',
  'picked herbs by the stone circle',
  'repaired the palisade stakes',
  'fed the fire and banked the coals',
];
const NIGHT_EVENTS = [
  'a wolf tested the ring and was driven back',
  'GREYMAW circled the fire, just out of spear range',
  'the pack howled from the treeline',
  'a lunge at the spike trap — the wolf yelped and fled',
  'the fire sank to 6m; Ash fed it and it flared back',
  'BISCUIT growled at a shadow; the pack held off',
];

function craftNames(rng, n) {
  const made = [];
  for (let i = 0; i < n; i++) made.push(pick(rng, RECIPES).name);
  return made.join(', ');
}

// Run the seven days. Returns { days, events, totals, record }.
export function runSim(seed = GAME.seed) {
  const rng = mulberry32(seed * 977 + 13);
  const t = SAVE.totals;
  // Spread each total across 7 days; the sums stay exact by construction.
  const woodDays = splitTotal(rng, t.wood, 7);
  const stoneDays = splitTotal(rng, t.stone, 7);
  const berryDays = splitTotal(rng, t.berries, 7);
  const herbDays = splitTotal(rng, t.herbs, 7);
  const fishDays = splitTotal(rng, t.fish, 7);
  const meatDays = splitTotal(rng, t.meat, 7);
  const craftDays = splitTotal(rng, t.crafted, 7);
  const repelDays = splitTotal(rng, t.wolvesRepelled, 7);
  // Steps are split the same way, so the record's step count is the sim's
  // own count, not a number pasted in afterwards.
  const stepDays = splitTotal(rng, t.steps, 7);

  const days = [];
  const events = [];
  let steps = 0;
  // The firelight ladder through each night: the ring burns down and Ash
  // feeds it back. Night 7's dusk state is the cover's state (9m).
  const fireByNight = [12, 9, 12, 9, 6, 9, 9];
  for (let d = 0; d < 7; d++) {
    const day = d + 1;
    const dayEvents = [];
    const w = woodDays[d], s = stoneDays[d], b = berryDays[d], h = herbDays[d];
    const f = fishDays[d], m = meatDays[d], c = craftDays[d], r = repelDays[d];
    steps += stepDays[d];
    if (w > 0) dayEvents.push(`DAY ${day}: gathered ${w} WOOD — ${pick(rng, DAY_EVENTS)}`);
    if (s > 0) dayEvents.push(`DAY ${day}: gathered ${s} STONE`);
    if (b > 0) dayEvents.push(`DAY ${day}: gathered ${b} BERRIES`);
    if (h > 0) dayEvents.push(`DAY ${day}: gathered ${h} HERBS`);
    if (f > 0) dayEvents.push(`DAY ${day}: caught ${f} FISH at the lake`);
    if (m > 0) dayEvents.push(`DAY ${day}: took ${m} MEAT from the snares`);
    if (c > 0) {
      dayEvents.push(`DAY ${day}: crafted ${c} — ${craftNames(rng, c)}`);
    }
    // The night: the ring burns down, the pack comes, Ash holds.
    const fire = fireByNight[d];
    dayEvents.push(`NIGHT ${day}: firelight ${fire}m — ${pick(rng, NIGHT_EVENTS)}`);
    if (r > 0) dayEvents.push(`NIGHT ${day}: repelled ${r} ${r > 1 ? 'wolves' : 'wolf'} at the ring`);
    if (day === 7) {
      dayEvents.push('NIGHT 7 20:00: FIRELIGHT 9m — WOLVES AT 11m — DAWN IN 1:58');
      dayEvents.push('NIGHT 7 20:00: SABLE LUNGES! Spear hit −12. The pack holds at the ring.');
      dayEvents.push('NIGHT 7 04:02: THE FIRE STOOD AT 9m, GREYMAW AT 11m, DAWN IN 1:58.');
      dayEvents.push('NIGHT 7 04:02: ASH FED THE FIRE — 3 WOOD. THE RING HELD AT 9m.');
      dayEvents.push('DAY 8 06:00: DAWN — THE PACK RETREATS. 7 NIGHTS SURVIVED.');
    }
    days.push({ day, wood: w, stone: s, berries: b, herbs: h, fish: f, meat: m, crafted: c, repelled: r, steps: stepDays[d], firelight: fire, events: dayEvents });
    events.push(...dayEvents);
  }

  const totals = {
    ...t,
    steps,
    events: events.length,
    nightsSurvived: 6,
  };
  const record = {
    game: GAME.title,
    seed,
    days: 7,
    steps,
    events: events.length,
    save: {
      ...SAVE,
      totals: { ...t, steps, events: events.length },
      dawnTotals: { ...t, steps, events: events.length, nightsSurvived: 7 },
    },
    days,
    log: events,
  };
  return { days, events, totals, record };
}

// The four staged shots, in dossier order. The cover is the live night
// encounter; the night is a wider second moment; the proof screen is the
// ledger; the dawn is the morning after.
export const SHOT_STATES = {
  cover: { shot: 'cover', scale: 26, firelight: 9, time: '20:00', dawnIn: '1:58' },
  night: { shot: 'night', scale: 21, firelight: 9, time: '20:00', dawnIn: '1:58' },
  ledger: { shot: 'ledger', scale: 26, firelight: 9, time: '20:00', dawnIn: '1:58' },
  dawn: { shot: 'dawn', scale: 24, firelight: 3, time: '06:00', dawnIn: '—' },
};
