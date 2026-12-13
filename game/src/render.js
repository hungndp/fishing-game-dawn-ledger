// Dawn Ledger — all canvas painting: sky by the hour, water by the tide, fish that
// look like their species, the angler and the bending rod, HUD, ledger and shop.
import { RARITY, RARITY_COLOR, SPECIES, SPOTS, BAITS, RODS, ACHIEVEMENTS, MODES, ALMANAC, speciesById } from './data.js';
import { clockLabel, contractProgress, daySummary, isSlack } from './engine.js';
import { clamp, lerp } from './rng.js';

export const W = 1280, H = 800;
export const SURFACE = 438;
const INK = '#f7ecd2';
const PAPER = 'rgba(24,30,44,0.88)', PAPER2 = 'rgba(34,42,60,0.92)', GOLD = '#f4c542';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, fill = PAPER) {
  c.save(); c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  rr(c, x, y, w, h, 12); c.fillStyle = fill; c.fill(); c.restore();
  rr(c, x, y, w, h, 12); c.strokeStyle = 'rgba(244,197,66,0.35)'; c.lineWidth = 1.5; c.stroke();
}
function text(c, s, x, y, { size = 16, color = INK, bold = false, align = 'left', font = 'Georgia, serif' } = {}) {
  c.fillStyle = color; c.font = `${bold ? '700 ' : ''}${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.fillText(s, x, y);
}
const sans = 'Verdana, sans-serif';

// One fish, painted from its species record: body, belly, fin, and its pattern.
export function drawFish(c, sp, x, y, len, dir = 1, flop = 0) {
  const hgt = len * (sp.pattern === 'eel' || sp.pattern === 'gar' ? 0.16 : 0.42);
  c.save(); c.translate(x, y); c.rotate(flop); c.scale(dir, 1);
  // tail
  c.fillStyle = sp.fin;
  c.beginPath(); c.moveTo(-len * 0.42, 0); c.lineTo(-len * 0.68, -hgt * 0.72); c.lineTo(-len * 0.6, 0);
  c.lineTo(-len * 0.68, hgt * 0.72); c.closePath(); c.fill();
  // body
  const grad = c.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly);
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(-len * 0.46, 0);
  c.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.3, -hgt * 0.34);
  c.quadraticCurveTo(len * 0.52, -hgt * 0.1, len * 0.52, 0);
  c.quadraticCurveTo(len * 0.52, hgt * 0.12, len * 0.28, hgt * 0.36);
  c.quadraticCurveTo(-len * 0.12, hgt * 0.6, -len * 0.46, 0);
  c.fill();
  // dorsal + pectoral fins
  c.fillStyle = sp.fin;
  c.beginPath(); c.moveTo(-len * 0.18, -hgt * 0.42); c.quadraticCurveTo(len * 0.02, -hgt * 0.95, len * 0.2, -hgt * 0.4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(len * 0.08, hgt * 0.18); c.quadraticCurveTo(len * 0.02, hgt * 0.72, -len * 0.14, hgt * 0.4); c.closePath(); c.fill();
  // patterns
  c.save();
  c.beginPath(); c.ellipse(0, 0, len * 0.48, hgt * 0.52, 0, 0, Math.PI * 2); c.clip();
  if (sp.pattern === 'bars') { c.fillStyle = 'rgba(30,30,30,0.35)'; for (let i = 0; i < 5; i++) c.fillRect(-len * 0.34 + i * len * 0.17, -hgt, len * 0.07, hgt * 2); }
  if (sp.pattern === 'spots') { c.fillStyle = 'rgba(40,30,20,0.5)'; for (let i = 0; i < 14; i++) { const px = -len * 0.4 + (i * 37 % 80) / 100 * len, py = ((i * 53 % 70) / 100 - 0.35) * hgt; c.beginPath(); c.arc(px, py, len * 0.028, 0, 7); c.fill(); } }
  if (sp.pattern === 'scales' || sp.pattern === 'plates') { c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.4; for (let rI = 0; rI < 3; rI++) for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-len * 0.36 + i * len * 0.13 + (rI % 2) * 6, -hgt * 0.28 + rI * hgt * 0.28, len * 0.075, 0.2, Math.PI - 0.2); c.stroke(); } }
  if (sp.pattern === 'koi') { c.fillStyle = '#c2543a'; [[-0.2, -0.1, 0.16], [0.12, 0.12, 0.2], [0.3, -0.16, 0.12]].forEach(([px, py, pr]) => { c.beginPath(); c.ellipse(px * len, py * hgt, pr * len, pr * hgt, 0.4, 0, 7); c.fill(); }); }
  if (sp.pattern === 'moon') { c.fillStyle = '#f4f7ff'; c.beginPath(); c.arc(len * 0.05, -hgt * 0.08, hgt * 0.3, 0, 7); c.fill(); c.fillStyle = sp.body; c.beginPath(); c.arc(len * 0.14, -hgt * 0.16, hgt * 0.26, 0, 7); c.fill(); }
  if (sp.pattern === 'crown') { c.fillStyle = GOLD; c.beginPath(); const cx = len * 0.3, cy = -hgt * 0.52; c.moveTo(cx - 16, cy); c.lineTo(cx - 16, cy - 14); c.lineTo(cx - 6, cy - 5); c.lineTo(cx, cy - 18); c.lineTo(cx + 6, cy - 5); c.lineTo(cx + 16, cy - 14); c.lineTo(cx + 16, cy); c.closePath(); c.fill(); }
  if (sp.pattern === 'ghost') { c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(-len / 2, -hgt / 2, len, hgt); }
  if (sp.pattern === 'wyrm') { c.strokeStyle = '#7fe0d0'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 20; i++) { const px = -len * 0.45 + i / 20 * len * 0.9, py = Math.sin(i * 1.1) * hgt * 0.2; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  if (sp.pattern === 'chevron') { c.strokeStyle = 'rgba(244,197,66,0.6)'; c.lineWidth = Math.max(1.6, len * 0.014); for (let i = 0; i < 4; i++) { const px = -len * 0.3 + i * len * 0.19; c.beginPath(); c.moveTo(px, -hgt * 0.3); c.lineTo(px + len * 0.07, 0); c.lineTo(px, hgt * 0.3); c.stroke(); } }
  if (sp.pattern === 'rings') { c.strokeStyle = 'rgba(70,110,140,0.55)'; c.lineWidth = 1.8; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-len * 0.3 + i * len * 0.2, (i % 2 ? -1 : 1) * hgt * 0.1, len * 0.055, 0, 7); c.stroke(); } }
  if (sp.pattern === 'lantern') { for (let i = 0; i < 5; i++) { const px = -len * 0.36 + i * len * 0.18, py = hgt * 0.16; c.fillStyle = 'rgba(255,196,86,0.3)'; c.beginPath(); c.arc(px, py, len * 0.045, 0, 7); c.fill(); c.fillStyle = '#ffc456'; c.beginPath(); c.arc(px, py, len * 0.02, 0, 7); c.fill(); } }
  if (sp.pattern === 'comet') { c.strokeStyle = '#f4c542'; c.lineWidth = Math.max(2.4, len * 0.03); c.beginPath(); c.moveTo(-len * 0.48, hgt * 0.22); c.quadraticCurveTo(0, -hgt * 0.3, len * 0.36, -hgt * 0.18); c.stroke(); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(len * 0.38, -hgt * 0.18, len * 0.045, 0, 7); c.fill(); }
  c.restore();
  if (sp.pattern === 'whiskers') { c.strokeStyle = sp.belly; c.lineWidth = 2.4; [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(len * 0.48, s * hgt * 0.1); c.quadraticCurveTo(len * 0.72, s * hgt * 0.34, len * 0.86, s * hgt * 0.2); c.stroke(); }); }
  if (sp.pattern === 'gar') { c.fillStyle = sp.fin; c.beginPath(); c.moveTo(len * 0.45, -hgt * 0.14); c.lineTo(len * 0.95, 0); c.lineTo(len * 0.45, hgt * 0.14); c.closePath(); c.fill(); }
  // gill + eye + mouth
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  c.beginPath(); c.arc(len * 0.24, 0, hgt * 0.36, -1.1, 1.1); c.stroke();
  c.fillStyle = '#10141c'; c.beginPath(); c.arc(len * 0.38, -hgt * 0.12, Math.max(2.4, len * 0.035), 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(len * 0.39, -hgt * 0.15, Math.max(1, len * 0.013), 0, 7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.arc(len * 0.47, hgt * 0.08, len * 0.05, 0.4, 2.2); c.stroke();
  c.restore();
}

function drawSky(c, g, t) {
  const [top, mid, low] = g.daypart.sky;
  const grad = c.createLinearGradient(0, 0, 0, SURFACE);
  grad.addColorStop(0, top); grad.addColorStop(0.62, mid); grad.addColorStop(1, low);
  c.fillStyle = grad; c.fillRect(0, 0, W, SURFACE + 2);
  const night = g.daypart.id === 'night';
  if (night || g.daypart.id === 'dusk' || g.daypart.id === 'dawn') {
    c.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 70; i++) { const x = (i * 173) % W, y = (i * 97) % 250; c.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + i)); c.fillRect(x, y, 2, 2); }
    c.globalAlpha = 1;
  }
  if (night) {
    c.fillStyle = '#f2ecd8'; c.beginPath(); c.arc(1050, 92, 34, 0, 7); c.fill();
    c.fillStyle = top; c.beginPath(); c.arc(1068, 82, 30, 0, 7); c.fill();
    c.fillStyle = 'rgba(242,236,216,0.16)'; c.beginPath(); c.arc(1050, 92, 58, 0, 7); c.fill();
  } else {
    const sx = 180 + g.daypart.sun * 920, sy = 330 - Math.sin(g.daypart.sun * Math.PI) * 250;
    const glow = c.createRadialGradient(sx, sy, 8, sx, sy, 150);
    glow.addColorStop(0, 'rgba(255,214,120,0.85)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = glow; c.fillRect(sx - 160, sy - 160, 320, 320);
    c.fillStyle = '#ffd873'; c.beginPath(); c.arc(sx, sy, 34, 0, 7); c.fill();
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(sx, sy, 27, 0, 7); c.fill();
  }
  // clouds drifting
  c.fillStyle = night ? 'rgba(40,52,84,0.75)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + t * (6 + i * 2)) % (W + 260)) - 130, cy = 52 + (i * 47) % 150, s = 0.7 + (i % 3) * 0.28;
    c.beginPath();
    c.ellipse(cx, cy, 62 * s, 20 * s, 0, 0, 7); c.ellipse(cx - 38 * s, cy + 6 * s, 42 * s, 15 * s, 0, 0, 7);
    c.ellipse(cx + 40 * s, cy + 7 * s, 46 * s, 16 * s, 0, 0, 7); c.fill();
  }
  // far hills + tree line, two parallax ridges
  const ridge = (base, amp, color, seed) => {
    c.fillStyle = color; c.beginPath(); c.moveTo(0, SURFACE);
    for (let x = 0; x <= W; x += 32) c.lineTo(x, base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.3);
    c.lineTo(W, SURFACE); c.closePath(); c.fill();
  };
  ridge(SURFACE - 58, 120, night ? '#16233d' : 'rgba(70,105,120,0.55)', 1.7);
  ridge(SURFACE - 26, 74, night ? '#101b30' : 'rgba(52,88,72,0.75)', 4.2);
  // pines on the near ridge
  c.fillStyle = night ? '#0b1526' : '#2e5240';
  for (let i = 0; i < 26; i++) {
    const x = 330 + i * 38 + (i * 29) % 17, y = SURFACE - 30 - Math.abs(Math.sin(x * 0.004 + 4.2)) * 62, hgt = 34 + (i * 13) % 26;
    c.beginPath(); c.moveTo(x, y - hgt); c.lineTo(x - 11, y); c.lineTo(x + 11, y); c.closePath(); c.fill();
    c.fillRect(x - 2, y, 4, 8);
  }
  // birds
  if (!night) {
    c.strokeStyle = 'rgba(30,40,60,0.7)'; c.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 310 + t * 22) % (W + 120)) - 60, by = 90 + (i * 53) % 110 + Math.sin(t * 2 + i) * 5, flap = Math.sin(t * 7 + i * 2) * 5;
      c.beginPath(); c.moveTo(bx - 11, by - flap); c.quadraticCurveTo(bx - 3, by + 3, bx, by); c.quadraticCurveTo(bx + 3, by + 3, bx + 11, by - flap); c.stroke();
    }
  }
}

function drawWater(c, g, t) {
  const spot = g.spot;
  const grad = c.createLinearGradient(0, SURFACE, 0, H);
  grad.addColorStop(0, spot.water[0]); grad.addColorStop(1, spot.water[1]);
  c.fillStyle = grad; c.fillRect(0, SURFACE, W, H - SURFACE);
  // sun/moon glitter path
  const night = g.daypart.id === 'night';
  const gx = night ? 1050 : 180 + g.daypart.sun * 920;
  for (let i = 0; i < 46; i++) {
    const y = SURFACE + 8 + i * 7.4, spread = 26 + i * 4.4;
    const x = gx + Math.sin(i * 12.9898) * spread + Math.sin(t * 1.6 + i) * 7;
    c.fillStyle = night ? 'rgba(220,228,255,0.35)' : 'rgba(255,220,140,0.4)';
    c.fillRect(x, y, 16 + (i % 5) * 7, 2.4);
  }
  // god rays under the surface
  c.save(); c.globalAlpha = night ? 0.05 : 0.1; c.fillStyle = '#fff6d8';
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 170 + Math.sin(t * 0.3 + i) * 22;
    c.beginPath(); c.moveTo(x, SURFACE); c.lineTo(x + 52, SURFACE); c.lineTo(x + 150, H); c.lineTo(x + 40, H); c.closePath(); c.fill();
  }
  c.restore();
  // surface waves
  for (let row = 0; row < 4; row++) {
    c.strokeStyle = `rgba(255,255,255,${0.34 - row * 0.07})`; c.lineWidth = 2;
    c.beginPath();
    for (let x = 0; x <= W; x += 14) {
      const y = SURFACE + 3 + row * 13 + Math.sin(x * 0.02 + t * (1.7 - row * 0.25) + row * 2) * 2.6;
      x ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
  // riverbed: sand, rocks, weed, a sunken ledger chest at the deep spot
  c.fillStyle = 'rgba(0,0,0,0.28)';
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, H - 46);
  for (let x = 0; x <= W; x += 64) c.lineTo(x, H - 44 - Math.sin(x * 0.008 + 2) * 16);
  c.lineTo(W, H); c.closePath(); c.fill();
  for (let i = 0; i < 12; i++) {
    const x = 350 + i * 82 + (i * 31) % 40, y = H - 52 - (i * 17) % 22, r = 13 + (i * 19) % 20;
    c.fillStyle = 'rgba(90,100,110,0.8)'; c.beginPath(); c.ellipse(x, y, r, r * 0.55, 0, Math.PI, 0); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.28, r * 0.45, r * 0.2, -0.4, 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(70,160,110,0.75)'; c.lineWidth = 3.4; c.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = 340 + i * 44 + (i * 23) % 26, base = H - 40 - (i * 11) % 18, hgt = 44 + (i * 29) % 62;
    c.beginPath(); c.moveTo(x, base);
    c.quadraticCurveTo(x + Math.sin(t * 1.3 + i) * 12, base - hgt * 0.6, x + Math.sin(t * 1.3 + i + 0.7) * 18, base - hgt);
    c.stroke();
  }
  if (spot.id === 'marsh' || spot.id === 'deep') {
    for (let i = 0; i < 16; i++) { // lantern motes / deep glow
      const x = 380 + (i * 197 + Math.sin(t * 0.8 + i * 2) * 30) % 860, y = SURFACE + 60 + (i * 89) % 240;
      c.fillStyle = 'rgba(255,214,120,0.75)'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,214,120,0.18)'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill();
    }
  }
  if (g.weather.id === 'drizzle' || g.weather.id === 'shower') {
    c.strokeStyle = 'rgba(210,230,245,0.55)'; c.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) { const x = (i * 149 + t * 320) % W, y = (i * 211 + t * 560) % SURFACE; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 15); c.stroke(); }
  }
  if (g.weather.id === 'mist') {
    c.fillStyle = 'rgba(230,238,242,0.2)';
    for (let i = 0; i < 4; i++) { const y = SURFACE - 46 + i * 26; c.beginPath(); c.ellipse(640 + Math.sin(t * 0.22 + i * 2) * 90, y, 620, 20, 0, 0, 7); c.fill(); }
  }
}

function drawPierAndAngler(c, g, t) {
  // bank + pier planks
  const bankGrad = c.createLinearGradient(0, SURFACE, 0, H);
  bankGrad.addColorStop(0, g.spot.bank); bankGrad.addColorStop(1, '#1d2733');
  c.fillStyle = bankGrad; c.fillRect(0, SURFACE - 6, 318, H - SURFACE + 6);
  c.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 6; i++) c.fillRect(0, SURFACE + 44 + i * 52, 318, 5);
  c.fillStyle = 'rgba(0,0,0,0.22)';
  for (let i = 0; i < 6; i++) c.fillRect(0, SURFACE + 49 + i * 52, 318, 3);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, SURFACE - 6, 318, 10);
  for (let i = 0; i < 7; i++) { // posts into the water
    const x = 30 + i * 44;
    c.fillStyle = '#4c3620'; c.fillRect(x, SURFACE + 16, 13, 190);
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x, SURFACE + 16, 4, 190);
  }
  for (let i = 0; i < 8; i++) { // deck planks
    c.fillStyle = i % 2 ? '#7d5a36' : '#8a653d';
    c.fillRect(6 + i * 40, SURFACE - 26, 37, 22);
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(6 + i * 40, SURFACE - 8, 37, 3);
    c.fillStyle = '#3c2a16'; c.beginPath(); c.arc(14 + i * 40, SURFACE - 17, 2, 0, 7); c.arc(35 + i * 40, SURFACE - 17, 2, 0, 7); c.fill();
  }
  // reeds at the pier edge
  c.strokeStyle = '#3f6b35'; c.lineWidth = 3.4; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const x = 300 + (i * 13) % 44, hgt = 66 + (i * 23) % 58, sway = Math.sin(t * 1.4 + i) * 7;
    c.beginPath(); c.moveTo(x, SURFACE + 34); c.quadraticCurveTo(x + sway * 0.4, SURFACE - hgt * 0.5, x + sway, SURFACE - hgt); c.stroke();
    if (i % 3 === 0) { c.fillStyle = '#6b4a2f'; c.beginPath(); c.ellipse(x + sway, SURFACE - hgt - 8, 4.4, 13, sway * 0.02, 0, 7); c.fill(); }
  }
  // bucket + tackle box + lantern: the day's furniture
  c.fillStyle = '#54606e'; c.beginPath(); c.moveTo(96, SURFACE - 26); c.lineTo(104, SURFACE - 62); c.lineTo(140, SURFACE - 62); c.lineTo(148, SURFACE - 26); c.closePath(); c.fill();
  c.fillStyle = '#7d8b99'; c.fillRect(102, SURFACE - 66, 40, 7);
  const bucketFish = g.ledger.dayCatches.length;
  if (bucketFish > 0) drawFish(c, speciesById(g.ledger.dayCatches[bucketFish - 1].species), 122, SURFACE - 64, 46, 1, Math.sin(t * 6) * 0.16);
  text(c, `bucket ×${bucketFish}`, 122, SURFACE - 74, { size: 13, align: 'center', color: '#fff', bold: true, font: sans });
  c.fillStyle = '#8c3d2e'; rr(c, 158, SURFACE - 58, 54, 32, 5); c.fill();
  c.fillStyle = '#a34a38'; rr(c, 158, SURFACE - 66, 54, 13, 5); c.fill();
  c.strokeStyle = '#5c2a1f'; c.lineWidth = 3; c.beginPath(); c.arc(185, SURFACE - 66, 13, Math.PI, 0); c.stroke();
  const lanternGlow = g.daypart.id === 'night' || g.daypart.id === 'dusk' || g.daypart.id === 'dawn';
  if (lanternGlow) { const gl = c.createRadialGradient(66, SURFACE - 96, 4, 66, SURFACE - 96, 110); gl.addColorStop(0, 'rgba(255,196,86,0.55)'); gl.addColorStop(1, 'rgba(255,196,86,0)'); c.fillStyle = gl; c.fillRect(-50, SURFACE - 210, 232, 232); }
  c.strokeStyle = '#2e2a24'; c.lineWidth = 4; c.beginPath(); c.moveTo(66, SURFACE - 26); c.lineTo(66, SURFACE - 118); c.stroke();
  c.fillStyle = '#2e2a24'; rr(c, 54, SURFACE - 122, 24, 34, 4); c.fill();
  c.fillStyle = lanternGlow ? '#ffc456' : '#8d99a6'; rr(c, 58, SURFACE - 117, 16, 24, 3); c.fill();

  // the angler, rod bending with the fight
  const ax = 248, ay = SURFACE - 26;
  const bend = g.phase === 'fight' ? clamp(g.fight.tension, 0, 1.3) : g.phase === 'charging' ? g.power * 0.5 : 0.12;
  const lean = g.phase === 'fight' ? -bend * 7 : Math.sin(t * 1.1) * 1.6;
  c.save(); c.translate(ax, ay);
  c.lineCap = 'round'; c.lineJoin = 'round';
  // soft contact shadow grounding him on the planks
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(1, 2, 36, 6.5, 0, 0, 7); c.fill();
  // woven creel slung behind his back, strap crossing the coat
  c.fillStyle = '#9a743f';
  c.beginPath(); c.moveTo(-27, -92); c.lineTo(-11, -94); c.lineTo(-13, -62); c.lineTo(-25, -62); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(70,45,18,0.55)'; c.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-26.5 + i * 0.4, -86 + i * 7); c.lineTo(-12, -87 + i * 7); c.stroke(); }
  c.fillStyle = '#7d5a2e'; rr(c, -28, -97, 18, 7, 3); c.fill();
  // wader legs: bent knees, shaded cloth, a pale seam catching the light
  const leg = (hipX, kneeX, ankleX, cloth) => {
    c.strokeStyle = cloth; c.lineWidth = 13;
    c.beginPath(); c.moveTo(hipX, -54); c.quadraticCurveTo(kneeX, -34, ankleX, -9); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(hipX - 3, -52); c.quadraticCurveTo(kneeX - 3, -34, ankleX - 3, -12); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(kneeX + 4, -30); c.lineTo(ankleX + 4, -11); c.stroke();
  };
  leg(-4, -13, -16, '#2a394a'); // far leg, in shade
  leg(5, 14, 17, '#38506a'); // near leg, lit
  // boots with rounded toes, worn soles and a top highlight
  const boot = (x) => {
    c.fillStyle = '#1e262f';
    c.beginPath(); c.moveTo(x, -11); c.lineTo(x + 13, -11); c.quadraticCurveTo(x + 24, -10, x + 24, -4);
    c.lineTo(x + 24, -1); c.lineTo(x, -1); c.closePath(); c.fill();
    c.fillStyle = '#6b4a2f'; c.fillRect(x, -2.4, 24, 2.4);
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + 2, -10.4, 10, 2.2);
  };
  boot(-27); boot(7);
  // the coat: a tapered, gradient-shaded silhouette, not a stick
  const coatGrad = c.createLinearGradient(lean - 15, -110, lean + 17, -44);
  coatGrad.addColorStop(0, '#4d7296'); coatGrad.addColorStop(0.55, '#375878'); coatGrad.addColorStop(1, '#29445e');
  c.fillStyle = coatGrad;
  c.beginPath();
  c.moveTo(lean - 12, -106);
  c.quadraticCurveTo(lean + 2, -113, lean + 13, -105); // shoulders
  c.quadraticCurveTo(lean + 18, -86, lean + 13, -66); // chest to waist
  c.lineTo(lean + 15, -45); c.lineTo(lean + 2, -43); c.lineTo(lean, -52); // coat skirt, front vent
  c.lineTo(lean - 3, -43); c.lineTo(lean - 15, -45);
  c.quadraticCurveTo(lean - 17, -76, lean - 12, -106);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(16,24,36,0.45)'; c.lineWidth = 1.6; c.stroke();
  // shaded front panel + rim light down the back
  c.fillStyle = 'rgba(0,0,0,0.16)';
  c.beginPath(); c.moveTo(lean + 7, -106); c.quadraticCurveTo(lean + 18, -86, lean + 13, -66);
  c.lineTo(lean + 15, -45); c.lineTo(lean + 6, -44); c.quadraticCurveTo(lean + 9, -76, lean + 7, -106); c.fill();
  c.strokeStyle = 'rgba(255,226,170,0.5)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(lean - 13, -102); c.quadraticCurveTo(lean - 16, -76, lean - 14, -48); c.stroke();
  // creel strap, belt with brass buckle, pocket flap, brass buttons
  c.strokeStyle = '#5c3d1e'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(lean - 10, -104); c.lineTo(lean + 12, -64); c.stroke();
  c.fillStyle = '#4a3018'; c.fillRect(lean - 14, -66, 29, 7);
  c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, lean - 3, -65, 9, 5.4, 1.5); c.stroke();
  c.fillStyle = 'rgba(0,0,0,0.22)'; rr(c, lean + 3, -56, 11, 9, 2); c.fill();
  c.fillStyle = '#2e4a66'; rr(c, lean + 3, -58, 11, 4.4, 2); c.fill();
  c.fillStyle = GOLD;
  [-96, -86, -76].forEach((y) => { c.beginPath(); c.arc(lean + 11.5, y, 1.9, 0, 7); c.fill(); });
  // rust scarf: wrap at the throat, tail lifting in the river breeze
  const flutter = Math.sin(t * 2.6) * 3;
  c.fillStyle = '#a34a32';
  c.beginPath(); c.moveTo(lean - 8, -108); c.quadraticCurveTo(lean - 24, -102 + flutter, lean - 27, -90 + flutter * 1.6);
  c.quadraticCurveTo(lean - 18, -92, lean - 10, -98); c.closePath(); c.fill();
  c.fillStyle = '#b8553a'; c.beginPath(); c.ellipse(lean + 2, -107, 11, 5.4, 0.12, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.ellipse(lean - 1, -109, 7, 2.2, 0.12, 0, 7); c.fill();
  // head in profile: shaded skin, ear, nose, brow, grey-flecked beard
  const skinGrad = c.createRadialGradient(lean - 2, -128, 3, lean + 2, -121, 16);
  skinGrad.addColorStop(0, '#f0c9a0'); skinGrad.addColorStop(1, '#cf9a6e');
  c.fillStyle = skinGrad; c.beginPath(); c.arc(lean + 2, -121, 13.6, 0, 7); c.fill();
  c.fillStyle = '#d9a87c'; c.beginPath(); c.ellipse(lean - 3, -120, 3.6, 4.6, 0, 0, 7); c.fill(); // ear
  c.fillStyle = '#e6b98d'; // nose
  c.beginPath(); c.moveTo(lean + 13, -124); c.lineTo(lean + 18.5, -119.5); c.lineTo(lean + 13, -117.5); c.closePath(); c.fill();
  c.fillStyle = 'rgba(214,120,90,0.4)'; c.beginPath(); c.arc(lean + 9, -116, 3.6, 0, 7); c.fill(); // weathered cheek
  c.fillStyle = '#6e5a48'; // beard along the jaw, pointed at the chin
  c.beginPath(); c.moveTo(lean - 6, -118);
  c.quadraticCurveTo(lean - 7, -108, lean + 1, -104.5);
  c.quadraticCurveTo(lean + 6, -102.5, lean + 10, -106);
  c.quadraticCurveTo(lean + 15, -109, lean + 14.5, -115);
  c.quadraticCurveTo(lean + 8, -112, lean + 2, -112.5);
  c.quadraticCurveTo(lean - 4, -113, lean - 6, -118);
  c.closePath(); c.fill();
  c.beginPath(); c.ellipse(lean + 12.5, -114.5, 4.6, 2, 0.35, 0, 7); c.fill(); // moustache
  c.strokeStyle = 'rgba(230,225,215,0.65)'; c.lineWidth = 1.3; // grey flecks
  c.beginPath(); c.moveTo(lean + 1, -110); c.lineTo(lean + 3, -106); c.moveTo(lean + 7, -109); c.lineTo(lean + 9, -106); c.stroke();
  c.fillStyle = '#20262e'; c.beginPath(); c.arc(lean + 9.5, -123.5, 1.8, 0, 7); c.fill(); // eye
  c.strokeStyle = '#5c4632'; c.lineWidth = 2.2; // brow, squinting at the water
  c.beginPath(); c.moveTo(lean + 5.5, -127.5); c.lineTo(lean + 12.5, -126.4); c.stroke();
  // hat: shaded brim, domed crown, dark band, a teal feather tucked in
  c.fillStyle = '#4a3018'; c.beginPath(); c.ellipse(lean + 2, -130.5, 24, 6, -0.05, 0, 7); c.fill(); // brim underside
  const hatGrad = c.createLinearGradient(lean - 22, -140, lean + 24, -128);
  hatGrad.addColorStop(0, '#a8703c'); hatGrad.addColorStop(0.6, '#8c5a2e'); hatGrad.addColorStop(1, '#6e4522');
  c.fillStyle = hatGrad; c.beginPath(); c.ellipse(lean + 2, -132.5, 24, 6, -0.05, 0, 7); c.fill();
  c.beginPath(); c.moveTo(lean - 12, -133); c.quadraticCurveTo(lean - 11, -148, lean + 1, -148.5);
  c.quadraticCurveTo(lean + 14, -148, lean + 15, -133); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,235,200,0.28)'; c.beginPath(); c.ellipse(lean - 4, -144, 7, 3, -0.35, 0, 7); c.fill();
  c.fillStyle = '#3c2a16'; c.fillRect(lean - 12.5, -137.5, 28, 5.4); // band
  c.strokeStyle = GOLD; c.lineWidth = 1.6; rr(c, lean + 8, -137, 6, 4.4, 1); c.stroke(); // band buckle
  c.strokeStyle = '#2e8b74'; c.lineWidth = 3; // feather
  c.beginPath(); c.moveTo(lean - 11, -136); c.quadraticCurveTo(lean - 20, -146, lean - 24, -152 + flutter * 0.5); c.stroke();
  c.strokeStyle = 'rgba(46,139,116,0.6)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(lean - 14, -140); c.lineTo(lean - 20, -138); c.moveTo(lean - 18, -145); c.lineTo(lean - 24, -143); c.stroke();
  // two-segment arms to the rod grip: shaded far arm, lit near arm, rust cuffs
  const gripX = lean + 30, gripY = -96;
  const arm = (sx, sy, ex, ey, hx, hy, cloth) => {
    c.strokeStyle = cloth; c.lineWidth = 10.5;
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, hx, hy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(sx - 2, sy - 3); c.quadraticCurveTo(ex - 2, ey - 3, hx - 3, hy - 3); c.stroke();
    c.strokeStyle = '#a34a32'; c.lineWidth = 6; // cuff
    c.beginPath(); c.moveTo(hx - (hx - ex) * 0.22, hy - (hy - ey) * 0.22); c.lineTo(hx - (hx - ex) * 0.08, hy - (hy - ey) * 0.08); c.stroke();
  };
  arm(lean - 3, -100, lean + 6, -82, gripX - 12, gripY + 12, '#2c465f'); // far arm, lower hand
  arm(lean + 7, -102, lean + 20, -86, gripX, gripY, '#40607f'); // near arm, top hand
  const hand = (hx, hy) => {
    c.fillStyle = '#e2b088'; c.beginPath(); c.arc(hx, hy, 6, 0, 7); c.fill();
    c.strokeStyle = 'rgba(120,75,45,0.7)'; c.lineWidth = 1.4; // curled fingers on the grip
    [-3.4, 0, 3.4].forEach((o) => { c.beginPath(); c.arc(hx + o, hy + 1, 2.6, 0.3, 2.6); c.stroke(); });
  };
  hand(gripX - 12, gripY + 12); hand(gripX, gripY);
  c.restore();
  // rod: a bending quadratic to the tip the line leaves from
  const grip = { x: ax + lean + 30, y: ay - 96 };
  const aim = g.aimAngle ?? -0.62;
  const rodLen = 196;
  const tip = { x: grip.x + Math.cos(aim) * rodLen, y: grip.y + Math.sin(aim) * rodLen + bend * 46 };
  const ctrl = { x: grip.x + Math.cos(aim) * rodLen * 0.55, y: grip.y + Math.sin(aim) * rodLen * 0.55 + bend * 12 };
  c.strokeStyle = '#4a3520'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(grip.x - 26, grip.y + 16); c.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y); c.stroke();
  c.strokeStyle = 'rgba(255,240,200,0.5)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(grip.x - 26, grip.y + 14); c.quadraticCurveTo(ctrl.x, ctrl.y - 2, tip.x, tip.y - 1); c.stroke();
  c.fillStyle = '#c9a13b'; c.beginPath(); c.arc(grip.x - 8, grip.y + 9, 9, 0, 7); c.fill(); // reel
  c.fillStyle = '#8c6d1e'; c.beginPath(); c.arc(grip.x - 8, grip.y + 9, 4.6, 0, 7); c.fill();
  return { tip, grip };
}

function drawLineAndBobber(c, g, t, tip) {
  const b = g.bobber;
  if (!b || g.phase === 'aim' || g.phase === 'charging') {
    // dangling lure while aiming
    const sway = Math.sin(t * 1.8) * 7;
    c.strokeStyle = 'rgba(240,248,255,0.75)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(tip.x, tip.y); c.quadraticCurveTo(tip.x + 16, tip.y + 52, tip.x + 8 + sway, tip.y + 96); c.stroke();
    c.fillStyle = '#e2543a'; c.beginPath(); c.arc(tip.x + 8 + sway, tip.y + 100, 6, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(tip.x + 8 + sway, tip.y + 96, 6, Math.PI, 0); c.fill();
    return;
  }
  const tension = g.phase === 'fight' ? clamp(g.fight.tension / 1.2, 0, 1) : 0.18;
  c.strokeStyle = tension > 0.78 ? '#ff6b5e' : tension > 0.52 ? '#ffb84d' : 'rgba(240,248,255,0.88)';
  c.lineWidth = 1.8 + tension * 1.4;
  const sag = (1 - tension) * 64;
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag * 0.4, b.x, b.y);
  c.stroke();
  if (g.phase === 'waiting' || g.phase === 'bite' || g.phase === 'casting') {
    const dip = g.phase === 'bite' ? 13 : g.nibbleDip || 0;
    // rings
    for (let i = 0; i < 3; i++) {
      const r = 12 + ((t * 26 + i * 17) % 46);
      c.strokeStyle = `rgba(255,255,255,${0.5 - r / 130})`; c.lineWidth = 2;
      c.beginPath(); c.ellipse(b.x, SURFACE + 5, r, r * 0.26, 0, 0, 7); c.stroke();
    }
    c.fillStyle = '#e2543a'; c.beginPath(); c.arc(b.x, b.y + dip, 8.5, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(b.x, b.y + dip, 8.5, Math.PI * 1.05, Math.PI * 1.95); c.fill();
    c.fillStyle = '#ffd873'; c.fillRect(b.x - 1.6, b.y + dip - 19, 3.2, 12);
    if (g.phase === 'bite') {
      const pop = 1 + Math.sin(t * 18) * 0.14;
      c.save(); c.translate(b.x, b.y - 58); c.scale(pop, pop);
      c.fillStyle = GOLD; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill();
      c.strokeStyle = '#8c6d1e'; c.lineWidth = 3; c.stroke();
      text(c, '!', 0, 13, { size: 34, bold: true, align: 'center', color: '#3a2a08', font: sans });
      c.restore();
      text(c, 'STRIKE!  SPACE / CLICK', b.x, b.y - 92, { size: 19, bold: true, align: 'center', color: '#fff', font: sans });
    } else if (g.nibbleDip > 1) {
      text(c, '…a nibble. wait for the plunge.', b.x, b.y - 44, { size: 15, align: 'center', color: 'rgba(255,255,255,0.92)', font: sans });
    }
  }
}

function drawAmbientFish(c, g, t) {
  for (const f of g.ambientFish) {
    const x = f.x + Math.sin(t * f.speed + f.phase) * 60 * f.dir;
    const y = f.y + Math.sin(t * 1.4 + f.phase) * 9;
    c.save(); c.globalAlpha = f.alpha;
    drawFish(c, f.species, x, y, f.len, f.dir * (Math.cos(t * f.speed + f.phase) >= 0 ? 1 : -1), Math.sin(t * 5 + f.phase) * 0.05);
    c.restore();
  }
  if (g.phase === 'fight' && g.fightFish) {
    const f = g.fightFish;
    // spray where the fish breaks the surface
    if (f.y < SURFACE + 46) {
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 14; i++) { const px = f.x + Math.sin(i * 2.4 + t * 9) * 44, py = SURFACE - Math.abs(Math.sin(i * 1.7 + t * 11)) * 30; c.beginPath(); c.arc(px, py, 2.6, 0, 7); c.fill(); }
    }
    drawFish(c, f.species, f.x, f.y, f.len, f.dir, Math.sin(t * 9) * 0.22);
    text(c, `${f.species.name} on the line!`, clamp(f.x, 420, 900), Math.max(120, f.y - f.len * 0.62), { size: 20, bold: true, align: 'center', color: '#fff', font: sans });
  }
  for (const p of g.particles) {
    c.globalAlpha = clamp(p.life, 0, 1);
    c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  for (const b of g.bubbles) {
    c.strokeStyle = 'rgba(220,240,255,0.6)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.stroke();
  }
}

// The signature, always on screen: the tide dial + today's stamps.
function drawTideDial(c, g, x, y) {
  const tide = g.tide;
  panel(c, x, y, 252, 118);
  text(c, 'TIDE LEDGER', x + 16, y + 27, { size: 15, bold: true, color: GOLD, font: sans });
  text(c, `${tide.arrow} ${tide.name}`, x + 16, y + 53, { size: 21, bold: true });
  if (isSlack(tide)) text(c, '≈ SLACK WATER +25%', x + 16, y + 73, { size: 13.5, bold: true, color: GOLD, font: sans });
  else text(c, tide.note, x + 16, y + 73, { size: 13.5, color: '#c9d4e2', font: sans });
  // dial arc with the four phases
  const cx = x + 206, cy = y + 52, r = 34;
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 5;
  c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  const names = ['LOW', 'FLOOD', 'HIGH', 'EBB'];
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 2;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    const stamped = g.ledger.tidesToday.has(['low', 'flood', 'high', 'ebb'][i]);
    c.fillStyle = i === tide.index ? GOLD : stamped ? '#7fc97f' : '#5b6a7d';
    c.beginPath(); c.arc(px, py, i === tide.index ? 9 : 7, 0, 7); c.fill();
    text(c, stamped ? '✓' : names[i][0], px, py + 4.5, { size: 11, bold: true, align: 'center', color: '#14202e', font: sans });
  }
  const handA = -Math.PI / 2 + (tide.index + tide.into) * Math.PI / 2;
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(handA) * (r - 6), cy + Math.sin(handA) * (r - 6)); c.stroke();
  text(c, `next: ${tide.next.name}`, x + 16, y + 97, { size: 13, color: '#9fb2c8', font: sans });
  const stamps = [...g.ledger.tidesToday].length;
  text(c, `stamps today ${stamps}/4${stamps === 4 ? '  ★ SET!' : ''}`, x + 236, y + 97, { size: 13, bold: stamps === 4, align: 'right', color: stamps === 4 ? GOLD : '#9fb2c8', font: sans });
}

function drawTopBar(c, g) {
  panel(c, 14, 12, 700, 58);
  text(c, 'DAWN LEDGER', 30, 38, { size: 23, bold: true, color: GOLD });
  text(c, 'the tide writes the catch', 30, 60, { size: 13.5, color: '#c9d4e2', font: sans });
  const modeLabel = g.mode === 'tourney' ? `⏱ ${Math.max(0, Math.ceil(g.tourneyLeft))}s` : g.mode === 'king' ? `👑 King's Dawn → 08:30` : `Day ${g.day}${g.mode === 'ledger' ? ' / 7' : ''}`;
  text(c, modeLabel, 268, 40, { size: 19, bold: true, font: sans });
  text(c, `${clockLabel(g.hour)} · ${g.daypart.name}`, 268, 61, { size: 14, color: '#c9d4e2', font: sans });
  text(c, `${g.weather.icon} ${g.weather.name}`, 404, 40, { size: 16, font: sans });
  text(c, g.spot.name, 404, 61, { size: 14, color: GOLD, font: sans });
  text(c, `🪙 ${g.coins}`, 700, 40, { size: 19, bold: true, align: 'right', font: sans });
  const sum = daySummary(g.ledger);
  text(c, `caught ${sum.count} · ${sum.kg} kg · worth ${sum.value}🪙`, 700, 61, { size: 14, align: 'right', color: '#c9d4e2', font: sans });
}

