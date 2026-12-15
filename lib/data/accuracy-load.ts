import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { BenchResults, summarizeAccuracy, type Accuracy } from "@/lib/content/accuracy";

let cache: Accuracy | null | undefined;

/** bench/results.json scored the LIVE verdicts; null when the file is missing. */
export function getAccuracy(): Accuracy | null {
  if (cache === undefined) {
    const file = join(process.cwd(), "bench", "results.json");
    cache = existsSync(file) ? summarizeAccuracy(BenchResults.parse(JSON.parse(readFileSync(file, "utf8")))) : null;
  }
  return cache;
}
