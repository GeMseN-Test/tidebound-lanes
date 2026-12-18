// ai.js — the Barnacle King's readable intent.
// One job: pick what the King threatens, face-up, so the player can counter it.
// He never hides: his whole hand shows, his intent lane glows, and his two
// guard lanes carry honest numbers the preview maths uses unchanged.

import { CARD_CATALOG } from './cards.js';

export function kingHandForTide(tide, rng) {
  const pool = CARD_CATALOG.filter((c) => c.power >= 2 + tide && c.power <= 5 + tide * 2);
  const hand = [];
  const used = new Set();
  while (hand.length < 5) {
    const pick = pool[Math.floor(rng() * pool.length)];
    if (used.has(pick.id)) continue;
    used.add(pick.id);
    hand.push({ ...pick, uid: `king-${pick.id}-${hand.length}` });
  }
  return hand;
}

// The King commits his strongest card to one lane (the intent) and posts
// smaller guards on the other two. Later tides hit harder. The player sees
// all three numbers before spending a single pearl: defend the intent lane,
// or raid a weak guard and eat the flood — that choice is the game.
export function chooseKingIntent(state) {
  const sorted = [...state.kingHand].sort((a, b) => b.power - a.power);
  const intentCard = sorted[0];
  const intentLane = Math.floor(state.rng() * 3);
  const guards = [null, null, null];
  let g = 1;
  for (let lane = 0; lane < 3; lane++) {
    if (lane === intentLane) continue;
    const guardCard = sorted[g] || sorted[sorted.length - 1];
    guards[lane] = {
      card: guardCard,
      power: Math.max(3, guardCard.power - 1) + (state.tide - 1),
      suit: guardCard.suit,
    };
    g++;
  }
  return {
    card: intentCard,
    lane: intentLane,
    power: intentCard.power + (state.tide - 1),
    suit: intentCard.suit,
    guards,
  };
}

export function kingTaunt(state) {
  if (state.kingHull <= 6) return 'My barnacles... are loosening.';
  if (state.playerHull <= 6) return 'The harbour is nearly mine, Captain.';
  if (state.tide === 3) return 'Last tide. I will not hold back.';
  if (state.turn === 1) return 'Read my hand, Captain. Then drown politely.';
  return 'The tide answers to me.';
}
