// A tiny seeded random generator (mulberry32). Every level is dealt from a seed, so the same
// seed always deals the same set of differences: screenshot scenes are reproducible, and a
// player can replay a run by keeping the ?seed= in the address.

/** Hash a base seed and a level number into one 32-bit seed for that level. */
export function levelSeed(baseSeed, level) {
  let h = (baseSeed >>> 0) ^ Math.imul(level + 1, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h ^= h >>> 13;
  return h >>> 0;
}

/** Return a function giving floats in [0, 1) from `seed`, deterministically. */
export function rngFrom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy of `items`, dealt by `rng` (Fisher–Yates). The input is not touched. */
export function shuffled(items, rng) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
