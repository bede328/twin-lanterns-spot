// Twin Lanterns — game logic: twin panels, gold-ring finds, combo scoring,
// hearts and a countdown, limited hints, keyboard crosshair, three scenes.
// The scene pictures themselves are painted once per level by paint.js into
// offscreen canvases; every frame just blits them and draws the live layer
// (found rings, hint pulse, wrong X, crosshair, sparkles) on top.

import { LEVELS, TOTAL_DIFFS } from './scenes.js';
import { PAINTERS } from './paint.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);
const panels = [
  { canvas: $('panelA'), wrap: $('wrapA'), twin: false },
  { canvas: $('panelB'), wrap: $('wrapB'), twin: true },
];
for (const p of panels) p.g = p.canvas.getContext('2d');

const state = {
  level: 0,
  found: new Set(),
  score: 0,
  scoreAtLevelStart: 0,
  combo: 0,
  hearts: 3,
  hints: 3,
  timeLeft: LEVELS[0].seconds,
  playing: false,
  paused: false,
  over: false,
  hintId: null,
  hintUntil: 0,
  wrong: null,          // {panel, x, y, until}
  sparkles: [],         // {x, y, born, hue}
  cross: { panel: 0, x: 500, y: 500 },
  kbActive: false,
  shakeUntil: 0,
  frozen: false,        // screenshot staging: timer held still
};

let sceneArt = [null, null];
let lastTick = performance.now();

function paintScenes() {
  const level = LEVELS[state.level];
  sceneArt = panels.map((p) => {
    const off = document.createElement('canvas');
    off.width = 1000; off.height = 1000;
    PAINTERS[level.id](off.getContext('2d'), p.twin);
    return off;
  });
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  const level = LEVELS[state.level];
  const left = TOTAL_DIFFS - state.found.size;
  $('levelName').textContent = `LEVEL ${state.level + 1} · ${level.name}`;
  $('foundVal').textContent = `${state.found.size}/${TOTAL_DIFFS}`;
  $('leftBig').textContent = left === 1 ? '1 LEFT' : `${left} LEFT`;
  $('timerVal').textContent = fmtTime(state.timeLeft);
  $('timerVal').classList.toggle('low', state.timeLeft <= 30 && state.playing);
  $('scoreVal').textContent = state.score.toLocaleString('en-US');
  $('hearts').innerHTML = [0, 1, 2]
    .map((i) => `<span class="${i < state.hearts ? '' : 'lost'}">♥</span>`).join('');
  const hintBtn = $('hintBtn');
  hintBtn.textContent = `HINT ×${state.hints}`;
  hintBtn.disabled = state.hints <= 0 || !state.playing;
  $('dots').innerHTML = Array.from({ length: TOTAL_DIFFS }, (_, i) =>
    `<div class="dot${i < state.found.size ? ' on' : ''}"></div>`).join('');
  panels.forEach((p, i) => p.wrap.classList.toggle('active', state.kbActive && state.cross.panel === i));
}

function say(text) { $('msg').textContent = text; }

function startLevel(index, keepScore) {
  state.level = index;
  state.found = new Set();
  state.combo = 0;
  state.hearts = 3;
  state.hints = 3;
  state.timeLeft = LEVELS[index].seconds;
  state.over = false;
  state.paused = false;
  state.hintId = null;
  state.wrong = null;
  state.sparkles = [];
  if (!keepScore) state.score = 0;
  state.scoreAtLevelStart = state.score;
  paintScenes();
  $('startVeil').classList.remove('show');
  $('endVeil').classList.remove('show');
  $('pauseVeil').classList.remove('show');
  state.playing = true;
  say(LEVELS[index].intro);
  refreshHud();
}