function drawLedgerPanel(c, g) {
  const x = 1014, y = 142, w = 252;
  const rows = g.ledger.dayCatches.slice(-6).reverse();
  panel(c, x, y, w, 64 + Math.max(1, rows.length) * 30 + 74);
  text(c, "TODAY'S LEDGER", x + 16, y + 28, { size: 14, bold: true, color: GOLD, font: sans });
  const sum = daySummary(g.ledger);
  text(c, `${sum.count} fish · ${sum.value}🪙`, x + w - 14, y + 28, { size: 14, bold: true, align: 'right', font: sans });
  if (!rows.length) text(c, 'no stamps yet — cast!', x + 16, y + 60, { size: 14.5, color: '#c9d4e2', font: sans });
  rows.forEach((entry, i) => {
    const ry = y + 58 + i * 30;
    const sp = speciesById(entry.species);
    drawFish(c, sp, x + 34, ry - 5, 44, 1);
    text(c, entry.name, x + 66, ry, { size: entry.name.length > 13 ? 12.5 : 14.5, bold: true, color: RARITY_COLOR[entry.rarity], font: sans });
    text(c, `${entry.kg} kg · ${entry.value}🪙`, x + 66, ry + 16, { size: 12.5, color: '#c9d4e2', font: sans });
    // the tide stamp itself: a rotated seal
    c.save(); c.translate(x + w - 38, ry - 2); c.rotate(-0.16);
    c.strokeStyle = GOLD; c.lineWidth = 1.8; rr(c, -31, -13, 62, 25, 4); c.stroke();
    text(c, entry.slack ? `${entry.tide.toUpperCase()} ≈` : entry.tide.toUpperCase(), 0, 4.5, { size: 11.5, bold: true, align: 'center', color: GOLD, font: sans });
    c.restore();
  });
  const cy = y + 58 + Math.max(1, rows.length) * 30 + 12;
  text(c, 'CONTRACTS', x + 16, cy, { size: 12.5, bold: true, color: GOLD, font: sans });
  g.contracts.forEach((contract, i) => {
    const done = g.ledger.contractsPaid.has(contract.id);
    const prog = Math.min(contractProgress(contract, g.ledger), contract.n);
    text(c, `${done ? '✓' : '○'} ${contract.text}`, x + 16, cy + 20 + i * 19, { size: 12.8, color: done ? '#7fc97f' : '#e6edf5', font: sans });
    // right padding inside the panel edge so progress (0/200) never kisses the border
    text(c, done ? `+${contract.reward}` : `${prog}/${contract.n}`, x + w - 24, cy + 20 + i * 19, { size: 12.8, align: 'right', color: done ? '#7fc97f' : '#9fb2c8', font: sans });
  });
}

