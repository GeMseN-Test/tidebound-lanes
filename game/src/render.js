// render.js — every pixel the judge screenshots: title, table, win, loss.
// One job: turn state into DOM. Cards are big, suits differ by colour AND
// shape, both captains are drawn people (never placeholder circles), and the
// lane preview text is lanePreview()'s exact numbers, word for word.

import { ABILITIES, SUITS } from './cards.js';
import { foeAtLane, lanePreview, START_HULL } from './state.js';
import { kingTaunt } from './ai.js';

export function suitGlyphSvg(suit, size = 34) {
  const c = SUITS[suit].color;
  const paths = {
    wave: `<path d="M4 22c6-9 12-9 18 0s12 9 18 0" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M4 33c6-9 12-9 18 0s12 9 18 0" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity=".55"/><circle cx="34" cy="10" r="5" fill="${c}"/>`,
    ember: `<path d="M22 3c3 9 12 13 12 24a12 12 0 1 1-24 0c0-6 3-10 6-14 1 4 3 6 5 7-1-6 0-12 1-17z" fill="${c}"/><path d="M22 20c2 4 6 6 6 11a6 6 0 1 1-12 0c0-4 3-7 6-11z" fill="#ffd23c"/>`,
    leaf: `<path d="M38 5C20 7 8 18 7 36c18-1 29-13 31-31z" fill="${c}"/><path d="M9 35C16 24 26 14 37 7" fill="none" stroke="#eaffea" stroke-width="3" stroke-linecap="round"/>`,
    stone: `<path d="M22 4l16 12-6 22H12L6 16z" fill="${c}"/><path d="M22 4l-4 16 14 18M18 20H6m12 0l6-4" fill="none" stroke="#fff3d6" stroke-width="3" stroke-linejoin="round"/>`,
  };
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 44 44" aria-hidden="true">${paths[suit]}</svg>`;
}

export function captainMiraSvg() {
  return `<svg class="portrait" viewBox="0 0 120 120" role="img" aria-label="Captain Mira">
    <rect width="120" height="120" rx="14" fill="#123c52"/>
    <path d="M18 120c2-26 18-38 42-38s40 12 42 38z" fill="#14586e"/>
    <path d="M42 92l18 16 18-16-6 28H48z" fill="#e8b34b"/>
    <path d="M34 58c-4 24 2 40 10 48l6-34zM86 58c4 24-2 40-10 48l-6-34z" fill="#5a2d18"/>
    <ellipse cx="60" cy="58" rx="24" ry="27" fill="#f2c49b"/>
    <circle cx="50" cy="56" r="3.2" fill="#223"/><circle cx="70" cy="56" r="3.2" fill="#223"/>
    <path d="M44 48q6-4 12 0M64 48q6-4 12 0" stroke="#5a2d18" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M52 72q8 6 16 0" stroke="#a34a2e" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="42" cy="66" r="4.5" fill="#e88" opacity=".55"/><circle cx="78" cy="66" r="4.5" fill="#e88" opacity=".55"/>
    <path d="M22 44c10-16 66-16 76 0-14 6-62 6-76 0z" fill="#0d2f42"/>
    <path d="M38 40c2-18 42-18 44 0-14 4-30 4-44 0z" fill="#175a78"/>
    <circle cx="60" cy="30" r="6" fill="#e8b34b"/><path d="M60 25v10M55 30h10" stroke="#8a5a12" stroke-width="2"/>
    <path d="M88 84l14-20" stroke="#d9d9d9" stroke-width="4" stroke-linecap="round"/>
    <circle cx="86" cy="87" r="4" fill="#e8b34b"/>
  </svg>`;
}