function endLevel(won, reason) {
  state.playing = false;
  state.over = true;
  const last = state.level === LEVELS.length - 1;
  if (won) {
    const bonus = Math.ceil(state.timeLeft) * 10;
    state.score += bonus;
    sfx.playWin();
    $('endTitle').textContent = last ? 'Lantern Master!' : 'Scene cleared!';
    $('endSub').textContent = last ? 'ALL THREE TWINS UNMASKED' : 'ALL NINE SPOTTED';
    $('endText').innerHTML =
      `Every difference ringed in gold, with <b>${fmtTime(state.timeLeft)}</b> to spare.<br>` +
      `Time bonus <b>+${bonus}</b> · Score <b>${state.score.toLocaleString('en-US')}</b>`;
    $('nextBtn').textContent = last ? '↻ Hunt again from scene 1' : 'Next scene ▶';
  } else {
    sfx.playLose();
    $('endTitle').textContent = reason === 'hearts' ? 'Out of hearts' : 'The lanterns burned down';
    $('endSub').textContent = `${state.found.size} OF ${TOTAL_DIFFS} SPOTTED`;
    $('endText').innerHTML =
      `${TOTAL_DIFFS - state.found.size} difference${TOTAL_DIFFS - state.found.size === 1 ? '' : 's'} ` +
      `still hiding in the twin.<br>Score <b>${state.score.toLocaleString('en-US')}</b> — have another look.`;
    $('nextBtn').textContent = '↻ Try this scene again';
  }
  $('endVeil').classList.add('show');
  refreshHud();
}

// The heart of the game: a spot attempt at panel coordinates (1000x1000).
function spot(panelIndex, x, y) {
  if (!state.playing || state.paused || state.over) return;
  const level = LEVELS[state.level];
  let best = null, bestDist = Infinity;
  for (const d of level.diffs) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    state.found.add(best.id);
    state.combo += 1;
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    if (state.hintId === best.id) state.hintId = null;
    const now = performance.now();
    for (let i = 0; i < 16; i++) {
      state.sparkles.push({ x: best.x, y: best.y, born: now, angle: (i / 16) * Math.PI * 2, speed: 60 + (i % 5) * 26 });
    }
    sfx.playFound(state.combo - 1);
    say(`${best.label}  +${gained}${state.combo > 1 ? `  · combo ×${state.combo}` : ''}`);
    refreshHud();
    if (state.found.size === TOTAL_DIFFS) endLevel(true);
  } else {
    state.combo = 0;
    state.hearts -= 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrong = { panel: panelIndex, x, y, until: performance.now() + 650 };
    state.shakeUntil = performance.now() + 320;
    sfx.playWrong();
    say(state.hearts > 0 ? 'Not there — a heart and 5 seconds gone.' : 'Not there…');
    refreshHud();
    if (state.hearts <= 0) endLevel(false, 'hearts');
    else if (state.timeLeft <= 0) endLevel(false, 'time');
  }
}

function useHint() {
  if (!state.playing || state.paused || state.hints <= 0) return;
  const remaining = LEVELS[state.level].diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hints -= 1;
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2400;
  state.score = Math.max(0, state.score - 50);
  sfx.playHint();
  say('A lantern flickers near something different… (−50)');
  refreshHud();
}

function togglePause(force) {
  if (!state.playing && force !== false) return;
  state.paused = force !== undefined ? force : !state.paused;
  $('pauseVeil').classList.toggle('show', state.paused);
  $('pauseBtn').textContent = state.paused ? '▶' : '❚❚';
}

/* ---------- drawing the live layer ---------- */

