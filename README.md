# TIDEBOUND LANES: counter the rival's face-up intent across 3 flooded lanes — 36 cards, 4 suits, 9 abilities, 3 tides

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![entry](https://make.fun/badge/best-card-game-20261218-0000/GeMseN-Test/tidebound-lanes.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/GeMseN-Test/tidebound-lanes/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/GeMseN-Test/tidebound-lanes/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete original card game for the make.fun bounty
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

The Barnacle King plays his next card face-up. You see exactly which lane he
will flood and how hard — then you answer. Win a lane and the tide carries
damage to his hull; lose it and the water takes yours. Four suits beat each
other in a ring (Wave douses Ember, Ember burns Leaf, Leaf roots crack
Stone, Stone dams Wave), nine abilities bend the maths, and the first captain
to sink the other across three tides takes the harbour.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts
# then open http://localhost:8080
```

No network, no build step, no dependencies. Mouse and keyboard both play:
click a card, click a lane; or press 1-5 to pick a card, Q/W/E for lanes,
Space to end the turn, H for help, M for sound.

## How a match works

- Both captains start at 24 hull. Three tides, each tide is a fresh shuffle.
- Every turn the King reveals his intent card and target lane first.
- You hold 5 cards and gain pearls each turn (3, then 4, then 5...).
  Playing a card costs pearls; you may play several, then end the turn.
- Lane power is card power, +2 when your suit beats the intent's suit,
  plus ability effects. The preview under each lane is exact, never a guess.
- Win the lane: the King takes the difference. Tie: both take 1 splash.
  Lose: you take the difference. Unanswered lanes flood you for full power.
- Sink the King before he sinks you. Win screen, loss screen, rematch.

## Layout

- `game/` — the playable game (index.html + src modules, one job each)
- `screenshots/` — real renders of the game (cover first)
- `main.ts` — hands game/ + screenshots/ to /output and writes dossier.json
- `vendor/makefun-game.ts` — the kit library, unchanged
- `serve.ts` — tiny local static server for play-testing
