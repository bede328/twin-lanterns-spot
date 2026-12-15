// Twin Lanterns — procedural scene painters. Each painter draws one rich
// illustrated scene into a 1000x1000 panel. With variant=false it draws the
// ORIGINAL; with variant=true it draws the TWIN, flipping exactly the nine
// differences listed in scenes.js. Everything is deterministic: seeded
// scatter (stars, cobbles, waves) lands in the same place in both panels.

import { seededRandom } from './scenes.js';

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function circ(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function ell(g, x, y, rx, ry, fill, rot = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function poly(g, pts, fill) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function seg(g, x1, y1, x2, y2, stroke, width) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = stroke; g.lineWidth = width; g.lineCap = 'round'; g.stroke();
}
function glow(g, x, y, r, color) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(255,180,60,0)');
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
function label(g, text, x, y, size, color, align = 'center', weight = 900) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(text, x, y);
}
// A paper lantern: ribbed oval with caps and a tassel.
function lantern(g, x, y, r, body, rib) {
  glow(g, x, y, r * 2.1, 'rgba(255,190,80,0.35)');
  ell(g, x, y, r * 0.82, r, body);
  g.strokeStyle = rib; g.lineWidth = 3;
  for (const t of [-0.55, -0.28, 0, 0.28, 0.55]) {
    g.beginPath();
    g.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(t * 1.9)) + 2, r, 0, 0, Math.PI * 2);
    g.stroke();
  }
  rr(g, x - r * 0.34, y - r - 9, r * 0.68, 13, 4); g.fillStyle = '#5b3413'; g.fill();
  rr(g, x - r * 0.34, y + r - 4, r * 0.68, 13, 4); g.fillStyle = '#5b3413'; g.fill();
  seg(g, x, y + r + 9, x, y + r + 34, '#e8b64c', 5);
  circ(g, x, y + r + 40, 7, '#e8b64c');
  ell(g, x - r * 0.3, y - r * 0.35, r * 0.2, r * 0.34, 'rgba(255,255,255,0.35)');
}
// A sagging string of small round bulbs between two points.
function bulbString(g, x1, y1, x2, y2, sag, count, rand, skipAt = -1) {
  const cx = (x1 + x2) / 2, cy = Math.max(y1, y2) + sag;
  g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2);
  g.strokeStyle = 'rgba(20,10,40,0.85)'; g.lineWidth = 4; g.stroke();
  const hues = ['#ffd97a', '#ff9d5c', '#ff7d9c', '#8fe3d4', '#ffe9b0'];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    seg(g, bx, by, bx, by + 13, 'rgba(20,10,40,0.85)', 3);
    const col = i === skipAt ? '#4a4360' : hues[Math.floor(rand() * hues.length)];
    if (i !== skipAt) glow(g, bx, by + 26, 34, 'rgba(255,200,100,0.30)');
    circ(g, bx, by + 26, 12, col);
    circ(g, bx - 4, by + 21, 4, 'rgba(255,255,255,0.75)');
  }
}

/* ================= LEVEL 1 · NIGHT MARKET ================= */

