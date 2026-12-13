// Dawn Ledger — catalogue data: every species, spot, bait, rod, contract and honour
// the game can show. Pure data + tiny lookups; no DOM, so Node tests import it directly.

// Tide phases the ledger stamps on every catch. The dial turns through these in order.
export const TIDES = [
  { id: 'low', name: 'Low Water', arrow: '▼', depth: 0.72, note: 'pools bare their backs' },
  { id: 'flood', name: 'Flood Tide', arrow: '▲', depth: 1.0, note: 'the river walks in' },
  { id: 'high', name: 'High Water', arrow: '◆', depth: 1.28, note: 'deep mouths open' },
  { id: 'ebb', name: 'Ebb Tide', arrow: '▼', depth: 0.92, note: 'the river walks out' },
];

export const DAYPARTS = [
  { id: 'dawn', name: 'Dawn', from: 5, sky: ['#2b3a67', '#e8906f', '#f7c873'], sun: 0.16 },
  { id: 'morning', name: 'Morning', from: 8, sky: ['#5aa7d6', '#a8d8ea', '#eaf6fb'], sun: 0.38 },
  { id: 'noon', name: 'Noon', from: 11, sky: ['#3d8fd1', '#8fd0f0', '#e8f7ff'], sun: 0.62 },
  { id: 'afternoon', name: 'Afternoon', from: 14, sky: ['#4a90c4', '#b5d9e8', '#f2e3b3'], sun: 0.8 },
  { id: 'dusk', name: 'Dusk', from: 17, sky: ['#3a2e5c', '#c65d7b', '#f4a259'], sun: 0.95 },
  { id: 'night', name: 'Night', from: 20, sky: ['#0b1026', '#1c2a4a', '#33456b'], sun: -1 },
];

export const WEATHERS = [
  { id: 'clear', name: 'Clear', bite: 1.0, icon: '☀' },
  { id: 'breeze', name: 'Breeze', bite: 1.12, icon: '≋' },
  { id: 'overcast', name: 'Overcast', bite: 1.22, icon: '☁' },
  { id: 'drizzle', name: 'Drizzle', bite: 1.35, icon: '☂' },
  { id: 'mist', name: 'River Mist', bite: 1.18, icon: '≈' },
];

// 8 spots. Each repaints the water and reweights the species table.
export const SPOTS = [
  { id: 'pier', name: 'Old Pier', unlock: 0, water: ['#1d6f8e', '#0d3d56'], bank: '#6b4a2f', blurb: 'planks, gulls, honest perch' },
  { id: 'reeds', name: 'Reed Shallows', unlock: 0, water: ['#2e8b74', '#14453c'], bank: '#4a6b35', blurb: 'pike lie in the green curtains' },
  { id: 'mill', name: 'Millrace', unlock: 120, water: ['#2a7ab8', '#123f63'], bank: '#7a6a55', blurb: 'fast water, faster trout' },
  { id: 'willow', name: 'Willow Bend', unlock: 260, water: ['#357a6b', '#173f38'], bank: '#3f5c33', blurb: 'shade, roots, patient carp' },
  { id: 'harbour', name: 'Harbour Wall', unlock: 450, water: ['#1b5f7a', '#0a2e42'], bank: '#5c5c66', blurb: 'salt on the wind, bass below' },
  { id: 'falls', name: 'Falls Pool', unlock: 700, water: ['#3a9bc2', '#174a63'], bank: '#66665e', blurb: 'white water hides silver' },
  { id: 'marsh', name: 'Lantern Marsh', unlock: 1000, water: ['#2f6b5e', '#122e33'], bank: '#44503a', blurb: 'eels write in the dark' },
  { id: 'deep', name: 'The Deep Ledger', unlock: 1500, water: ['#173f6e', '#081c33'], bank: '#3c3c4a', blurb: 'where the tide keeps its giants' },
];

