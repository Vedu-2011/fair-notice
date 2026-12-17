import type { EvidenceBasis, Verdict } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { StatusMark, type MarkShape } from "@/components/site/status-mark";

// "Not found online" is the one status printed in solid ink: it is the finding the site exists to show.
const STYLE: Record<Verdict, { cls: string; mark: MarkShape }> = {
  Found: { cls: "bg-found-bg text-found", mark: "check" },
  "Not found online": { cls: "bg-ink text-white [--mark-cut:var(--ink)]", mark: "cross" },
  "Can't tell": { cls: "bg-unknown-bg text-unknown", mark: "question" },
};

const BASE = "inline-flex items-center gap-2 rounded-sm px-2.5 py-0.5 font-semibold";

/** Said next to a link-only "Found" wherever there is room. */
export const LINK_ONLY_NOTE = "I could not open the file. A link on the district's page names the language and the school year.";

type Props = { verdict: Verdict | null; basis?: EvidenceBasis; className?: string };

/** The verdict word is always shown; color and shape only repeat it. A link-only Found says so in words. */
export function VerdictBadge({ verdict, basis, className }: Props) {
  if (!verdict) {
    return (
      <span className={cn(BASE, "bg-muted text-muted-foreground", className)}>
        <StatusMark shape="dash" />
        Not checked yet
      </span>
    );
  }
  const s = STYLE[verdict];
  return (
    <span className={cn(BASE, s.cls, className)}>
      <StatusMark shape={s.mark} />
      {verdict === "Found" && basis === "link-only" ? "Found (link only)" : verdict}
    </span>
  );
}
