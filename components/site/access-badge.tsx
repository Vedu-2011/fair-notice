import { STATUS_WORD, type AccessStatus } from "@/lib/data/notice-view";
import { cn } from "@/lib/utils";

const STYLE: Record<AccessStatus, { cls: string; mark: string }> = {
  readable: { cls: "bg-found-bg text-found", mark: "✓" },
  partly: { cls: "bg-unknown-bg text-unknown", mark: "~" },
  "not-readable": { cls: "bg-missing-bg text-missing", mark: "✕" },
  "not-checked": { cls: "bg-muted text-muted-foreground", mark: "–" },
  "web-page": { cls: "bg-muted text-muted-foreground", mark: "–" },
};

/** The status word is always written out; color and mark only repeat it. */
export function AccessBadge({ status, className }: { status: AccessStatus; className?: string }) {
  const s = STYLE[status];
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 font-semibold", s.cls, className)}>
      <span aria-hidden="true">{s.mark}</span>
      {STATUS_WORD[status]}
    </span>
  );
}
