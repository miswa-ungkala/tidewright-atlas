// TIDEWRIGHT ATLAS hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the vendored make.fun library, unchanged. Deterministic: the same
// repository bytes always produce the same output bytes; nothing here reads
// the clock, the network, or a random source.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: at most 4 screenshots of 256 KiB,
// at most 993 entries and 48 MiB under game/, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Fail loudly here, where the maker can read it, rather than in the grader:
// the entry needs its game page and 3-4 screenshots before anything copies.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('tidewright-atlas: game/index.html is missing');
  process.exit(1);
}
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('tidewright-atlas: game/, screenshots/ and dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`tidewright-atlas: dossier refused: ${err.message}`);
  process.exitCode = 1;
}
