# Dawn Ledger — 36 species · 10 spots · 12 baits · 8 rods · 30 contracts · 4 modes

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
in one day for the set bonus. The last fifth of each tide is **slack water**
(≈ on the dial): bites come faster and a slack-stamped catch is worth a quarter
more, so the best casts of the day are a readable appointment. The skill is
reading the dial, the hour, the spot and the bait as one sentence — then
casting it.

## Ledger

- **36 species** across 5 rarities (Amber Perch to the Ledger King and the
  Mother of Tides), each painted from its own record — bars, spots, scales,
  whiskers, chevrons, lantern dots, a comet streak, a crown — with its own
  tide window, feeding hours, favourite baits, weight range and fight.
- **The Almanac**: one margin note per species (36 notes), shown on the catch
  card and in the bestiary; each note names its fish's sentence, so the book
  teaches the next cast.
- **10 spots** — Old Pier, Reed Shallows, Canal Lock, Millrace, Willow Bend,
  Harbour Wall, Falls Pool, Lantern Marsh, Estuary Mouth, The Deep Ledger —
  each repainting the water and reweighting who bites; later waters unlock
  with lifetime worth.
- **12 baits and 8 rods**: bait is a word in the sentence a cast speaks
  (cheese for canal chub, bloodworm at dawn/dusk, crab in salt water, a glow
  lure at night, a royal spinner for legends); rods change cast reach, the
  tension ceiling and reel speed, printed in the shop.
- **A catch that needs reading**: nibbles dip the bobber and lie; the plunge
  with the gold **!** is the truth, and the strike window is short. The fight is
  tension management — hold to reel, release to give line, A/D to steer against
  its runs, red tension snaps the line.
- **30 contracts** on the pier board (3 a day — species, weight, tide, dawn,
  trophy and spot errands), **24 honours**, a 36-species bestiary, a shop that
  sells the bucket and gears you up, and a day-end page that says what the
  day was worth.
- **4 modes**: the Seven-Day Ledger campaign, Free Cast, a Three-Minute
  Tournament, and **The King's Dawn** — one dawn in deep water with borrowed
  royal gear, 05:00–08:30 to stamp a legend. Six dayparts repaint sky and
  water; seven weathers change the bite.
- Synthesized WebAudio only — water, casts, bites, the reel's argument — and
  original canvas art. No network, no assets, no library.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Mouse aims, hold **Space**/mouse to charge the cast, release to cast, strike on
the plunge, hold to reel. **1–0** spots, **Q/E** bait, **B** shop, **L** ledger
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
