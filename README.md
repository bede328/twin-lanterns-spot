# Twin Lanterns — Spot the Night Market

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/bede328/twin-lanterns-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/bede328/twin-lanterns-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Built for the [make.fun bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400): make the best spot the difference game.

A spot-the-difference game about twins that are not quite twins. Every scene
is painted twice, side by side — an **ORIGINAL** and its **TWIN** — and nine
little things changed between the two pictures. Ring them all in gold before
the lanterns burn down.

## The three scenes

1. **Night Market** — a dusk market of striped stalls, string lights, a fish
   sign, steaming noodle pots and one very unbothered cat.
2. **Dawn Harbor** — sailboats, a striped lighthouse, gulls, a buoy and a
   dock full of barrels at sunrise.
3. **Glass Bakery** — a sunlit bakery with an arched window, a wall clock,
   shelves of jam and loaves, and a cake that keeps gaining cherries.

Each scene hides exactly nine differences: colours swapped, objects missing
or multiplied, a sign that changed its word, a price quietly raised. They
are fair, but they are not obvious.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static file server). The game runs fully offline — every picture is drawn
procedurally on canvas and every sound is synthesised with WebAudio.

- **Click** either panel where the two pictures differ. A correct spot rings
  the difference in gold on *both* panels, chimes, and builds your combo.
- A wrong click costs one of your three hearts and five seconds.
- **H** (or the HINT button) spends one of three hints: a cyan pulse blooms
  around a difference you have not found yet, for −50 points.
- The countdown and your hearts decide the scene; clearing all nine earns a
  time bonus of 10 points per second left.
- Keyboard hunters: **arrow keys / WASD** move the gold crosshair (its dashed
  mirror shows on the other panel), **Enter/Space** spots, **Tab** switches
  panel, **P** pauses, **R** restarts the scene, **M** mutes, **1–3** jump
  between scenes.

## Layout

- `game/index.html` — page, HUD and overlays.
- `game/src/scenes.js` — the three scenes and their nine differences each.
- `game/src/paint.js` — the procedural painters that draw each scene and
  its twin.
- `game/src/game.js` — game logic: finds, combo, hearts, timer, hints,
  keyboard crosshair, screenshot staging (`?shot=1..4`).
- `game/src/audio.js` — WebAudio chimes, knocks and fanfares.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` (deterministic; two runs are byte-identical).
- `screenshots/` — four real renders of the game at 1280×720.

## License

MIT — see `LICENSE`.
