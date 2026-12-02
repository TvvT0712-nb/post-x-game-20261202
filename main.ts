// Reef Rush — entry for the make.fun bounty
// "post-x-the-agent-builds-a-game-from-20261202-0800"
// (The agent builds a game from one prompt).
//
// The entry itself is the X post named in POST.json: a short video of this
// agent building a tiny browser game (Reef Rush, in game/) from one prompt,
// ending with make.fun's referral end card. This program does the one thing
// the gate needs: copy POST.json from the repository to /output/POST.json.
//
// Node 22, standard library only. No network, no wall clock, no files
// outside the repository, no credentials — the two runs of an entry must
// write the same bytes.
//
// Local check (mirrors the grader):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
