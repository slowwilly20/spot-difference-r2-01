// The platform scene, drawn procedurally on canvas: a small Indonesian station at sunset,
// the last train of the evening standing at the platform. Both panels draw this same scene;
// the only differences are the stateful elements below, each with two clearly readable
// states (signal green/red, clock hands moved, the station board missing a letter, and so
// on). Positions never move, so the game is fair: only a state flips.
//
// Panel space is 596 x 640. Element hit points are in panel space; a click counts when it
// lands within an element's radius of one of its points (the suitcase has two points,
// because it stands on one side of the bench or the other).

export const PANEL_W = 596;
export const PANEL_H = 640;

export const ELEMENTS = [
  { id: 'sign', points: [[168, 92], [104, 92], [232, 92]], r: 54 },
  { id: 'clock', points: [[452, 96]], r: 48 },
  { id: 'peron', points: [[310, 60]], r: 42 },
  { id: 'lamp', points: [[310, 152]], r: 50 },
  { id: 'birds', points: [[505, 172]], r: 46 },
  { id: 'flag', points: [[90, 233], [90, 343]], r: 52, moves: true },
  { id: 'signal', points: [[548, 232]], r: 46 },
  { id: 'passenger', points: [[184, 324]], r: 50 },
  { id: 'door', points: [[484, 367]], r: 58 },
  { id: 'cups', points: [[166, 490]], r: 40 },
  { id: 'suitcase', points: [[222, 566], [452, 566]], r: 42, moves: true },
  { id: 'cat', points: [[336, 584]], r: 42 },
  { id: 'umbrella', points: [[512, 428]], r: 54 },
  { id: 'plant', points: [[558, 592], [558, 548]], r: 40 },
];

const INK = '#1c1633';

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Draw one panel with its top-left corner at (ox, oy). `states` maps element id to 0 or 1. */
export function drawPanel(ctx, ox, oy, states, t) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  rr(ctx, 0, 0, PANEL_W, PANEL_H, 18);
  ctx.clip();
  drawSky(ctx, t);
  drawTrain(ctx, states);
  drawPlatform(ctx);
  drawForeground(ctx, states, t);
  drawCanopy(ctx);
  drawHanging(ctx, states, t);
  // Soft vignette so the panel reads as one picture, not a diagram.
  const vig = ctx.createRadialGradient(298, 300, 240, 298, 320, 520);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,6,24,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
  ctx.save();
  ctx.translate(ox, oy);
  rr(ctx, 1, 1, PANEL_W - 2, PANEL_H - 2, 18);
  ctx.strokeStyle = 'rgba(255,214,150,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#1d2447');
  sky.addColorStop(0.42, '#5c2a5e');
  sky.addColorStop(0.74, '#c94b3f');
  sky.addColorStop(1, '#ff9a3d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, 300);

  // Early stars in the indigo band.
  ctx.fillStyle = 'rgba(255,240,210,0.8)';
  const stars = [[40, 58], [96, 34], [210, 48], [262, 26], [392, 40], [520, 30], [566, 66], [150, 70], [478, 58]];
  for (const [x, y] of stars) ctx.fillRect(x, y, 2.4, 2.4);

  // The sun, low and huge, sinking behind the train.
  const glow = ctx.createRadialGradient(298, 272, 30, 298, 272, 210);
  glow.addColorStop(0, 'rgba(255,190,90,0.85)');
  glow.addColorStop(0.45, 'rgba(255,130,60,0.35)');
  glow.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(60, 40, 476, 300);
  circle(ctx, 298, 276, 84, '#ffb347');
  circle(ctx, 298, 276, 84, 'rgba(255,214,130,0.55)');

  // Cloud bands catching the light.
  for (const [x, y, w] of [[70, 150, 150], [380, 128, 170], [180, 196, 200], [470, 206, 110]]) {
    ellipse(ctx, x, y, w / 2, 6.5, 'rgba(70,34,84,0.42)');
    ellipse(ctx, x + 24, y - 6, w / 3, 5, 'rgba(255,150,90,0.28)');
  }

  // Distant hills and palm silhouettes behind the train.
  ctx.fillStyle = '#3a2350';
  ctx.beginPath();
  ctx.moveTo(0, 262);
  ctx.lineTo(90, 206);
  ctx.lineTo(180, 248);
  ctx.lineTo(300, 214);
  ctx.lineTo(430, 252);
  ctx.lineTo(520, 218);
  ctx.lineTo(596, 256);
  ctx.lineTo(596, 300);
  ctx.lineTo(0, 300);
  ctx.closePath();
  ctx.fill();
  drawPalm(ctx, 34, 268, 92, -1);
  drawPalm(ctx, 566, 270, 104, 1);
  void t;
}

