/** Lowercase, drop accents, turn punctuation into spaces and collapse runs of spaces: "Mt. Diablo" and "mt  diablo" both become "mt diablo". Apostrophes vanish, so "O'Neal" matches "oneal". */
export function normalizeForSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
