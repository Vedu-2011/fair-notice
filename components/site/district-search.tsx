"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { SearchItem } from "@/lib/data/derive";
import { unpackSearchItems, type SearchPayload } from "@/lib/search/payload";
import { normalizeForSearch as normalize } from "@/lib/search/normalize";
import type { Locale } from "@/lib/i18n/locale";
// Only the home words, not getMessages: this runs in the browser, so it pulls in as little as it can.
import { home as homeEn } from "@/messages/en/home";
import { home as homeEs } from "@/messages/es/home";

const MAX_RESULTS = 8;


const SEARCH_WORDS: Record<Locale, typeof homeEn.search> = { en: homeEn.search, es: homeEs.search };

const loads = new Map<Locale, Promise<SearchItem[]>>();

/** The list of districts and schools is a separate small file (not part of the page), fetched once, the first time the box is used. */
function loadItems(locale: Locale): Promise<SearchItem[]> {
  const known = loads.get(locale);
  if (known) return known;
  const load = fetch(`/search-index/${locale}`)
    .then((r) => {
      if (!r.ok) throw new Error(`search index ${r.status}`);
      return r.json() as Promise<SearchPayload>;
    })
    .then((payload) => unpackSearchItems(payload, locale));
  loads.set(locale, load);
  // A failed load is forgotten so the next keystroke tries again.
  load.catch(() => loads.delete(locale));
  return load;
}

const findMatches = (list: SearchItem[], q: string) =>
  q ? list.filter((i) => [i.name, i.districtName, i.place].some((t) => normalize(t).includes(q))) : [];

/** `example` is a short district name for the placeholder, picked on the server so the page does not carry the list. */
export function DistrictSearch({ example, locale = "en" }: { example?: string; locale?: Locale }) {
  const m = SEARCH_WORDS[locale];
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  // Someone can start typing before the page's script loads; keep what they typed.
  useEffect(() => {
    const typed = inputRef.current?.value;
    if (typed) setQuery(typed);
  }, []);
  // Start fetching as soon as the box is used (or already holds text), so the list is usually there by the second letter.
  // While the list has not arrived (or the first try failed), each keystroke asks again; the finished request is remembered, so this is cheap.
  const wanted = query !== "";
  const loaded = items.length > 0;
  const warm = () => {
    loadItems(locale).then(setItems, () => {});
  };
  useEffect(() => {
    if (wanted && !loaded) warm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, loaded, locale]);
  const router = useRouter();
  const inputId = useId();
  const hintId = useId();
  const q = normalize(query);
  const matches = findMatches(items, q);
  const shown = matches.slice(0, MAX_RESULTS);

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
        onFocus={warm}
        onPointerEnter={warm}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
          if (shown[0]) {
            e.preventDefault();
            router.push(shown[0].href);
          } else if (q && !loaded) {
            // Enter before the list arrived: wait for it, then open the first match for what is typed by then.
            e.preventDefault();
            const input = e.currentTarget;
            loadItems(locale).then((list) => {
              const first = findMatches(list, normalize(input.value))[0];
              if (first) router.push(first.href);
            }, () => {});
          }
        }}
        className="w-full rounded-md border-2 border-input bg-card px-4 py-3 text-xl"
        placeholder={example ? m.placeholder(example) : undefined}
      />
      <p aria-live="polite" className="text-lg">
        {q && items.length > 0 ? (matches.length === 0 ? m.noMatches : m.matches(matches.length, MAX_RESULTS)) : ""}
      </p>
      {shown.length > 0 ? (
        <ul className="space-y-2">
          {shown.map((i) => (
            <li key={`${i.kind}-${i.href}-${i.name}`}>
              {/* No prefetch: fetching each match early would tell the host what was searched. */}
              <Link href={i.href} prefetch={false} className="block rounded-md bg-card px-4 py-3 text-lg hover:bg-background">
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