function drawPalm(ctx, x, groundY, h, lean) {
  ctx.strokeStyle = '#2a1a40';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + lean * 10, groundY - h * 0.6, x + lean * 26, groundY - h);
  ctx.stroke();
  const tx = x + lean * 26;
  const ty = groundY - h;
  ctx.lineWidth = 4.5;
  for (const a of [-2.7, -2.1, -1.5, -0.9, -0.35]) {
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(
      tx + Math.cos(a) * 34, ty + Math.sin(a) * 26 - 8,
      tx + Math.cos(a) * 52, ty + Math.sin(a) * 40 + 16,
    );
    ctx.stroke();
  }
}

function drawTrain(ctx, states) {
  // Roof and body: deep blue against the orange sky, the biggest shape in the picture.
  const body = ctx.createLinearGradient(0, 236, 0, 470);
  body.addColorStop(0, '#23506e');
  body.addColorStop(0.35, '#173d5c');
  body.addColorStop(1, '#0f2a44');
  ctx.fillStyle = '#0b1f33';
  rr(ctx, 30, 232, 536, 34, 16);
  ctx.fill();
  ctx.fillStyle = '#12334e';
  rr(ctx, 120, 218, 90, 20, 7);
  ctx.fill();
  rr(ctx, 330, 218, 90, 20, 7);
  ctx.fill();
  ctx.fillStyle = body;
  rr(ctx, 24, 258, 548, 212, 14);
  ctx.fill();

  // Orange stripe and lettering.
  ctx.fillStyle = '#ff9f1c';
  ctx.fillRect(24, 372, 548, 13);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(24, 385, 548, 4);
  ctx.fillStyle = '#cfe6f5';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('K A   S E N J A', 56, 412);
  ctx.font = '600 13px Georgia, serif';
  ctx.fillStyle = 'rgba(207,230,245,0.75)';
  ctx.fillText('kereta jam sebelas', 252, 436);

  // Windows: warm lit, curtains in a fixed pattern so only the passenger ever changes.
  const winX = [52, 148, 244, 340];
  winX.forEach((x, i) => {
    const lit = ctx.createLinearGradient(0, 292, 0, 356);
    lit.addColorStop(0, '#ffe3a1');
    lit.addColorStop(1, '#ffb45e');
    ctx.fillStyle = lit;
    rr(ctx, x, 292, 72, 64, 9);
    ctx.fill();
    ctx.strokeStyle = '#0b1f33';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Curtain swags, same in both panels.
    ctx.fillStyle = 'rgba(146,64,54,0.85)';
    ctx.beginPath();
    ctx.moveTo(x + 3, 295);
    ctx.lineTo(x + 26, 295);
    ctx.quadraticCurveTo(x + 14, 326, x + 3, 340);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 69, 295);
    ctx.lineTo(x + 46, 295);
    ctx.quadraticCurveTo(x + 58, 326, x + 69, 340);
    ctx.closePath();
    ctx.fill();
    if (i === 1 && states.passenger === 0) drawPassenger(ctx, x + 36, 356);
    if (i === 3) {
      // A fixed hanging strap and bag in the last window, for depth.
      line(ctx, x + 36, 296, x + 36, 318, '#5a3a2a', 3);
      ctx.strokeStyle = '#5a3a2a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + 36, 326, 9, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  drawDoor(ctx, states.door);

  // Skirt, bogies and wheels, half behind the platform edge.
  ctx.fillStyle = '#0a1c2e';
  ctx.fillRect(24, 452, 548, 20);
  for (const bx of [86, 300, 478]) {
    ctx.fillStyle = '#071423';
    rr(ctx, bx - 52, 462, 104, 26, 8);
    ctx.fill();
    circle(ctx, bx - 30, 486, 15, '#050f1a');
    circle(ctx, bx + 30, 486, 15, '#050f1a');
    circle(ctx, bx - 30, 486, 6, '#33506b');
    circle(ctx, bx + 30, 486, 6, '#33506b');
  }
}

function drawPassenger(ctx, cx, sillY) {
  // Head, hair bun and shoulders silhouetted against the lit window.
  ctx.fillStyle = '#40263a';
  ctx.beginPath();
  ctx.moveTo(cx - 24, sillY);
  ctx.quadraticCurveTo(cx - 22, sillY - 26, cx - 8, sillY - 30);
  ctx.lineTo(cx + 8, sillY - 30);
  ctx.quadraticCurveTo(cx + 22, sillY - 26, cx + 24, sillY);
  ctx.closePath();
  ctx.fill();
  circle(ctx, cx, sillY - 42, 14, '#40263a');
  circle(ctx, cx + 12, sillY - 54, 7, '#40263a');
  // A book held up, pale pages.
  ctx.fillStyle = '#f3e2bb';
  ctx.save();
  ctx.translate(cx - 2, sillY - 16);
  ctx.rotate(-0.1);
  ctx.fillRect(-15, -9, 30, 18);
  ctx.fillStyle = '#c9b183';
  ctx.fillRect(-1.5, -9, 3, 18);
  ctx.restore();
}

function drawDoor(ctx, state) {
  const x = 452;
  const y = 282;
  const w = 64;
  const h = 170;
  if (state === 1) {
    // Open: bright vestibule, a figure's shadow, steps down.
    const lit = ctx.createLinearGradient(0, y, 0, y + h);
    lit.addColorStop(0, '#ffe9b0');
    lit.addColorStop(1, '#ff9e4f');
    ctx.fillStyle = lit;
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(64,38,58,0.9)';
    circle(ctx, x + 34, y + 52, 13, 'rgba(64,38,58,0.9)');
    ctx.beginPath();
    ctx.moveTo(x + 14, y + h);
    ctx.quadraticCurveTo(x + 16, y + 78, x + 34, y + 70);
    ctx.quadraticCurveTo(x + 52, y + 78, x + 54, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x - 4, y + h, w + 8, 9);
    ctx.fillRect(x - 10, y + h + 12, w + 20, 9);
  } else {
    ctx.fillStyle = '#143650';
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
    const lit = ctx.createLinearGradient(0, y + 14, 0, y + 78);
    lit.addColorStop(0, '#ffe3a1');
    lit.addColorStop(1, '#ffb45e');
    ctx.fillStyle = lit;
    rr(ctx, x + 10, y + 14, w - 20, 64, 7);
    ctx.fill();
    line(ctx, x + w / 2, y + 88, x + w / 2, y + h - 8, '#0b1f33', 4);
    circle(ctx, x + w / 2 - 9, y + 104, 4.5, '#d9b36a');
    circle(ctx, x + w / 2 + 9, y + 104, 4.5, '#d9b36a');
  }
  ctx.strokeStyle = '#0b1f33';
  ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 8);
  ctx.stroke();
}

function drawPlatform(ctx) {
  const surf = ctx.createLinearGradient(0, 466, 0, 640);
  surf.addColorStop(0, '#4b3a5e');
  surf.addColorStop(1, '#2c213e');
  ctx.fillStyle = surf;
  ctx.fillRect(0, 466, PANEL_W, 174);
  ctx.fillStyle = '#6a5680';
  ctx.fillRect(0, 466, PANEL_W, 7);
  // The yellow safety line.
  ctx.fillStyle = 'rgba(255,196,64,0.85)';
  for (let x = 10; x < PANEL_W - 30; x += 46) ctx.fillRect(x, 490, 30, 6);
  // Paving seams receding.
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (let x = 30; x < PANEL_W; x += 74) line(ctx, x, 640, x + 16, 500, 'rgba(0,0,0,0.20)', 2);
  line(ctx, 0, 548, PANEL_W, 548, 'rgba(0,0,0,0.16)', 2);
  line(ctx, 0, 604, PANEL_W, 604, 'rgba(0,0,0,0.16)', 2);
}

function drawForeground(ctx, states, t) {
  drawFlag(ctx, states.flag, t);
  drawSignal(ctx, states.signal, t);
  drawCoffeeCart(ctx, states.cups, t);
  drawBench(ctx);
  drawSuitcase(ctx, states.suitcase === 0 ? 222 : 452);
  drawCat(ctx, states.cat, t);
  drawUmbrellaFigure(ctx, states.umbrella);
  drawPlant(ctx, states.plant);
  drawBirds(ctx, states.birds, t);
}

function drawFlag(ctx, state, t) {
  // The departure flag on its pole: raised and waving, or lowered.
  line(ctx, 52, 206, 52, 496, '#241a38', 7);
  circle(ctx, 52, 202, 7, '#d9b36a');
  const fy = state === 0 ? 216 : 326;
  const wave = Math.sin(t * 3.2) * 5;
  ctx.beginPath();
  ctx.moveTo(56, fy);
  ctx.quadraticCurveTo(92, fy - 6 + wave, 126, fy + 4 + wave);
  ctx.quadraticCurveTo(92, fy + 16 + wave, 56, fy + 34);
  ctx.closePath();
  ctx.fillStyle = '#1fae62';
  ctx.fill();
  ctx.strokeStyle = '#eafff2';
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, 88, fy + 15 + wave * 0.6, 8, '#eafff2');
}

