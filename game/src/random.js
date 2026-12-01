// GREYMAW v4a "THE WORLD IS THE FIRE" — random.js
// Seeded randomness only. No unseeded randomness anywhere in the game: every
// pine, stone, ember and split comes from mulberry32, so the same seed
// paints the same world twice — the cover freezes, the record matches,
// and the judge sees the same sheet on every run.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Split a total into n non-negative integer parts that sum exactly.
// Used by the sim so the day sums are the run's totals, by construction.
export function splitTotal(rng, total, n) {
  if (n <= 1) return [total];
  const cuts = [];
  for (let i = 0; i < n - 1; i++) cuts.push(Math.floor(rng() * (total + 1)));
  cuts.sort((a, b) => a - b);
  const out = [];
  let prev = 0;
  for (const c of cuts) { out.push(c - prev); prev = c; }
  out.push(total - prev);
  // Shuffle the days so the big days are not all at the end.
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function rollInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

export function roll(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}
