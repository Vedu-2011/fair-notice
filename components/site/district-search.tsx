"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { SearchItem } from "@/lib/data/derive";
import { normalizeForSearch as normalize } from "@/lib/search/normalize";
import type { Locale } from "@/lib/i18n/locale";
// Only the home words, not getMessages: this runs in the browser, so it pulls in as little as it can.
import { home as homeEn } from "@/messages/en/home";
import { home as homeEs } from "@/messages/es/home";

const MAX_RESULTS = 8;


const SEARCH_WORDS: Record<Locale, typeof homeEn.search> = { en: homeEn.search, es: homeEs.search };

/** `items` come with hrefs and places already in the page's language. */
export function DistrictSearch({ items, locale = "en" }: { items: SearchItem[]; locale?: Locale }) {
  const m = SEARCH_WORDS[locale];
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  // Someone can start typing before the page's script loads; keep what they typed.
  useEffect(() => {
    const typed = inputRef.current?.value;
    if (typed) setQuery(typed);
  }, []);
  const router = useRouter();
  const inputId = useId();
  const hintId = useId();
  const q = normalize(query);
  const matches = q ? items.filter((i) => [i.name, i.districtName, i.place].some((t) => normalize(t).includes(q))) : [];
  const shown = matches.slice(0, MAX_RESULTS);
  // A short "… Unified" district name keeps the example from being cut off on a phone.
  const unified = items.filter((i) => i.kind === "district" && i.name.endsWith(" Unified")).map((i) => i.name);
  const example = unified.length > 0 ? unified.reduce((a, b) => (b.length < a.length ? b : a)) : items[0]?.name;

  return (
    <div role="search" aria-label={m.ariaLabel} className="space-y-3">
      <label htmlFor={inputId} className="block font-serif text-2xl font-semibold">
        {m.label}
      </label>
      <p id={hintId} className="text-lg text-muted-foreground">{m.hint}</p>
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        autoComplete="off"
        aria-describedby={hintId}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing && shown[0]) {
            e.preventDefault();
            router.push(shown[0].href);
          }
        }}
        className="w-full rounded-md border-2 border-input bg-card px-4 py-3 text-xl"
        placeholder={example ? m.placeholder(example) : undefined}
      />
      <p aria-live="polite" className="text-lg">
        {q ? (matches.length === 0 ? m.noMatches : m.matches(matches.length, MAX_RESULTS)) : ""}
      </p>
      {shown.length > 0 ? (
        <ul className="space-y-2">
          {shown.map((i) => (
            <li key={`${i.kind}-${i.href}-${i.name}`}>
              <Link href={i.href} className="block rounded-md bg-card px-4 py-3 text-lg hover:bg-background">
                <span className="font-semibold underline">{i.name}</span>
                <span className="block text-muted-foreground">
                  {i.kind === "district" ? m.schoolDistrict : m.schoolIn(i.districtName)}
                  {i.place ? ` · ${i.place}` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