function meter(c, x, y, w, frac, color, label, dangerFrom = 2) {
  text(c, label, x, y - 7, { size: 13, bold: true, color: '#fff', font: sans });
  rr(c, x, y, w, 17, 8); c.fillStyle = 'rgba(10,16,26,0.72)'; c.fill();
  if (dangerFrom < 1) { rr(c, x + w * dangerFrom, y, w * (1 - dangerFrom), 17, 8); c.fillStyle = 'rgba(226,84,58,0.4)'; c.fill(); }
  rr(c, x + 2, y + 2, Math.max(0, (w - 4) * clamp(frac, 0, 1)), 13, 6); c.fillStyle = color; c.fill();
  rr(c, x, y, w, 17, 8); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.4; c.stroke();
}

function drawBottomBar(c, g, t) {
  panel(c, 14, H - 76, 952, 62);
  const hints = {
    aim: 'MOUSE aim · HOLD SPACE / mouse to charge the cast · 1-0 spot · Q/E bait · B shop · L ledger · H help',
    charging: 'release to cast — the gold band is the deep water where big mouths wait',
    casting: '…the line writes its arc…',
    waiting: 'watch the bobber: nibbles lie, the plunge + ! is the truth — then STRIKE',
    bite: 'STRIKE NOW — SPACE or CLICK!',
    fight: 'HOLD to reel · RELEASE to give line · A/D steer against its runs · keep tension out of the red',
    caught: 'stamped into the ledger!',
  };
  text(c, hints[g.phase] || hints.aim, 30, H - 48, { size: 15.5, font: sans });
  text(c, `${g.rod.name} · bait: ${g.bait.icon} ${g.bait.name} · spot ${SPOTS.indexOf(g.spot) + 1}/${SPOTS.length} ${g.spot.name}`, 30, H - 24, { size: 13.5, color: '#9fb2c8', font: sans });
  // compact volume ledger, always on the cover frame: how much of the game is logged/owned
  const volume = `Species ${g.ledger.speciesSeen.size}/${SPECIES.length} · Bait ${g.ownedBaits.size}/${BAITS.length} · Rod ${g.ownedRods.size}/${RODS.length}`;
  c.font = `700 13.5px ${sans}`;
  const vw = c.measureText(volume).width;
  rr(c, 950 - vw - 22, H - 42, vw + 22, 26, 13);
  c.fillStyle = 'rgba(244,197,66,0.14)'; c.fill();
  c.strokeStyle = 'rgba(244,197,66,0.45)'; c.lineWidth = 1.3; c.stroke();
  text(c, volume, 939, H - 24, { size: 13.5, bold: true, align: 'right', color: GOLD, font: sans });
  if (g.phase === 'charging') {
    meter(c, 380, H - 128, 420, g.power, g.power > 0.78 ? GOLD : '#5aa7e8', `CAST POWER ${Math.round(g.power * 100)}%`);
    c.fillStyle = 'rgba(244,197,66,0.5)'; c.fillRect(380 + 420 * 0.78, H - 128, 420 * 0.22, 17);
  }
  if (g.phase === 'fight') {
    const frac = g.fight.tension / g.rod.tension;
    meter(c, 330, H - 128, 380, frac, frac > 0.8 ? '#ff6b5e' : frac > 0.55 ? '#ffb84d' : '#7fc97f', `LINE TENSION ${Math.round(frac * 100)}%${frac > 0.8 ? ' — EASE OFF!' : ''}`, 0.8);
    meter(c, 740, H - 128, 220, 1 - g.fight.distance / 130, '#5aa7e8', `REELING IN · ${Math.max(0, Math.round(g.fight.distance))} m`);
    if (g.fight.runDir !== 0) text(c, g.fight.runDir < 0 ? '◀◀ it runs LEFT — hold D' : 'it runs RIGHT — hold A ▶▶', 640, H - 152, { size: 17, bold: true, align: 'center', color: '#ffb84d', font: sans });
  }
  if (g.message && g.messageT > 0) {
    c.save(); c.globalAlpha = clamp(g.messageT, 0, 1);
    panel(c, 290, 92, 700, 46, 'rgba(58,42,8,0.92)');
    text(c, g.message, 640, 121, { size: 16.5, bold: true, align: 'center', font: sans });
    c.restore();
  }
}

