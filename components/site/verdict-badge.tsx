import type { Verdict } from "@/lib/schema";
import { cn } from "@/lib/utils";

const STYLE: Record<Verdict, { cls: string; mark: string }> = {
  Found: { cls: "bg-found-bg text-found", mark: "✓" },
  "Not found online": { cls: "bg-missing-bg text-missing", mark: "✕" },
  "Can't tell": { cls: "bg-unknown-bg text-unknown", mark: "?" },
};

/** The verdict word is always shown; color and mark only repeat it. */
export function VerdictBadge({ verdict, className }: { verdict: Verdict | null; className?: string }) {
  if (!verdict) {
    return <span className={cn("inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 font-semibold text-muted-foreground", className)}>Not checked yet</span>;
  }
  const s = STYLE[verdict];
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 font-semibold", s.cls, className)}>
      <span aria-hidden="true">{s.mark}</span>
      {verdict}
    </span>
  );
}
