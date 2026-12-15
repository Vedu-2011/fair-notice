import type { EvidenceBasis, Verdict } from "@/lib/schema";
import { cn } from "@/lib/utils";

const STYLE: Record<Verdict, { cls: string; mark: string }> = {
  Found: { cls: "bg-found-bg text-found", mark: "✓" },
  "Not found online": { cls: "bg-missing-bg text-missing", mark: "✕" },
  "Can't tell": { cls: "bg-unknown-bg text-unknown", mark: "?" },
};

/** Said next to a link-only "Found" wherever there is room. */
export const LINK_ONLY_NOTE = "I could not open the file. A link on the district's page names the language and the school year.";

type Props = { verdict: Verdict | null; basis?: EvidenceBasis; className?: string };

/** The verdict word is always shown; color and mark only repeat it. A link-only Found says so in words. */
export function VerdictBadge({ verdict, basis, className }: Props) {
  if (!verdict) {
    return <span className={cn("inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 font-semibold text-muted-foreground", className)}>Not checked yet</span>;
  }
  const s = STYLE[verdict];
  if (verdict === "Found" && basis === "link-only") {
    return (
      <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 font-semibold", s.cls, className)}>
        <span aria-hidden="true">{s.mark}</span>
        Found (link only)
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 font-semibold", s.cls, className)}>
      <span aria-hidden="true">{s.mark}</span>
      {verdict}
    </span>
  );
}
