"use client";

import { useEffect, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import type { Fan } from "@/components/home/fan-types";

/** Laptops only: the sheets fly on into the pinned steps, which pin from this width. */
const MIN_WIDTH = "(min-width: 1024px) and (min-height: 640px)";
const REDUCED = "(prefers-reduced-motion: reduce)";
/** If the 3D scene has not drawn by now, the flat fan comes back. */
const GIVE_UP_MS = 6000;

type Scene = ComponentType<{ fan: Fan; onReady: () => void }>;

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    // Only with a real graphics chip: drawn in software, the scene would slow down typing in the search box.
    const real = { failIfMajorPerformanceCaveat: true };
    return Boolean(c.getContext("webgl2", real) ?? c.getContext("webgl", real));
  } catch {
    return false;
  }
}

/**
 * The hero's artifact: the notice in English, and behind it a see-through sheet for each language the district owes.
 * Everyone gets the flat fan below (plain HTML and CSS, so it is sharp, light and always built from the data). On laptops with
 * WebGL and motion allowed, the 3D scene takes its place. Decoration for screen readers: the same facts are text further down.
 */
export function NoticeStage({ fan }: { fan: Fan }) {
  const [scene, setScene] = useState<{ Scene: Scene } | null>(null);

  useEffect(() => {
    if (!window.matchMedia(MIN_WIDTH).matches || window.matchMedia(REDUCED).matches || !hasWebGL()) return;
    let live = true;
    let gaveUp = false;
    const root = document.documentElement;
    // "wait" hides the flat fan while the opening plays, so one never pops into the other.
    root.dataset.notice3d = "wait";
    const giveUp = () => {
      if (live && root.dataset.notice3d !== "true") {
        gaveUp = true;
        delete root.dataset.notice3d;
        setScene(null);
      }
    };
    const timer = window.setTimeout(giveUp, GIVE_UP_MS);
    // The sheets are drawn with the page's fonts, so those come first.
    Promise.all([import("@/components/home/notice-3d"), document.fonts.ready]).then(
      ([mod]) => {
        if (live && !gaveUp) setScene({ Scene: mod.default });
      },
      giveUp,
    );
    return () => {
      live = false;
      window.clearTimeout(timer);
      delete root.dataset.notice3d;
    };
  }, []);

  return (
    <div aria-hidden="true" className="fan-stage" data-notice-anchor="hero">
      <div className="fan">
        {[...fan.sheets].reverse().map((s, i) => (
          <div key={s.name} className="fan-sheet" data-found={s.tone === "found"} style={{ "--i": fan.sheets.length - 1 - i } as React.CSSProperties}>
            <span className="fan-from">{s.from}</span>
            <span className="fan-name">{s.name}</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- a 6 KB decoration; next/image adds nothing here */}
            {s.src ? <img src={s.src} alt="" width={180} height={233} loading="lazy" className="fan-page" /> : null}
          </div>
        ))}
      </div>
      {/* In <body>, so no moving or clipped parent ever changes where the fixed canvas sits. */}
      {scene ? createPortal(<scene.Scene fan={fan} onReady={() => (document.documentElement.dataset.notice3d = "true")} />, document.body) : null}
    </div>
  );
}
