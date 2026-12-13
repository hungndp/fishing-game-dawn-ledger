// Dawn Ledger — the game itself: state, the cast→bite→fight→stamp loop, shop and
// ledger screens, day progression. Rules in engine.js, painting in render.js.
import { SPECIES, SPOTS, BAITS, RODS, WEATHERS, MODES, speciesById, spotById, baitById, rodById, daypartAt } from './data.js';
import { tideAt, clockLabel, rollSpecies, planBite, rollCatch, fightStep, newFight, stampCatch, contractDone, pickContracts, earnedAchievements, daySummary, freshLedger, isSlack, DAY_START, DAY_END, HOOK_WINDOW } from './engine.js';
import { render, SURFACE, W, H } from './render.js';
import { attachInput, steerOf, holding } from './input.js';
import { makeRng, clamp } from './rng.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const rng = makeRng(Number(params.get('seed')) || 20261213);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const g = {
  t: 0, screen: 'title', menuIndex: 0, mode: 'ledger',
  day: 1, hour: DAY_START + 0.4, weather: WEATHERS[0],
  spot: SPOTS[0], rod: RODS[0], bait: BAITS[0],
  coins: 60, ownedRods: new Set(['twig']), ownedBaits: new Set(['worm', 'crumb']),
  ledger: freshLedger(), contracts: [],
  phase: 'aim', power: 0, aimAngle: -0.62, bobber: null, nibbleDip: 0,
  bitePlan: null, waitT: 0, biteT: 0, pendingSpecies: null,
  fight: null, fightFish: null, catchCard: null, castDistance: 40,
  ambientFish: [], particles: [], bubbles: [],
  mouse: { x: 700, y: 300, down: false }, keys: new Set(),
  message: '', messageT: 0, tourneyLeft: 180, lastTide: '', catalogue: { SPECIES },
  daypart: daypartAt(DAY_START + 0.4), tide: tideAt(24),
};

g.refreshClock = () => {
  g.daypart = daypartAt(g.hour);
  g.tide = tideAt(Math.max(0, (g.hour - DAY_START) * 60));
};
g.setSpot = (id) => { g.spot = spotById(id); };
g.equipRod = (id) => { g.rod = rodById(id); };
g.equipBait = (id) => { g.bait = baitById(id); };
g.spawnAmbient = () => {
  const here = SPECIES.filter((s) => s.spots.includes(g.spot.id));
  g.ambientFish = Array.from({ length: 7 }, (_, i) => {
    const sp = here[Math.floor(rng.next() * here.length)] || SPECIES[0];
    return { species: sp, x: 430 + rng.next() * 560, y: SURFACE + 92 + rng.next() * 196, len: 38 + rng.next() * 52, dir: rng.chance(0.5) ? 1 : -1, speed: 0.14 + rng.next() * 0.22, phase: rng.next() * 9, alpha: 0.26 + rng.next() * 0.3, i };
  });
};
g.startFightForShot = (speciesId, distance, tension) => {
  const sp = speciesById(speciesId);
  const info = { species: sp.id, name: sp.name, rarity: sp.rarity, kg: 3.2, value: 48, trophy: false, fight: sp.fight };
  g.phase = 'fight'; g.pendingCatch = info;
  g.fight = newFight(info, distance); g.fight.tension = tension; g.fight.runDir = 1;
  g.fightFish = { species: sp, x: 330 + distance * 6.4, y: SURFACE + 38, len: 168, dir: 1 };
  g.bobber = { x: g.fightFish.x + 70, y: g.fightFish.y - 8 };
  g.aimAngle = -0.5;
};