// 24 species. rarity 0 common … 4 legendary. tides/dayparts/baits are the reading puzzle:
// the right cast is a sentence made of spot + tide + hour + bait.
export const SPECIES = [
  { id: 'perch', name: 'Amber Perch', rarity: 0, kg: [0.2, 1.4], value: 6, fight: 0.35, spots: ['pier', 'reeds', 'willow'], tides: ['flood', 'high'], day: ['dawn', 'morning', 'afternoon'], bait: ['worm', 'grub'], body: '#d98a3d', belly: '#f2d5a0', fin: '#a85b1e', pattern: 'bars' },
  { id: 'roach', name: 'Silver Roach', rarity: 0, kg: [0.1, 0.8], value: 4, fight: 0.25, spots: ['pier', 'reeds', 'mill'], tides: ['low', 'flood', 'ebb'], day: ['morning', 'noon', 'afternoon'], bait: ['crumb', 'worm'], body: '#b9c9d4', belly: '#eef4f7', fin: '#7d97a6', pattern: 'plain' },
  { id: 'gudgeon', name: 'Mud Gudgeon', rarity: 0, kg: [0.05, 0.4], value: 3, fight: 0.18, spots: ['reeds', 'willow', 'marsh'], tides: ['low', 'ebb'], day: ['dawn', 'dusk'], bait: ['grub', 'worm'], body: '#8a7a5c', belly: '#d8c9a3', fin: '#5f5138', pattern: 'spots' },
  { id: 'bleak', name: 'Dawn Bleak', rarity: 0, kg: [0.05, 0.3], value: 3, fight: 0.2, spots: ['pier', 'mill'], tides: ['flood'], day: ['dawn'], bait: ['crumb', 'fly'], body: '#cfe3ea', belly: '#ffffff', fin: '#93b4c2', pattern: 'plain' },
  { id: 'dace', name: 'Mill Dace', rarity: 1, kg: [0.2, 0.9], value: 9, fight: 0.45, spots: ['mill', 'falls'], tides: ['flood', 'ebb'], day: ['morning', 'noon'], bait: ['fly', 'grub'], body: '#a8b8a0', belly: '#e8eed9', fin: '#6d8263', pattern: 'plain' },
  { id: 'trout', name: 'Ember Trout', rarity: 1, kg: [0.4, 2.6], value: 16, fight: 0.7, spots: ['mill', 'falls'], tides: ['flood', 'high'], day: ['dawn', 'dusk'], bait: ['fly', 'spoon'], body: '#7a8b5c', belly: '#e9d8a6', fin: '#b3543a', pattern: 'spots' },
  { id: 'pike', name: 'Reed Pike', rarity: 1, kg: [0.8, 5.5], value: 20, fight: 0.85, spots: ['reeds', 'willow', 'marsh'], tides: ['low', 'ebb'], day: ['dawn', 'afternoon', 'dusk'], bait: ['minnow', 'spoon'], body: '#5c7a45', belly: '#d9e2b8', fin: '#3c5429', pattern: 'spots' },
  { id: 'carp', name: 'Willow Carp', rarity: 1, kg: [1.0, 7.0], value: 18, fight: 0.75, spots: ['willow', 'reeds'], tides: ['high', 'ebb'], day: ['noon', 'afternoon'], bait: ['crumb', 'corn'], body: '#b08a4a', belly: '#ecd9ae', fin: '#7d5f2c', pattern: 'scales' },
  { id: 'bream', name: 'Ledger Bream', rarity: 1, kg: [0.6, 3.4], value: 14, fight: 0.55, spots: ['pier', 'willow', 'harbour'], tides: ['high'], day: ['dusk', 'night'], bait: ['worm', 'corn'], body: '#9aa5b1', belly: '#e3e9ee', fin: '#67727e', pattern: 'scales' },
  { id: 'bass', name: 'Harbour Bass', rarity: 2, kg: [0.7, 4.8], value: 30, fight: 0.95, spots: ['harbour', 'pier'], tides: ['flood', 'high'], day: ['dawn', 'dusk'], bait: ['minnow', 'spoon'], body: '#5f7d8c', belly: '#dfe9ec', fin: '#3a5563', pattern: 'bars' },
  { id: 'mullet', name: 'Grey Mullet', rarity: 2, kg: [0.5, 3.0], value: 24, fight: 0.8, spots: ['harbour'], tides: ['flood'], day: ['morning', 'noon'], bait: ['crumb', 'grub'], body: '#8d9aa8', belly: '#e8eef2', fin: '#5b6a76', pattern: 'plain' },
  { id: 'tench', name: 'Velvet Tench', rarity: 2, kg: [0.8, 4.2], value: 28, fight: 0.72, spots: ['willow', 'marsh'], tides: ['low', 'high'], day: ['dawn', 'night'], bait: ['worm', 'corn'], body: '#4f6b3a', belly: '#c9d6a3', fin: '#33491f', pattern: 'plain' },
  { id: 'zander', name: 'Night Zander', rarity: 2, kg: [0.9, 6.0], value: 36, fight: 1.0, spots: ['deep', 'harbour', 'marsh'], tides: ['ebb', 'low'], day: ['dusk', 'night'], bait: ['minnow', 'spoon'], body: '#6b7a6e', belly: '#dde3d2', fin: '#43503f', pattern: 'bars' },
  { id: 'eel', name: 'Lantern Eel', rarity: 2, kg: [0.4, 2.8], value: 34, fight: 0.9, spots: ['marsh', 'willow'], tides: ['low'], day: ['night'], bait: ['worm', 'minnow'], body: '#3e4a3a', belly: '#a9b39a', fin: '#27301f', pattern: 'eel' },
  { id: 'salmon', name: 'Falls Salmon', rarity: 3, kg: [2.0, 9.5], value: 70, fight: 1.35, spots: ['falls', 'mill'], tides: ['flood', 'high'], day: ['dawn', 'morning'], bait: ['spoon', 'fly'], body: '#c47a6b', belly: '#f0d9c8', fin: '#8c4a3d', pattern: 'spots' },
  { id: 'catfish', name: 'Mud Catfish', rarity: 3, kg: [3.0, 18.0], value: 85, fight: 1.5, spots: ['marsh', 'deep', 'willow'], tides: ['low', 'ebb'], day: ['night', 'dusk'], bait: ['minnow', 'worm'], body: '#4a4a55', belly: '#b9b9c4', fin: '#2e2e38', pattern: 'whiskers' },
  { id: 'sturgeon', name: 'Old Sturgeon', rarity: 3, kg: [5.0, 26.0], value: 120, fight: 1.7, spots: ['deep', 'harbour'], tides: ['high'], day: ['dawn', 'night'], bait: ['worm', 'corn'], body: '#6e7683', belly: '#d5d9de', fin: '#454c57', pattern: 'plates' },
  { id: 'koi', name: 'Paper Koi', rarity: 3, kg: [1.2, 6.5], value: 95, fight: 1.1, spots: ['willow'], tides: ['high', 'flood'], day: ['noon'], bait: ['crumb', 'corn'], body: '#e8e2d4', belly: '#ffffff', fin: '#c2543a', pattern: 'koi' },
  { id: 'gar', name: 'Needle Gar', rarity: 3, kg: [1.5, 8.0], value: 80, fight: 1.45, spots: ['marsh', 'reeds'], tides: ['ebb'], day: ['afternoon', 'dusk'], bait: ['minnow'], body: '#7d8c6b', belly: '#e2e8d0', fin: '#4f5c3d', pattern: 'gar' },
  { id: 'moonfish', name: 'Moonfish', rarity: 4, kg: [0.8, 3.2], value: 220, fight: 1.25, spots: ['deep', 'harbour'], tides: ['high'], day: ['night'], bait: ['fly', 'spoon'], body: '#c9d4e8', belly: '#f4f7ff', fin: '#8fa3c9', pattern: 'moon' },
  { id: 'tidewyrm', name: 'Tidewyrm', rarity: 4, kg: [6.0, 30.0], value: 400, fight: 2.1, spots: ['deep'], tides: ['flood', 'ebb'], day: ['dawn', 'dusk'], bait: ['minnow', 'spoon'], body: '#2e6b7a', belly: '#bfe0da', fin: '#17424d', pattern: 'wyrm' },
  { id: 'goldperch', name: 'Gilded Perch', rarity: 4, kg: [0.5, 2.2], value: 180, fight: 0.9, spots: ['pier', 'falls'], tides: ['flood'], day: ['dawn'], bait: ['grub', 'fly'], body: '#e3b93d', belly: '#fdf0c0', fin: '#b8891e', pattern: 'bars' },
  { id: 'ghostcarp', name: 'Ghost Carp', rarity: 4, kg: [2.0, 11.0], value: 260, fight: 1.4, spots: ['willow', 'marsh'], tides: ['low'], day: ['night'], bait: ['corn', 'crumb'], body: '#dfe6e8', belly: '#ffffff', fin: '#a9bcc2', pattern: 'ghost' },
  { id: 'ledgerking', name: 'The Ledger King', rarity: 4, kg: [10.0, 42.0], value: 650, fight: 2.4, spots: ['deep'], tides: ['high'], day: ['dawn'], bait: ['spoon'], body: '#8c5a2e', belly: '#f0dcb0', fin: '#5c3a17', pattern: 'crown' },
];