function goldRing(g, x, y, r, now, phase) {
  const pulse = 1 + Math.sin(now / 260 + phase) * 0.045;
  g.save();
  g.shadowColor = 'rgba(255,180,40,0.9)';
  g.shadowBlur = 16;
  g.strokeStyle = '#ffb340'; g.lineWidth = 9;
  g.beginPath(); g.arc(x, y, r * pulse, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#fff3c4'; g.lineWidth = 3.5;
  g.beginPath(); g.arc(x, y, r * pulse, 0, Math.PI * 2); g.stroke();
  g.restore();
  // little check badge at the ring's shoulder
  const bx = x + r * 0.72, by = y - r * 0.72;
  g.beginPath(); g.arc(bx, by, 21, 0, Math.PI * 2);
  g.fillStyle = '#ffb340'; g.fill();
  g.strokeStyle = '#fff3c4'; g.lineWidth = 3.5; g.stroke();
  g.strokeStyle = '#3a1c00'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(bx - 10, by + 1); g.lineTo(bx - 3, by + 8); g.lineTo(bx + 11, by - 8);
  g.stroke();
}

function drawPanel(p, index, now) {
  const g = p.g;
  g.clearRect(0, 0, 1000, 1000);
  if (sceneArt[index]) g.drawImage(sceneArt[index], 0, 0);
  const level = LEVELS[state.level];
  // hint pulse first, under the found rings
  if (state.hintId && now < state.hintUntil) {
    const d = level.diffs.find((v) => v.id === state.hintId);
    if (d) {
      const t = (now % 900) / 900;
      g.strokeStyle = `rgba(140,240,255,${0.95 - t * 0.75})`;
      g.lineWidth = 8;
      g.beginPath(); g.arc(d.x, d.y, 34 + t * 74, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(140,240,255,0.95)';
      g.setLineDash([14, 11]); g.lineWidth = 6;
      g.beginPath(); g.arc(d.x, d.y, 58, now / 700, now / 700 + Math.PI * 2); g.stroke();
      g.setLineDash([]);
    }
  }
  // found rings on BOTH panels, always
  let phase = 0;
  for (const d of level.diffs) {
    if (state.found.has(d.id)) goldRing(g, d.x, d.y, Math.max(50, d.r * 0.82), now, phase += 0.7);
  }
  // sparkles from the latest find
  state.sparkles = state.sparkles.filter((s) => now - s.born < 750);
  for (const s of state.sparkles) {
    const age = (now - s.born) / 750;
    const sx = s.x + Math.cos(s.angle) * s.speed * age * 1.6;
    const sy = s.y + Math.sin(s.angle) * s.speed * age * 1.6 - age * 34;
    g.globalAlpha = 1 - age;
    g.fillStyle = '#ffd97a';
    g.beginPath(); g.arc(sx, sy, 6 - age * 3.5, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
  }
  // wrong-click X
  if (state.wrong && state.wrong.panel === index && now < state.wrong.until) {
    const { x, y } = state.wrong;
    g.strokeStyle = '#ff4257'; g.lineWidth = 13; g.lineCap = 'round';
    g.shadowColor = 'rgba(255,60,80,0.8)'; g.shadowBlur = 12;
    g.beginPath();
    g.moveTo(x - 30, y - 30); g.lineTo(x + 30, y + 30);
    g.moveTo(x + 30, y - 30); g.lineTo(x - 30, y + 30);
    g.stroke();
    g.shadowBlur = 0;
  }
  // keyboard crosshair (solid on the active panel, dashed mirror opposite)
  if (state.kbActive && state.playing && !state.paused) {
    const { x, y } = state.cross;
    const active = state.cross.panel === index;
    g.strokeStyle = active ? '#ffd97a' : 'rgba(255,217,122,0.45)';
    g.lineWidth = active ? 6 : 4;
    if (!active) g.setLineDash([10, 9]);
    g.beginPath(); g.arc(x, y, 42, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    if (active) {
      g.lineCap = 'round';
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        g.beginPath();
        g.moveTo(x + dx * 52, y + dy * 52);
        g.lineTo(x + dx * 72, y + dy * 72);
        g.stroke();
      }
      g.fillStyle = '#ffd97a';
      g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    }
  }
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.playing && !state.paused && !state.frozen) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      endLevel(false, 'time');
    } else if (Math.ceil(state.timeLeft) !== Math.ceil(state.timeLeft + dt)) {
      refreshHud();
    }
  }
  // gentle shake after a miss
  const shaking = now < state.shakeUntil;
  const dx = shaking ? Math.sin(now / 24) * 5 : 0;
  $('stage').style.transform = shaking ? `translateX(${dx}px)` : '';
  panels.forEach((p, i) => drawPanel(p, i, now));
  requestAnimationFrame(frame);
}

/* ---------- input ---------- */

panels.forEach((p, index) => {
  p.canvas.addEventListener('pointerdown', (ev) => {
    const rect = p.canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width * 1000;
    const y = (ev.clientY - rect.top) / rect.height * 1000;
    state.cross = { panel: index, x, y };
    spot(index, x, y);
  });
});