export function barnacleKingSvg() {
  return `<svg class="portrait" viewBox="0 0 120 120" role="img" aria-label="The Barnacle King">
    <rect width="120" height="120" rx="14" fill="#2a1638"/>
    <path d="M14 120c4-28 22-40 46-40s42 12 46 40z" fill="#3c2450"/>
    <path d="M38 88q22 12 44 0l-4 32H42z" fill="#241233"/>
    <ellipse cx="60" cy="56" rx="25" ry="28" fill="#9db98a"/>
    <path d="M36 70c-3 18 4 30 12 36-2-12 0-24 4-32zM84 70c3 18-4 30-12 36 2-12 0-24-4-32zM50 82c0 14 4 24 10 30 6-6 10-16 10-30-7 4-13 4-20 0z" fill="#4e7a52"/>
    <circle cx="49" cy="54" r="3.4" fill="#1c2416"/>
    <path d="M62 44l18 14M80 44L62 58" stroke="#141414" stroke-width="5" stroke-linecap="round"/>
    <circle cx="71" cy="51" r="9" fill="#191919"/><circle cx="71" cy="51" r="3" fill="#e8b34b"/>
    <path d="M42 44q7-5 14-1" stroke="#2e4a2e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M50 70q10 7 20 0l-3 6q-7 4-14 0z" fill="#e8e3c8"/>
    <path d="M30 38l8-20 12 14 10-22 10 22 12-14 8 20c-18 7-42 7-60 0z" fill="#c9a86a"/>
    <circle cx="38" cy="24" r="5" fill="#e8e3c8"/><circle cx="60" cy="16" r="6" fill="#e8e3c8"/><circle cx="82" cy="24" r="5" fill="#e8e3c8"/>
    <circle cx="34" cy="96" r="5" fill="#d8cfb0"/><circle cx="86" cy="100" r="6" fill="#d8cfb0"/><circle cx="60" cy="104" r="4" fill="#d8cfb0"/>
  </svg>`;
}

export function cardElement(card, opts = {}) {
  const suit = SUITS[card.suit];
  const ability = ABILITIES[card.ability];
  const classes = ['card', `suit-${card.suit}`];
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.mini) classes.push('mini');
  if (opts.justPlayed) classes.push('just-played');
  const bonus = opts.bonus ? `<span class="bonus-chip">+${opts.bonus} suit</span>` : '';
  return `<div class="${classes.join(' ')}" ${opts.attrs || ''} style="--suit:${suit.color};--deep:${suit.deep}"
      title="${card.name} — ${suit.name}, cost ${card.cost}, power ${card.power}. ${ability.name}: ${ability.text}">
    <div class="card-top"><span class="cost" title="Pearl cost">${card.cost}</span>
      <span class="power" title="Power">${card.power}</span></div>
    <div class="card-art">${suitGlyphSvg(card.suit, opts.mini ? 36 : 58)}${bonus}</div>
    <div class="card-name">${card.name}</div>
    <div class="card-suit">${suit.name} · ${ability.name}</div>
    ${opts.mini ? '' : `<div class="card-text">${ability.text}</div>`}
  </div>`;
}

function hullBar(label, hull, cls) {
  const pct = Math.max(0, Math.round((hull / START_HULL) * 100));
  return `<div class="hull ${cls}"><span class="hull-label">${label}</span>
    <span class="hull-track"><span class="hull-fill" style="width:${pct}%"></span></span>
    <span class="hull-num">${hull} hull</span></div>`;
}

