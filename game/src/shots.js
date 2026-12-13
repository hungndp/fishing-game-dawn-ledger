// Dawn Ledger — deterministic screenshot staging (?shot=cover|fight|catch|shop).
// Each shot is a real game state the renderer paints; nothing is composited.
import { speciesById, CONTRACTS } from './data.js';
import { stampCatch } from './engine.js';

function seedLedger(g, entries) {
  for (const e of entries) stampCatch(g.ledger, e);
  g.ledger.achievements = ['first', 'ten', 'dawn', 'rare'];
}
const entry = (species, kg, value, tide, hour, daypart, spot = 'pier') =>
  ({ species, name: speciesById(species).name, rarity: speciesById(species).rarity, kg, value, trophy: false, tide, hour, daypart, spot });

export function applyShot(g, name) {
  g.screen = 'play'; g.mode = 'ledger'; g.day = 3; g.coins = 486;
  g.contracts = [CONTRACTS[0], CONTRACTS[9], CONTRACTS[5]];
  g.ownedRods = new Set(['twig', 'cane', 'glass', 'carbon']);
  g.ownedBaits = new Set(['worm', 'crumb', 'grub', 'corn', 'fly', 'minnow', 'spoon']);
  if (name === 'cover') {
    // Dawn, flood tide, a bass on the line and the ledger already telling the day.
    g.hour = 7.1; g.setSpot('pier'); g.equipRod('carbon'); g.equipBait('minnow');
    seedLedger(g, [
      entry('perch', 0.9, 8, 'low', 5.4, 'dawn'),
      entry('roach', 0.5, 5, 'low', 5.7, 'dawn'),
      entry('trout', 1.8, 24, 'flood', 6.1, 'dawn', 'mill'),
      entry('perch', 1.2, 11, 'flood', 6.25, 'dawn'),
      entry('bream', 2.4, 21, 'flood', 6.35, 'dawn'),
    ]);
    g.startFightForShot('bass', 46, 0.62);
    g.message = '⚓ FLOOD TIDE — bass are feeding!'; g.messageT = 3;
  } else if (name === 'fight') {
    g.hour = 17.8; g.setSpot('reeds'); g.equipRod('glass'); g.equipBait('spoon');
    seedLedger(g, [
      entry('perch', 0.7, 7, 'flood', 9.2, 'morning'),
      entry('carp', 3.9, 26, 'high', 13.1, 'afternoon', 'willow'),
      entry('dace', 0.6, 8, 'ebb', 16.4, 'afternoon', 'mill'),
    ]);
    g.startFightForShot('pike', 68, 0.84);
    g.message = 'it runs RIGHT — hold A!'; g.messageT = 3;
  } else if (name === 'catch') {
    g.hour = 7.05; g.setSpot('falls'); g.equipRod('carbon'); g.equipBait('fly');
    seedLedger(g, [
      entry('trout', 2.1, 28, 'flood', 5.8, 'dawn', 'falls'),
      entry('perch', 1.1, 10, 'flood', 6.0, 'dawn'),
    ]);
    g.phase = 'caught';
    g.bobber = null; g.aimAngle = -0.38;
    g.catchCard = { species: 'salmon', name: 'Falls Salmon', rarity: 3, kg: 7.84, value: 118, trophy: true, count: 3, hour: 7.05, daypart: 'Dawn', tideName: 'Flood Tide', at: g.t - 1 };
    stampCatch(g.ledger, entry('salmon', 7.84, 118, 'flood', 7.05, 'dawn', 'falls'));
  } else if (name === 'shop') {
    g.hour = 18.6; g.setSpot('harbour'); g.equipRod('carbon'); g.equipBait('spoon');
    seedLedger(g, [
      entry('bass', 3.4, 52, 'flood', 6.3, 'dawn', 'harbour'),
      entry('mullet', 1.9, 30, 'flood', 9.4, 'morning', 'harbour'),
      entry('bream', 2.8, 24, 'high', 12.2, 'noon'),
      entry('zander', 4.6, 58, 'ebb', 17.9, 'dusk', 'harbour'),
      entry('perch', 1.3, 12, 'ebb', 18.3, 'dusk'),
    ]);
    g.phase = 'aim'; g.screen = 'shop';
  }
  g.refreshClock(); g.lastTide = g.tide.id;
  g.spawnAmbient();
}
