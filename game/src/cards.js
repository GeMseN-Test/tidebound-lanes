// cards.js — the 36-card catalogue: 4 suits in a beating ring, 9 abilities.
// One job: say what every card is. No game state lives here.

export const SUITS = {
  wave:  { name: 'Wave',  beats: 'ember', color: '#2fb7d8', deep: '#0d5d7a', glyph: 'wave' },
  ember: { name: 'Ember', beats: 'leaf',  color: '#ff7a3c', deep: '#8a2f0d', glyph: 'flame' },
  leaf:  { name: 'Leaf',  beats: 'stone', color: '#58c96b', deep: '#1d5c2a', glyph: 'leaf' },
  stone: { name: 'Stone', beats: 'wave',  color: '#c9a86a', deep: '#6b5226', glyph: 'stone' },
};

export const ABILITIES = {
  surge:  { name: 'Surge',  text: 'Draw 1 card when played.' },
  drain:  { name: 'Drain',  text: 'Heal 2 hull if this lane wins.' },
  shield: { name: 'Shield', text: 'Block 3 damage if this lane loses.' },
  pierce: { name: 'Pierce', text: '+3 power while this lane is behind.' },
  echo:   { name: 'Echo',   text: 'Suit bonus counts twice (+4).' },
  anchor: { name: 'Anchor', text: 'This lane keeps +2 power next turn.' },
  splash: { name: 'Splash', text: '+2 power to each neighbouring lane.' },
  pearl:  { name: 'Pearl',  text: 'Gain 2 pearls when played.' },
  venom:  { name: 'Venom',  text: 'King takes +2 if this lane wins.' },
};

// name, suit, cost (pearls), power, ability — 9 per suit, 36 in all,
// cost tracks power so a fat card is always a real pearl decision.
const ROWS = [
  ['Tide Pup', 'wave', 1, 2, 'surge'], ['Brine Spear', 'wave', 1, 3, 'pierce'],
  ['Foam Dancer', 'wave', 2, 4, 'echo'], ['Reef Medic', 'wave', 2, 4, 'drain'],
  ['Harbour Bell', 'wave', 2, 5, 'shield'], ['Undertow', 'wave', 3, 6, 'splash'],
  ['Pearl Diver', 'wave', 3, 6, 'pearl'], ['Storm Herald', 'wave', 4, 8, 'anchor'],
  ['Old Mother Kraken', 'wave', 5, 10, 'venom'],
  ['Cinder Imp', 'ember', 1, 2, 'pearl'], ['Spark Fisher', 'ember', 1, 3, 'surge'],
  ['Lantern Eel', 'ember', 2, 4, 'echo'], ['Ash Cartographer', 'ember', 2, 4, 'pierce'],
  ['Boiler Crab', 'ember', 2, 5, 'shield'], ['Magma Postman', 'ember', 3, 6, 'splash'],
  ['Furnace Nun', 'ember', 3, 6, 'drain'], ['Beacon Wyrm', 'ember', 4, 8, 'venom'],
  ['The Last Lighthouse', 'ember', 5, 10, 'anchor'],
  ['Kelp Sprite', 'leaf', 1, 2, 'drain'], ['Moss Courier', 'leaf', 1, 3, 'pearl'],
  ['Vine Duelist', 'leaf', 2, 4, 'pierce'], ['Pollen Choir', 'leaf', 2, 4, 'echo'],
  ['Mangrove Guard', 'leaf', 2, 5, 'shield'], ['Root Network', 'leaf', 3, 6, 'anchor'],
  ['Seed Vault', 'leaf', 3, 6, 'surge'], ['Thorn Admiral', 'leaf', 4, 8, 'splash'],
  ['The Drowned Orchard', 'leaf', 5, 10, 'venom'],
  ['Pebble Page', 'stone', 1, 2, 'shield'], ['Gravel Monk', 'stone', 1, 3, 'anchor'],
  ['Cliff Singer', 'stone', 2, 4, 'echo'], ['Quarry Rat', 'stone', 2, 4, 'pearl'],
  ['Breakwater Ox', 'stone', 2, 5, 'drain'], ['Fossil Cannon', 'stone', 3, 6, 'pierce'],
  ['Tidewall Twins', 'stone', 3, 6, 'splash'], ['Basalt Judge', 'stone', 4, 8, 'shield'],
  ['The Sleeping Harbour', 'stone', 5, 10, 'surge'],
];

export const CARD_CATALOG = ROWS.map(([name, suit, cost, power, ability], i) => ({
  id: `c${i}`, name, suit, cost, power, ability,
}));

export function suitBonus(cardSuit, foeSuit) {
  return SUITS[cardSuit].beats === foeSuit ? 2 : 0;
}

export function buildDeck(rng) {
  const deck = CARD_CATALOG.map((c) => ({ ...c, uid: `${c.id}-${Math.floor(rng() * 1e9)}` }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
