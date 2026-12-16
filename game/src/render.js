// Everything around the two pictures: the HUD (level, differences left, timer, lives,
// score, hint button), the rings that mark found differences, the keyboard target, and
// the title / level-clear / win / lose cards. The pictures themselves live in scene.js.

import { ELEMENTS, PANEL_W, PANEL_H, drawPanel } from './scene.js';
import {
  LEVELS, HINT_COST,
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_CLEAR, SCREEN_WIN, SCREEN_LOSE,
} from './game.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANELS = [
  { x: 24, y: 118 },
  { x: 660, y: 118 },
];
export const HINT_BUTTON = { x: 1092, y: 26, w: 164, h: 52 };
export const MAIN_BUTTON = { x: 490, y: 548, w: 300, h: 62 };

const CREAM = '#f6e7c8';
const AMBER = '#ffb347';
const TEAL = '#2ee6a8';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, fill, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** Draw the whole frame. `view` carries the keyboard target, pause flag and clock. */
export function drawFrame(ctx, game, view) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#1d1738');
  bg.addColorStop(1, '#120e26');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  drawHud(ctx, game);
  for (let p = 0; p < 2; p += 1) {
    drawPanel(ctx, PANELS[p].x, PANELS[p].y, game.statesFor(p), view.t);
    drawMarkers(ctx, game, p, view);
  }
  drawFooter(ctx, game);

  if (view.paused && game.screen === SCREEN_PLAY) drawPause(ctx);
  if (game.screen === SCREEN_TITLE) drawTitle(ctx, game);
  if (game.screen === SCREEN_CLEAR) drawClear(ctx, game);
  if (game.screen === SCREEN_WIN) drawEnd(ctx, game, true);
  if (game.screen === SCREEN_LOSE) drawEnd(ctx, game, false);
}

function drawHud(ctx, game) {
  // Title and level, top left.
  text(ctx, 'PERON TERAKHIR', 26, 34, '700 25px Georgia, serif', CREAM, 'left');
  text(ctx, `the last platform · level ${game.level} of ${LEVELS.length}`, 27, 66, '600 15px Arial, sans-serif', 'rgba(246,231,200,0.72)', 'left');

  // Timer bar and clock.
  const spec = LEVELS[game.levelIndex];
  const frac = Math.max(0, Math.min(1, game.timeLeft / spec.seconds));
  const urgent = game.screen === SCREEN_PLAY && game.timeLeft <= 10;
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  rr(ctx, 308, 30, 150, 14, 7);
  ctx.fill();
  ctx.fillStyle = urgent ? '#ff5147' : AMBER;
  if (frac > 0) {
    rr(ctx, 308, 30, Math.max(14, 150 * frac), 14, 7);
    ctx.fill();
  }
  const secs = Math.ceil(game.timeLeft);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(ctx, clock, 383, 66, '700 24px Arial, sans-serif', urgent ? '#ff5147' : CREAM);
  text(ctx, 'TIME', 383, 16, '700 11px Arial, sans-serif', 'rgba(246,231,200,0.6)');

  // The big remaining counter in the middle: dots for found, number still to find.
  ctx.fillStyle = 'rgba(246,231,200,0.1)';
  rr(ctx, 486, 14, 308, 78, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,179,71,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const total = game.diffs.length;
  const dotGap = Math.min(26, 240 / Math.max(total, 1));
  const dotsW = dotGap * (total - 1);
  for (let i = 0; i < total; i += 1) {
    const dx = 640 - dotsW / 2 + i * dotGap;
    ctx.beginPath();
    ctx.arc(dx, 34, 8, 0, Math.PI * 2);
    if (i < game.found.size) {
      ctx.fillStyle = TEAL;
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(246,231,200,0.75)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }
  const leftLabel = game.remaining === 1 ? '1 DIFFERENCE LEFT' : `${game.remaining} DIFFERENCES LEFT`;
  text(ctx, leftLabel, 640, 68, '800 25px Arial, sans-serif', game.remaining === 0 ? TEAL : CREAM);

  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, 838 + i * 40, 40, 15, i < game.lives ? '#ff5147' : 'rgba(255,255,255,0.16)');
  }
  text(ctx, 'LIVES', 878, 72, '700 11px Arial, sans-serif', 'rgba(246,231,200,0.6)');

  // Score and combo.
  text(ctx, String(game.score), 1016, 36, '800 30px Arial, sans-serif', CREAM);
  text(ctx, 'SCORE', 1016, 66, '700 11px Arial, sans-serif', 'rgba(246,231,200,0.6)');
  if (game.combo >= 2) {
    text(ctx, `combo ×${game.multiplier.toFixed(1)}`, 1016, 88, '700 15px Arial, sans-serif', TEAL);
  }

  // Hint button.
  const b = HINT_BUTTON;
  ctx.fillStyle = '#1f6f6b';
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,231,200,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `HINT  −${HINT_COST}`, b.x + b.w / 2, b.y + b.h / 2 + 1, '800 20px Arial, sans-serif', '#eafff2');
}

