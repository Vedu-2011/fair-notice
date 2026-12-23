"use client";

import { useEffect, useRef } from "react";

const IN_VIEW_SHARE = 0.25;

/**
 * A short, silent, looping recording of the real site (made by scripts/record-clips.mjs). The still picture shows first; the
 * clip downloads and plays only while it is on screen. With reduced motion the picture stays and nothing plays.
 */
export function ClipTile({ name }: { name: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
  }, []);
  return (
    <video ref={ref} className="clip" muted loop playsInline preload="none" poster={`/clips/${name}.jpg`} aria-hidden="true" tabIndex={-1}>
      <source src={`/clips/${name}.mp4`} type="video/mp4" />
    </video>
  );
}