function drawCatchCard(c, g, t) {
  const card = g.catchCard; if (!card) return;
  const sp = speciesById(card.species);
  const pop = clamp((g.t - card.at) * 3.2, 0, 1);
  c.save(); c.translate(640, 356); c.scale(0.7 + pop * 0.3, 0.7 + pop * 0.3);
  panel(c, -270, -168, 540, 336, 'rgba(26,34,52,0.96)');
  text(c, card.trophy ? '★ TROPHY CATCH ★' : 'CAUGHT!', 0, -126, { size: 30, bold: true, align: 'center', color: card.trophy ? GOLD : '#fff' });
  text(c, `${RARITY[card.rarity]} · catch #${card.count} of the day`, 0, -98, { size: 15, align: 'center', color: RARITY_COLOR[card.rarity], font: sans });
  // water band behind the fish
  const grad = c.createLinearGradient(0, -84, 0, 46);
  grad.addColorStop(0, g.spot.water[0]); grad.addColorStop(1, g.spot.water[1]);
  rr(c, -238, -84, 476, 130, 10); c.fillStyle = grad; c.fill();
  drawFish(c, sp, 0, -18, 252, 1, Math.sin(t * 7) * 0.05);
  text(c, card.name, 0, 82, { size: 30, bold: true, align: 'center', color: RARITY_COLOR[card.rarity] });
  text(c, `${card.kg} kg · worth ${card.value} 🪙 · ${clockLabel(card.hour)} ${card.daypart}`, 0, 112, { size: 17, align: 'center', font: sans });
  c.save(); c.translate(168, 128); c.rotate(-0.14);
  c.strokeStyle = GOLD; c.lineWidth = 2.4; rr(c, -72, -19, 144, 38, 6); c.stroke();
  text(c, `⚓ ${card.tideName.toUpperCase()}${card.slack ? ' ≈ SLACK' : ''}`, 0, 7, { size: card.slack ? 14.5 : 17, bold: true, align: 'center', color: GOLD, font: sans });
  c.restore();
  text(c, 'the tide has written it down', -238, 124, { size: 14.5, color: '#c9d4e2' });
  text(c, `📖 Almanac: ${ALMANAC[card.species] || ''}`, -238, 160, { size: 11.5, color: '#9fb2c8', font: sans });
  c.restore();
}

