// Writes data/release/v1/* from public-data/live and copies it to public/data/release/v1 (the /data page links there).
// Usage: node scripts/data-release/run.mjs [dataDir] [releaseDir] [publicDir]. Runs as part of "prebuild".
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildRelease, readReleaseData } from "./build.mjs";

const root = process.cwd();
const live = join(root, "public-data", "live");
const dataDir = process.argv[2] ?? live;
const releaseDir = process.argv[3] ?? join(root, "data", "release", "v1");
const publicDir = process.argv[4] ?? join(root, "public", "data", "release", "v1");

// The release is real data only. With no live set (a sample-only checkout) leave the committed release alone.
if (!existsSync(join(dataDir, "manifest.json"))) {
  console.warn("data-release: public-data/live is missing; leaving data/release/v1 as it is.");
  process.exit(0);
}
try {
  const { files, facts } = buildRelease(readReleaseData(dataDir));
  for (const dir of [releaseDir, publicDir]) {
    mkdirSync(dir, { recursive: true });
    for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  }
  console.log(`data-release: ${dataDir} -> ${releaseDir} (verdicts ${facts.verdictRows}, pairs ${facts.pairRows}, evidence ${facts.evidenceRows})`);
} catch (err) {
  console.error(`data-release failed: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
