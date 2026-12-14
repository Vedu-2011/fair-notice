// Checks every row of a notices.jsonl against the REAL Notice contract (lib/schema, imported read-only).
// Usage (from the repo root): npx tsx pipeline/crawl/validate-zod.ts [path/to/notices.jsonl]
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { Notice } from "../../lib/schema/notice";

const DEFAULT_FILE = join(
  process.env.FN_DATA_DIR ?? join(homedir(), "Hackathons/_data/fairnotice"),
  "crawl/out-honor/notices.jsonl",
);
const file = process.argv[2] ?? DEFAULT_FILE;

const lines = readFileSync(file, "utf8").split("\n").filter((l) => l.trim() !== "");
const bad: { line: number; problem: string }[] = [];
const seenIds = new Set<string>();

lines.forEach((text, i) => {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    bad.push({ line: i + 1, problem: "not valid JSON" });
    return;
  }
  const parsed = Notice.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    bad.push({ line: i + 1, problem: `${first.path.join(".")}: ${first.message}` });
    return;
  }
  if (seenIds.has(parsed.data.id)) bad.push({ line: i + 1, problem: `duplicate id ${parsed.data.id}` });
  seenIds.add(parsed.data.id);
});

console.log(`${file}\nrows: ${lines.length}  bad: ${bad.length}`);
for (const b of bad.slice(0, 20)) console.log(`  line ${b.line}: ${b.problem}`);
process.exit(bad.length === 0 ? 0 : 1);
