import Image from "next/image";
import { StatusMark, type MarkShape } from "@/components/site/status-mark";

/** Size the thumbnails were drawn at (scripts/thumbs/make-thumbs.py): letter-shaped, 180 px wide. */
export const THUMB = { width: 180, height: 233 } as const;

/** Where the sheet hangs: on the navy door (home hero) or on the light wall (district page). */
export type SheetSurface = "door" | "wall";

export type SheetLabel = { text: string; tone: "missing" | "unknown" | "found" };

const LABEL_TONE: Record<SheetLabel["tone"], { cls: string; mark: MarkShape }> = {
  missing: { cls: "bg-ink text-white [--mark-cut:var(--ink)]", mark: "cross" },
  unknown: { cls: "bg-unknown text-white [--mark-cut:var(--unknown)]", mark: "question" },
  found: { cls: "bg-found text-white [--mark-cut:var(--found)]", mark: "check" },
};

/** Two strips of masking tape holding the top corners. Pure decoration. */
export function Tape() {
  return (
    <>
      <span aria-hidden="true" className="absolute -top-2.5 left-[8%] z-10 h-5 w-[34%] -rotate-[7deg] bg-tape shadow-[0_1px_1px_rgb(0_0_0/0.12)]" />
      <span aria-hidden="true" className="absolute -top-2.5 right-[8%] z-10 h-5 w-[34%] rotate-[6deg] bg-tape shadow-[0_1px_1px_rgb(0_0_0/0.12)]" />
    </>
  );
}

/** A stuck-on label, like a sticker on the door. The word is the label; the mark only repeats it by shape. */
export function SheetSticker({ label, className = "" }: { label: SheetLabel; className?: string }) {
  const t = LABEL_TONE[label.tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[3px] px-2 py-1 text-center text-sm font-bold leading-tight shadow-[0_2px_6px_rgb(0_0_0/0.25)] sm:text-base ${t.cls} ${className}`}>
      <StatusMark shape={t.mark} />
      {label.text}
    </span>
  );
}

const PAPER_SHADOW = "shadow-[0_2px_3px_rgb(10_20_30/0.18),0_18px_30px_-14px_rgb(10_20_30/0.55)]";

/**
 * A posted sheet: the real first page of the file when I have its picture, else plain paper with a sticker saying what I
 * found. `tilt` is a small rotation in degrees so a row of sheets looks taped up by hand.
 */
export function PostedSheet({ src, alt, sticker, tilt = 0 }: { src?: string; alt?: string; sticker?: SheetLabel; tilt?: number }) {
  return (
    <div className="relative" style={{ transform: `rotate(${tilt}deg)` }}>
      <Tape />
      <div className={`relative aspect-[8.5/11] w-full overflow-hidden bg-paper ${PAPER_SHADOW}`}>
        {src ? (
          <Image src={src} width={THUMB.width} height={THUMB.height} alt={alt ?? ""} unoptimized className="h-full w-full bg-white object-cover object-top" />
        ) : null}
        {sticker ? (
          <span className={`absolute inset-x-2 flex justify-center ${src ? "bottom-3" : "top-1/2 -translate-y-1/2"}`}>
            <SheetSticker label={sticker} className="-rotate-2" />
          </span>
        ) : null}
      </div>
    </div>
  );
}

/** The space where a sheet should hang but none was found: a dashed outline the size of a sheet with a label stuck in it. */
export function EmptySpace({ sticker, surface }: { sticker: SheetLabel; surface: SheetSurface }) {
  const dash = surface === "door" ? "border-on-door/60 bg-on-door/[0.06]" : sticker.tone === "missing" ? "border-ink/70 bg-paper/50" : "border-unknown/60 bg-paper/50";
  return (
    <div className={`flex aspect-[8.5/11] w-full items-center justify-center border-[3px] border-dashed p-2 ${dash}`}>
      <SheetSticker label={sticker} className="-rotate-3" />
    </div>
  );
}