function drawSignal(ctx, state, t) {
  // Colour-light signal at the platform end: green for go, red for stop.
  line(ctx, 548, 262, 548, 500, '#1c1633', 9);
  ctx.fillStyle = '#241a38';
  rr(ctx, 524, 488, 48, 16, 5);
  ctx.fill();
  // Ladder rungs.
  for (let y = 300; y < 480; y += 34) line(ctx, 536, y, 560, y, 'rgba(28,22,51,0.8)', 4);
  ctx.fillStyle = '#14102a';
  rr(ctx, 522, 192, 52, 84, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const pulse = 0.82 + Math.sin(t * 2.4) * 0.18;
  const lamp = (cy, on, colour, glowColour) => {
    if (on) {
      const g = ctx.createRadialGradient(548, cy, 4, 548, cy, 46);
      g.addColorStop(0, glowColour);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = pulse;
      ctx.fillStyle = g;
      ctx.fillRect(500, cy - 48, 96, 96);
      ctx.globalAlpha = 1;
    }
    circle(ctx, 548, cy, 15, on ? colour : '#2c2742');
    circle(ctx, 543, cy - 5, 4.5, on ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.14)');
  };
  lamp(216, state === 1, '#ff3b30', 'rgba(255,59,48,0.55)');
  lamp(252, state === 0, '#2ee66b', 'rgba(46,230,107,0.55)');
}

function drawCoffeeCart(ctx, cupsState, t) {
  // A gerobak kopi: wooden coffee cart with a striped canopy, kettle and a stack of cups.
  const x = 34;
  // Canopy poles and striped roof.
  line(ctx, x + 12, 512, x + 12, 452, '#4a3220', 6);
  line(ctx, x + 156, 512, x + 156, 452, '#4a3220', 6);
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#d64550' : '#f6e7c8';
    ctx.beginPath();
    const sx = x - 6 + i * 26;
    ctx.moveTo(sx, 470);
    ctx.lineTo(sx + 13, 438);
    ctx.lineTo(sx + 39, 438);
    ctx.lineTo(sx + 26, 470);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x - 6, 466, 182, 7);
  // Body and counter.
  ctx.fillStyle = '#7a4a21';
  rr(ctx, x, 512, 168, 82, 8);
  ctx.fill();
  ctx.fillStyle = '#96622f';
  ctx.fillRect(x, 512, 168, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let px = x + 28; px < x + 168; px += 28) line(ctx, px, 528, px, 590, 'rgba(0,0,0,0.22)', 2);
  ctx.fillStyle = '#f6e7c8';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KOPI', x + 84, 556);
  ctx.font = '600 11px Georgia, serif';
  ctx.fillStyle = 'rgba(246,231,200,0.8)';
  ctx.fillText('panas · manis', x + 84, 576);
  // Wheels and push handle.
  circle(ctx, x + 34, 602, 17, '#241a38');
  circle(ctx, x + 34, 602, 7, '#8a6a42');
  circle(ctx, x + 136, 602, 17, '#241a38');
  circle(ctx, x + 136, 602, 7, '#8a6a42');
  line(ctx, x + 168, 540, x + 196, 522, '#4a3220', 6);
  // Kettle with rising steam.
  ctx.fillStyle = '#b8c4cc';
  ellipse(ctx, x + 48, 494, 24, 19, '#b8c4cc');
  ctx.fillStyle = '#8fa0aa';
  ctx.fillRect(x + 30, 476, 36, 8);
  line(ctx, x + 68, 488, x + 86, 474, '#8fa0aa', 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i += 1) {
    const ph = (t * 0.55 + i * 0.5) % 1;
    ctx.globalAlpha = 0.75 * (1 - ph);
    ctx.beginPath();
    const sx = x + 88 + Math.sin((ph * 5) + i * 2) * 5;
    ctx.moveTo(sx, 466 - ph * 34);
    ctx.quadraticCurveTo(sx + 7, 452 - ph * 34, sx, 440 - ph * 34);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // The stack of enamel cups, or a bare counter with a folded cloth.
  if (cupsState === 0) {
    for (let i = 0; i < 3; i += 1) {
      const cy = 512 - i * 15;
      ctx.fillStyle = i % 2 === 0 ? '#f2f5f7' : '#2e7f9e';
      ctx.beginPath();
      ctx.moveTo(x + 112, cy - 14);
      ctx.lineTo(x + 148, cy - 14);
      ctx.lineTo(x + 143, cy);
      ctx.lineTo(x + 117, cy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,30,50,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // One poured cup beside the stack, coffee dark on top.
    ctx.fillStyle = '#f2f5f7';
    ctx.beginPath();
    ctx.moveTo(x + 82, 498);
    ctx.lineTo(x + 108, 498);
    ctx.lineTo(x + 104, 512);
    ctx.lineTo(x + 86, 512);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, x + 95, 498, 13, 3.4, '#4a2a16');
  } else {
    ctx.fillStyle = '#2e7f9e';
    rr(ctx, x + 104, 500, 48, 12, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 104, 504, 48, 3);
  }
}

function drawBench(ctx) {
  const x = 252;
  // Back slats, seat and iron legs.
  ctx.fillStyle = '#8a5a33';
  rr(ctx, x, 494, 168, 15, 6);
  ctx.fill();
  rr(ctx, x, 518, 168, 15, 6);
  ctx.fill();
  ctx.fillStyle = '#a06a3a';
  rr(ctx, x - 6, 544, 180, 16, 6);
  ctx.fill();
  ctx.fillStyle = '#241a38';
  ctx.fillRect(x + 8, 560, 12, 42);
  ctx.fillRect(x + 148, 560, 12, 42);
  ctx.fillRect(x + 8, 494, 10, 66);
  ctx.fillRect(x + 150, 494, 10, 66);
  // A folded newspaper left on the seat, same in both panels.
  ctx.save();
  ctx.translate(x + 122, 539);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#efe6d0';
  ctx.fillRect(-19, -6, 38, 11);
  ctx.fillStyle = '#9a8a6a';
  ctx.fillRect(-20, -3.5, 26, 2.6);
  ctx.fillRect(-20, 1.5, 18, 2.6);
  ctx.restore();
}

function drawSuitcase(ctx, cx) {
  const x = cx - 27;
  const y = 536;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, cx, 606, 34, 7, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = '#c0392b';
  rr(ctx, x, y, 54, 66, 9);
  ctx.fill();
  ctx.fillStyle = '#a93226';
  rr(ctx, x, y + 28, 54, 10, 4);
  ctx.fill();
  ctx.strokeStyle = '#f6e7c8';
  ctx.lineWidth = 5;
  line(ctx, x + 13, y + 2, x + 13, y + 64, '#7a4a21', 6);
  line(ctx, x + 41, y + 2, x + 41, y + 64, '#7a4a21', 6);
  // Handle and a travel sticker.
  ctx.strokeStyle = '#4a2a16';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 13, y);
  ctx.quadraticCurveTo(cx, y - 17, cx + 13, y);
  ctx.stroke();
  circle(ctx, cx, y + 47, 9, '#f6e7c8');
  ctx.fillStyle = '#c0392b';
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('11', cx, y + 47.5);
}

function drawCat(ctx, state, t) {
  const cx = 336;
  const ground = 606;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ellipse(ctx, cx, ground + 2, 34, 6, 'rgba(0,0,0,0.28)');
  if (state === 0) {
    // Sitting upright, tail curled round, watching the train.
    ellipse(ctx, cx, ground - 20, 19, 23, '#e8873a');
    circle(ctx, cx, ground - 52, 15, '#e8873a');
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 12, ground - 62);
      ctx.lineTo(cx + s * 15, ground - 78);
      ctx.lineTo(cx + s * 3, ground - 66);
      ctx.closePath();
      ctx.fillStyle = '#e8873a';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + s * 11, ground - 64);
      ctx.lineTo(cx + s * 13, ground - 73);
      ctx.lineTo(cx + s * 6, ground - 66);
      ctx.closePath();
      ctx.fillStyle = '#f2a56b';
      ctx.fill();
    }
    // Chest patch, stripes, eyes, whiskers.
    ellipse(ctx, cx, ground - 16, 9, 14, '#f7d9b0');
    ctx.strokeStyle = '#b35f22';
    ctx.lineWidth = 3;
    for (const dy of [-34, -26]) line(ctx, cx - 15, ground + dy, cx - 7, ground + dy + 3, '#b35f22', 3);
    circle(ctx, cx - 6, ground - 54, 2.6, INK);
    circle(ctx, cx + 6, ground - 54, 2.6, INK);
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(cx - 3, ground - 47);
    ctx.lineTo(cx + 3, ground - 47);
    ctx.lineTo(cx, ground - 43);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) {
      line(ctx, cx + s * 8, ground - 46, cx + s * 22, ground - 49, 'rgba(255,255,255,0.8)', 1.6);
      line(ctx, cx + s * 8, ground - 43, cx + s * 22, ground - 41, 'rgba(255,255,255,0.8)', 1.6);
    }
    // Tail curling round the front, tip flicking.
    const flick = Math.sin(t * 2.6) * 4;
    ctx.strokeStyle = '#e8873a';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 16, ground - 6);
    ctx.quadraticCurveTo(cx + 34, ground - 2, cx + 20, ground + 1);
    ctx.quadraticCurveTo(cx + 4, ground + 3, cx - 8 + flick, ground - 2);
    ctx.stroke();
    ctx.strokeStyle = '#b35f22';
    ctx.lineWidth = 3;
    line(ctx, cx + 24, ground - 4, cx + 26, ground + 2, '#b35f22', 3);
  } else {
    // Curled asleep in a round loaf, tail wrapped over the nose.
    ellipse(ctx, cx, ground - 15, 32, 18, '#e8873a');
    ellipse(ctx, cx - 20, ground - 20, 15, 13, '#e8873a');
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx - 20 + s * 10, ground - 30);
      ctx.lineTo(cx - 20 + s * 12, ground - 42);
      ctx.lineTo(cx - 20 + s * 2, ground - 33);
      ctx.closePath();
      ctx.fillStyle = '#e8873a';
      ctx.fill();
    }
    ctx.strokeStyle = '#b35f22';
    ctx.lineWidth = 3;
    for (const dx of [-2, 10, 22]) {
      ctx.beginPath();
      ctx.arc(cx + dx, ground - 18, 9, Math.PI * 1.15, Math.PI * 1.75);
      ctx.stroke();
    }
    // Closed eye and the tail wrapped round.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx - 26, ground - 20, 5, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.strokeStyle = '#d9772f';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 28, ground - 8);
    ctx.quadraticCurveTo(cx + 6, ground + 4, cx - 24, ground - 6);
    ctx.stroke();
    // A drifting Z.
    const bob = Math.sin(t * 1.8) * 3;
    ctx.fillStyle = 'rgba(246,231,200,0.95)';
    ctx.font = '700 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('z', cx - 34, ground - 48 + bob);
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText('z', cx - 24, ground - 62 + bob);
  }
}