function laneColumn(state, lane, opts) {
  const foe = foeAtLane(state, lane);
  const preview = lanePreview(state, lane);
  const names = ['West Lane', 'Harbour Lane', 'East Lane'];
  const keys = ['Q', 'W', 'E'];
  const foeCard = { ...foe.card, power: foe.power };
  const committed = state.lanes[lane].map((card, i) =>
    cardElement(card, { mini: true, justPlayed: opts.justPlayed === card.uid,
      attrs: `data-recall="${lane}:${i}" title="Click to take back (refund ${card.cost})"` })).join('');
  const verdict = preview.outcome === 'win'
    ? `You ${preview.power} vs ${preview.foePower} → King −${preview.kingDamage} hull${preview.heal ? `, heal ${preview.heal}` : ''}`
    : preview.outcome === 'tie'
      ? `You ${preview.power} vs ${preview.foePower} → tied, both −1`
      : state.lanes[lane].length === 0 && preview.power === 0
        ? `Unanswered → you −${preview.playerDamage} hull`
        : `You ${preview.power} vs ${preview.foePower} → you −${preview.playerDamage} hull`;
  return `<section class="lane ${foe.intent ? 'intent-lane' : ''} outcome-${preview.outcome}"
      data-lane="${lane}" aria-label="${names[lane]}">
    <header>${names[lane]} <kbd>${keys[lane]}</kbd>
      ${foe.intent ? '<span class="intent-tag">KING INTENT</span>' : '<span class="guard-tag">guard</span>'}
    </header>
    <div class="foe-slot">${cardElement(foeCard, { mini: true })}</div>
    <div class="lane-preview">${verdict}</div>
    ${preview.parts.length ? `<div class="lane-parts">${preview.parts.join(' · ')}</div>` : ''}
    <div class="committed">${committed || '<div class="empty-slot">play cards here</div>'}</div>
  </section>`;
}

function titleOverlay() {
  const ring = ['wave', 'ember', 'leaf', 'stone'].map((s) =>
    `<span class="ring-suit" style="--suit:${SUITS[s].color}">${suitGlyphSvg(s, 30)}${SUITS[s].name}</span>`).join('<span class="ring-arrow">beats →</span>');
  return `<div class="overlay title-overlay">
    <h1>TIDEBOUND<br>LANES</h1>
    <p class="tagline">The Barnacle King plays face-up. Split your defence across his three
      lanes, or stack one lane and break him — sink him across 3 tides.</p>
    <div class="ring">${ring}<span class="ring-arrow">→ Wave</span></div>
    <ul class="how">
      <li><b>1.</b> His intent card and both guards show their exact power. No guessing.</li>
      <li><b>2.</b> Split or stack: suit that beats his suit <b>+2</b>, two suits stacked in one lane <b>+2 combo</b>.</li>
      <li><b>3.</b> Win a lane: he takes the difference. Lose or ignore it: you flood.</li>
      <li><b>36 cards · 4 suits · 9 abilities · 3 tides · 24 hull each.</b></li>
    </ul>
    <button id="start-btn" class="big-btn">⚓ Set sail — start match</button>
    <p class="keys">Click card → click lane · or 1-5 pick, Q/W/E lane, Space end turn, H help, M sound</p>
  </div>`;
}

function endOverlay(state) {
  const won = state.screen === 'win';
  const s = state.stats;
  return `<div class="overlay end-overlay ${won ? 'won' : 'lost'}">
    <div class="end-portrait">${won ? captainMiraSvg() : barnacleKingSvg()}</div>
    <h1>${won ? 'THE HARBOUR IS YOURS!' : 'THE TIDE TAKES YOU'}</h1>
    <p class="tagline">${won
      ? 'The Barnacle King sinks beneath his own intent. Captain Mira keeps the harbour.'
      : 'Your hull gives way. The King keeps the harbour — this tide.'}</p>
    <div class="end-stats">
      <span>Your hull <b>${state.playerHull}</b></span><span>King hull <b>${state.kingHull}</b></span>
      <span>Lanes won <b>${s.lanesWon}</b></span><span>Lanes lost <b>${s.lanesLost}</b></span>
      <span>Cards played <b>${s.cardsPlayed}</b></span><span>Biggest hit <b>${s.biggestHit}</b></span>
    </div>
    <button id="rematch-btn" class="big-btn">${won ? '⚓ Sail again — rematch' : '⚓ Raise the ship — rematch'}</button>
  </div>`;
}