$('hintBtn').addEventListener('click', useHint);
$('pauseBtn').addEventListener('click', () => togglePause());
$('muteBtn').addEventListener('click', () => {
  $('muteBtn').textContent = sfx.setMuted(!sfx.isMuted()) ? '✕' : '♪';
});
$('startBtn').addEventListener('click', () => { sfx.playClick(); startLevel(0, false); });
$('resumeBtn').addEventListener('click', () => togglePause(false));
$('againBtn').addEventListener('click', () => {
  state.score = state.scoreAtLevelStart;
  startLevel(state.level, true);
});
$('nextBtn').addEventListener('click', advance);
function advance() {
  const last = state.level === LEVELS.length - 1;
  if (!state.over) return;
  if ($('endTitle').textContent === 'Scene cleared!') startLevel(state.level + 1, true);
  else if (last && state.found.size === TOTAL_DIFFS) startLevel(0, false);
  else { state.score = state.scoreAtLevelStart; startLevel(state.level, true); }
}

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'tab') {
    ev.preventDefault();
    state.kbActive = true;
    state.cross.panel = 1 - state.cross.panel;
    refreshHud();
    return;
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
  if (key === 'm') { $('muteBtn').click(); return; }
  if (key === 'p' || key === 'escape') { if (state.playing) togglePause(); return; }
  if (key === 'h') { useHint(); return; }
  if (key === 'r') {
    state.score = state.scoreAtLevelStart;
    startLevel(state.level, true);
    return;
  }
  if (['1', '2', '3'].includes(key)) { startLevel(Number(key) - 1, false); return; }
  if (key === 'enter' || key === ' ') {
    if ($('startVeil').classList.contains('show')) { startLevel(0, false); return; }
    if ($('endVeil').classList.contains('show')) { advance(); return; }
    if (state.paused) { togglePause(false); return; }
    state.kbActive = true;
    spot(state.cross.panel, state.cross.x, state.cross.y);
    return;
  }
  const step = ev.shiftKey ? 9 : 30;
  const moves = {
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
  };
  if (moves[key]) {
    state.kbActive = true;
    state.cross.x = Math.min(985, Math.max(15, state.cross.x + moves[key][0]));
    state.cross.y = Math.min(985, Math.max(15, state.cross.y + moves[key][1]));
    refreshHud();
  }
});

/* ---------- screenshot staging (?shot=1..4) ---------- */
// Real gameplay states, frozen mid-hunt, so the maker can photograph the
// game exactly as a player sees it. No staging without the query flag.
function stageShot(n) {
  const setups = {
    1: { level: 0, found: ['lantern', 'moon', 'awning', 'price'], time: 107, score: 1450, hearts: 3, hints: 2, msg: 'The big lantern changed colour  +175 · combo ×4' },
    2: { level: 1, found: ['cloud', 'gull', 'stripe', 'number', 'buoy'], time: 92, score: 2900, hearts: 2, hints: 2, msg: 'The buoy was repainted  +200 · combo ×5' },
    3: { level: 2, found: ['lamp', 'clock', 'cherries'], time: 125, score: 4100, hearts: 3, hints: 1, hint: 'sign', msg: 'A lantern flickers near something different… (−50)' },
    4: { level: 0, found: 'all', time: 38, score: 4820, hearts: 3, hints: 1, win: true },
  };
  const s = setups[n];
  if (!s) return false;
  state.frozen = true;
  startLevel(s.level, false);
  state.score = s.score;
  state.scoreAtLevelStart = s.score;
  state.hearts = s.hearts;
  state.hints = s.hints;
  state.timeLeft = s.time;
  state.combo = s.found === 'all' ? 9 : s.found.length;
  const ids = s.found === 'all' ? LEVELS[s.level].diffs.map((d) => d.id) : s.found;
  for (const id of ids) state.found.add(id);
  if (s.hint) {
    state.hintId = s.hint;
    state.hintUntil = performance.now() + 60000;
  }
  if (s.msg) say(s.msg);
  refreshHud();
  if (s.win) endLevel(true);
  return true;
}

const shotParam = new URLSearchParams(location.search).get('shot');
paintScenes();
refreshHud();
if (!stageShot(Number(shotParam))) {
  $('startVeil').classList.add('show');
}
requestAnimationFrame(frame);

// A small read-only window for automated play-testing.
window.__twinState = () => ({
  level: state.level,
  found: [...state.found],
  score: state.score,
  hearts: state.hearts,
  hints: state.hints,
  timeLeft: Math.round(state.timeLeft),
  playing: state.playing,
  paused: state.paused,
  over: state.over,
});
