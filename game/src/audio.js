// Twin Lanterns — all sound is synthesised with WebAudio, no audio files.
// A soft market-chime arpeggio for a find, a low wooden knock for a miss,
// a sparkle for a hint and a little lantern festival for a cleared scene.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

// One struck note: sine body with a quick decay, like a tiny bell.
function bell(freq, when, length, gain) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, when);
  amp.gain.linearRampToValueAtTime(gain, when + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(when);
  osc.stop(when + length + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5, 1568.0];

export function playFound(combo) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const step = PENTA[Math.min(combo, PENTA.length - 1)];
  const t = ac.currentTime;
  bell(step, t, 0.55, 0.22);
  bell(step * 1.5, t + 0.07, 0.6, 0.16);
  bell(step * 2, t + 0.14, 0.7, 0.1);
}

export function playWrong() {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(160, t);
  osc.frequency.exponentialRampToValueAtTime(82, t + 0.22);
  amp.gain.setValueAtTime(0.2, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.3);
}

export function playHint() {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t = ac.currentTime;
  [1318.5, 1568.0, 2093.0].forEach((f, i) => bell(f, t + i * 0.09, 0.5, 0.12));
}

export function playWin() {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t = ac.currentTime;
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
    bell(f, t + i * 0.13, 0.9, 0.18));
}

export function playLose() {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t = ac.currentTime;
  [392.0, 329.63, 261.63].forEach((f, i) => bell(f, t + i * 0.22, 0.8, 0.16));
}

export function playClick() {
  const ac = ensureContext();
  if (!ac || muted) return;
  bell(880, ac.currentTime, 0.18, 0.08);
}