function drawUmbrellaFigure(ctx, state) {
  const x = 512;
  const ground = 606;
  ellipse(ctx, x, ground + 2, 30, 6, 'rgba(0,0,0,0.3)');
  // Legs, long coat, head with a cap.
  ctx.fillStyle = '#2c2742';
  ctx.fillRect(x - 13, 548, 10, 56);
  ctx.fillRect(x + 4, 548, 10, 56);
  ctx.fillStyle = '#14102a';
  ctx.fillRect(x - 16, 600, 16, 7);
  ctx.fillRect(x + 2, 600, 16, 7);
  ctx.fillStyle = '#37505e';
  ctx.beginPath();
  ctx.moveTo(x - 19, 556);
  ctx.lineTo(x - 14, 486);
  ctx.quadraticCurveTo(x, 476, x + 14, 486);
  ctx.lineTo(x + 19, 556);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0c297';
  circle(ctx, x, 464, 14, '#f0c297');
  ctx.fillStyle = '#8a3324';
  ctx.beginPath();
  ctx.arc(x, 460, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 19, 458, 38, 5);
  // Arm up to the umbrella handle.
  line(ctx, x + 12, 500, x + 24, 472, '#37505e', 10);
  circle(ctx, x + 25, 470, 6, '#f0c297');
  if (state === 0) {
    // Open umbrella: a wide scalloped canopy over the figure.
    line(ctx, x + 25, 472, x + 13, 402, '#4a3220', 4.5);
    const cx = x + 11;
    const cy = 404;
    ctx.beginPath();
    ctx.moveTo(cx - 62, cy + 16);
    ctx.quadraticCurveTo(cx - 58, cy - 34, cx, cy - 40);
    ctx.quadraticCurveTo(cx + 58, cy - 34, cx + 62, cy + 16);
    for (let i = 0; i < 5; i += 1) {
      const sx = cx + 62 - i * 24.8;
      ctx.quadraticCurveTo(sx - 12.4, cy + 4, sx - 24.8, cy + 16);
    }
    ctx.closePath();
    ctx.fillStyle = '#d64560';
    ctx.fill();
    // Panel seams and a pale band.
    ctx.strokeStyle = 'rgba(120,20,44,0.65)';
    ctx.lineWidth = 2.5;
    for (const dx of [-38, -14, 12, 38]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 38);
      ctx.quadraticCurveTo(cx + dx * 0.8, cy - 12, cx + dx * 1.35, cy + 14);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy + 6);
    ctx.quadraticCurveTo(cx, cy - 6, cx + 56, cy + 6);
    ctx.strokeStyle = 'rgba(246,231,200,0.8)';
    ctx.lineWidth = 4;
    ctx.stroke();
    line(ctx, cx, cy - 40, cx, cy - 54, '#4a3220', 4);
    circle(ctx, cx, cy - 56, 4, '#d9b36a');
  } else {
    // Closed umbrella: a slim furled spike resting on the shoulder.
    ctx.beginPath();
    ctx.moveTo(x + 25, 472);
    ctx.lineTo(x + 34, 388);
    ctx.lineTo(x + 44, 472);
    ctx.quadraticCurveTo(x + 34, 482, x + 25, 472);
    ctx.closePath();
    ctx.fillStyle = '#d64560';
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,20,44,0.65)';
    ctx.lineWidth = 2.5;
    line(ctx, x + 34, 392, x + 33, 474, 'rgba(120,20,44,0.65)', 2.5);
    ctx.fillStyle = '#f6e7c8';
    ctx.fillRect(x + 27, 438, 15, 7);
    line(ctx, x + 34, 388, x + 34, 374, '#4a3220', 4);
    circle(ctx, x + 34, 372, 4, '#d9b36a');
  }
}

