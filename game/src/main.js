// main.js — boot, actions, and the deterministic screenshot presets.
// One job: wire state + render + input + audio into a playable match.
// ?shot=cover|title|win|loss renders a real preset state of this same code
// for screenshots/ — never a mock-up, never an edited image.

import { CARD_CATALOG } from './cards.js';
import { createMatch, playCardToLane, recallCard, resolveTurn } from './state.js';
import { renderGame } from './render.js';
import { bindKeyboard, bindPointer } from './input.js';
import { isMuted, sounds, toggleMute } from './audio.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
let state = createMatch(Number(params.get('seed')) || 20261218);
let helpOpen = false;
let justPlayed = null;
let showBanner = false;

function draw() {
  renderGame(root, state, { helpOpen, justPlayed, showBanner, muted: isMuted() });
}

function cardByName(name) {
  const found = CARD_CATALOG.find((c) => c.name === name);
  return { ...found, uid: `shot-${found.id}` };
}

// Preset states for screenshots: the cover is a live mid-match decision —
// intent glowing, two lanes answered, exact previews, both hulls visible.
function applyShotPreset(kind) {
  state = createMatch(20261218);
  if (kind === 'title') { state.screen = 'title'; return; }
  state.screen = 'play';
  state.tide = 2; state.turn = 4;
  state.playerHull = 17; state.kingHull = 13;
  state.maxPearls = 6; state.pearls = 2;
  state.hand = ['Foam Dancer', 'Boiler Crab', 'Mangrove Guard', 'Pearl Diver', 'Gravel Monk'].map(cardByName);
  state.kingHand = ['Beacon Wyrm', 'Root Network', 'Cliff Singer', 'Storm Herald', 'Furnace Nun'].map(cardByName);
  state.intent = {
    card: cardByName('Beacon Wyrm'), lane: 1, power: 9, suit: 'ember',
    guards: [
      { card: cardByName('Kelp Sprite'), power: 3, suit: 'leaf' },
      null,
      { card: cardByName('Cliff Singer'), power: 5, suit: 'stone' },
    ],
  };
  state.lanes = [
    [cardByName('Thorn Admiral')],
    [cardByName('Undertow'), cardByName('Vine Duelist')],
    [],
  ];
  state.log = ['Tide 2 turn 3: King -5 hull, you -2, healed 2.'];
  if (kind === 'win' || kind === 'loss') {
    state.screen = kind;
    state.kingHull = kind === 'win' ? 0 : 9;
    state.playerHull = kind === 'win' ? 11 : 0;
    state.stats = { lanesWon: 14, lanesLost: 9, cardsPlayed: 31, biggestHit: 9 };
  }
}

const actions = {
  start() {
    state.screen = 'play';
    sounds.turn();
    draw();
  },
  rematch() {
    const seed = Math.floor(Math.random() * 1e9);
    state = createMatch(seed);
    state.screen = 'play';
    helpOpen = false; showBanner = false; justPlayed = null;
    sounds.turn();
    draw();
  },
  pickCard(index) {
    if (state.screen !== 'play' || state.busy) return;
    if (!state.hand[index]) return;
    state.selected = state.selected === index ? null : index;
    sounds.pick();
    draw();
  },
  deselect() { state.selected = null; draw(); },
  playToLane(lane) {
    if (state.screen !== 'play' || state.busy) return;
    if (state.selected === null) {
      // No card picked: pick the first affordable card as a courtesy, so a
      // lane click alone never feels dead.
      const i = state.hand.findIndex((c) => c.cost <= state.pearls);
      if (i >= 0) { state.selected = i; sounds.pick(); draw(); }
      return;
    }
    const result = playCardToLane(state, state.selected, lane);
    if (!result.ok) { sounds.denied(); return; }
    justPlayed = result.events[0].card.uid;
    showBanner = false;
    sounds.play();
    draw();
    setTimeout(() => { justPlayed = null; }, 450);
  },
  recall(lane, index) {
    if (recallCard(state, lane, index)) { sounds.recall(); draw(); }
  },
  endTurn() {
    if (state.screen !== 'play' || state.busy) return;
    state.busy = true;
    const before = { king: state.kingHull, player: state.playerHull };
    const result = resolveTurn(state);
    state.busy = false;
    showBanner = true;
    if (result.kingDamage >= result.playerDamage && result.kingDamage > 0) sounds.hit();
    else if (result.playerDamage > 0) sounds.splash();
    if (result.heal > 0) sounds.heal();
    if (state.screen === 'win') sounds.win();
    if (state.screen === 'loss') sounds.loss();
    if (before.king === state.kingHull && before.player === state.playerHull) sounds.turn();
    draw();
  },
  primary() {
    if (helpOpen) { helpOpen = false; draw(); return; }
    if (state.screen === 'title') actions.start();
    else if (state.screen === 'win' || state.screen === 'loss') actions.rematch();
    else actions.endTurn();
  },
  toggleHelp(force) {
    helpOpen = force === undefined ? !helpOpen : force;
    draw();
  },
  toggleMute() { toggleMute(); draw(); },
};

bindPointer(root, actions);
bindKeyboard(actions);

const shot = params.get('shot');
if (shot) applyShotPreset(shot);
draw();
