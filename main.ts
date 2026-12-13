// Dawn Ledger — hand-in program (Node 22, standard library only).
// The game is this repository's game/ folder: plain static files a desktop browser
// loads offline (game/index.html plus its ES modules, no library, no network).
// This program copies game/ and screenshots/ from beside itself to /output and
// writes /output/dossier.json with the vendored make.fun library, exactly as the
// kit's starter does. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the rest
// refuse an entry the scorer would refuse, so a local run fails where grading would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// The judge reads 3-4 screenshots, cover first by name; refuse early, in plain
// words, rather than handing in a dossier the gate would reject unread.
function checkScreenshots(): void {
  const shots = join(here, 'screenshots');
  const images = existsSync(shots)
    ? readdirSync(shots).filter((name) => !name.startsWith('.')).sort()
    : [];
  if (images.length < 3 || images.length > 4) {
    throw new DossierError(`screenshots/ holds ${images.length} images; the ledger wants 3 or 4`);
  }
}

function handIn(): void {
  checkScreenshots();
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  const shots = join(here, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outDir, 'screenshots'), { recursive: true });
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Dawn Ledger handed in: game/ + screenshots/ -> ${outDir}, dossier ${dossier.length} bytes`);
}

try {
  handIn();
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