function drawTitle(c, g, t) {
  c.fillStyle = 'rgba(8,12,22,0.42)'; c.fillRect(0, 0, W, H);
  panel(c, 290, 72, 700, 620, 'rgba(20,28,44,0.94)');
  text(c, 'DAWN LEDGER', 640, 148, { size: 62, bold: true, align: 'center', color: GOLD });
  text(c, '— the tide writes the catch —', 640, 182, { size: 21, align: 'center', color: '#e6edf5' });
  text(c, 'Cast into 10 waters. Read the tide dial, the hour and the bait:', 640, 218, { size: 16.5, align: 'center', font: sans });
  text(c, '36 species feed only when their sentence is spoken. Every catch is', 640, 242, { size: 16.5, align: 'center', font: sans });
  text(c, 'stamped with its tide — stamp all four in a day, ride slack water.', 640, 266, { size: 16.5, align: 'center', font: sans });
  MODES.forEach((mode, i) => {
    const y = 288 + i * 74, sel = g.menuIndex === i;
    rr(c, 360, y, 560, 62, 12);
    c.fillStyle = sel ? 'rgba(244,197,66,0.2)' : 'rgba(255,255,255,0.06)'; c.fill();
    c.strokeStyle = sel ? GOLD : 'rgba(255,255,255,0.3)'; c.lineWidth = sel ? 2.6 : 1.4; c.stroke();
    text(c, `${sel ? '▶ ' : ''}${i + 1}. ${mode.name}`, 388, y + 27, { size: 20, bold: true, color: sel ? GOLD : INK });
    text(c, mode.text, 388, y + 49, { size: 13, color: '#c9d4e2', font: sans });
  });
  text(c, '↑↓ + ENTER, or click · mouse + keyboard · sound on first input (M mutes)', 640, 620, { size: 14, align: 'center', color: '#9fb2c8', font: sans });
  text(c, '36 species · 10 spots · 12 baits · 8 rods · 30 contracts · 24 honours · 4 modes', 640, 646, { size: 14.5, bold: true, align: 'center', color: GOLD, font: sans });
}

