import type { Notice } from "@/lib/schema";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

/** English kind words. Both languages live in messages/<lang>/words.ts. */
export const KIND_LABEL: Record<Notice["kind"], string> = getMessages("en").words.kind;

/** Short plain note for a file with AI-suggested labels. The model name is on the "How it works" page, not on every file. */
export function aiNote(n: Pick<Notice, "aiUsed">, locale: Locale = "en"): string | null {
  if (!n.aiUsed) return null;
  return getMessages(locale).district.aiNote(n.aiUsed.fields);
}
