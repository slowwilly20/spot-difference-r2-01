// Small procedural WebAudio sounds: no audio files, everything is oscillators. The context is
// created on the first user gesture (browsers refuse sound before that) and every sound is a
// short envelope-shaped tone, so the game stays silent and error-free where audio is blocked.

let ctx = null;
let master = null;

/** Create the audio context if needed; call from a click or key press. Safe to call often. */
export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

function tone(freq, start, dur, type = 'sine', gain = 0.22) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A found difference: a bright two-note chime, higher as the combo grows. */
export function soundFound(combo) {
  const step = Math.min(combo, 8);
  const base = 660 * Math.pow(2, step / 12);
  tone(base, 0, 0.16, 'sine', 0.24);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.2);
}

/** A wrong click: one low, soft buzz. */
export function soundWrong() {
  tone(160, 0, 0.22, 'triangle', 0.26);
  tone(113, 0.02, 0.26, 'triangle', 0.18);
}

/** The hint bell: a station bell, two strikes. */
export function soundHint() {
  tone(1568, 0, 0.5, 'sine', 0.12);
  tone(1568, 0.28, 0.6, 'sine', 0.1);
}

/** Level cleared: a short rising figure, like a departure whistle settling. */
export function soundClear() {
  [523, 659, 784].forEach((f, i) => tone(f, i * 0.11, 0.3, 'sine', 0.2));
}

/** The whole game won: a longer arpeggio. */
export function soundWin() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.42, 'sine', 0.2));
  tone(262, 0, 1.1, 'triangle', 0.1);
}

/** Time or lives ran out: two falling notes. */
export function soundLose() {
  tone(392, 0, 0.35, 'triangle', 0.2);
  tone(262, 0.24, 0.55, 'triangle', 0.2);
}

/** A plain UI click. */
export function soundClick() {
  tone(880, 0, 0.07, 'sine', 0.1);
}
