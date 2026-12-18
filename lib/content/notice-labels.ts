import type { Notice } from "@/lib/schema";
import { getMessages } from "@/messages";

/** English kind words. Both languages live in messages/<lang>/words.ts. */
export const KIND_LABEL: Record<Notice["kind"], string> = getMessages("en").words.kind;

const AI_FIELD_LABEL: Record<string, string> = {
  kind: "kind of document",
  language: "language",
  schoolYear: "school year",
  containsNotice: "answer on whether it holds the parent rights notice",
};

const joinList = (items: string[]) => (items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

/** Short plain note for a file with AI-suggested labels. The model name is on the "How it works" page, not on every file. */
export function aiNote(n: Pick<Notice, "aiUsed">): string | null {
  if (!n.aiUsed) return null;
  const fields = n.aiUsed.fields;
  if (fields.every((f) => f === "language")) return "Language suggested by an AI helper. Code checked it against the text.";
  const others = joinList(fields.filter((f) => f !== "language").map((f) => AI_FIELD_LABEL[f] ?? f));
  if (fields.includes("language")) {
    return `Language suggested by an AI helper and checked by code. The ${others} come from the AI helper only.`;
  }
  return `The ${others} come from an AI helper. Code could not check them.`;
}
