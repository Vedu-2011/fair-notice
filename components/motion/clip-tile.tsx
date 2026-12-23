"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const IN_VIEW_SHARE = 0.25;

/** One switch for every clip on the page, so a visitor can stop all the movement at once. */
let paused = false;
const watchers = new Set<() => void>();
const watch = (cb: () => void) => {
  watchers.add(cb);
  return () => void watchers.delete(cb);
};
const usePaused = () => useSyncExternalStore(watch, () => paused, () => false);

export function ClipsButton({ pause, play }: { pause: string; play: string }) {
  const off = usePaused();
  return (
    <button
      type="button"
      className="clips-button"
      onClick={() => {
        paused = !paused;
        watchers.forEach((cb) => cb());
      }}
    >
      {off ? play : pause}
    </button>
  );
}

/**
 * A short, silent, looping recording of the real site (made by scripts/record-clips.mjs). The still picture shows first; the
 * clip downloads and plays only while it is on screen. With reduced motion the picture stays and nothing plays.
 */
export function ClipTile({ name }: { name: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const off = usePaused();
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (off) {
      video.pause();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        // A browser may refuse to play by itself (data saver); the still picture is the fallback, so there is nothing to report.
        if (entry.isIntersecting) video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: IN_VIEW_SHARE },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [off]);
  return (
    <video ref={ref} className="clip" muted loop playsInline preload="none" poster={`/clips/${name}.jpg`} aria-hidden="true" tabIndex={-1}>
      <source src={`/clips/${name}.mp4`} type="video/mp4" />
    </video>
  );
}