export function paintMarket(g, twin) {
  const rand = seededRandom(20261215);
  // dusk sky
  const sky = g.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#241047'); sky.addColorStop(0.55, '#5c2560');
  sky.addColorStop(0.85, '#c94f5e'); sky.addColorStop(1, '#f08a4b');
  g.fillStyle = sky; g.fillRect(0, 0, 1000, 560);
  // stars
  for (let i = 0; i < 130; i++) {
    const x = rand() * 1000, y = rand() * 330, r = 1 + rand() * 2.4;
    circ(g, x, y, r, `rgba(255,244,214,${0.35 + rand() * 0.6})`);
  }
  // DIFFERENCE: the bright star (original only)
  if (!twin) {
    glow(g, 142, 148, 70, 'rgba(255,240,190,0.55)');
    poly(g, [[142, 108], [152, 138], [182, 148], [152, 158], [142, 188], [132, 158], [102, 148], [132, 138]], '#fff3c4');
    circ(g, 142, 148, 9, '#ffffff');
  }
  // DIFFERENCE: crescent moon in the original, full moon in the twin
  glow(g, 852, 128, 120, 'rgba(255,240,200,0.4)');
  circ(g, 852, 128, 52, '#fdf3cf');
  if (!twin) {
    circ(g, 878, 112, 46, '#33195c');
  } else {
    circ(g, 834, 112, 10, '#e8d9a8'); circ(g, 866, 142, 13, '#e8d9a8');
    circ(g, 848, 158, 7, '#e8d9a8');
  }
  // rooftops silhouette with lit windows
  g.fillStyle = '#2c1748';
  const roofs = [[0, 392, 150], [130, 348, 170], [285, 402, 150], [420, 338, 180], [585, 396, 160], [730, 352, 160], [875, 398, 140]];
  for (const [x, y, w] of roofs) {
    g.fillRect(x, y, w, 560 - y);
    poly(g, [[x - 8, y], [x + w / 2, y - 46], [x + w + 8, y]], '#22103c');
  }
  for (let i = 0; i < 46; i++) {
    const x = 14 + rand() * 970, y = 372 + rand() * 150;
    g.fillStyle = rand() > 0.3 ? 'rgba(255,205,110,0.95)' : 'rgba(140,110,190,0.5)';
    g.fillRect(x, y, 13, 18);
  }
  // string lights; the twin has one big bulb burned out
  bulbString(g, -10, 196, 1010, 168, 92, 15, rand);
  bulbString(g, -10, 300, 640, 238, 74, 10, rand);
  seg(g, 640, 238, 698, 224, 'rgba(20,10,40,0.85)', 4);
  seg(g, 698, 224, 698, 240, 'rgba(20,10,40,0.85)', 3);
  if (!twin) glow(g, 698, 266, 66, 'rgba(255,205,110,0.55)');
  circ(g, 698, 266, 25, twin ? '#4a4360' : '#ffd97a');
  if (!twin) circ(g, 689, 257, 8, 'rgba(255,255,255,0.85)');
  seg(g, 698, 224, 1010, 262, 'rgba(20,10,40,0.85)', 4);

  // DIFFERENCE: the fish sign turns around
  seg(g, 520, 292, 520, 316, '#1d0f38', 5);
  g.save(); g.translate(520, 352); if (twin) g.scale(-1, 1);
  ell(g, 0, 0, 66, 30, '#ffb340');
  poly(g, [[58, 0], [96, -30], [96, 30]], '#f08a2e');
  poly(g, [[-8, -26], [18, -48], [30, -22]], '#f08a2e');
  circ(g, -38, -6, 7, '#2b1b4d'); circ(g, -40, -9, 2.6, '#fff');
  g.strokeStyle = '#c96a1b'; g.lineWidth = 4;
  g.beginPath(); g.arc(-16, 0, 20, -1.1, 1.1); g.stroke();
  g.restore();

  // three stalls
  stall(g, 52, 368, '#e4572e', '#fff1d6', rand);
  stall(g, 382, 676, twin ? '#2e9e6b' : '#f08a2e', '#fff6e0', rand); // DIFFERENCE: awning re-dyed
  stall(g, 692, 962, '#7b4bb7', '#ffe9f2', rand);

  // left stall goods: jars and fruit; one jar vanishes in the twin
  jarRow(g, 92, 688, 4, rand);
  if (!twin) pickleJar(g, 306, 662); // DIFFERENCE: pickle jar
  fruitPile(g, 150, 712, '#ff8c42'); fruitPile(g, 248, 716, '#e4572e');
  // DIFFERENCE: the big lantern changes colour
  seg(g, 170, 512, 170, 540, '#1d0f38', 5);
  lantern(g, 170, 588, 50, twin ? '#1fb6a6' : '#e63b3b', twin ? '#0d7a6e' : '#a11f1f');
  lantern(g, 322, 566, 30, '#ffb340', '#c96a1b');

  // middle stall: steaming pots, skewers, hanging mini lanterns
  for (const px of [448, 540, 628]) {
    ell(g, px, 700, 46, 15, '#3d3d55');
    rr(g, px - 46, 700, 92, 44, 8); g.fillStyle = '#55556e'; g.fill();
    ell(g, px, 698, 40, 12, '#ffd97a');
    steam(g, px, 664, rand);
  }
  lantern(g, 420, 560, 27, '#ff7d9c', '#c94f6e');
  lantern(g, 640, 560, 27, '#8fe3d4', '#3d9e8f');
  label(g, 'NOODLES', 529, 646, 30, '#ffe9b0');

  // right stall: menu board; the price goes up in the twin
  rr(g, 758, 560, 150, 168, 10); g.fillStyle = '#2e1a12'; g.fill();
  g.strokeStyle = '#a9743f'; g.lineWidth = 7; g.stroke();
  label(g, 'MENU', 833, 592, 30, '#ffd97a');
  seg(g, 782, 616, 884, 616, 'rgba(255,233,176,0.6)', 3);
  label(g, 'soup', 800, 644, 24, '#fff1d6', 'left', 700);
  label(g, 'bun', 800, 680, 24, '#fff1d6', 'left', 700);
  label(g, twin ? '17' : '12', 866, 644, 34, '#ffb340'); // DIFFERENCE: price
  label(g, '8', 866, 680, 28, '#ffb340');
  // grill with skewers beside the board
  rr(g, 706, 700, 120, 40, 8); g.fillStyle = '#3d3d55'; g.fill();
  for (let i = 0; i < 5; i++) {
    const x = 724 + i * 22;
    seg(g, x, 742, x + 8, 676, '#d9b380', 4);
    circ(g, x + 6, 692, 10, '#c94f3d'); circ(g, x + 4, 712, 10, '#e8843c');
  }
  lantern(g, 936, 566, 28, '#ffd97a', '#c96a1b');

  // ground: cobbles, puddle glow, crates, sacks, shoppers
  const ground = g.createLinearGradient(0, 790, 0, 1000);
  ground.addColorStop(0, '#4a2a52'); ground.addColorStop(1, '#2a1738');
  g.fillStyle = ground; g.fillRect(0, 790, 1000, 210);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 1000, y = 806 + rand() * 182;
    ell(g, x, y, 16 + rand() * 26, 6 + rand() * 7, `rgba(255,190,130,${0.05 + rand() * 0.1})`);
  }
  ell(g, 520, 930, 190, 26, 'rgba(255,170,90,0.20)');
  ell(g, 170, 952, 120, 18, 'rgba(255,120,110,0.18)');
  crate(g, 212, 856, 120, 96); crate(g, 330, 884, 104, 72);
  crate(g, 792, 872, 118, 88); crate(g, 902, 900, 84, 62);
  sack(g, 96, 918); sack(g, 700, 930);
  shopper(g, 452, 958, '#31559e', 1); shopper(g, 612, 966, '#9e3155', -1);
  // DIFFERENCE: the market cat (original only)
  if (!twin) marketCat(g, 302, 852);
}

