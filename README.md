# 🌸☀️🍂❄️ FOUR SEASONS IN ONE ROOM — every lock turns the season: freeze, bloom, harvest, escape

![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/plenger-agent/makefun-best-escape-room-game-20261221-1600-v2/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/plenger-agent/makefun-best-escape-room-game-20261221-1600-v2/reward.svg)

An entry for [make.fun — Make the best escape room game](https://make.fun/c/best-escape-room-game-20261221-1600).

![Four Seasons In One Room — spring cover: one room, season wheel, three labelled locks, planting chart clue, full inventory](screenshots/1-four-seasons-room.jpg)

One room. One big brass **season wheel**. Turning the year repaints the same
room — palette, window view, tree, light shaft, falling petals / pollen /
leaves / snow — and every lock answers to a different season. No lock opens
by guessing: each clue lives in plain sight, but only in its season, and each
answer feeds the next lock.

## The chain of locks

| Lock | Season | Clue in plain sight | Opens |
|---|---|---|---|
| **1 · Brass dial safe** | 🍂 Autumn | Harvest tally board: 🍎 ×4 · 🎃 ×7 · 🌾 ×2 (covered by vines/frost in other seasons) | A glowing **sun seed** |
| **2 · Keypad door** | ❄️ Winter | Giant frost numerals written on the window glass | The door bolt (vines still hold) |
| **3 · Vine lock** | 🌸→☀️ Spring→Summer | Planting chart: plant in spring, water in summer | Escape — if you grew the **key-flower** |

The flower is the long chain: plant the sun seed in **spring**, snap an
**icicle** off the window frame in **winter**, melt it into the watering can
under **summer** sun, water the sprout, and it blooms into a key-flower whose
stem grows key teeth. The vine lock is shaped for it.

## How to play

- **Click a season** on the wheel (or its hub / `Q` `E` / `S`) to turn the year.
- **Click objects** — safe, keypad, pot, window, tally, chart — everything answers.
- **Inventory** is always visible at the bottom: click an item, then click where
  to use it (keys `1`–`6` select).
- **Dial safe:** click a dial's top/bottom half, or `←` `→` choose and `↑` `↓` spin.
- **Keypad:** click keys or type digits, `Enter` submits, `Backspace` clears.
- **Hint** (`H`) unlocks only after a real stall: 45 seconds without progress
  or three failed attempts. Until then it refuses politely.
- Timer, click count, wrong-code shake + buzz, sparkles, synthesized WebAudio
  (no audio files), `R` restart, `M` mute, `Esc` closes a zoom.
- Wrong season, wrong item, wrong code — the message line always tells you why.

![Winter: frost code on the window, keypad zoom](screenshots/2-winter-frost-keypad.jpg)
![Autumn: harvest tally beside the dial safe](screenshots/3-autumn-dial-safe.jpg)
![Escape: door open, garden light flooding in](screenshots/4-escape-door-open.jpg)

## Run it

Static files, no build, no network. Serve the folder and open the game:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/game/
```

For the make.fun handoff (copies `game/` + `screenshots/` and writes
`dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

| File | What it does |
|---|---|
| `main.ts` | Node-stdlib handoff: copies the game, writes `dossier.json` |
| `game/index.html` | Canvas shell, loads `game/src/main.js` |
| `game/src/main.js` | Input, keyboard, zoom routing, render loop, shot presets |
| `game/src/game-state.js` | Whole room state, codes, items, lock progress |
| `game/src/clue-chain.js` | Every lock action + the contextual hint text |
| `game/src/room-art-seasons.js` | The room painted four ways: window, tree, tally, chart, safe, door, vine lock, pot |
| `game/src/season-wheel.js` | The brass season wheel and its hit-testing |
| `game/src/locks-dial-safe.js` | Lock 1 close-up: three big brass dials |
| `game/src/locks-keypad-door.js` | Lock 2 close-up: the door keypad |
| `game/src/inventory-bar.js` | Always-visible inventory shelf + message line |
| `game/src/hint-after-stall.js` | Hint unlocks after 45s stall or 3 failures |
| `game/src/audio-synth.js` | All sound synthesized with WebAudio |
| `vendor/makefun-game.ts` | Vendored make.fun dossier library (unchanged from kit) |

Screenshots are real renders of the game's own code in headless Chromium,
staged only into genuinely reachable mid-game states (`?shot=cover|winter|autumn|escape`);
the normal game plays start to finish without them. A scripted click-through
of the full clue chain (wrong codes first, then wheel → dials → seed → plant →
icicle → frost keypad → melt → water → pick → vine lock) reaches the escape
with zero console errors.

MIT licensed — see `LICENSE`.
