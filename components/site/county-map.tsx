"use client";

import { useState } from "react";

/** One county as the map draws it. Every string is already in the page's language (the server builds them). */
export type MapCounty = {
  name: string;
  d: string;
  /** Anchor id of the county's row in the list below the map; null when the data has no district there (drawn, not a link). */
  id: string | null;
  /** Fill color, or null when the county owes no language besides English (drawn hatched). */
  fill: string | null;
  /** What a screen reader hears for the link, e.g. "Alameda County: 3 of 26 required languages found online (12%)". */
  label: string;
  /** The readout beside the map: title line and up to two detail lines. */
  readout: { title: string; lines: string[] };
};

type CountyMapProps = {
  counties: MapCounty[];
  width: number;
  height: number;
  /** Accessible name for the whole map. */
  mapLabel: string;
  skipLabel: string;
  /** Where "Skip the map" goes. */
  skipTo: string;
  hint: string;
  /** Shown under the readout: the legend and notes (server-rendered). */
  children?: React.ReactNode;
};

/** Open the county's <details> row so a click on the map lands on its district list, already open. */
function openRow(id: string) {
  const row = document.getElementById(id);
  // The row sits inside the closed "All districts by county" box, so that opens too.
  for (let box = row?.closest("details"); box; box = box.parentElement?.closest("details")) box.open = true;
  // Focus after the browser has followed the #link (following it would otherwise leave focus on the page body).
  const summary = row?.querySelector("summary");
  if (summary) window.requestAnimationFrame(() => summary.focus({ preventScroll: true }));
}

/**
 * California, one link per county. Tab moves county to county (alphabetical); every link says its numbers in words.
 * The readout box repeats them for sighted mouse and keyboard users, so it is hidden from screen readers.
 * The list under the map says the same for every county, so nothing here is only on the map.
 */
export function CountyMap({
  counties,
  width,
  height,
  mapLabel,
  skipLabel,
  skipTo,
  hint,
  children,
}: CountyMapProps) {
  // Hover and keyboard focus are kept apart, so moving the mouse never hides the outline of the county that has focus.
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const shown = hovered ?? focused;
  const current = shown === null ? null : counties[shown];
  const outlined = [...new Set([focused, hovered])].filter((i): i is number => i !== null);
  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] md:gap-10">
      <div className="relative">
        <a
          href={`#${skipTo}`}
          className="sr-only focus:not-sr-only focus:absolute focus:left-0 focus:top-0 focus:z-10 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:font-semibold"
        >
          {skipLabel}
        </a>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="group"
          aria-label={mapLabel}
          className="county-map block h-auto w-full max-w-[30rem]"
          onMouseLeave={() => setHovered(null)}
        >
          <defs>
            <pattern
              id="county-none"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="6" height="6" fill="var(--muted)" />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="var(--input)"
                strokeWidth="1.4"
              />
            </pattern>
          </defs>
          {counties.map((c, i) => {
            const shape = (
              <path
                d={c.d}
                fill={c.fill ?? "url(#county-none)"}
                stroke="var(--background)"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            );
            const id = c.id;
            if (id === null) {
              return (
                <g
                  key={c.name}
                  onMouseEnter={() => setHovered(i)}
                  aria-hidden="true"
                >
                  {shape}
                </g>
              );
            }
            return (
              <a
                key={c.name}
                href={`#${id}`}
                aria-label={c.label}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setFocused(i)}
                onBlur={() => setFocused((f) => (f === i ? null : f))}
                onClick={() => openRow(id)}
              >
                {shape}
              </a>
            );
          })}
          {outlined.map((i) => (
            // Drawn last so the outline sits on top of the neighbors: a pale halo, then a dark line, so it shows on any shade.
            <g key={i} pointerEvents="none" aria-hidden="true" fill="none" strokeLinejoin="round">
              <path d={counties[i].d} stroke="var(--background)" strokeWidth="5.5" />
              <path d={counties[i].d} stroke="var(--foreground)" strokeWidth="2.5" />
            </g>
          ))}
        </svg>
      </div>
      <div className="space-y-6">
        <div
          aria-hidden="true"
          className="min-h-[7.5rem] rounded-lg bg-card p-5 shadow-[0_1px_2px_rgb(29_27_24/0.06),0_6px_20px_-8px_rgb(29_27_24/0.18)]"
        >
          {current ? (
            <>
              <p className="font-serif text-2xl font-semibold leading-tight">
                {current.readout.title}
              </p>
              {current.readout.lines.map((line) => (
                <p key={line} className="mt-1 text-lg">
                  {line}
                </p>
              ))}
            </>
          ) : (
            <p className="text-lg text-muted-foreground">{hint}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
