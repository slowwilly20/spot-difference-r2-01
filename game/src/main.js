// Bootstrap and input for Peron Terakhir. The canvas is a fixed 1280x800 stage scaled to
// fit the window; mouse clicks land in either picture, arrow keys move a target mirrored
// in both pictures and Enter marks it. Screenshot scenes (?shot=start|play|deep|end&seed=1)
// stage the real game at a fixed moment with the clock frozen, so the same seed always
// renders the same frame.

import { Game, SCREEN_TITLE, SCREEN_PLAY, SCREEN_CLEAR, SCREEN_WIN, SCREEN_LOSE } from './game.js';
import { PANEL_W, PANEL_H } from './scene.js';
import { VIEW_W, VIEW_H, PANELS, HINT_BUTTON, MAIN_BUTTON, drawFrame } from './render.js';
import {
  unlockAudio, soundFound, soundWrong, soundHint, soundClear, soundWin, soundLose, soundClick,
} from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const baseSeed = Number.isFinite(seedParam)
  ? seedParam
  : (shot ? 1 : (Date.now() % 90000) + 1000);

const game = new Game(baseSeed);
const view = { t: 0, target: null, paused: false };
let frozen = false;

function announce(message) {
  status.textContent = message;
}

/** Stage a screenshot scene: set the real game state to a fixed moment, clock frozen. */
function stageShot(name) {
  frozen = true;
  view.t = 2.4;
  if (name === 'play') {
    game.startRun();
    for (const id of game.diffs.slice(0, 2)) game.found.add(id);
    game.totalFound = 2;
    game.score = 325;
    game.combo = 2;
    game.bestCombo = 2;
    game.timeLeft = 63;
    view.target = { x: 336, y: 520 };
  } else if (name === 'deep') {
    game.startRun();
    game.dealLevel(4);
    for (const id of game.diffs.slice(0, 4)) game.found.add(id);
    game.totalFound = 30;
    game.score = 2480;
    game.combo = 3;
    game.bestCombo = 6;
    game.lives = 2;
    game.timeLeft = 41;
    view.target = { x: 512, y: 428 };
  } else if (name === 'end') {
    game.startRun();
    game.dealLevel(7);
    for (const id of game.diffs) game.found.add(id);
    game.totalFound = 68;
    game.score = 6840;
    game.bestCombo = 9;
    game.hintsUsed = 2;
    game.timeLeft = 18;
    game.screen = SCREEN_WIN;
  } else {
    game.screen = SCREEN_TITLE;
  }
}

if (shot) stageShot(shot);

// ---- stage scaling -------------------------------------------------------

let scale = 1;
let offsetX = 0;
let offsetY = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  offsetX = (canvas.width - VIEW_W * scale) / 2;
  offsetY = (canvas.height - VIEW_H * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toView(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}

// ---- actions -------------------------------------------------------------

function advance() {
  unlockAudio();
  if (game.screen === SCREEN_TITLE || game.screen === SCREEN_WIN || game.screen === SCREEN_LOSE) {
    game.startRun();
    view.paused = false;
    view.target = null;
    soundClick();
    announce(`Level 1. Find ${game.diffs.length} differences.`);
  } else if (game.screen === SCREEN_CLEAR) {
    game.nextLevel();
    view.target = null;
    soundClick();
    announce(`Level ${game.level}. Find ${game.diffs.length} differences.`);
  }
}

function applyMark(x, y, panel) {
  const before = game.screen;
  const result = game.mark(x, y, panel, view.t);
  if (result === 'found') {
    soundFound(game.combo);
    announce(game.remaining > 0
      ? `Found. ${game.remaining} difference${game.remaining === 1 ? '' : 's'} left.`
      : 'Found the last one.');
    if (before === SCREEN_PLAY && game.screen === SCREEN_CLEAR) soundClear();
    if (before === SCREEN_PLAY && game.screen === SCREEN_WIN) soundWin();
  } else if (result === 'wrong') {
    soundWrong();
    announce(`Wrong. ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left.`);
    if (game.screen === SCREEN_LOSE) soundLose();
  }
  return result;
}

function applyHint() {
  if (game.screen !== SCREEN_PLAY || view.paused) return;
  if (game.useHint(view.t)) {
    soundHint();
    announce(`Hint shown. ${game.lastHintCost} points spent.`);
  }
}

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  if (frozen) return;
  const point = toView(event.clientX, event.clientY);
  if (game.screen !== SCREEN_PLAY) {
    if (inside(point, MAIN_BUTTON)) advance();
    return;
  }
  if (view.paused) return;
  if (inside(point, HINT_BUTTON)) {
    applyHint();
    return;
  }
  for (let p = 0; p < 2; p += 1) {
    const local = { x: point.x - PANELS[p].x, y: point.y - PANELS[p].y };
    if (local.x >= 0 && local.x <= PANEL_W && local.y >= 0 && local.y <= PANEL_H) {
      applyMark(local.x, local.y, p);
      return;
    }
  }
});

canvas.addEventListener('pointermove', (event) => {
  if (frozen) return;
  const point = toView(event.clientX, event.clientY);
  const overButton = (game.screen !== SCREEN_PLAY && inside(point, MAIN_BUTTON))
    || (game.screen === SCREEN_PLAY && inside(point, HINT_BUTTON));
  canvas.style.cursor = overButton ? 'pointer' : 'crosshair';
});

window.addEventListener('keydown', (event) => {
  unlockAudio();
  if (frozen) return;
  const key = event.key;
  if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (game.screen !== SCREEN_PLAY) {
      advance();
    } else if (!view.paused && view.target) {
      applyMark(view.target.x, view.target.y, 0);
    }
    return;
  }
  if (key === 'p' || key === 'P' || key === 'Escape') {
    if (game.screen === SCREEN_PLAY) {
      view.paused = !view.paused;
      announce(view.paused ? 'Paused.' : 'Continuing.');
    }
    return;
  }
  if (game.screen !== SCREEN_PLAY || view.paused) return;
  if (key === 'h' || key === 'H') {
    applyHint();
    return;
  }
  const step = event.shiftKey ? 40 : 15;
  const moves = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  const move = moves[key];
  if (move) {
    event.preventDefault();
    if (!view.target) view.target = { x: PANEL_W / 2, y: PANEL_H / 2 };
    view.target.x = Math.max(16, Math.min(PANEL_W - 16, view.target.x + move[0]));
    view.target.y = Math.max(16, Math.min(PANEL_H - 16, view.target.y + move[1]));
  }
});

// ---- main loop -----------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    view.t += dt;
    if (!view.paused && game.tick(dt) === 'timeout') {
      soundLose();
      announce('Time up. The last train left.');
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120e26';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawFrame(ctx, game, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

announce('Peron Terakhir. Press Enter or click Start.');