function drawPlant(ctx, state) {
  const x = 558;
  // Terracotta pot and a leafy plant; the flowers are the difference.
  ctx.fillStyle = '#b3542e';
  ctx.beginPath();
  ctx.moveTo(x - 20, 592);
  ctx.lineTo(x + 20, 592);
  ctx.lineTo(x + 15, 622);
  ctx.lineTo(x - 15, 622);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9653a';
  rr(ctx, x - 23, 582, 46, 13, 5);
  ctx.fill();
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const leaves = [[-20, -34], [-8, -46], [6, -50], [18, -38], [0, -34], [-26, -18], [26, -20]];
  for (const [dx, dy] of leaves) {
    ctx.beginPath();
    ctx.moveTo(x, 584);
    ctx.quadraticCurveTo(x + dx * 0.5, 584 + dy * 0.6, x + dx, 584 + dy);
    ctx.stroke();
    ellipse(ctx, x + dx, 584 + dy, 9, 5.5, '#35945e');
  }
  if (state === 0) {
    for (const [dx, dy] of [[-20, -38], [4, -54], [20, -42], [-6, -30], [14, -26]]) {
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, x + dx + Math.cos(a) * 5, 584 + dy + Math.sin(a) * 5, 4.4, '#e63950');
      }
      circle(ctx, x + dx, 584 + dy, 3.4, '#ffd166');
    }
  }
}

