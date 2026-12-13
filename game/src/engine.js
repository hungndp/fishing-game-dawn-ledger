// Dawn Ledger — pure game rules: the tide clock, who bites where and when, the hook
// window, the tension fight, and what a day was worth. No DOM; Node tests drive this file.
import { SPECIES, SPOTS, TIDES, WEATHERS, CONTRACTS, ACHIEVEMENTS, daypartAt, speciesById } from './data.js';
import { clamp } from './rng.js';

export const DAY_START = 5;          // 05:00, first light
export const DAY_END = 23;           // 23:00, ledger closes
export const TIDE_MINUTES = 95;      // one tide phase of game time
export const HOOK_WINDOW = 0.85;     // seconds a real bite stays hookable

export function tideAt(minutesIntoDay) {
  const idx = Math.floor(minutesIntoDay / TIDE_MINUTES) % TIDES.length;
  const into = (minutesIntoDay % TIDE_MINUTES) / TIDE_MINUTES;
  return { ...TIDES[idx], index: idx, into, next: TIDES[(idx + 1) % TIDES.length] };
}

// SLACK WATER — the last fifth of every tide phase, when the river pauses to
// turn. Bites come faster and a slack-stamped catch is worth a quarter more;
// the dial names it, so the best casts of the day are a readable appointment.
export const SLACK_FROM = 0.8;
export const isSlack = (tide) => tide.into >= SLACK_FROM;