function drawShop(c, g) {
  c.fillStyle = 'rgba(8,12,22,0.55)'; c.fillRect(0, 0, W, H);
  panel(c, 150, 70, 980, 660, 'rgba(22,30,48,0.97)');
  text(c, 'THE PIER SHOP', 190, 122, { size: 34, bold: true, color: GOLD });
  text(c, 'what the day was worth, spent on tomorrow', 190, 148, { size: 15, color: '#c9d4e2' });
  const sum = daySummary(g.ledger);
  text(c, `🪙 ${g.coins}`, 1090, 122, { size: 26, bold: true, align: 'right', font: sans });
  text(c, `today: ${sum.count} fish · ${sum.kg} kg · ${sum.value}🪙 in the bucket`, 1090, 148, { size: 15, align: 'right', color: '#c9d4e2', font: sans });
  // sell row
  rr(c, 190, 166, 900, 58, 12); c.fillStyle = 'rgba(127,201,127,0.16)'; c.fill();
  c.strokeStyle = '#7fc97f'; c.lineWidth = 2; c.stroke();
  text(c, `S  ·  Sell the bucket — ${sum.count} fish for ${sum.value} 🪙`, 216, 203, { size: 20, bold: true, font: sans });
  text(c, sum.count ? 'the ledger keeps the stamps; the shop keeps the fish' : 'bucket is empty — go catch something', 1064, 203, { size: 14, align: 'right', color: '#c9d4e2', font: sans });
  // rods column
  text(c, 'RODS — reach · tension · reel', 190, 262, { size: 15, bold: true, color: GOLD, font: sans });
  RODS.forEach((rod, i) => {
    const y = 276 + i * 46, owned = g.ownedRods.has(rod.id), equipped = g.rod.id === rod.id;
    rr(c, 190, y, 440, 40, 9); c.fillStyle = equipped ? 'rgba(244,197,66,0.18)' : 'rgba(255,255,255,0.05)'; c.fill();
    c.strokeStyle = equipped ? GOLD : 'rgba(255,255,255,0.22)'; c.lineWidth = 1.4; c.stroke();
    text(c, `${equipped ? '▶' : ' '} ${rod.name}`, 206, y + 18, { size: 16, bold: true, font: sans });
    text(c, `${rod.blurb} · reach ${rod.reach} · tension ${rod.tension} · reel ${rod.reel}`, 206, y + 34, { size: 11, color: '#9fb2c8', font: sans });
    text(c, owned ? (equipped ? 'EQUIPPED' : 'owned') : `${rod.price} 🪙`, 614, y + 25, { size: 15, bold: true, align: 'right', color: owned ? '#7fc97f' : GOLD, font: sans });
  });
  // baits column
  text(c, 'BAITS — each speaks to different mouths', 660, 262, { size: 15, bold: true, color: GOLD, font: sans });
  BAITS.forEach((bait, i) => {
    const y = 276 + i * 31, owned = g.ownedBaits.has(bait.id), equipped = g.bait.id === bait.id;
    rr(c, 660, y, 430, 27, 8); c.fillStyle = equipped ? 'rgba(244,197,66,0.18)' : 'rgba(255,255,255,0.05)'; c.fill();
    c.strokeStyle = equipped ? GOLD : 'rgba(255,255,255,0.22)'; c.lineWidth = 1.4; c.stroke();
    text(c, `${equipped ? '▶' : ' '} ${bait.icon} ${bait.name}`, 676, y + 19, { size: 14.5, bold: true, font: sans });
    text(c, bait.blurb, 866, y + 19, { size: 11, color: '#9fb2c8', font: sans });
    text(c, owned ? (equipped ? 'TIED ON' : 'owned') : `${bait.price} 🪙`, 1074, y + 19, { size: 13.5, bold: true, align: 'right', color: owned ? '#7fc97f' : GOLD, font: sans });
  });
  text(c, '8 rods · 12 baits — click to buy / equip · S sell bucket · B or ESC back to the water', 640, 684, { size: 14.5, align: 'center', color: '#9fb2c8', font: sans });
}

