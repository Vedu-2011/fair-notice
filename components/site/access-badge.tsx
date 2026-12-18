import type { AccessStatus } from "@/lib/data/notice-view";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";
import { cn } from "@/lib/utils";
import { StatusMark, type MarkShape } from "@/components/site/status-mark";
import { BADGE_BASE } from "@/components/site/verdict-badge";

const STYLE: Record<AccessStatus, { cls: string; mark: MarkShape }> = {
  readable: { cls: "bg-found-bg text-found", mark: "check" },
  partly: { cls: "bg-unknown-bg text-unknown", mark: "half" },
  "not-readable": { cls: "bg-missing-bg text-missing", mark: "cross" },
  "not-checked": { cls: "bg-muted text-muted-foreground", mark: "dash" },
  "web-page": { cls: "bg-muted text-muted-foreground", mark: "dash" },
};

/** The status word is always written out; color and shape only repeat it. */
export function AccessBadge({ status, className, locale = "en" }: { status: AccessStatus; className?: string; locale?: Locale }) {
  const s = STYLE[status];
  return (
    <span className={cn(BADGE_BASE, s.cls, className)}>
      <StatusMark shape={s.mark} />
      {getMessages(locale).words.access[status]}
    </span>
  );
}