function say(msg, seconds = 3.2) { g.message = msg; g.messageT = seconds; }
function splash(x, y, n = 16, color = 'rgba(255,255,255,0.9)') {
  for (let i = 0; i < n; i++) g.particles.push({ x, y, vx: rng.range(-90, 90), vy: rng.range(-190, -40), r: rng.range(1.6, 4), life: rng.range(0.4, 0.9), color });
}
function startDay() {
  g.hour = DAY_START + 0.15;
  g.weather = WEATHERS[Math.floor(rng.next() * WEATHERS.length)];
  g.ledger.dayCatches = []; g.ledger.tidesToday = new Set(); g.ledger.spotsToday = new Set();
  g.ledger.earnedToday = 0; g.ledger.contractsPaid = new Set();
  g.contracts = pickContracts(rng, g.day);
  g.phase = 'aim'; g.catchCard = null; g.bobber = null;
  g.refreshClock(); g.lastTide = g.tide.id; g.spawnAmbient();
  say(`Day ${g.day} — ${g.weather.icon} ${g.weather.name}. Contracts are on the board!`, 4);
}
function startMode(modeId) {
  g.mode = modeId; g.day = 1; g.coins = 60;
  g.ownedRods = new Set(['twig']); g.ownedBaits = new Set(['worm', 'crumb']);
  g.rod = RODS[0]; g.bait = BAITS[0]; g.spot = SPOTS[0];
  g.ledger = freshLedger(); g.tourneyLeft = 180;
  g.screen = 'play'; startDay(); sfx.page();
  if (modeId === 'king') {
    // The King's Dawn: borrowed royal gear, deep water, one dawn to stamp a legend.
    g.coins = 300;
    g.ownedRods = new Set(['twig', 'carbon', 'tide']);
    g.ownedBaits = new Set(['worm', 'spoon', 'glow', 'royal', 'crab']);
    g.setSpot('deep'); g.equipRod('tide'); g.equipBait('spoon');
    g.hour = DAY_START + 0.2; g.refreshClock(); g.lastTide = g.tide.id; g.spawnAmbient();
    say("👑 The King's Dawn — deep water, brass spoon, until 08:30. Stamp a legend.", 4.5);
  }
}

function castContext(depth) {
  return { spot: g.spot.id, tide: g.tide.id, daypart: g.daypart.id, bait: g.bait.id, depth };
}
function doCast() {
  const depth = clamp(g.power * g.rod.reach, 0.08, 1.15);
  g.castDistance = 16 + depth * 92;
  const targetX = 392 + depth * 560;
  g.bobber = { x: 470, y: 250, vx: (targetX - 470) / 0.85, vy: -330, targetX };
  g.phase = 'casting'; sfx.cast();
}
function landBobber() {
  g.bobber.y = SURFACE + 4; splash(g.bobber.x, SURFACE, 20); sfx.splash();
  const depth = clamp((g.bobber.x - 392) / 560, 0, 1.15);
  g.pendingSpecies = rollSpecies(rng, castContext(depth));
  // slack water: the turning tide makes mouths bold — bites come ~40% sooner
  g.bitePlan = planBite(rng, g.weather, (0.8 + g.rod.reel * 0.25) * (isSlack(g.tide) ? 1.4 : 1));
  g.waitT = 0; g.phase = 'waiting';
}
function strike() {
  if (g.phase === 'bite') {
    const info = rollCatch(rng, g.pendingSpecies, g.rod);
    g.pendingCatch = info;
    g.fight = newFight(info, g.castDistance);
    const sp = g.pendingSpecies;
    g.fightFish = { species: sp, x: g.bobber.x, y: SURFACE + 42, len: 92 + Math.min(150, info.kg * 13), dir: 1 };
    g.phase = 'fight'; splash(g.bobber.x, SURFACE, 30); sfx.hook();
    say(`HOOKED — ${sp.name}! Hold to reel, ease off in the red.`, 2.6);
  } else if (g.phase === 'waiting') {
    say('Too soon — that was a nibble, a lie. The fish writes you off.', 2.6);
    sfx.deny(); g.phase = 'aim'; g.bobber = null;
  }
}
function landCatch() {
  const info = { ...g.pendingCatch };
  const slack = isSlack(g.tide);
  if (slack) info.value = Math.round(info.value * 1.25); // slack-stamped: worth a quarter more
  const entry = { ...info, tide: g.tide.id, tideName: g.tide.name, hour: g.hour, daypart: g.daypart.id, spot: g.spot.id, slack };
  stampCatch(g.ledger, entry);
  g.catchCard = { ...info, slack, count: g.ledger.dayCatches.length, hour: g.hour, daypart: g.daypart.name, tideName: g.tide.name, at: g.t };
  g.phase = 'caught'; g.fightFish = null;
  splash(330, SURFACE, 34, 'rgba(255,220,140,0.95)');
  if (info.trophy || info.rarity >= 3) sfx.trophy(); else sfx.land();
  // contracts + tide set + honours pay out in the open
  for (const contract of g.contracts) {
    if (!g.ledger.contractsPaid.has(contract.id) && contractDone(contract, g.ledger)) {
      g.ledger.contractsPaid.add(contract.id);
      g.coins += contract.reward; g.ledger.earnedToday += contract.reward;
      say(`✓ Contract honoured: ${contract.text}  +${contract.reward} 🪙`, 4); sfx.coin();
    }
  }
  if (g.ledger.tidesToday.size === 4 && !g.ledger.setPaidDay) {
    g.ledger.setPaidDay = g.day; g.coins += 120; g.ledger.earnedToday += 120;
    say('★ FOUR TIDE STAMPS — the full set! +120 🪙', 4.5); sfx.trophy();
  }
  const before = new Set(g.ledger.achievements);
  g.ledger.achievements = earnedAchievements(g.ledger);
  const fresh = g.ledger.achievements.filter((id) => !before.has(id));
  if (fresh.length) say(`★ Honour earned: ${fresh.length} new stamp${fresh.length > 1 ? 's' : ''} in the margin (L)`, 3.6);
  setTimeout(() => { if (g.phase === 'caught') { g.phase = 'aim'; g.catchCard = null; g.bobber = null; } }, 3400);
}
function loseFish(why) {
  say(why, 3.4); sfx.snap(); g.phase = 'aim'; g.fightFish = null; g.bobber = null; g.fight = null;
}