function drawLog(c, g) {
  c.fillStyle = 'rgba(8,12,22,0.55)'; c.fillRect(0, 0, W, H);
  panel(c, 110, 56, 1060, 688, 'rgba(22,30,48,0.97)');
  text(c, 'THE LEDGER & BESTIARY', 150, 108, { size: 32, bold: true, color: GOLD });
  const sum = daySummary(g.ledger);
  text(c, `today ${sum.count} fish · ${sum.kg} kg · worth ${sum.value}🪙 · earned ${sum.earned}🪙 · species known ${g.ledger.speciesSeen.size}/${SPECIES.length} · honours ${g.ledger.achievements.length}/${ACHIEVEMENTS.length}`, 150, 136, { size: 15, color: '#c9d4e2', font: sans });
  // bestiary grid: all 36 species, 9 across — the almanac page
  const { SPECIES } = g.catalogue;
  SPECIES.forEach((sp, i) => {
    const col = i % 9, row = Math.floor(i / 9);
    const x = 138 + col * 114, y = 152 + row * 92;
    const seen = g.ledger.speciesSeen.has(sp.id);
    const best = g.ledger.catches.filter((e) => e.species === sp.id).reduce((m, e) => Math.max(m, e.kg), 0);
    rr(c, x, y, 106, 84, 10); c.fillStyle = seen ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.3)'; c.fill();
    c.strokeStyle = seen ? RARITY_COLOR[sp.rarity] : 'rgba(255,255,255,0.14)'; c.lineWidth = 1.4; c.stroke();
    if (seen) drawFish(c, sp, x + 53, y + 28, 78, 1);
    else text(c, '? ? ?', x + 53, y + 38, { size: 20, bold: true, align: 'center', color: '#5b6a7d', font: sans });
    text(c, seen ? sp.name : 'unwritten', x + 53, y + 62, { size: sp.name.length > 15 ? 9.5 : 11, bold: true, align: 'center', color: seen ? RARITY_COLOR[sp.rarity] : '#5b6a7d', font: sans });
    text(c, seen ? `best ${best} kg` : `${RARITY[sp.rarity]} · ${sp.tides.join('/')}`, x + 53, y + 78, { size: 10.5, align: 'center', color: '#9fb2c8', font: sans });
  });
  // honours: all 24, four across
  const hy = 540;
  text(c, `HONOURS ${g.ledger.achievements.length}/${ACHIEVEMENTS.length}`, 150, hy, { size: 14, bold: true, color: GOLD, font: sans });
  ACHIEVEMENTS.forEach((a, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const got = g.ledger.achievements.includes(a.id);
    text(c, `${got ? '★' : '☆'} ${a.name}`, 150 + col * 262, hy + 24 + row * 23, { size: 13, color: got ? GOLD : '#7d8b99', font: sans });
  });
  text(c, 'L or ESC back to the water', 640, 726, { size: 14, align: 'center', color: '#9fb2c8', font: sans });
}