function drawHeart(ctx, cx, cy, s, fill) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.85);
  ctx.bezierCurveTo(cx - s * 1.25, cy + s * 0.1, cx - s * 0.72, cy - s * 0.95, cx, cy - s * 0.32);
  ctx.bezierCurveTo(cx + s * 0.72, cy - s * 0.95, cx + s * 1.25, cy + s * 0.1, cx, cy + s * 0.85);
  ctx.fillStyle = fill;
  ctx.fill();
}

function elementPoint(el, state) {
  // Only moving elements (flag, suitcase) sit at a different point per state; extra
  // points on other elements (sign, plant) only widen the hit area, marker stays first.
  return el.moves ? el.points[state] : el.points[0];
}

function drawMarkers(ctx, game, panel, view) {
  const origin = PANELS[panel];
  const states = game.statesFor(panel);
  ctx.save();
  ctx.translate(origin.x, origin.y);

  // Rings on found differences, in both pictures.
  for (const el of ELEMENTS) {
    if (!game.found.has(el.id)) continue;
    const [px, py] = elementPoint(el, states[el.id]);
    const r = Math.max(30, el.r * 0.8);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,16,40,0.55)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.strokeStyle = TEAL;
    ctx.lineWidth = 4;
    ctx.stroke();
    // A tick at the top of the ring.
    ctx.beginPath();
    ctx.arc(px, py - r, 10, 0, Math.PI * 2);
    ctx.fillStyle = TEAL;
    ctx.fill();
    ctx.strokeStyle = '#0d3b2c';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px - 4.5, py - r);
    ctx.lineTo(px - 1, py - r + 4);
    ctx.lineTo(px + 5, py - r - 4.5);
    ctx.stroke();
  }

  // The hint ring, pulsing on one unfound difference.
  if (game.hintId && view.t < game.hintUntil && game.screen === SCREEN_PLAY) {
    const el = ELEMENTS.find((e) => e.id === game.hintId);
    if (el) {
      const [px, py] = elementPoint(el, states[el.id]);
      const phase = (view.t * 1.6) % 1;
      for (const off of [0, 0.5]) {
        const p = (phase + off) % 1;
        ctx.beginPath();
        ctx.arc(px, py, 18 + p * 44, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,209,102,${0.95 * (1 - p)})`;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
  }

  // Red X where a wrong mark landed, fading out.
  if (game.lastWrong && game.lastWrong.panel === panel && view.t < game.lastWrong.until) {
    const { x, y } = game.lastWrong;
    const a = Math.min(1, (game.lastWrong.until - view.t) / 0.35);
    ctx.strokeStyle = `rgba(255,60,48,${a})`;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15);
    ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15);
    ctx.lineTo(x - 15, y + 15);
    ctx.stroke();
  }

  // Keyboard target, mirrored in both pictures.
  if (view.target && game.screen === SCREEN_PLAY && !view.paused) {
    const { x, y } = view.target;
    ctx.strokeStyle = 'rgba(20,16,40,0.6)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineCap = 'round';
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 25, y + dy * 25);
      ctx.lineTo(x + dx * 34, y + dy * 34);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
  }

  ctx.restore();
  void PANEL_W;
  void PANEL_H;
}

function drawFooter(ctx, game) {
  text(
    ctx,
    'Click a difference in either picture  ·  Arrow keys + Enter  ·  H = hint  ·  P = pause',
    640, 780, '600 16px Arial, sans-serif', 'rgba(246,231,200,0.66)',
  );
  if (game.screen === SCREEN_PLAY && game.combo >= 2) {
    text(ctx, `${game.combo} in a row!`, 1254, 780, '800 18px Arial, sans-serif', TEAL, 'right');
  }
}

function dim(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(10,7,24,${alpha})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function card(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(29,23,56,0.96)';
  rr(ctx, x, y, w, h, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,179,71,0.75)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function mainButton(ctx, label) {
  const b = MAIN_BUTTON;
  const grad = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  grad.addColorStop(0, '#ff9f1c');
  grad.addColorStop(1, '#e4572e');
  ctx.fillStyle = grad;
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,231,200,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, '800 24px Arial, sans-serif', '#2a1408');
}

function drawTitle(ctx, game) {
  dim(ctx, 0.42);
  card(ctx, 330, 150, 620, 470);
  text(ctx, 'PERON TERAKHIR', 640, 222, '700 56px Georgia, serif', CREAM);
  text(ctx, 'Kereta Jam Sebelas — the eleven o’clock train', 640, 268, 'italic 600 21px Georgia, serif', AMBER);
  const lines = [
    'Sunset at a small Indonesian station. The last train is',
    'waiting, and the two pictures of the platform are not',
    'quite the same. Find every difference before it leaves.',
    '',
    '8 levels · 5 to 12 differences · 3 lives',
    'Wrong clicks cost a life. Hints cost 150 points.',
    'Click either picture, or use arrow keys + Enter.',
  ];
  lines.forEach((lineStr, i) => {
    text(ctx, lineStr, 640, 322 + i * 30, '600 19px Arial, sans-serif', 'rgba(246,231,200,0.92)');
  });
  mainButton(ctx, 'START  ▶');
  void game;
}

function drawClear(ctx, game) {
  dim(ctx, 0.38);
  card(ctx, 390, 252, 500, 360);
  text(ctx, `LEVEL ${game.level} CLEAR!`, 640, 330, '700 44px Georgia, serif', TEAL);
  text(ctx, 'Every difference found.', 640, 382, '600 20px Arial, sans-serif', CREAM);
  text(ctx, `time bonus  +${game.clearBonus}`, 640, 428, '700 22px Arial, sans-serif', AMBER);
  text(ctx, `score  ${game.score}`, 640, 466, '800 26px Arial, sans-serif', CREAM);
  const next = LEVELS[game.levelIndex + 1];
  text(ctx, `next: ${next.diffs} differences in ${next.seconds} seconds`, 640, 506, '600 16px Arial, sans-serif', 'rgba(246,231,200,0.75)');
  mainButton(ctx, 'NEXT LEVEL  ▶');
}

function drawEnd(ctx, game, won) {
  dim(ctx, 0.45);
  card(ctx, 330, 150, 620, 470);
  if (won) {
    text(ctx, 'YOU CAUGHT THE TRAIN!', 640, 228, '700 46px Georgia, serif', TEAL);
    text(ctx, 'All eight levels cleared — selamat jalan!', 640, 276, 'italic 600 21px Georgia, serif', AMBER);
  } else {
    text(ctx, 'THE TRAIN LEFT…', 640, 228, '700 48px Georgia, serif', '#ff8a7a');
    text(ctx, game.loseReason, 640, 276, 'italic 600 20px Georgia, serif', AMBER);
  }
  const rows = [
    ['final score', String(game.score)],
    ['level reached', `${game.level} of ${LEVELS.length}`],
    ['differences found', String(game.totalFound)],
    ['best combo', `${game.bestCombo} in a row`],
    ['hints used', String(game.hintsUsed)],
  ];
  rows.forEach(([label, value], i) => {
    const y = 336 + i * 38;
    text(ctx, label, 470, y, '600 19px Arial, sans-serif', 'rgba(246,231,200,0.8)', 'left');
    text(ctx, value, 810, y, '800 21px Arial, sans-serif', CREAM, 'right');
  });
  mainButton(ctx, won ? 'PLAY AGAIN  ▶' : 'TRY AGAIN  ▶');
}

function drawPause(ctx) {
  dim(ctx, 0.55);
  card(ctx, 490, 320, 300, 160);
  text(ctx, 'PAUSED', 640, 382, '700 40px Georgia, serif', CREAM);
  text(ctx, 'press P to continue', 640, 430, '600 17px Arial, sans-serif', 'rgba(246,231,200,0.8)');
}