function stall(g, x1, x2, stripe, cream, rand) {
  const w = x2 - x1;
  // back wall glow
  const grad = g.createLinearGradient(0, 500, 0, 800);
  grad.addColorStop(0, '#6e3a2e'); grad.addColorStop(1, '#47231f');
  g.fillStyle = grad; g.fillRect(x1 + 8, 500, w - 16, 300);
  glow(g, (x1 + x2) / 2, 620, w * 0.62, 'rgba(255,180,90,0.28)');
  // posts
  g.fillStyle = '#4a2c14';
  g.fillRect(x1 + 4, 470, 14, 330); g.fillRect(x2 - 18, 470, 14, 330);
  // striped awning with scalloped edge
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const sx = x1 - 14 + (w + 28) * i / stripes;
    const sw = (w + 28) / stripes;
    poly(g, [[sx, 512], [sx + 26, 428], [sx + sw + 26, 428], [sx + sw, 512]], i % 2 ? cream : stripe);
    ell(g, sx + sw / 2, 514, sw / 2, 13, i % 2 ? cream : stripe);
  }
  seg(g, x1 - 14, 512, x2 + 14, 512, 'rgba(0,0,0,0.25)', 4);
  // counter
  rr(g, x1 + 2, 736, w - 4, 66, 6); g.fillStyle = '#7a4a21'; g.fill();
  g.fillStyle = '#96602c'; g.fillRect(x1 + 2, 736, w - 4, 16);
  for (let i = 1; i < 6; i++) seg(g, x1 + w * i / 6, 756, x1 + w * i / 6, 798, 'rgba(0,0,0,0.28)', 4);
  // bunting under the awning
  for (let i = 0; i < 7; i++) {
    const bx = x1 + 26 + (w - 52) * i / 6;
    poly(g, [[bx - 15, 534], [bx + 15, 534], [bx, 566]], ['#ffd97a', '#ff7d9c', '#8fe3d4'][i % 3]);
  }
  void rand;
}
function pickleJar(g, x, y) {
  rr(g, x - 24, y - 34, 48, 66, 10); g.fillStyle = 'rgba(190,230,200,0.85)'; g.fill();
  g.strokeStyle = 'rgba(90,140,110,0.9)'; g.lineWidth = 3; g.stroke();
  ell(g, x - 8, y + 8, 9, 20, '#5da85d', 0.4); ell(g, x + 10, y + 4, 9, 22, '#4c9450', -0.3);
  rr(g, x - 26, y - 46, 52, 15, 5); g.fillStyle = '#c94f3d'; g.fill();
  ell(g, x - 12, y - 8, 6, 18, 'rgba(255,255,255,0.55)');
}
function jarRow(g, x, y, count, rand) {
  const fills = ['#e8843c', '#c94f6e', '#8fbf4d', '#e8b64c'];
  for (let i = 0; i < count; i++) {
    const jx = x + i * 52;
    rr(g, jx - 20, y - 30, 40, 58, 9);
    g.fillStyle = fills[Math.floor(rand() * fills.length)]; g.fill();
    rr(g, jx - 22, y - 42, 44, 13, 5); g.fillStyle = '#5b3413'; g.fill();
    ell(g, jx - 9, y - 4, 5, 15, 'rgba(255,255,255,0.5)');
  }
}
function fruitPile(g, x, y, color) {
  for (const [dx, dy] of [[-34, 8], [0, 12], [34, 8], [-17, -12], [17, -12], [0, -30]]) {
    circ(g, x + dx, y + dy, 19, color);
    circ(g, x + dx - 6, y + dy - 7, 6, 'rgba(255,255,255,0.5)');
  }
  ell(g, x + 4, y - 52, 12, 6, '#5da85d', -0.5);
}
function steam(g, x, y, rand) {
  g.strokeStyle = 'rgba(255,244,230,0.75)'; g.lineWidth = 6; g.lineCap = 'round';
  for (const dx of [-20, 4, 26]) {
    g.beginPath();
    g.moveTo(x + dx, y);
    g.bezierCurveTo(x + dx - 12, y - 26, x + dx + 14, y - 44, x + dx + (rand() * 10 - 5), y - 72);
    g.stroke();
  }
}
function crate(g, x, y, w, h) {
  rr(g, x, y, w, h, 5); g.fillStyle = '#8a5a2b'; g.fill();
  g.strokeStyle = '#5f3c18'; g.lineWidth = 6; g.stroke();
  seg(g, x + 4, y + h / 2, x + w - 4, y + h / 2, '#5f3c18', 5);
  seg(g, x + 6, y + 6, x + w - 6, y + h - 6, 'rgba(95,60,24,0.55)', 5);
}
function sack(g, x, y) {
  ell(g, x, y, 44, 52, '#b08b57');
  ell(g, x, y - 52, 20, 14, '#97744a');
  seg(g, x - 20, y - 40, x + 20, y - 40, '#6e4f2a', 6);
  ell(g, x - 14, y - 6, 12, 26, 'rgba(255,240,210,0.35)');
}
function shopper(g, x, y, coat, face) {
  ell(g, x, y + 34, 40, 10, 'rgba(0,0,0,0.35)');
  poly(g, [[x - 30, y + 30], [x - 22, y - 62], [x + 22, y - 62], [x + 30, y + 30]], coat);
  circ(g, x, y - 86, 24, '#f2c49b');
  g.beginPath(); g.arc(x, y - 92, 25, Math.PI, Math.PI * 2); g.fillStyle = '#2e1a12'; g.fill();
  seg(g, x + face * 24, y - 40, x + face * 48, y + 6, coat, 15);
  rr(g, x + face * 40 - 15, y + 2, 32, 40, 5); g.fillStyle = '#e8b64c'; g.fill();
}
function marketCat(g, x, y) {
  ell(g, x, y + 58, 62, 13, 'rgba(0,0,0,0.35)');
  // tail curling around
  g.strokeStyle = '#e8843c'; g.lineWidth = 17; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x + 44, y + 44);
  g.bezierCurveTo(x + 96, y + 40, x + 92, y - 26, x + 62, y - 34); g.stroke();
  g.strokeStyle = '#b95f1e'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(x + 84, y + 6); g.lineTo(x + 72, y + 2); g.stroke();
  // body and head
  ell(g, x, y + 12, 52, 56, '#f09a4a');
  ell(g, x, y + 30, 30, 36, '#ffd9ae');
  circ(g, x, y - 52, 40, '#f09a4a');
  poly(g, [[x - 36, y - 76], [x - 30, y - 112], [x - 8, y - 86]], '#f09a4a');
  poly(g, [[x + 36, y - 76], [x + 30, y - 112], [x + 8, y - 86]], '#f09a4a');
  poly(g, [[x - 30, y - 82], [x - 27, y - 100], [x - 15, y - 85]], '#ff9db0');
  poly(g, [[x + 30, y - 82], [x + 27, y - 100], [x + 15, y - 85]], '#ff9db0');
  // stripes, closed happy eyes, nose, whiskers
  g.strokeStyle = '#b95f1e'; g.lineWidth = 6;
  for (const dx of [-16, 0, 16]) { g.beginPath(); g.moveTo(x + dx, y - 92); g.lineTo(x + dx, y - 78); g.stroke(); }
  g.strokeStyle = '#4a2c14'; g.lineWidth = 5;
  g.beginPath(); g.arc(x - 17, y - 52, 9, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.beginPath(); g.arc(x + 17, y - 52, 9, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  poly(g, [[x - 6, y - 38], [x + 6, y - 38], [x, y - 30]], '#e4577a');
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3;
  for (const s of [-1, 1]) for (const dy of [-4, 4]) seg(g, x + s * 14, y - 36 + dy, x + s * 46, y - 40 + dy * 2, 'rgba(255,255,255,0.8)', 3);
  ell(g, x - 26, y + 60, 20, 11, '#f09a4a'); ell(g, x + 26, y + 60, 20, 11, '#f09a4a');
}

/* ================= LEVEL 2 · DAWN HARBOR ================= */

function cloud(g, x, y, s, color) {
  ell(g, x, y, 62 * s, 30 * s, color);
  ell(g, x - 44 * s, y + 8 * s, 42 * s, 23 * s, color);
  ell(g, x + 46 * s, y + 9 * s, 44 * s, 24 * s, color);
  ell(g, x - 8 * s, y - 20 * s, 40 * s, 26 * s, color);
}
function gull(g, x, y, s, color = '#33506e') {
  g.strokeStyle = color; g.lineWidth = 5 * s; g.lineCap = 'round';
  g.beginPath(); g.arc(x - 20 * s, y, 20 * s, Math.PI * 1.12, Math.PI * 1.92); g.stroke();
  g.beginPath(); g.arc(x + 20 * s, y, 20 * s, Math.PI * 1.08, Math.PI * 1.88); g.stroke();
  ell(g, x, y + 2 * s, 13 * s, 7 * s, '#ffffff');
  circ(g, x + 13 * s, y - 2 * s, 6 * s, '#ffffff');
  poly(g, [[x + 18 * s, y - 2 * s], [x + 30 * s, y + 1 * s], [x + 18 * s, y + 4 * s]], '#f08a2e');
}
function barrel(g, x, y, s = 1) {
  rr(g, x - 34 * s, y - 52 * s, 68 * s, 104 * s, 16 * s);
  g.fillStyle = '#9a6836'; g.fill();
  g.strokeStyle = '#6e4a22'; g.lineWidth = 4 * s; g.stroke();
  for (const dy of [-34, 0, 34]) seg(g, x - 34 * s, y + dy * s, x + 34 * s, y + dy * s, '#4a4a5a', 8 * s);
  ell(g, x, y - 52 * s, 34 * s, 10 * s, '#b98a4e');
}

export function paintHarbor(g, twin) {
  const rand = seededRandom(77031);
  const sky = g.createLinearGradient(0, 0, 0, 580);
  sky.addColorStop(0, '#7fb2dd'); sky.addColorStop(0.45, '#c9c8e8');
  sky.addColorStop(0.78, '#f7c8a0'); sky.addColorStop(1, '#ffb37a');
  g.fillStyle = sky; g.fillRect(0, 0, 1000, 580);
  // rising sun and its glow
  glow(g, 500, 552, 300, 'rgba(255,190,110,0.65)');
  circ(g, 500, 552, 76, '#fff0c0');
  circ(g, 500, 552, 62, '#ffd97a');
  // clouds; one drifts away in the twin
  if (!twin) cloud(g, 182, 118, 1.15, 'rgba(255,246,238,0.96)'); // DIFFERENCE: cloud
  cloud(g, 470, 92, 0.85, 'rgba(255,240,230,0.9)');
  cloud(g, 742, 150, 0.7, 'rgba(255,240,230,0.85)');
  cloud(g, 96, 268, 0.62, 'rgba(255,238,226,0.8)');
  // gulls; one flies off in the twin
  gull(g, 330, 196, 0.8); gull(g, 238, 252, 0.6); gull(g, 700, 262, 0.65);
  if (!twin) gull(g, 618, 168, 1.05); // DIFFERENCE: gull
  // distant headland
  poly(g, [[0, 560], [0, 470], [150, 430], [300, 500], [380, 560]], '#7d86b8');
  poly(g, [[1000, 560], [1000, 500], [920, 520], [880, 560]], '#7d86b8');
  // sea
  const sea = g.createLinearGradient(0, 556, 0, 1000);
  sea.addColorStop(0, '#3d8fa8'); sea.addColorStop(0.5, '#2a7290'); sea.addColorStop(1, '#1b5470');
  g.fillStyle = sea; g.fillRect(0, 556, 1000, 444);
  // sun path sparkles
  for (let i = 0; i < 70; i++) {
    const y = 575 + rand() * 330;
    const spread = 40 + (y - 556) * 0.42;
    const x = 500 + (rand() - 0.5) * 2 * spread;
    seg(g, x - 14 - rand() * 22, y, x + 14 + rand() * 22, y, `rgba(255,214,140,${0.35 + rand() * 0.5})`, 5);
  }
  // wave strokes
  g.strokeStyle = 'rgba(220,245,255,0.5)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 64; i++) {
    const x = rand() * 980, y = 580 + rand() * 400, w = 22 + rand() * 40;
    g.beginPath(); g.arc(x, y, w / 2, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }

  // lighthouse on its rocks; the middle stripe is repainted in the twin
  poly(g, [[748, 680], [800, 600], [880, 596], [952, 660], [972, 700], [740, 706]], '#5a5a72');
  poly(g, [[790, 640], [850, 606], [920, 648], [900, 692], [800, 692]], '#6e6e88');
  ell(g, 760, 700, 70, 14, 'rgba(255,255,255,0.55)');
  ell(g, 940, 706, 62, 12, 'rgba(255,255,255,0.5)');
  const tower = [[806, 612], [820, 268], [876, 268], [892, 612]];
  poly(g, tower, '#fdf6ec');
  g.save();
  g.beginPath();
  g.moveTo(tower[0][0], tower[0][1]);
  for (const p of tower.slice(1)) g.lineTo(p[0], p[1]);
  g.closePath(); g.clip();
  g.fillStyle = '#e4572e'; g.fillRect(790, 268, 130, 58);
  g.fillStyle = twin ? '#1fb6a6' : '#e4572e'; g.fillRect(790, 396, 130, 72); // DIFFERENCE: stripe
  g.fillStyle = '#e4572e'; g.fillRect(790, 528, 130, 84);
  g.fillStyle = 'rgba(90,60,40,0.18)'; g.fillRect(862, 260, 34, 360);
  g.restore();
  g.strokeStyle = 'rgba(70,50,60,0.35)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(806, 612); g.lineTo(820, 268); g.lineTo(876, 268); g.lineTo(892, 612); g.stroke();
  rr(g, 836, 452, 26, 38, 12); g.fillStyle = '#33506e'; g.fill();
  rr(g, 834, 566, 30, 46, 13); g.fillStyle = '#5b3413'; g.fill();
  // gallery, lamp room, roof
  rr(g, 806, 248, 86, 16, 5); g.fillStyle = '#33506e'; g.fill();
  for (let i = 0; i < 6; i++) seg(g, 814 + i * 15, 248, 814 + i * 15, 226, '#33506e', 4);
  seg(g, 808, 226, 890, 226, '#33506e', 5);
  glow(g, 849, 206, 96, 'rgba(255,230,150,0.75)');
  rr(g, 826, 176, 46, 52, 6); g.fillStyle = '#ffe9a8'; g.fill();
  g.strokeStyle = '#33506e'; g.lineWidth = 5; g.stroke();
  seg(g, 849, 176, 849, 228, '#33506e', 4);
  poly(g, [[816, 178], [849, 132], [882, 178]], '#c94f3d');
  circ(g, 849, 128, 8, '#c94f3d');

  // left sailboat with a patched sail; the patch changes colour
  sailboat(g, 302, 648, 1.0, '#fdf6ec', twin ? '#3d7bd9' : '#e4572e', '#2e7d9e');
  // centre boat: pennant flips, hull number changes
  seg(g, 472, 628, 472, 252, '#6e4a22', 9);
  poly(g, [[472, 270], [472, 600], [592, 600]], '#fdf6ec');
  poly(g, [[462, 300], [462, 600], [372, 600]], '#ffe3c2');
  g.strokeStyle = 'rgba(120,90,60,0.4)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(472, 270); g.lineTo(592, 600); g.lineTo(472, 600); g.stroke();
  if (!twin) poly(g, [[472, 216], [472, 252], [540, 234]], '#e63b3b');
  else poly(g, [[472, 216], [472, 252], [404, 234]], '#7b4bb7'); // DIFFERENCE: pennant
  poly(g, [[356, 612], [604, 612], [562, 692], [398, 692]], '#c94f3d');
  g.fillStyle = '#8f3524'; g.fillRect(356, 612, 248, 18);
  label(g, twin ? '9' : '7', 472, 652, 52, '#fff6e0'); // DIFFERENCE: boat number
  ell(g, 480, 706, 150, 15, 'rgba(255,255,255,0.5)');
  // small rowboat
  poly(g, [[636, 726], [800, 726], [764, 772], [668, 772]], '#2e9e6b');
  g.fillStyle = '#1f7350'; g.fillRect(636, 726, 164, 14);
  seg(g, 700, 726, 648, 676, '#8a5a2b', 8);
  ell(g, 716, 788, 96, 12, 'rgba(255,255,255,0.45)');

  // DIFFERENCE: the buoy is repainted
  ell(g, 152, 806, 66, 13, 'rgba(255,255,255,0.55)');
  poly(g, [[112, 800], [152, 700], [192, 800]], twin ? '#f2c230' : '#e63b3b');
  poly(g, [[126, 762], [178, 762], [188, 800], [116, 800]], '#fdf6ec');
  circ(g, 152, 694, 13, '#33506e');
  glow(g, 152, 694, 40, 'rgba(255,230,150,0.6)');

  // dock across the bottom
  g.fillStyle = '#8a5a2b'; g.fillRect(0, 884, 760, 116);
  g.fillStyle = '#a06a34'; g.fillRect(0, 884, 760, 22);
  for (let i = 0; i < 12; i++) seg(g, 30 + i * 64, 906, 30 + i * 64, 1000, 'rgba(70,42,16,0.55)', 5);
  for (const px of [52, 300, 548, 726]) {
    g.fillStyle = '#5f3c18'; g.fillRect(px, 884, 26, 116);
    ell(g, px + 13, 884, 20, 8, '#7a4a21');
  }
  // rope coils and crates on the dock
  for (const [x, y] of [[262, 946], [520, 958]]) {
    ell(g, x, y, 46, 16, '#c9a86a'); ell(g, x, y - 8, 34, 12, '#b3924f');
    ell(g, x, y - 15, 22, 9, '#c9a86a');
  }
  crate(g, 356, 902, 104, 80); crate(g, 448, 922, 84, 62);
  barrel(g, 574, 906); barrel(g, 706, 916, 0.92);
  if (twin) barrel(g, 642, 882, 0.98); // DIFFERENCE: extra barrel
  // DIFFERENCE: the anchor hanging on the dock post (original only)
  if (!twin) {
    circ(g, 108, 812, 15, 'rgba(0,0,0,0)');
    g.strokeStyle = '#3d4455'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.arc(108, 812, 15, 0, Math.PI * 2); g.stroke();
    seg(g, 108, 828, 108, 922, '#3d4455', 13);
    seg(g, 72, 852, 144, 852, '#3d4455', 11);
    g.beginPath(); g.arc(108, 884, 46, Math.PI * 0.12, Math.PI * 0.88); g.stroke();
    poly(g, [[58, 884], [84, 864], [88, 898]], '#3d4455');
    poly(g, [[158, 884], [132, 864], [128, 898]], '#3d4455');
  }
  // dock lantern post
  seg(g, 756, 884, 756, 748, '#4a3520', 10);
  glow(g, 756, 726, 74, 'rgba(255,220,150,0.65)');
  rr(g, 734, 700, 44, 54, 8); g.fillStyle = '#ffe9a8'; g.fill();
  g.strokeStyle = '#4a3520'; g.lineWidth = 5; g.stroke();
  poly(g, [[728, 702], [756, 676], [784, 702]], '#33506e');
}

function sailboat(g, mastX, hullY, s, sail, patch, hull) {
  seg(g, mastX, hullY - 14 * s, mastX, hullY - 348 * s, '#6e4a22', 9 * s);
  poly(g, [[mastX + 8 * s, hullY - 340 * s], [mastX + 8 * s, hullY - 40 * s], [mastX + 148 * s, hullY - 40 * s]], sail);
  poly(g, [[mastX - 8 * s, hullY - 316 * s], [mastX - 8 * s, hullY - 40 * s], [mastX - 128 * s, hullY - 40 * s]], '#ffe9d2');
  g.strokeStyle = 'rgba(120,90,60,0.45)'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(mastX + 8 * s, hullY - 340 * s); g.lineTo(mastX + 148 * s, hullY - 40 * s);
  g.lineTo(mastX + 8 * s, hullY - 40 * s); g.stroke();
  // the patch, stitched on
  const px = mastX, py = hullY - 216 * s;
  rr(g, px - 34 * s, py - 34 * s, 68 * s, 68 * s, 8 * s);
  g.fillStyle = patch; g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3.5 * s;
  g.setLineDash([8 * s, 7 * s]); g.stroke(); g.setLineDash([]);
  poly(g, [[mastX - 150 * s, hullY - 24 * s], [mastX + 164 * s, hullY - 24 * s],
           [mastX + 118 * s, hullY + 44 * s], [mastX - 104 * s, hullY + 44 * s]], hull);
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(mastX - 150 * s, hullY - 24 * s, 314 * s, 16 * s);
  for (const dx of [-78, -26, 26, 78]) circ(g, mastX + dx * s, hullY + 12 * s, 11 * s, '#fdf6ec');
  ell(g, mastX, hullY + 58 * s, 150 * s, 14 * s, 'rgba(255,255,255,0.5)');
}

/* ================= LEVEL 3 · GLASS BAKERY ================= */

export function paintBakery(g, twin) {
  const rand = seededRandom(41517);
  // warm wall with wainscot and floor
  const wall = g.createLinearGradient(0, 0, 0, 860);
  wall.addColorStop(0, '#f7e3c2'); wall.addColorStop(1, '#efcfa4');
  g.fillStyle = wall; g.fillRect(0, 0, 1000, 860);
  for (let i = 0; i < 26; i++) {
    const x = rand() * 1000, y = rand() * 700;
    circ(g, x, y, 3, 'rgba(200,150,100,0.35)');
  }
  g.fillStyle = '#7fb5a8'; g.fillRect(0, 716, 1000, 144);
  seg(g, 0, 716, 1000, 716, '#5d9484', 8);
  for (let i = 0; i < 10; i++) seg(g, 52 + i * 104, 724, 52 + i * 104, 856, 'rgba(70,120,108,0.5)', 4);
  // checker floor
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      g.fillStyle = (row + col) % 2 ? '#e8d8bc' : '#b5795a';
      const y = 860 + row * 48, skew = (row) * 14;
      poly(g, [[col * 100 - skew, y], [(col + 1) * 100 - skew, y],
               [(col + 1) * 100 - skew - 14, y + 48], [col * 100 - skew - 14, y + 48]], g.fillStyle);
    }
  }
  ell(g, 500, 946, 330, 40, 'rgba(160,70,60,0.35)');
  ell(g, 500, 946, 280, 31, 'rgba(190,90,70,0.4)');

  // arched window with morning rooftops outside
  g.save();
  g.beginPath();
  g.moveTo(196, 566); g.lineTo(196, 300);
  g.arc(338, 300, 142, Math.PI, 0);
  g.lineTo(480, 566); g.closePath(); g.clip();
  const winSky = g.createLinearGradient(0, 150, 0, 566);
  winSky.addColorStop(0, '#a8d4ee'); winSky.addColorStop(1, '#ffe3ba');
  g.fillStyle = winSky; g.fillRect(180, 140, 320, 440);
  circ(g, 420, 238, 34, '#ffd97a'); glow(g, 420, 238, 90, 'rgba(255,220,150,0.6)');
  cloud(g, 262, 226, 0.55, 'rgba(255,255,255,0.92)');
  poly(g, [[180, 566], [180, 470], [270, 424], [360, 470], [360, 566]], '#c97b5a');
  poly(g, [[330, 566], [330, 492], [420, 448], [500, 496], [500, 566]], '#b5795a');
  for (let i = 0; i < 8; i++) g.fillStyle = '#ffe9a8', g.fillRect(214 + rand() * 240, 478 + rand() * 64, 16, 20);
  // branch across the window; the bird sits on it in the original only
  g.strokeStyle = '#6e4a22'; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(196, 372); g.quadraticCurveTo(330, 330, 480, 356); g.stroke();
  for (const [lx, ly] of [[248, 352], [300, 340], [398, 344], [442, 352]]) {
    ell(g, lx, ly - 14, 20, 10, '#5da85d', -0.6); ell(g, lx + 14, ly - 4, 18, 9, '#6fbf6a', 0.5);
  }
  if (!twin) windowBird(g, 332, 302); // DIFFERENCE: bird
  g.restore();
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 16;
  g.beginPath();
  g.moveTo(196, 566); g.lineTo(196, 300);
  g.arc(338, 300, 142, Math.PI, 0);
  g.lineTo(480, 566); g.stroke();
  seg(g, 338, 162, 338, 566, '#8a5a2b', 10);
  seg(g, 196, 420, 480, 420, '#8a5a2b', 10);
  rr(g, 178, 560, 320, 22, 6); g.fillStyle = '#a06a34'; g.fill();
  // flower pots on the sill
  for (const px of [248, 428]) {
    poly(g, [[px - 26, 560], [px + 26, 560], [px + 18, 516], [px - 18, 516]], '#c96a4a');
    for (const [dx, dy] of [[-16, -58], [0, -72], [16, -58]]) {
      circ(g, px + dx, 560 + dy, 13, '#ff8fab'); circ(g, px + dx, 560 + dy, 5, '#ffd97a');
    }
    ell(g, px, 506, 26, 12, '#5da85d');
  }

  // DIFFERENCE: the hanging lamp is lit only in the original
  seg(g, 178, 0, 178, 128, '#5b4632', 6);
  if (!twin) glow(g, 178, 196, 150, 'rgba(255,214,130,0.75)');
  poly(g, [[122, 196], [234, 196], [202, 128], [154, 128]], '#2e7d6e');
  ell(g, 178, 198, 56, 12, twin ? '#9db8b0' : '#ffe9a8');
  circ(g, 178, 210, 17, twin ? '#c9d4d0' : '#fff3c4');

  // bunting across the top; the centre flag changes colour
  g.beginPath(); g.moveTo(-6, 66); g.quadraticCurveTo(500, 168, 1006, 60);
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 5; g.stroke();
  const flagCols = ['#ff8fab', '#ffd97a', '#8fe3d4', '#f2a65a'];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const bx = (1 - t) * (1 - t) * -6 + 2 * (1 - t) * t * 500 + t * t * 1006;
    const by = (1 - t) * (1 - t) * 66 + 2 * (1 - t) * t * 168 + t * t * 60;
    const col = i === 5 ? (twin ? '#1fb6a6' : '#e63b3b') : flagCols[i % 4]; // DIFFERENCE: bunting
    poly(g, [[bx - 30, by], [bx + 30, by], [bx, by + 58]], col);
  }

  // DIFFERENCE: the clock tells a different time
  circ(g, 822, 192, 66, '#fdf6ec');
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 12;
  g.beginPath(); g.arc(822, 192, 66, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    seg(g, 822 + Math.sin(a) * 48, 192 - Math.cos(a) * 48,
           822 + Math.sin(a) * 57, 192 - Math.cos(a) * 57, '#8a5a2b', i % 3 ? 4 : 7);
  }
  const hourA = (twin ? 7.42 : 4.0) * Math.PI / 6;
  const minA = (twin ? 25 : 0) * Math.PI / 30;
  seg(g, 822, 192, 822 + Math.sin(hourA) * 34, 192 - Math.cos(hourA) * 34, '#3d2c1c', 10);
  seg(g, 822, 192, 822 + Math.sin(minA) * 50, 192 - Math.cos(minA) * 50, '#3d2c1c', 7);
  circ(g, 822, 192, 8, '#c94f3d');

  // DIFFERENCE: the hanging sign changes its word
  seg(g, 586, 216, 586, 252, '#5b4632', 5); seg(g, 698, 216, 698, 252, '#5b4632', 5);
  rr(g, 552, 252, 180, 100, 16); g.fillStyle = '#2e5e52'; g.fill();
  g.strokeStyle = '#ffd97a'; g.lineWidth = 6; g.stroke();
  label(g, twin ? 'OVEN' : 'OPEN', 642, 290, 52, '#ffd97a');
  label(g, twin ? '· hot ·' : '· fresh ·', 642, 330, 25, '#cfe8dd', 'center', 700);

  // shelves of jars and loaves; one jam jar leaves in the twin
  for (const sy of [478, 618]) {
    rr(g, 552, sy, 404, 18, 6); g.fillStyle = '#8a5a2b'; g.fill();
    poly(g, [[576, sy + 18], [576, sy + 52], [606, sy + 18]], '#6e4a22');
    poly(g, [[928, sy + 18], [928, sy + 52], [898, sy + 18]], '#6e4a22');
  }
  shelfJar(g, 606, 432, '#e4577a');
  if (!twin) shelfJar(g, 702, 432, '#c94f3d'); // DIFFERENCE: shelf jar
  shelfJar(g, 798, 432, '#f2a65a');
  loaf(g, 896, 448);
  loaf(g, 624, 588); loaf(g, 730, 588);
  shelfJar(g, 836, 572, '#8fbf4d'); shelfJar(g, 918, 572, '#7b4bb7');
  // chalk menu
  rr(g, 92, 330, 0, 0, 0);
  // big potted plant; its flowers change colour
  poly(g, [[76, 812], [188, 812], [170, 700], [94, 700]], '#c96a4a');
  rr(g, 70, 686, 124, 26, 8); g.fillStyle = '#a85438'; g.fill();
  for (const [dx, dy, rot] of [[-44, -120, -0.7], [-16, -156, -0.3], [16, -162, 0.25], [46, -124, 0.7], [0, -110, 0]]) {
    ell(g, 132 + dx, 700 + dy, 17, 52, '#4c9450', rot);
  }
  const bloom = twin ? '#ffd23e' : '#ff6b9d'; // DIFFERENCE: flower colour
  for (const [dx, dy] of [[-40, -98], [2, -128], [42, -100], [-8, -82]]) {
    for (let p = 0; p < 5; p++) {
      const a = p * Math.PI * 2 / 5;
      circ(g, 132 + dx + Math.cos(a) * 15, 700 + dy + Math.sin(a) * 15, 12, bloom);
    }
    circ(g, 132 + dx, 700 + dy, 9, '#fff3c4');
  }

  // counter with glass case, cake, teapot and cups
  rr(g, 210, 806, 700, 130, 10); g.fillStyle = '#7a4a21'; g.fill();
  g.fillStyle = '#96602c'; g.fillRect(210, 806, 700, 20);
  for (let i = 1; i < 7; i++) seg(g, 210 + i * 100, 836, 210 + i * 100, 928, 'rgba(0,0,0,0.25)', 5);
  // cake on a stand; cherries multiply in the twin
  seg(g, 562, 806, 562, 756, '#b9c4cc', 12);
  ell(g, 562, 812, 58, 12, '#b9c4cc');
  ell(g, 562, 754, 104, 17, '#e8eef2');
  rr(g, 478, 676, 168, 72, 12); g.fillStyle = '#f7c8d8'; g.fill();
  rr(g, 478, 676, 168, 26, 12); g.fillStyle = '#fff6ec'; g.fill();
  for (let i = 0; i < 6; i++) ell(g, 496 + i * 27, 706, 13, 17, '#fff6ec');
  const cherries = twin ? [[512, 664], [546, 652], [580, 652], [612, 664], [562, 640]]
                        : [[528, 662], [562, 650], [596, 662]]; // DIFFERENCE: cherries
  for (const [cx, cy] of cherries) {
    seg(g, cx, cy - 8, cx + 8, cy - 26, '#4c7a3d', 4);
    circ(g, cx, cy, 15, '#d92b4f');
    circ(g, cx - 5, cy - 5, 5, 'rgba(255,255,255,0.75)');
  }
  // DIFFERENCE: the teapot changes colour
  teapot(g, 302, 762, twin ? '#1fb6a6' : '#e4572e');
  // cups and croissants
  for (const cx of [404, 452]) {
    rr(g, cx - 24, 770, 48, 34, 8); g.fillStyle = '#fdf6ec'; g.fill();
    g.strokeStyle = '#c9b8a8'; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(cx + 32, 786, 13, -1.2, 1.2); g.stroke();
    ell(g, cx, 772, 21, 6, '#8a5a2b');
    steam(g, cx, 756, rand);
  }
  ell(g, 740, 792, 74, 15, '#e8eef2');
  for (const dx of [-38, 0, 38]) croissant(g, 740 + dx, 776);
  // cookie jar at the counter end
  rr(g, 826, 716, 74, 90, 14); g.fillStyle = 'rgba(210,235,240,0.75)'; g.fill();
  g.strokeStyle = 'rgba(140,170,180,0.9)'; g.lineWidth = 4; g.stroke();
  for (const [dx, dy] of [[-16, 24], [16, 30], [0, 56], [-18, 62], [18, 64]]) {
    circ(g, 863 + dx, 716 + dy, 17, '#c98d4e');
    circ(g, 858 + dx, 712 + dy, 3.4, '#5b3413'); circ(g, 870 + dx, 720 + dy, 3.4, '#5b3413');
  }
  ell(g, 863, 712, 30, 11, '#c94f3d');
  circ(g, 863, 700, 10, '#a83a2c');
  // fairy lights along the counter front
  bulbString(g, 226, 842, 894, 842, 26, 12, rand);
}

