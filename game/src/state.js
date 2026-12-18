// state.js — match state and the one honest maths function.
// lanePreview() computes exactly what resolveTurn() will apply: the number
// under a lane is never a guess, a range, or a lie. Same function, both jobs.

import { buildDeck, mulberry32, suitBonus } from './cards.js';
import { chooseKingIntent, kingHandForTide } from './ai.js';

export const START_HULL = 24;
export const HAND_SIZE = 5;
export const MAX_TIDES = 3;

export function createMatch(seed = 20261218) {
  const rng = mulberry32(seed);
  const state = {
    rng, seed,
    screen: 'title', // title | play | win | loss
    tide: 1, turn: 1,
    playerHull: START_HULL, kingHull: START_HULL,
    pearls: 3, maxPearls: 3,
    deck: buildDeck(rng), discard: [], hand: [],
    kingHand: [], intent: null,
    lanes: [[], [], []],          // player cards committed this turn
    anchorBonus: [0, 0, 0],       // carried +2s from Anchor cards
    selected: null,               // hand index picked up, or null
    log: [], lastResolve: null, busy: false,
    stats: { lanesWon: 0, lanesLost: 0, cardsPlayed: 0, biggestHit: 0 },
  };
  startTide(state);
  return state;
}

export function startTide(state) {
  state.deck = buildDeck(state.rng);
  state.discard = [];
  state.hand = [];
  state.turn = 1;
  state.kingHand = kingHandForTide(state.tide, state.rng);
  drawToFull(state);
  beginTurn(state);
}

export function drawToFull(state) {
  while (state.hand.length < HAND_SIZE) {
    if (state.deck.length === 0) {
      if (state.discard.length === 0) break;
      state.deck = state.discard.splice(0);
      for (let i = state.deck.length - 1; i > 0; i--) {
        const j = Math.floor(state.rng() * (i + 1));
        [state.deck[i], state.deck[j]] = [state.deck[j], state.deck[i]];
      }
    }
    state.hand.push(state.deck.pop());
  }
}

export function beginTurn(state) {
  state.maxPearls = Math.min(2 + state.turn + (state.tide - 1), 8);
  state.pearls = state.maxPearls;
  state.lanes = [[], [], []];
  state.selected = null;
  // lastResolve survives into the new turn so the banner can show what just
  // happened; main.js clears it once the player acts again.
  state.intent = chooseKingIntent(state);
  drawToFull(state);
}

export function foeAtLane(state, lane) {
  if (lane === state.intent.lane) {
    return { power: state.intent.power, suit: state.intent.suit, card: state.intent.card, intent: true };
  }
  const guard = state.intent.guards[lane];
  return { power: guard.power, suit: guard.suit, card: guard.card, intent: false };
}

// THE maths. Preview and resolution both read this object, so they cannot
// disagree. Pierce checks "behind" against the lane total without itself.
export function lanePreview(state, lane) {
  const foe = foeAtLane(state, lane);
  const mine = state.lanes[lane];
  let power = state.anchorBonus[lane];
  const parts = [];
  if (state.anchorBonus[lane]) parts.push(`Anchor +${state.anchorBonus[lane]}`);
  for (const card of mine) {
    let p = card.power;
    const bonus = suitBonus(card.suit, foe.suit) * (card.ability === 'echo' ? 2 : 1);
    if (bonus) { p += bonus; parts.push(`${card.name} suit +${bonus}`); }
    power += p;
  }
  // Split or stack: stacking two different suits in one lane is a crew
  // working together, +2. Splitting covers more lanes; stacking breaks one.
  if (mine.length >= 2 && new Set(mine.map((c) => c.suit)).size >= 2) {
    power += 2; parts.push('Stack combo +2');
  }
  for (const card of mine) {
    if (card.ability === 'pierce' && power < foe.power) {
      power += 3; parts.push(`${card.name} Pierce +3`);
    }
  }
  for (let other = 0; other < 3; other++) {
    if (Math.abs(other - lane) !== 1) continue;
    for (const card of state.lanes[other]) {
      if (card.ability === 'splash') { power += 2; parts.push(`${card.name} Splash +2`); }
    }
  }
  const diff = power - foe.power;
  let outcome = 'tie', kingDamage = 0, playerDamage = 0, heal = 0;
  if (diff > 0) {
    outcome = 'win';
    kingDamage = diff + mine.filter((c) => c.ability === 'venom').length * 2;
    heal = mine.filter((c) => c.ability === 'drain').length * 2;
  } else if (diff < 0) {
    outcome = 'lose';
    const block = mine.filter((c) => c.ability === 'shield').length * 3;
    playerDamage = Math.max(0, -diff - block);
  } else if (mine.length > 0) {
    kingDamage = 1; playerDamage = 1; // tied lane: both take splash
  } else {
    outcome = 'lose'; playerDamage = foe.power; // unanswered lane floods
  }
  return { lane, power, foePower: foe.power, foeSuit: foe.suit, diff, outcome, kingDamage, playerDamage, heal, parts };
}

