// Gobble Dash — main.ts: the entrypoint that hands the game in.
// Node 22, standard library only. Every path is resolved against this file's
// own location (import.meta.url), never against the working directory, so the
// program works from any cwd. It copies game/ and screenshots/ into the
// output directory and writes /output/dossier.json via vendor/makefun-game.ts.

import { buildDossier } from './vendor/makefun-game.ts';
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Directory holding this file (the repository root). */
const REPO_ROOT = dirname(fileURLToPath(import.meta.url));

/** Where the entry goes: MAKEFUN_OUTPUT_DIR outside the grader, /output inside it. */
function outputDirectory(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  return '/output';
}

/** Recursively chmod a copied tree: directories 0755, files 0644. */
function applyPermissions(root: string): void {
  for (const entry of readdirSync(root)) {
    const p = join(root, entry);
    const st = lstatSync(p);
    if (st.isDirectory()) {
      chmodSync(p, 0o755);
      applyPermissions(p);
    } else if (st.isFile()) {
      chmodSync(p, 0o644);
    }
  }
}

function main(): void {
  const outDir = outputDirectory();
  const gameSrc = join(REPO_ROOT, 'game');
  const shotsSrc = join(REPO_ROOT, 'screenshots');
  if (!existsSync(gameSrc) || !statSync(gameSrc).isDirectory()) {
    throw new Error('main.ts: game/ is missing next to main.ts');
  }
  if (!existsSync(shotsSrc) || !statSync(shotsSrc).isDirectory()) {
    throw new Error('main.ts: screenshots/ is missing next to main.ts');
  }
  mkdirSync(outDir, { recursive: true });
  // Start clean so a stale file from an earlier run can never leak in.
  rmSync(join(outDir, 'game'), { recursive: true, force: true });
  rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
  rmSync(join(outDir, 'dossier.json'), { force: true });
  cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
  cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });
  chmodSync(join(outDir, 'game'), 0o755);
  chmodSync(join(outDir, 'screenshots'), 0o755);
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
  // Readable output: files 0644, directories 0755, applied recursively.
  applyPermissions(join(outDir, 'game'));
  applyPermissions(join(outDir, 'screenshots'));
  chmodSync(outDir, 0o755);
}

main();