const actions = {
  aim(p) {
    if (g.screen !== 'play' || (g.phase !== 'aim' && g.phase !== 'charging')) return;
    g.aimAngle = clamp(Math.atan2(p.y - (SURFACE - 122), p.x - 278), -1.25, -0.18);
  },
  press(p) {
    if (g.screen === 'title') {
      for (let i = 0; i < MODES.length; i++) if (p.x > 360 && p.x < 920 && p.y > 288 + i * 74 && p.y < 350 + i * 74) { g.menuIndex = i; startMode(MODES[i].id); return; }
      return;
    }
    if (g.screen === 'shop') { shopClick(p); return; }
    if (g.screen === 'dayend') { actions.confirm(); return; }
    if (g.screen !== 'play') return;
    if (g.phase === 'aim') { g.phase = 'charging'; g.power = 0; }
    else if (g.phase === 'bite' || g.phase === 'waiting') strike();
  },
  release() {
    if (g.screen === 'play' && g.phase === 'charging') doCast();
  },
  confirm() {
    if (g.screen === 'title') startMode(MODES[g.menuIndex].id);
    else if (g.screen === 'dayend') {
      if (g.mode === 'ledger' && g.day >= 7) { g.screen = 'title'; say('', 0); }
      else if (g.mode === 'tourney' || g.mode === 'king') { g.screen = 'title'; }
      else { g.day += 1; g.screen = 'play'; startDay(); }
    }
  },
  menuMove(d) { if (g.screen === 'title') { g.menuIndex = (g.menuIndex + d + MODES.length) % MODES.length; sfx.click(); } },
  chooseSpot(i) {
    if (g.screen !== 'play' || g.phase === 'fight') return;
    const spot = SPOTS[i]; if (!spot) return;
    const earned = g.ledger.catches.reduce((s, c) => s + c.value, 0) + g.coins;
    if (earned < spot.unlock && !g.ledger.spotsSeen.has(spot.id)) { say(`🔒 ${spot.name} opens at ${spot.unlock}🪙 of lifetime worth (you: ${earned})`, 3); sfx.deny(); return; }
    g.spot = spot; g.phase = 'aim'; g.bobber = null; g.spawnAmbient(); sfx.page();
    say(`${i + 1}. ${spot.name} — ${spot.blurb}`, 2.8);
  },
  cycleBait(d) {
    if (g.screen !== 'play') return;
    const owned = BAITS.filter((b) => g.ownedBaits.has(b.id));
    const idx = owned.findIndex((b) => b.id === g.bait.id);
    g.bait = owned[(idx + d + owned.length) % owned.length];
    say(`Bait: ${g.bait.icon} ${g.bait.name} — ${g.bait.blurb}`, 2.2); sfx.click();
  },
  toggleScreen(name) {
    if (g.screen === 'title' || g.screen === 'dayend') return;
    g.screen = g.screen === name ? 'play' : name; sfx.page();
  },
  togglePause() { if (g.screen === 'play') g.screen = 'paused'; else if (g.screen === 'paused') g.screen = 'play'; },
  toggleMute() { setMuted(!isMuted()); say(isMuted() ? '🔇 muted' : '🔊 sound on', 1.6); },
  sellBucket() {
    if (g.screen !== 'shop' && g.screen !== 'play') return;
    const sum = daySummary(g.ledger);
    if (!sum.count) { say('Bucket is empty — the ledger has no stamps to sell yet.', 2.4); sfx.deny(); return; }
    g.coins += sum.value; g.ledger.earnedToday += sum.value;
    g.ledger.dayCatches = []; sfx.coin();
    say(`Sold ${sum.count} fish for ${sum.value} 🪙 — pocket now ${g.coins} 🪙`, 3.4);
    g.ledger.achievements = earnedAchievements(g.ledger);
  },
  escape() { if (['shop', 'log', 'help', 'paused'].includes(g.screen)) g.screen = 'play'; },
};

