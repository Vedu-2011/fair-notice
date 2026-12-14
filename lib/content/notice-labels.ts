import type { Notice } from "@/lib/schema";

export const KIND_LABEL: Record<Notice["kind"], string> = {
  "annual-parent-rights": "yearly parent rights notice",
  handbook: "family handbook",
  "uniform-complaint": "complaint procedures notice",
  other: "document",
};

const AI_FIELD_LABEL: Record<string, string> = {
  kind: "what kind of document it is",
  language: "its language",
  schoolYear: "its school year",
  containsNotice: "whether it holds the parent rights notice",
};

/** Plain note for a file with AI-suggested labels: which labels, and which ones code could check. */
export function aiNote(n: Pick<Notice, "aiUsed">): string | null {
  if (!n.aiUsed) return null;
  const fields = n.aiUsed.fields.map((f) => AI_FIELD_LABEL[f] ?? f);
  const list = fields.length === 1 ? fields[0] : `${fields.slice(0, -1).join(", ")} and ${fields.at(-1)}`;
  const onlyLanguage = n.aiUsed.fields.every((f) => f === "language");
  const after = onlyLanguage
    ? "Code checked it against the text and made the final call."
    : n.aiUsed.fields.includes("language")
      ? "Code checked the language against the text. The other labels are the AI's answer."
      : "Code had nothing to check this against, so it is the AI's answer.";
  return `An AI model (${n.aiUsed.model}) suggested ${list}. ${after}`;
}
