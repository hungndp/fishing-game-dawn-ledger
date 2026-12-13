# Dawn Ledger — 24 species · 8 spots · 9 baits · 7 rods · 18 contracts · 3 modes

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/hungndp/fishing-game-dawn-ledger/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/hungndp/fishing-game-dawn-ledger/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A fishing game about a ledger the tide keeps. You fish from a pier at first light;
every catch is **stamped with the tide it was caught on**, and the day's page —
fish, kilos, coins, contracts — is always open beside the water.

**The signature — the TIDE LEDGER:** a tide dial (Low → Flood → High → Ebb) turns
all day, always on screen. Species feed on their tide: bass run the flood, eels
write in low water at night, the Ledger King only rises at high water at dawn.
Every catch lands with its tide stamp in the ledger panel; stamp all four tides
in one day for the set bonus. The skill is reading the dial, the hour, the spot
and the bait as one sentence — then casting it.

## Ledger

- **24 species** across 5 rarities (Amber Perch to the Ledger King), each painted
  from its own record — bars, spots, scales, whiskers, a crown — with its own
  tide window, feeding hours, favourite baits, weight range and fight.
- **8 spots** — Old Pier, Reed Shallows, Millrace, Willow Bend, Harbour Wall,
  Falls Pool, Lantern Marsh, The Deep Ledger — each repainting the water and
  reweighting who bites; later waters unlock with lifetime worth.
- **9 baits and 7 rods**: bait is a word in the sentence a cast speaks; rods
  change cast reach, the tension ceiling and reel speed.
- **A catch that needs reading**: nibbles dip the bobber and lie; the plunge
  with the gold **!** is the truth, and the strike window is short. The fight is
  tension management — hold to reel, release to give line, A/D to steer against
  its runs, red tension snaps the line.
- **18 contracts** on the pier board (3 a day), **16 honours**, a 24-species
  bestiary, a shop that sells the bucket and gears you up, and a day-end page
  that says what the day was worth.
- **3 modes**: the Seven-Day Ledger campaign, Free Cast, and a Three-Minute
  Tournament. Six dayparts repaint sky and water; five weathers change the bite.
- Synthesized WebAudio only — water, casts, bites, the reel's argument — and
  original canvas art. No network, no assets, no library.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Mouse aims, hold **Space**/mouse to charge the cast, release to cast, strike on
the plunge, hold to reel. **1–8** spots, **Q/E** bait, **B** shop, **L** ledger
& bestiary, **H** help, **P** pause, **M** mute.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to
the output and writes `dossier.json` with the vendored make.fun library.
Source is split by job under `game/src/`: `data` (catalogue), `engine` (pure
rules), `render` (painting), `input`, `audio`, `shots`, `main`, `rng`.

MIT licensed. Original idea, art, names and sound.