export function clockLabel(hourFloat) {
  const h = Math.floor(hourFloat) % 24;
  const m = Math.floor((hourFloat - Math.floor(hourFloat)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// How strongly one species wants this exact cast. Spot is a hard gate; tide, hour and
// bait multiply — reading the water means stacking the multipliers before you cast.
export function biteWeight(species, ctx) {
  if (!species.spots.includes(ctx.spot)) return 0;
  let w = [100, 42, 15, 4, 0.7][species.rarity];
  w *= species.tides.includes(ctx.tide) ? 2.6 : 0.22;
  w *= species.day.includes(ctx.daypart) ? 2.2 : 0.3;
  w *= species.bait.includes(ctx.bait) ? 2.8 : 0.35;
  if (ctx.bait === 'glow' && ctx.daypart === 'night') w *= 1.8;
  if (ctx.bait === 'royal' && species.rarity >= 3) w *= 2.4;
  if (ctx.bait === 'blood' && (ctx.daypart === 'dawn' || ctx.daypart === 'dusk')) w *= 1.7;
  if (ctx.bait === 'crab' && (ctx.spot === 'estuary' || ctx.spot === 'harbour' || ctx.spot === 'deep') && species.rarity >= 2) w *= 1.8;
  if (ctx.bait === 'cheese' && (ctx.spot === 'canal' || ctx.spot === 'willow')) w *= 1.6;
  if (species.rarity >= 4 && ctx.bait !== 'royal') w *= 0.22; // legends stay legends, even read perfectly
  if (ctx.depth > 0.78 && species.rarity >= 2) w *= 1.5;   // long casts reach deep mouths
  if (ctx.depth < 0.35 && species.rarity === 0) w *= 1.6;  // short casts skim the shallows
  return w;
}

export function rollSpecies(rng, ctx) {
  const pairs = SPECIES.map((s) => [s, biteWeight(s, ctx)]);
  return rng.weighted(pairs) || SPECIES[0];
}

// A nibble is a lie the bobber tells; a bite is the truth. Reading the difference —
// small dips and rings vs the full plunge with the "!" — is the core skill.
export function planBite(rng, weather, patience = 1) {
  const nibbles = rng.int(0, 3);
  const wait = rng.range(2.2, 7.5) / (weather.bite * patience);
  return { nibbles, biteAt: wait, nibbleTimes: Array.from({ length: nibbles }, (_, i) => wait * (0.25 + 0.2 * i) + rng.range(0, 0.5)) };
}

export function rollCatch(rng, species, rod) {
  const [lo, hi] = species.kg;
  const kg = lo + (hi - lo) * Math.pow(rng.next(), 1.6);   // big ones are rare, as they should be
  const trophy = kg > lo + (hi - lo) * 0.82;
  const value = Math.round(species.value * (0.55 + kg / hi) * (trophy ? 1.6 : 1));
  return { species: species.id, name: species.name, rarity: species.rarity, kg: Math.round(kg * 100) / 100, value, trophy, fight: species.fight };
}

// The fight: hold to reel, release to give line. Tension climbs while the fish runs
// against you; past the rod's ceiling the line snaps. Steer A/D against its runs.
export function fightStep(fight, input, dt) {
  const f = { ...fight };
  f.t += dt;
  f.runT -= dt;
  if (f.runT <= 0) { f.runDir = input.rng.chance(0.55) ? (input.rng.chance(0.5) ? -1 : 1) : 0; f.runT = input.rng.range(0.7, 1.8); }
  const running = f.runDir !== 0;
  const steered = running && Math.sign(input.steer || 0) === -f.runDir;
  if (input.reeling) {
    f.distance -= dt * 14 * input.rod.reel * (running ? 0.35 : 1);
    f.tension += dt * (running ? (steered ? 0.32 : 0.62) : 0.16) * f.power;
    f.stamina -= dt * (running ? 0.05 : 0.11);
  } else {
    f.distance += dt * (running ? 7.5 : 1.2) * f.power;
    f.tension -= dt * 0.55;
    f.stamina -= dt * 0.02;
  }
  f.tension = clamp(f.tension, 0, 1.4);
  f.distance = clamp(f.distance, 0, 130);
  f.stamina = clamp(f.stamina, 0, 1);
  if (f.tension >= input.rod.tension) f.outcome = 'snapped';
  else if (f.distance <= 0) f.outcome = 'landed';
  else if (f.distance >= 128) f.outcome = 'escaped';
  else if (f.stamina <= 0) { f.distance -= dt * 30; if (f.distance <= 0) f.outcome = 'landed'; }
  return f;
}

export function newFight(catchInfo, castDistance) {
  return { t: 0, distance: Math.max(18, castDistance), tension: 0.25, stamina: 1, runDir: 0, runT: 0.6, power: 0.55 + catchInfo.fight * 0.5, outcome: null };
}

// ---- the ledger itself: stamps, contracts, honours, the day's worth ----
export function stampCatch(ledger, entry) {
  ledger.catches.push(entry);
  ledger.dayCatches.push(entry);
  ledger.tidesToday.add(entry.tide);
  ledger.spotsToday.add(entry.spot);
  ledger.speciesSeen.add(entry.species);
  ledger.spotsSeen.add(entry.spot);
  return entry;
}

export function contractProgress(contract, ledger) {
  const day = ledger.dayCatches;
  switch (contract.kind) {
    case 'species': return day.filter((c) => c.species === contract.target).length;
    case 'count': return day.length;
    case 'weight': return day.reduce((m, c) => Math.max(m, c.kg), 0);
    case 'tides': return ledger.tidesToday.size;
    case 'earn': return ledger.earnedToday;
    case 'spots': return ledger.spotsToday.size;
    case 'rarity': return day.reduce((m, c) => Math.max(m, c.rarity), -1) >= contract.n ? contract.n : 0;
    case 'speciesCount': return new Set(day.map((c) => c.species)).size;
    case 'daypart': return day.filter((c) => c.daypart === contract.target).length;
    case 'tideCount': return day.filter((c) => c.tide === contract.target).length;
    case 'trophy': return day.filter((c) => c.trophy).length;
    default: return 0;
  }
}
export const contractDone = (contract, ledger) => contractProgress(contract, ledger) >= contract.n;

export function pickContracts(rng, day) {
  const pool = CONTRACTS.filter((c) => day > 1 || c.reward <= 150);
  const picked = [];
  while (picked.length < 3 && pool.length) picked.push(pool.splice(Math.floor(rng.next() * pool.length), 1)[0]);
  return picked;
}

export function earnedAchievements(ledger) {
  const got = new Set(ledger.achievements);
  const all = ledger.catches;
  const check = (id, ok) => { if (ok) got.add(id); };
  check('first', all.length >= 1); check('ten', all.length >= 10);
  check('fifty', all.length >= 50); check('hundred', all.length >= 100);
  check('tides4', ledger.tidesToday.size >= 4);
  check('dawn', all.some((c) => c.daypart === 'dawn'));
  check('night', all.some((c) => c.daypart === 'night'));
  check('heavy5', all.some((c) => c.kg > 5)); check('heavy15', all.some((c) => c.kg > 15));
  check('rare', all.some((c) => c.rarity >= 2)); check('epic', all.some((c) => c.rarity >= 3));
  check('legend', all.some((c) => c.rarity >= 4));
  check('spots8', ledger.spotsSeen.size >= 8);
  check('spots10', ledger.spotsSeen.size >= SPOTS.length);
  check('species12', ledger.speciesSeen.size >= 12);
  check('species18', ledger.speciesSeen.size >= 18);
  check('species24', ledger.speciesSeen.size >= 24);
  check('species36', ledger.speciesSeen.size >= SPECIES.length);
  check('dawn5', all.filter((c) => c.daypart === 'dawn').length >= 5);
  check('night5', all.filter((c) => c.daypart === 'night').length >= 5);
  check('trophy5', all.filter((c) => c.trophy).length >= 5);
  check('heavy25', all.some((c) => c.kg > 25));
  check('king', all.some((c) => c.species === 'ledgerking'));
  check('rich', ledger.earnedToday >= 1000);
  return [...got].filter((id) => ACHIEVEMENTS.some((a) => a.id === id));
}

// What the day was worth — the page the shop and the day-end card both read from.
export function daySummary(ledger) {
  const day = ledger.dayCatches;
  const best = day.reduce((b, c) => (!b || c.kg > b.kg ? c : b), null);
  return {
    count: day.length,
    kg: Math.round(day.reduce((s, c) => s + c.kg, 0) * 10) / 10,
    value: day.reduce((s, c) => s + c.value, 0),
    earned: ledger.earnedToday,
    best: best ? { name: best.name, kg: best.kg } : null,
    tides: ledger.tidesToday.size,
    species: new Set(day.map((c) => c.species)).size,
  };
}

export function freshLedger() {
  return { catches: [], dayCatches: [], tidesToday: new Set(), spotsToday: new Set(), speciesSeen: new Set(), spotsSeen: new Set(), achievements: [], earnedToday: 0, contractsPaid: new Set() };
}

export { daypartAt, speciesById, WEATHERS };
