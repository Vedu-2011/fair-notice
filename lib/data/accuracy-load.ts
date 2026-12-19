import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  BenchResults,
  FreshFile,
  RescoreFile,
  summarizeAccuracy,
  summarizeFresh,
  summarizeRescore,
  type Accuracy,
  type FollowUp,
  RigorResults,
  RigorSwap,
  summarizeRigor,
  RigorFile,
  summarizeRigorFile,
  type RigorSummary,
  type AiCheck,
} from "@/lib/content/accuracy";
import { ValidationFile, type ValidationSummary } from "@/lib/content/validation";

let cache: Accuracy | null | undefined;

/** bench/results.json scored the LIVE verdicts; null when the file is missing. */
export function getAccuracy(): Accuracy | null {
  if (cache === undefined) {
    const file = join(process.cwd(), "bench", "results.json");
    cache = existsSync(file) ? summarizeAccuracy(BenchResults.parse(JSON.parse(readFileSync(file, "utf8")))) : null;
  }
  return cache;
}

const benchJson = (name: string): unknown => {
  const file = join(process.cwd(), "bench", name);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
};

let followUp: FollowUp | undefined;

/** The Dec 17 re-score of the same pairs and the fresh blind test; each is null when its file is missing. */
export function getFollowUp(): FollowUp {
  if (followUp === undefined) {
    const rescore = benchJson("rescore-dec17.json");
    const fresh = benchJson("results-dec17.json");
    followUp = {
      rescore: rescore === null ? null : summarizeRescore(RescoreFile.parse(rescore)),
      fresh: fresh === null ? null : summarizeFresh(FreshFile.parse(fresh)),
    };
  }
  return followUp;
}

let aiCheck: AiCheck | null | undefined;

/** The second-reader check of the AI labels (bench/rigor/); null until both files exist. */
export function getAiCheck(): AiCheck | null {
  if (aiCheck === undefined) {
    const results = benchJson(join("rigor", "results.json"));
    const swap = benchJson(join("rigor", "swap.json"));
    aiCheck = results === null || swap === null ? null : summarizeRigor(RigorResults.parse(results), RigorSwap.parse(swap));
  }
  return aiCheck;
}

let rigor: RigorSummary | null | undefined;

/** public-data/live/rigor.json (the 1000-document re-check); null when the file is missing. */
export function getRigor(): RigorSummary | null {
  if (rigor === undefined) {
    const file = join(process.cwd(), "public-data", "live", "rigor.json");
    rigor = null;
    if (existsSync(file)) {
      try {
        rigor = summarizeRigorFile(RigorFile.parse(JSON.parse(readFileSync(file, "utf8"))));
      } catch (error) {
        // A bad file must not take the page down: the page leaves this block out and says nothing else changed.
        console.error("public-data/live/rigor.json could not be read:", error instanceof Error ? error.message : error);
      }
    }
  }
  return rigor;
}

let validation: ValidationSummary | null | undefined;

/** data/validation/r2-summary.json (the 120-answer fresh check); null when the file is missing or unreadable. */
export function getValidation(): ValidationSummary | null {
  if (validation === undefined) {
    const file = join(process.cwd(), "data", "validation", "r2-summary.json");
    validation = null;
    if (existsSync(file)) {
      try {
        validation = ValidationFile.parse(JSON.parse(readFileSync(file, "utf8")));
      } catch (error) {
        console.error("data/validation/r2-summary.json could not be read:", error instanceof Error ? error.message : error);
      }
    }
  }
  return validation;
}
