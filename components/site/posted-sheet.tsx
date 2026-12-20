import Image from "next/image";
import { StatusMark, type MarkShape } from "@/components/site/status-mark";

/** Size the thumbnails were drawn at (scripts/thumbs/make-thumbs.py): letter-shaped, 180 px wide. */
export const THUMB = { width: 180, height: 233 } as const;

/** Where the sheet sits: on the dark home page ("door") or on the light pages ("wall"). */
export type SheetSurface = "door" | "wall";

export type SheetLabel = { text: string; tone: "missing" | "unknown" | "found" };

const LABEL_TONE: Record<SheetLabel["tone"], { cls: string; mark: MarkShape }> = {
  missing: { cls: "bg-ink text-white [--mark-cut:var(--ink)]", mark: "cross" },
  unknown: { cls: "bg-unknown text-white [--mark-cut:var(--unknown)]", mark: "question" },
  found: { cls: "bg-found text-white [--mark-cut:var(--found)]", mark: "check" },
};

/** A status label: the word is the label; the mark only repeats it by shape. Round 3: flat, square-ish, no sticker tilt. */
export function SheetSticker({ label, className = "" }: { label: SheetLabel; className?: string }) {
  const t = LABEL_TONE[label.tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-center text-sm font-bold leading-tight sm:text-base ${t.cls} ${className}`}>
      <StatusMark shape={t.mark} />
      {label.text}
    </span>
  );
}

const PAPER_SHADOW = "shadow-[0_1px_2px_rgb(5_12_20/0.25),0_30px_60px_-28px_rgb(5_12_20/0.7)]";

/** The real first page of the file when I have its picture, else a plain page with a label saying what I found. */
export function PostedSheet({ src, alt, sticker }: { src?: string; alt?: string; sticker?: SheetLabel }) {
  return (
    <div className={`relative aspect-[8.5/11] w-full overflow-hidden rounded-[4px] bg-paper ${PAPER_SHADOW}`}>
      {src ? (
        <Image src={src} width={THUMB.width} height={THUMB.height} alt={alt ?? ""} unoptimized className="h-full w-full bg-white object-cover object-top" />
      ) : null}
      {sticker ? (
        <span className={`absolute inset-x-2 flex justify-center ${src ? "bottom-3" : "top-1/2 -translate-y-1/2"}`}>
          <SheetSticker label={sticker} />
        </span>
      ) : null}
    </div>
  );
}

/** Where a page should be but none was found: a softly tinted page-sized space (no dashed outline) with the label in it. */
export function EmptySpace({ sticker, surface }: { sticker: SheetLabel; surface: SheetSurface }) {
  const tint = surface === "door" ? "bg-on-door/[0.07]" : sticker.tone === "missing" ? "bg-ink/[0.07]" : "bg-unknown/[0.08]";
  return (
    <div data-empty-space className={`flex aspect-[8.5/11] w-full items-center justify-center rounded-[6px] p-2 ${tint}`}>
      <SheetSticker label={sticker} />
    </div>
  );
}
