// Writes public/data/{findings.csv,findings.json,districts.csv,notices.csv} and docs/DATA-DICTIONARY.md.
// Runs as the "prebuild" step. Usage: node scripts/data-export/run.mjs [dataDir] [outDir] [dictionaryFile]
// Defaults: public-data/live, public/data, docs/DATA-DICTIONARY.md. Falls back to public-data/sample when live is missing.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildExport, readLive } from "./build.mjs";

const root = process.cwd();
const live = join(root, "public-data", "live");
const sample = join(root, "public-data", "sample");
const dataDir = process.argv[2] ?? (existsSync(join(live, "manifest.json")) ? live : sample);
if (dataDir === sample) console.warn("data-export: WARNING public-data/live is missing; writing the SAMPLE data set to the download files.");
const outDir = process.argv[3] ?? join(root, "public", "data");
const dictionaryFile = process.argv[4] ?? join(root, "docs", "DATA-DICTIONARY.md");

try {
  const result = buildExport(readLive(dataDir));
  mkdirSync(outDir, { recursive: true });
  for (const [name, text] of Object.entries(result.files)) writeFileSync(join(outDir, name), text);
  mkdirSync(dirname(dictionaryFile), { recursive: true });
  writeFileSync(dictionaryFile, result.dictionary);
  writeFileSync(join(outDir, "DATA-DICTIONARY.md"), result.dictionary);
  const r = result.about.rows;
  console.log(`data-export: ${dataDir} -> ${outDir} (findings ${r.findings}, districts ${r.districts}, notices ${r.notices})`);
} catch (err) {
  console.error(`data-export failed: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