export const RARITY = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLOR = ['#b9c9d4', '#7fc97f', '#5aa7e8', '#c07fe8', '#f4c542'];

// 9 baits — each is a word in the sentence a cast speaks to the water.
export const BAITS = [
  { id: 'worm', name: 'Earthworm', price: 0, icon: '🪱', blurb: 'the honest classic' },
  { id: 'crumb', name: 'Bread Crumb', price: 0, icon: '🍞', blurb: 'surface feeders rise' },
  { id: 'grub', name: 'White Grub', price: 25, icon: '🐛', blurb: 'perch cannot resist' },
  { id: 'corn', name: 'Sweetcorn', price: 40, icon: '🌽', blurb: 'carp gold' },
  { id: 'fly', name: 'Dawn Fly', price: 70, icon: '🪰', blurb: 'tied at first light' },
  { id: 'minnow', name: 'Live Minnow', price: 110, icon: '🐟', blurb: 'predators turn' },
  { id: 'spoon', name: 'Brass Spoon', price: 170, icon: '🥄', blurb: 'flash that reads as fleeing' },
  { id: 'glow', name: 'Glow Lure', price: 260, icon: '✨', blurb: 'night water answers' },
  { id: 'royal', name: 'Royal Spinner', price: 420, icon: '👑', blurb: 'for kings only' },
];

