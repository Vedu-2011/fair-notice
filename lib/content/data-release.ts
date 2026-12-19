import "server-only";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** Where the committed release lives. The same files are copied to public/data/release/v1 by the prebuild step. */
const RELEASE_DIR = join(process.cwd(), "data", "release", "v1");
export const RELEASE_PUBLIC_PATH = "/data/release/v1";

export const RELEASE_FILES = [
  "verdicts.csv",
  "pairs.csv",
  "evidence_urls.csv",
  "CODEBOOK.md",
  "DATASHEET.md",
  "LICENSE",
  "CITATION.cff",
  "zenodo.json",
  "MANIFEST.sha256",
] as const;
export type ReleaseFile = (typeof RELEASE_FILES)[number];

export type ReleaseFileInfo = { name: ReleaseFile; bytes: number; rows: number | null; sha256: string };

const CSV_FILES = new Set<ReleaseFile>(["verdicts.csv", "pairs.csv", "evidence_urls.csv"]);

/** Rows in a CSV written by scripts/data-release (lines end in CRLF; the header is not a row). */
export function countCsvRows(text: string): number {
  return text.split("\r\n").length - 2;
}

/** The checksums from MANIFEST.sha256, by file name. */
export function parseManifest(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const line of text.trim().split("\n")) {
    const [hash, name] = line.split("  ");
    if (hash && name) out.set(name, hash);
  }
  return out;
}

/** Size, row count and SHA-256 of every release file. Throws if the release folder is missing a file. */
export function getReleaseFiles(dir: string = RELEASE_DIR): ReleaseFileInfo[] {
  const sums = parseManifest(readFileSync(join(dir, "MANIFEST.sha256"), "utf8"));
  return RELEASE_FILES.map((name) => {
    const path = join(dir, name);
    const text = CSV_FILES.has(name) ? readFileSync(path, "utf8") : null;
    return {
      name,
      bytes: statSync(path).size,
      rows: text === null ? null : countCsvRows(text),
      sha256: sums.get(name) ?? "",
    };
  });
}