function drawDayEnd(c, g) {
  c.fillStyle = 'rgba(8,12,22,0.6)'; c.fillRect(0, 0, W, H);
  panel(c, 330, 120, 620, 540, 'rgba(22,30,48,0.97)');
  const sum = daySummary(g.ledger);
  text(c, g.mode === 'tourney' ? 'TIME! THE PIER DECIDES' : `DAY ${g.day} — THE LEDGER CLOSES`, 640, 188, { size: 31, bold: true, align: 'center', color: GOLD });
  const lines = [
    ['Fish stamped', `${sum.count}`],
    ['Total weight', `${sum.kg} kg`],
    ['Bucket worth', `${sum.value} 🪙`],
    ['Earned today (sales + contracts)', `${sum.earned} 🪙`],
    ['Best fish', sum.best ? `${sum.best.name} · ${sum.best.kg} kg` : '—'],
    ['Tide stamps', `${sum.tides} / 4${sum.tides === 4 ? '  ★ full set!' : ''}`],
    ['Species today', `${sum.species}`],
    ['Coins in pocket', `${g.coins} 🪙`],
  ];
  lines.forEach(([k, v], i) => {
    const y = 244 + i * 42;
    text(c, k, 400, y, { size: 17, color: '#c9d4e2', font: sans });
    text(c, v, 880, y, { size: 18, bold: true, align: 'right', font: sans });
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(400, y + 12); c.lineTo(880, y + 12); c.stroke();
  });
  const doneContracts = g.contracts.filter((ct) => g.ledger.contractsPaid.has(ct.id)).length;
  text(c, `contracts honoured ${doneContracts}/${g.contracts.length}`, 640, 592, { size: 15, align: 'center', color: '#9fb2c8', font: sans });
  text(c, g.mode === 'ledger' && g.day >= 7 ? 'ENTER — the week is written. See the final page.' : 'ENTER — sleep, then dawn writes a new page', 640, 632, { size: 17, bold: true, align: 'center', color: GOLD, font: sans });
}

function drawHelp(c, g) {
  c.fillStyle = 'rgba(8,12,22,0.6)'; c.fillRect(0, 0, W, H);
  panel(c, 300, 90, 680, 620, 'rgba(22,30,48,0.97)');
  text(c, 'HOW THE LEDGER WORKS', 640, 150, { size: 30, bold: true, align: 'center', color: GOLD });
  const rows = [
    ['THE SIGNATURE', 'The tide dial turns Low → Flood → High → Ebb. Species feed on'],
    ['', 'their tide; every catch is stamped with it. All 4 stamps in a'],
    ['', 'day pays a set bonus; slack water (≈, a tide turning) pays +25%.'],
    ['CAST', 'Mouse aims, hold SPACE/mouse to charge, release to cast.'],
    ['', 'Long casts reach deep, rare mouths; short casts skim commons.'],
    ['READ THE BITE', 'Nibbles dip the bobber a little — lies. The plunge + ! is'],
    ['', 'the truth: strike within the window or the fish writes you off.'],
    ['THE FIGHT', 'Hold to reel, release to give line. Tension in the red snaps'],
    ['', 'the line. A/D steers against its runs. Better rods argue longer.'],
    ['THE DAY', '05:00–23:00. Sell the bucket in the shop (B), honour the 3'],
    ['', 'contracts (30 on the board), unlock 10 spots, log 36 species'],
    ['', 'in the almanac (L), earn 24 honours, try The King\'s Dawn.'],
    ['KEYS', '1-0 spots · Q/E bait · B shop · L ledger · P pause · M mute'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 196 + i * 34;
    if (k) text(c, k, 350, y, { size: 15, bold: true, color: GOLD, font: sans });
    text(c, v, 540, y, { size: 15.5, font: sans });
  });
  text(c, 'H or ESC — back to the water', 640, 678, { size: 15, align: 'center', color: '#9fb2c8', font: sans });
}

export function render(c, g) {
  const t = g.t;
  drawSky(c, g, t);
  drawWater(c, g, t);
  drawAmbientFish(c, g, t);
  const { tip } = drawPierAndAngler(c, g, t);
  drawLineAndBobber(c, g, t, tip);
  if (g.screen === 'title') { drawTitle(c, g, t); return; }
  drawTopBar(c, g);
  drawTideDial(c, g, 1014, 12);
  drawLedgerPanel(c, g);
  drawBottomBar(c, g, t);
  drawCatchCard(c, g, t);
  if (g.screen === 'shop') drawShop(c, g);
  else if (g.screen === 'log') drawLog(c, g);
  else if (g.screen === 'dayend') drawDayEnd(c, g);
  else if (g.screen === 'help') drawHelp(c, g);
  else if (g.screen === 'paused') {
    c.fillStyle = 'rgba(8,12,22,0.5)'; c.fillRect(0, 0, W, H);
    panel(c, 480, 330, 320, 130);
    text(c, 'PAUSED', 640, 388, { size: 36, bold: true, align: 'center', color: GOLD });
    text(c, 'P to resume · the tide waits for no one (except now)', 640, 424, { size: 13.5, align: 'center', color: '#c9d4e2', font: sans });
  }
}
export { lerp };