function shopClick(p) {
  if (p.x > 190 && p.x < 1090 && p.y > 166 && p.y < 224) { actions.sellBucket(); return; }
  RODS.forEach((rod, i) => {
    const y = 276 + i * 46;
    if (p.x > 190 && p.x < 630 && p.y > y && p.y < y + 40) buyOrEquip('rod', rod);
  });
  BAITS.forEach((bait, i) => {
    const y = 276 + i * 31;
    if (p.x > 660 && p.x < 1090 && p.y > y && p.y < y + 27) buyOrEquip('bait', bait);
  });
}
function buyOrEquip(kind, item) {
  const owned = kind === 'rod' ? g.ownedRods : g.ownedBaits;
  if (!owned.has(item.id)) {
    if (g.coins < item.price) { say(`Not enough coin: ${item.name} is ${item.price}🪙, you hold ${g.coins}🪙. Sell the bucket!`, 3); sfx.deny(); return; }
    g.coins -= item.price; owned.add(item.id); sfx.coin();
    say(`Bought ${item.name} for ${item.price} 🪙`, 2.8);
  }
  if (kind === 'rod') g.rod = item; else g.bait = item;
  sfx.click();
}

function update(dt) {
  g.t += dt;
  if (g.messageT > 0) g.messageT -= dt;
  for (const p of g.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
  g.particles = g.particles.filter((p) => p.life > 0);
  if (rng.chance(dt * 2.2)) g.bubbles.push({ x: 400 + rng.next() * 560, y: H - 60, r: rng.range(2, 5) });
  for (const b of g.bubbles) { b.y -= dt * 34; b.x += Math.sin(g.t * 3 + b.r) * dt * 12; }
  g.bubbles = g.bubbles.filter((b) => b.y > SURFACE + 12);
  if (g.screen !== 'play') return;

  // the clock: a full day in about thirteen minutes; tournament time runs hot
  const hoursPerSecond = g.mode === 'free' ? 1 / 90 : g.mode === 'tourney' ? 1 / 22 : 1 / 45;
  g.hour += dt * hoursPerSecond;
  if (g.mode === 'tourney') {
    g.tourneyLeft -= dt;
    if (g.tourneyLeft <= 0) { g.screen = 'dayend'; sfx.trophy(); return; }
  }
  if (g.mode === 'king' && g.hour >= 8.5) { g.hour = 8.5; g.screen = 'dayend'; sfx.trophy(); return; }
  if (g.hour >= DAY_END && g.mode !== 'free') { g.hour = DAY_END; g.screen = 'dayend'; sfx.page(); return; }
  if (g.hour >= 24) g.hour = DAY_START;
  g.refreshClock();
  if (g.tide.id !== g.lastTide) {
    g.lastTide = g.tide.id; sfx.tide();
    say(`⚓ The tide turns — ${g.tide.name}. ${g.tide.note}. New mouths feed now.`, 3.6);
    g.spawnAmbient();
  }

  if (g.phase === 'charging') g.power = clamp(g.power + dt * 0.85, 0, 1);
  else if (g.phase === 'casting' && g.bobber) {
    g.bobber.x += g.bobber.vx * dt; g.bobber.y += g.bobber.vy * dt; g.bobber.vy += 760 * dt;
    if (g.bobber.y >= SURFACE + 4 && g.bobber.vy > 0) landBobber();
  } else if (g.phase === 'waiting') {
    g.waitT += dt;
    const nibbling = g.bitePlan.nibbleTimes.some((nt) => Math.abs(g.waitT - nt) < 0.22);
    if (nibbling && g.nibbleDip < 2) sfx.nibble();
    g.nibbleDip = nibbling ? 4.5 : Math.max(0, g.nibbleDip - dt * 26);
    if (g.bobber) g.bobber.y = SURFACE + 4 + Math.sin(g.t * 2.2) * 2.4;
    if (g.waitT >= g.bitePlan.biteAt) { g.phase = 'bite'; g.biteT = 0; splash(g.bobber.x, SURFACE, 18); sfx.bite(); }
  } else if (g.phase === 'bite') {
    g.biteT += dt;
    if (g.bobber) g.bobber.y = SURFACE + 16;
    if (g.biteT > HOOK_WINDOW) loseFish('It spat the hook — the plunge was the truth and you blinked.');
  } else if (g.phase === 'fight' && g.fight) {
    const before = g.fight.tension;
    g.fight = fightStep(g.fight, { reeling: holding(g), steer: steerOf(g), rod: g.rod, rng }, dt);
    if (holding(g) && rng.chance(dt * 9)) sfx.reel();
    if (g.fight.tension / g.rod.tension > 0.82 && before <= g.fight.tension && rng.chance(dt * 3)) sfx.strain();
    const f = g.fightFish;
    f.x = clamp(330 + g.fight.distance * 6.4 + (g.fight.runDir * 26), 350, 980);
    f.y = SURFACE + 30 + Math.sin(g.t * 2.6) * 26 + (g.fight.distance < 26 ? -16 : 18);
    f.dir = g.fight.runDir < 0 ? -1 : 1;
    g.bobber = { x: f.x + f.dir * f.len * 0.42, y: f.y - 6 };
    g.aimAngle = clamp(Math.atan2(f.y - (SURFACE - 122), f.x - 278) + 0.32, -1.1, -0.1);
    if (rng.chance(dt * 6)) splash(f.x, SURFACE, 5);
    if (g.fight.outcome === 'landed') landCatch();
    else if (g.fight.outcome === 'snapped') loseFish('SNAP — tension in the red too long. Ease off while it runs.');
    else if (g.fight.outcome === 'escaped') loseFish('It reached deep water and wrote itself out of your ledger.');
  }
}

attachInput(canvas, g, actions);
g.contracts = pickContracts(rng, 1);
g.refreshClock(); g.spawnAmbient();
const shot = params.get('shot');
if (shot) applyShot(g, shot);
window.__dawnLedger = g; // for headless verification

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt);
  render(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
export { g, actions };