export function playCardToLane(state, handIndex, lane) {
  const card = state.hand[handIndex];
  if (!card || state.busy || state.screen !== 'play') return { ok: false, why: 'not playing' };
  if (card.cost > state.pearls) return { ok: false, why: 'not enough pearls' };
  state.pearls -= card.cost;
  state.hand.splice(handIndex, 1);
  state.lanes[lane].push(card);
  state.selected = null;
  state.stats.cardsPlayed++;
  const events = [{ type: 'play', card, lane }];
  if (card.ability === 'surge') { drawOne(state); events.push({ type: 'surge', card }); }
  if (card.ability === 'pearl') { state.pearls += 2; events.push({ type: 'pearl', card }); }
  return { ok: true, events };
}

export function recallCard(state, lane, index) {
  if (state.busy || state.screen !== 'play') return false;
  const card = state.lanes[lane][index];
  if (!card) return false;
  state.lanes[lane].splice(index, 1);
  state.pearls += card.cost;
  state.hand.push(card);
  return true;
}

function drawOne(state) {
  if (state.deck.length === 0 && state.discard.length) {
    state.deck = state.discard.splice(0);
  }
  if (state.deck.length) state.hand.push(state.deck.pop());
}

export function resolveTurn(state) {
  const previews = [0, 1, 2].map((lane) => lanePreview(state, lane));
  const nextAnchor = [0, 0, 0];
  let kingDamage = 0, playerDamage = 0, heal = 0;
  for (const p of previews) {
    kingDamage += p.kingDamage;
    playerDamage += p.playerDamage;
    heal += p.heal;
    if (p.outcome === 'win') state.stats.lanesWon++;
    if (p.outcome === 'lose') state.stats.lanesLost++;
    for (const card of state.lanes[p.lane]) {
      if (card.ability === 'anchor') nextAnchor[p.lane] += 2;
      state.discard.push(card);
    }
  }
  state.kingHull = Math.max(0, state.kingHull - kingDamage);
  state.playerHull = Math.min(START_HULL, Math.max(0, state.playerHull - playerDamage + heal));
  state.stats.biggestHit = Math.max(state.stats.biggestHit, kingDamage);
  state.anchorBonus = nextAnchor;
  state.lastResolve = { previews, kingDamage, playerDamage, heal, turn: state.turn, tide: state.tide };
  state.log.unshift(
    `Tide ${state.tide} turn ${state.turn}: King -${kingDamage} hull, you -${playerDamage}` +
    (heal ? `, healed ${heal}` : '') + '.');
  if (state.kingHull <= 0) { state.screen = 'win'; return state.lastResolve; }
  if (state.playerHull <= 0) { state.screen = 'loss'; return state.lastResolve; }
  state.turn++;
  if (state.turn > 6) {
    if (state.tide >= MAX_TIDES) {
      state.screen = state.playerHull >= state.kingHull ? 'win' : 'loss';
      return state.lastResolve;
    }
    state.tide++;
    state.log.unshift(`Tide ${state.tide} rises. Fresh deck, harder King.`);
    startTide(state);
    return state.lastResolve;
  }
  state.kingHand = kingHandForTide(state.tide, state.rng);
  beginTurn(state);
  return state.lastResolve;
}
