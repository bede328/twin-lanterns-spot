// Twin Lanterns — hand-in program.
//
// Copies this repository's game/ and screenshots/ into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json there with the kit's buildDossier. The copy is a
// plain recursive file copy in sorted order: no network, no clock, no
// randomness, so two runs write byte-identical output.

import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// Recursively copy one directory tree, entries visited in name order so
// the result never depends on filesystem enumeration order.
function copyTree(fromDir: string, toDir: string): number {
  mkdirSync(toDir, { recursive: true });
  let copied = 0;
  const names = readdirSync(fromDir).sort();
  for (const name of names) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    if (statSync(from).isDirectory()) {
      copied += copyTree(from, to);
    } else {
      copyFileSync(from, to);
      copied += 1;
    }
  }
  return copied;
}

mkdirSync(outputDir, { recursive: true });
const gameFiles = copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
const shotFiles = copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(
  `twin-lanterns hand-in ready: ${gameFiles} game files + ${shotFiles} screenshots ` +
  `copied, dossier.json is ${dossier.length} bytes`,
);
