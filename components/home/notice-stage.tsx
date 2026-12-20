"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { NoticeFaces } from "@/components/home/notice-3d";

/** The 3D code (three.js) is its own file, loaded only where it will be shown. */
const Notice3D = dynamic(() => import("@/components/home/notice-3d"), { ssr: false });

/** Laptops only: the notice flies into the pinned steps, which only pin from this width. Phones keep the flat door. */
const MIN_WIDTH = "(min-width: 1024px)";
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
  faces: NoticeFaces | null;
  /** The flat door: always rendered, so screen readers, phones and no-WebGL browsers get the real facts. */
  children: React.ReactNode;
}

/**
 * Shows the 3D notice on laptops with WebGL and motion allowed; everywhere else the flat door stays.
 * When the 3D notice shows, the flat door stays in the page for screen readers (sr-only) and the canvas is aria-hidden.
 * The box below (data-notice-anchor="hero") only holds the place: the full-screen canvas draws the sheet over it, and a
 * warm page outline (the motif) draws itself behind the sheet during the opening.
 */
export function NoticeStage({ faces, children }: NoticeStageProps) {
  const [three, setThree] = useState(false);

  useEffect(() => {
    if (!faces) return;
    if (!window.matchMedia(MIN_WIDTH).matches || window.matchMedia(REDUCED).matches || !hasWebGL()) return;
    let live = true;
    // After the fonts (the faces are drawn with them). Not on idle: the sheet is part of the opening, so it must be ready by ~1 s.
    document.fonts.ready.then(() => {
      if (!live) return;
      document.documentElement.dataset.notice3d = "true";
      setThree(true);
    });
    return () => {
      live = false;
      delete document.documentElement.dataset.notice3d;
    };
  }, [faces]);

  return (
    <div data-three={three ? "true" : undefined}>
      <div className={three ? "sr-only" : undefined}>{children}</div>
      {three && faces ? (
        <div className="notice-stage" data-notice-anchor="hero">
          <svg aria-hidden="true" className="notice-motif" viewBox="0 0 85 110" preserveAspectRatio="xMidYMid meet">
            <rect data-motif x="1.5" y="1.5" width="82" height="107" rx="3" pathLength="1" />
          </svg>
          {/* In <body>, so no moving or clipped parent ever changes where the fixed canvas sits. */}
          {createPortal(<Notice3D faces={faces} />, document.body)}
        </div>
      ) : null}
    </div>
  );
}