function drawBirds(ctx, state, t) {
  // Swallows heading home: three of them, or just the one.
  const spots = state === 0
    ? [[478, 164, 15], [516, 148, 12], [540, 182, 13]]
    : [[516, 148, 12]];
  ctx.strokeStyle = '#241335';
  ctx.lineCap = 'round';
  spots.forEach(([x, y, s], i) => {
    const bob = Math.sin(t * 2.2 + i * 1.7) * 3;
    const flap = Math.sin(t * 7 + i * 2.1) * s * 0.34;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(x - s, y + bob - flap);
    ctx.quadraticCurveTo(x - s * 0.4, y + bob + s * 0.34, x, y + bob);
    ctx.quadraticCurveTo(x + s * 0.4, y + bob + s * 0.34, x + s, y + bob - flap);
    ctx.stroke();
  });
}

function drawCanopy(ctx) {
  // The platform roof edge across the top, with pillars at the sides framing the picture.
  ctx.fillStyle = '#241a38';
  ctx.fillRect(0, 0, PANEL_W, 30);
  ctx.fillStyle = '#33254d';
  for (let x = 0; x < PANEL_W; x += 34) {
    ctx.beginPath();
    ctx.arc(x + 17, 30, 17, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,159,28,0.9)';
  ctx.fillRect(0, 0, PANEL_W, 5);
  ctx.fillStyle = '#1d1430';
  ctx.fillRect(0, 30, 15, PANEL_H - 30);
  ctx.fillRect(PANEL_W - 15, 30, 15, PANEL_H - 30);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(15, 30, 3, PANEL_H - 30);
  ctx.fillRect(PANEL_W - 18, 30, 3, PANEL_H - 30);
}

function drawHanging(ctx, states, t) {
  drawSignBoard(ctx, states.sign);
  drawPeronSign(ctx, states.peron);
  drawClock(ctx, states.clock);
  drawHangingLamp(ctx, states.lamp, t);
}

function drawSignBoard(ctx, state) {
  const cx = 168;
  const cy = 92;
  line(ctx, cx - 78, 34, cx - 78, cy - 27, '#14102a', 4);
  line(ctx, cx + 78, 34, cx + 78, cy - 27, '#14102a', 4);
  ctx.fillStyle = '#f6e7c8';
  rr(ctx, cx - 108, cy - 28, 216, 56, 10);
  ctx.fill();
  ctx.strokeStyle = '#1f6f6b';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#26324d';
  ctx.font = '700 37px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state === 0 ? 'NGAWEN' : 'NGAWN', cx, cy + 2);
}

function drawPeronSign(ctx, state) {
  const cx = 310;
  const cy = 60;
  line(ctx, cx - 30, 34, cx - 30, cy - 17, '#14102a', 3.5);
  line(ctx, cx + 30, 34, cx + 30, cy - 17, '#14102a', 3.5);
  ctx.fillStyle = '#1f6f6b';
  rr(ctx, cx - 48, cy - 18, 96, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#f6e7c8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f6e7c8';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state === 0 ? 'PERON 1' : 'PERON 2', cx, cy + 1);
}

function drawClock(ctx, state) {
  const cx = 452;
  const cy = 96;
  line(ctx, cx, 34, cx, cy - 42, '#14102a', 5);
  circle(ctx, cx, cy, 43, '#241a38');
  circle(ctx, cx, cy, 37, '#f8efdb');
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(
      ctx,
      cx + Math.sin(a) * (big ? 27 : 30), cy - Math.cos(a) * (big ? 27 : 30),
      cx + Math.sin(a) * 34, cy - Math.cos(a) * 34,
      '#26324d', big ? 4 : 2.4,
    );
  }
  // Five to eleven, or twenty past: the minute hand jumps across the face.
  const hour = state === 0 ? 10 + 55 / 60 : 11 + 20 / 60;
  const minute = state === 0 ? 55 : 20;
  const ha = (hour / 12) * Math.PI * 2;
  const ma = (minute / 60) * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(ha) * 20, cy - Math.cos(ha) * 20, '#26324d', 6);
  line(ctx, cx, cy, cx + Math.sin(ma) * 30, cy - Math.cos(ma) * 30, '#26324d', 4.5);
  circle(ctx, cx, cy, 5, '#c0392b');
}