function windowBird(g, x, y) {
  ell(g, x, y + 22, 34, 27, '#3d7bd9');
  ell(g, x + 8, y + 30, 20, 17, '#cfe4ff');
  circ(g, x + 28, y - 2, 21, '#3d7bd9');
  poly(g, [[x + 46, y - 4], [x + 68, y + 2], [x + 46, y + 9]], '#f08a2e');
  circ(g, x + 33, y - 8, 5, '#1d2c4d'); circ(g, x + 35, y - 10, 1.8, '#fff');
  ell(g, x - 6, y + 16, 24, 13, '#2c5da8', -0.5);
  poly(g, [[x - 30, y + 34], [x - 66, y + 58], [x - 22, y + 52]], '#2c5da8');
  seg(g, x + 4, y + 48, x + 4, y + 62, '#f08a2e', 5);
  seg(g, x + 18, y + 46, x + 18, y + 60, '#f08a2e', 5);
}
function shelfJar(g, x, y, fill) {
  rr(g, x - 27, y - 38, 54, 84, 11); g.fillStyle = fill; g.fill();
  rr(g, x - 29, y - 52, 58, 16, 6); g.fillStyle = '#e8dcc8'; g.fill();
  ell(g, x, y + 2, 17, 22, 'rgba(255,246,230,0.92)');
  circ(g, x, y - 2, 8, fill);
  ell(g, x - 15, y - 12, 6, 20, 'rgba(255,255,255,0.45)');
}
function loaf(g, x, y) {
  ell(g, x, y, 52, 30, '#d99a4e');
  ell(g, x, y - 10, 46, 22, '#eab266');
  g.strokeStyle = '#b5793a'; g.lineWidth = 5; g.lineCap = 'round';
  for (const dx of [-26, 0, 26]) {
    g.beginPath(); g.moveTo(x + dx - 9, y - 24); g.lineTo(x + dx + 9, y - 12); g.stroke();
  }
}
function teapot(g, x, y, body) {
  ell(g, x, y + 18, 62, 48, body);
  ell(g, x - 20, y - 2, 24, 30, 'rgba(255,255,255,0.28)');
  poly(g, [[x - 52, y + 6], [x - 96, y - 30], [x - 88, y - 44], [x - 44, y - 16]], body);
  g.strokeStyle = body; g.lineWidth = 15; g.lineCap = 'round';
  g.beginPath(); g.arc(x + 66, y + 12, 30, -1.25, 1.25); g.stroke();
  ell(g, x, y - 30, 30, 13, body);
  circ(g, x, y - 46, 11, '#5b3413');
  steam(g, x - 88, y - 56, seededRandom(9));
}
function croissant(g, x, y) {
  ell(g, x, y, 30, 17, '#e0a458');
  ell(g, x - 24, y + 4, 15, 11, '#c98d4e', 0.5);
  ell(g, x + 24, y + 4, 15, 11, '#c98d4e', -0.5);
  g.strokeStyle = '#b5793a'; g.lineWidth = 4;
  g.beginPath(); g.arc(x - 10, y, 12, -1.2, 1.2); g.stroke();
  g.beginPath(); g.arc(x + 10, y, 12, -1.2, 1.2); g.stroke();
}

export const PAINTERS = { market: paintMarket, harbor: paintHarbor, bakery: paintBakery };
