"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { NoticeBack } from "@/components/home/notice-3d";

/** The 3D code (three.js) is its own file, loaded only after first paint and only where it will be shown. */
const Notice3D = dynamic(() => import("@/components/home/notice-3d"), { ssr: false });

/** Phones get the flat door: smaller download, better battery, and the same facts. */
const MIN_WIDTH = "(min-width: 768px)";
const REDUCED = "(prefers-reduced-motion: reduce)";

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

interface NoticeStageProps {
  frontSrc: string | null;
  backs: NoticeBack[];
  /** The flat taped door: always rendered, so screen readers, phones and no-WebGL browsers get the real facts. */
  children: React.ReactNode;
}

/**
 * Shows the turning 3D notice on laptops with WebGL and motion allowed; everywhere else the flat door stays.
 * When the 3D notice shows, the flat door stays in the page for screen readers (sr-only) and the canvas is aria-hidden.
 */
export function NoticeStage({ frontSrc, backs, children }: NoticeStageProps) {
  const [three, setThree] = useState(false);

  useEffect(() => {
    if (!frontSrc || backs.length === 0) return;
    if (!window.matchMedia(MIN_WIDTH).matches || window.matchMedia(REDUCED).matches || !hasWebGL()) return;
    let live = true;
    // After first paint and after the fonts (the back pages are drawn with them), so it never delays the search box.
    const start = () => document.fonts.ready.then(() => live && setThree(true));
    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 1200 }) : window.setTimeout(start, 400);
    return () => {
      live = false;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, [frontSrc, backs.length]);

  return (
    <div data-three={three ? "true" : undefined}>
      <div className={three ? "sr-only" : undefined}>{children}</div>
      {three && frontSrc ? (
        <div className="notice-stage">
          <Notice3D frontSrc={frontSrc} backs={backs} />
        </div>
      ) : null}
    </div>
  );
}
