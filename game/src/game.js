// Game rules for Peron Terakhir: eight levels on the same sunset platform, each dealing a
// seeded handful of flipped element states into the right-hand panel. Find them all before
// the last train leaves: wrong clicks cost one of three lives, a hint costs points, and
// correct clicks in a row build a combo multiplier.

import { ELEMENTS } from './scene.js';
import { levelSeed, rngFrom, shuffled } from './random.js';

export const LEVELS = [
  { diffs: 5, seconds: 90 },
  { diffs: 6, seconds: 85 },
  { diffs: 7, seconds: 80 },
  { diffs: 8, seconds: 75 },
  { diffs: 9, seconds: 70 },
  { diffs: 10, seconds: 65 },
  { diffs: 11, seconds: 60 },
  { diffs: 12, seconds: 55 },
];

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CLEAR = 'clear';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

export const HINT_COST = 150;
export const FOUND_POINTS = 100;

export class Game {
  constructor(baseSeed) {
    this.baseSeed = baseSeed >>> 0;
    this.screen = SCREEN_TITLE;
    this.score = 0;
    this.lives = 3;
    this.levelIndex = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.totalFound = 0;
    this.hintsUsed = 0;
    this.wrongClicks = 0;
    this.timeLeft = LEVELS[0].seconds;
    this.diffs = []; // element ids flipped in the right panel this level
    this.found = new Set();
    this.hintId = null;
    this.hintUntil = 0;
    this.lastWrong = null; // {x, y, panel, until} in panel space, for the red X flash
    this.lastFoundAt = 0;
    this.clearBonus = 0;
    this.loseReason = '';
    this.dealLevel(0);
  }

  /** Deal a level: pick its differences from the level seed. Does not touch score or lives. */
  dealLevel(index) {
    this.levelIndex = index;
    const spec = LEVELS[index];
    const rng = rngFrom(levelSeed(this.baseSeed, index));
    this.diffs = shuffled(ELEMENTS.map((e) => e.id), rng).slice(0, spec.diffs);
    this.found = new Set();
    this.timeLeft = spec.seconds;
    this.combo = 0;
    this.hintId = null;
  }

  /** Start a fresh run from level 1. */
  startRun() {
    this.score = 0;
    this.lives = 3;
    this.bestCombo = 0;
    this.totalFound = 0;
    this.hintsUsed = 0;
    this.wrongClicks = 0;
    this.dealLevel(0);
    this.screen = SCREEN_PLAY;
  }

  get level() {
    return this.levelIndex + 1;
  }

  get remaining() {
    return this.diffs.length - this.found.size;
  }

  get multiplier() {
    return 1 + Math.min(this.combo, 8) * 0.5;
  }

  /** Element states for one panel: the left is always the base scene, the right flips diffs. */
  statesFor(panel) {
    const states = {};
    for (const el of ELEMENTS) states[el.id] = 0;
    if (panel === 1) {
      for (const id of this.diffs) states[id] = 1;
    }
    return states;
  }

  /** Advance the clock. Returns an event name ('timeout') or null. */
  tick(dt) {
    if (this.screen !== SCREEN_PLAY) return null;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.loseReason = 'The last train left without you.';
      this.screen = SCREEN_LOSE;
      return 'timeout';
    }
    return null;
  }

  /**
   * Mark a point in panel space. Returns 'found', 'wrong', 'already' or null when the
   * game is not in play. A found difference scores with the combo multiplier; a wrong
   * mark costs a life and breaks the combo.
   */
  mark(x, y, panel, now) {
    if (this.screen !== SCREEN_PLAY) return null;
    // Every element whose hit circle covers the mark, nearest first. An unfound
    // difference wins over a nearer unchanged element (door and umbrella circles
    // overlap), so clicking the visible difference never costs a life; a mark that
    // only covers an already-found difference is 'already', never wrong.
    const hits = [];
    for (const el of ELEMENTS) {
      let nearest = Infinity;
      for (const [px, py] of el.points) {
        nearest = Math.min(nearest, Math.hypot(x - px, y - py));
      }
      if (nearest <= el.r) hits.push({ el, nearest });
    }
    hits.sort((a, b) => a.nearest - b.nearest);
    const best = (hits.find((h) => this.diffs.includes(h.el.id) && !this.found.has(h.el.id))
      ?? hits.find((h) => this.diffs.includes(h.el.id)))?.el ?? null;
    if (best) {
      if (this.found.has(best.id)) return 'already';
      this.found.add(best.id);
      this.totalFound += 1;
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.score += Math.round(FOUND_POINTS * this.multiplier);
      this.lastFoundAt = now;
      if (this.hintId === best.id) this.hintId = null;
      if (this.remaining === 0) this.finishLevel();
      return 'found';
    }
    this.combo = 0;
    this.wrongClicks += 1;
    this.lives -= 1;
    this.lastWrong = { x, y, panel, until: now + 0.7 };
    if (this.lives <= 0) {
      this.lives = 0;
      this.loseReason = 'Three wrong marks — the conductor shook his head.';
      this.screen = SCREEN_LOSE;
    }
    return 'wrong';
  }

  finishLevel() {
    this.clearBonus = Math.ceil(this.timeLeft) * 10;
    this.score += this.clearBonus;
    this.screen = this.levelIndex >= LEVELS.length - 1 ? SCREEN_WIN : SCREEN_CLEAR;
  }

  /** Move on from the level-clear screen. */
  nextLevel() {
    if (this.screen !== SCREEN_CLEAR) return;
    this.dealLevel(this.levelIndex + 1);
    this.screen = SCREEN_PLAY;
  }

  /**
   * Buy a hint: a pulsing ring on one unfound difference for a few seconds, at the cost
   * of points and the combo. Returns the hinted element id, or null if none is available.
   */
  useHint(now) {
    if (this.screen !== SCREEN_PLAY || this.remaining === 0) return null;
    const open = this.diffs.filter((id) => !this.found.has(id));
    const rng = rngFrom(levelSeed(this.baseSeed, this.levelIndex) ^ (this.hintsUsed * 2654435761));
    this.hintId = open[Math.floor(rng() * open.length)];
    this.hintUntil = now + 3;
    this.hintsUsed += 1;
    this.lastHintCost = Math.min(this.score, HINT_COST);
    this.score -= this.lastHintCost;
    this.combo = 0;
    return this.hintId;
  }
}