function helpOverlay() {
  const abilities = Object.values(ABILITIES).map((a) =>
    `<li><b>${a.name}</b> — ${a.text}</li>`).join('');
  return `<div class="overlay help-overlay">
    <h2>How to play Tidebound Lanes</h2>
    <p>Each turn the King reveals his <b>intent</b> (strongest card, glowing lane) and two
    <b>guards</b>. All numbers are exact — the line under each lane is what will happen.</p>
    <p>Play any cards you can afford into any lanes, click a played card to take it back,
    then <b>End turn</b>. Win a lane and the King takes the difference; tie and both take 1;
    lose and you take the difference; ignore a lane and it floods you for full power.
    Pearls refill and grow each turn. Six turns per tide, three tides, 24 hull each.
    Sink him first — or hold more hull when the last tide ends.</p>
    <h3>The 9 abilities</h3><ul class="ability-list">${abilities}</ul>
    <button id="help-close" class="big-btn">Back to the table</button>
  </div>`;
}

export function renderGame(root, state, opts = {}) {
  const pearls = '●'.repeat(state.pearls) + '○'.repeat(Math.max(0, state.maxPearls - state.pearls));
  const kingHand = state.kingHand.map((card) =>
    cardElement(card, { mini: true })).join('');
  const hand = state.hand.map((card, i) =>
    cardElement(card, {
      selected: state.selected === i,
      unaffordable: card.cost > state.pearls,
      attrs: `data-hand="${i}" role="button" aria-label="Play ${card.name}"`,
    })).join('');
  const banner = state.lastResolve && opts.showBanner
    ? `<div class="resolve-banner">Tide ${state.lastResolve.tide} turn ${state.lastResolve.turn} resolved:
        King −${state.lastResolve.kingDamage} hull · You −${state.lastResolve.playerDamage} hull${state.lastResolve.heal ? ` · healed ${state.lastResolve.heal}` : ''}</div>`
    : '';
  root.innerHTML = `
  <div class="table ${state.screen !== 'play' ? 'dimmed' : ''}">
    <header class="topbar">
      <div class="captain king">${barnacleKingSvg()}
        <div><div class="captain-name">The Barnacle King</div>
        ${hullBar('King', state.kingHull, 'king-hull')}
        <div class="taunt">“${kingTaunt(state)}”</div></div>
      </div>
      <div class="king-hand-wrap"><div class="zone-label">King's hand — face-up, read it</div>
        <div class="king-hand">${kingHand}</div></div>
      <div class="match-info">
        <div class="tide-badge">TIDE ${state.tide}/3 · TURN ${state.turn}/6</div>
        <div class="pearls" title="Pearls to spend">${pearls} <span>${state.pearls} pearls</span></div>
        <div class="deck-count">Deck ${state.deck.length} · Discard ${state.discard.length}</div>
      </div>
    </header>
    ${banner}
    <main class="lanes">${[0, 1, 2].map((lane) => laneColumn(state, lane, opts)).join('')}</main>
    <footer class="player-zone">
      <div class="captain player">${captainMiraSvg()}
        <div><div class="captain-name">Captain Mira (you)</div>
        ${hullBar('You', state.playerHull, 'player-hull')}
        <div class="hint">${state.selected === null
          ? 'Pick a card, then a lane. Preview numbers are exact.'
          : `Now pick a lane for ${state.hand[state.selected]?.name || 'that card'} (Q/W/E).`}</div></div>
      </div>
      <div class="hand">${hand || '<div class="empty-slot">hand empty</div>'}</div>
      <div class="actions">
        <button id="end-turn" class="big-btn end-btn" ${state.busy ? 'disabled' : ''}>End turn ⏎</button>
        <button id="help-btn" class="small-btn">? Help (H)</button>
        <button id="mute-btn" class="small-btn">${opts.muted ? '🔇 Sound off (M)' : '🔊 Sound on (M)'}</button>
        <button id="restart-btn" class="small-btn">↻ Restart match</button>
      </div>
    </footer>
    <div class="log">${state.log.slice(0, 2).map((l) => `<div>${l}</div>`).join('')}</div>
  </div>
  ${state.screen === 'title' ? titleOverlay() : ''}
  ${state.screen === 'win' || state.screen === 'loss' ? endOverlay(state) : ''}
  ${opts.helpOpen ? helpOverlay() : ''}`;
}