// 7 rods — cast reach, tension ceiling and reel speed all change hands.
export const RODS = [
  { id: 'twig', name: 'Hazel Twig', price: 0, reach: 0.62, tension: 0.8, reel: 0.8, blurb: 'where every ledger begins' },
  { id: 'cane', name: 'Split Cane', price: 90, reach: 0.74, tension: 0.95, reel: 0.95, blurb: 'grandfather approved' },
  { id: 'glass', name: 'Glassfibre', price: 220, reach: 0.84, tension: 1.1, reel: 1.1, blurb: 'forgiving bend' },
  { id: 'carbon', name: 'Carbon Ledger', price: 480, reach: 0.93, tension: 1.3, reel: 1.3, blurb: 'feather that argues' },
  { id: 'tide', name: 'Tidecaller', price: 900, reach: 1.02, tension: 1.55, reel: 1.5, blurb: 'rings when the tide turns' },
  { id: 'dawn', name: 'Dawnbreaker', price: 1600, reach: 1.12, tension: 1.85, reel: 1.75, blurb: 'first light, long cast' },
  { id: 'king', name: 'Ledger King Rod', price: 3000, reach: 1.25, tension: 2.2, reel: 2.05, blurb: 'the last page, gilded' },
];

// 18 contracts pinned to the pier board — the day always has a errand.
export const CONTRACTS = [
  { id: 'c1', text: 'Land 3 Amber Perch', kind: 'species', target: 'perch', n: 3, reward: 40 },
  { id: 'c2', text: 'Catch 5 fish before noon', kind: 'count', n: 5, reward: 50 },
  { id: 'c3', text: 'A fish over 2 kg', kind: 'weight', n: 2, reward: 60 },
  { id: 'c4', text: 'Stamp all 4 tides in one day', kind: 'tides', n: 4, reward: 150 },
  { id: 'c5', text: 'Land a Reed Pike', kind: 'species', target: 'pike', n: 1, reward: 70 },
  { id: 'c6', text: 'Sell 200 coins of fish in a day', kind: 'earn', n: 200, reward: 90 },
  { id: 'c7', text: 'Catch at 3 different spots', kind: 'spots', n: 3, reward: 80 },
  { id: 'c8', text: 'A Rare or better fish', kind: 'rarity', n: 2, reward: 100 },
  { id: 'c9', text: 'Land an Ember Trout at dawn', kind: 'species', target: 'trout', n: 1, reward: 90 },
  { id: 'c10', text: '10 fish in one day', kind: 'count', n: 10, reward: 140 },
  { id: 'c11', text: 'A fish over 8 kg', kind: 'weight', n: 8, reward: 200 },
  { id: 'c12', text: 'Land a Harbour Bass', kind: 'species', target: 'bass', n: 1, reward: 110 },
  { id: 'c13', text: 'Catch 4 species in one day', kind: 'speciesCount', n: 4, reward: 120 },
  { id: 'c14', text: 'An Epic or better fish', kind: 'rarity', n: 3, reward: 260 },
  { id: 'c15', text: 'Land a Night Zander', kind: 'species', target: 'zander', n: 1, reward: 160 },
  { id: 'c16', text: 'Sell 600 coins of fish in a day', kind: 'earn', n: 600, reward: 240 },
  { id: 'c17', text: 'A Legendary fish', kind: 'rarity', n: 4, reward: 600 },
  { id: 'c18', text: 'The Ledger King itself', kind: 'species', target: 'ledgerking', n: 1, reward: 1500 },
];