function drawHangingLamp(ctx, state, t) {
  const cx = 310;
  const cy = 152;
  line(ctx, cx, 82, cx, cy - 26, '#14102a', 4);
  if (state === 0) {
    const flicker = 0.9 + Math.sin(t * 9.3) * 0.05 + Math.sin(t * 23.7) * 0.03;
    const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 96);
    g.addColorStop(0, 'rgba(255,214,130,0.85)');
    g.addColorStop(0.4, 'rgba(255,170,80,0.32)');
    g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.globalAlpha = flicker;
    ctx.fillStyle = g;
    ctx.fillRect(cx - 100, cy - 100, 200, 200);
    ctx.globalAlpha = 1;
  }
  // Lantern cage and shade.
  ctx.fillStyle = '#241a38';
  ctx.beginPath();
  ctx.moveTo(cx - 27, cy - 14);
  ctx.lineTo(cx, cy - 34);
  ctx.lineTo(cx + 27, cy - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state === 0 ? '#ffd98a' : '#4a4258';
  rr(ctx, cx - 17, cy - 14, 34, 40, 7);
  ctx.fill();
  if (state === 0) circle(ctx, cx, cy + 6, 10, '#fff3cf');
  ctx.strokeStyle = '#241a38';
  ctx.lineWidth = 3.5;
  rr(ctx, cx - 17, cy - 14, 34, 40, 7);
  ctx.stroke();
  line(ctx, cx, cy - 14, cx, cy + 26, '#241a38', 2.5);
  ctx.fillStyle = '#241a38';
  ctx.fillRect(cx - 20, cy + 26, 40, 6);
}
