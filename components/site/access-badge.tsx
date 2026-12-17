import { STATUS_WORD, type AccessStatus } from "@/lib/data/notice-view";
import { cn } from "@/lib/utils";
import { StatusMark, type MarkShape } from "@/components/site/status-mark";

const STYLE: Record<AccessStatus, { cls: string; mark: MarkShape }> = {
  readable: { cls: "bg-found-bg text-found", mark: "check" },
  partly: { cls: "bg-unknown-bg text-unknown", mark: "half" },
  "not-readable": { cls: "bg-missing-bg text-missing", mark: "cross" },
  "not-checked": { cls: "bg-muted text-muted-foreground", mark: "dash" },
  "web-page": { cls: "bg-muted text-muted-foreground", mark: "dash" },
};

/** The status word is always written out; color and shape only repeat it. */
export function AccessBadge({ status, className }: { status: AccessStatus; className?: string }) {
  const s = STYLE[status];
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-sm px-2.5 py-0.5 font-semibold", s.cls, className)}>
      <StatusMark shape={s.mark} />
      {STATUS_WORD[status]}
    </span>
  );
}