// 16 honours — the margin notes of a fishing life.
export const ACHIEVEMENTS = [
  { id: 'first', name: 'First Stamp', text: 'Land your first fish' },
  { id: 'ten', name: 'Ten in the Ledger', text: 'Land 10 fish in all' },
  { id: 'fifty', name: 'Fifty Stamps', text: 'Land 50 fish in all' },
  { id: 'hundred', name: 'Centurion of the Pier', text: 'Land 100 fish in all' },
  { id: 'tides4', name: 'Four Tides, One Day', text: 'Stamp every tide in a single day' },
  { id: 'dawn', name: 'Dawn Patrol', text: 'Catch a fish at dawn' },
  { id: 'night', name: 'Night Ledger', text: 'Catch a fish at night' },
  { id: 'heavy5', name: 'Five Kilos of Argument', text: 'Land a fish over 5 kg' },
  { id: 'heavy15', name: 'The Pier Groans', text: 'Land a fish over 15 kg' },
  { id: 'rare', name: 'Rare Ink', text: 'Land a Rare fish' },
  { id: 'epic', name: 'Epic Ink', text: 'Land an Epic fish' },
  { id: 'legend', name: 'Legendary Ink', text: 'Land a Legendary fish' },
  { id: 'spots8', name: 'Every Water Known', text: 'Catch a fish at all 8 spots' },
  { id: 'species12', name: 'Half the Bestiary', text: 'Log 12 different species' },
  { id: 'species24', name: 'The Complete Bestiary', text: 'Log all 24 species' },
  { id: 'rich', name: 'A Day Worth Writing', text: 'Earn 1,000 coins in one day' },
];

export const MODES = [
  { id: 'ledger', name: 'The Seven-Day Ledger', text: '7 days, contracts on the board, the tide turning. Finish the week rich in stamps.' },
  { id: 'free', name: 'Free Cast', text: 'No clock pressure. Wander the 8 spots and fill the bestiary at your pace.' },
  { id: 'tourney', name: 'Three-Minute Tournament', text: '180 seconds, heaviest total wins the pier. Every second is a cast.' },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);
export const spotById = (id) => SPOTS.find((s) => s.id === id);
export const baitById = (id) => BAITS.find((b) => b.id === id);
export const rodById = (id) => RODS.find((r) => r.id === id);
export const daypartAt = (hour) => [...DAYPARTS].reverse().find((d) => hour >= d.from) || DAYPARTS[5];
