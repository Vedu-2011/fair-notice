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
  // The answers float over the page, so they close when someone moves on and come back with the box.
  const [open, setOpen] = useState(true);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const away = (e: Event) => {
      if (e.target instanceof Node && !boxRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, []);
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
  const showing = open && q !== "" && loaded;

  return (
    <div ref={boxRef} role="search" aria-label={m.ariaLabel} className="relative">
      <label htmlFor={inputId} className="mb-2.5 block text-lg font-semibold">
        {m.label}
      </label>
      {/* The how-to line is read out with the box (aria-describedby); on screen the placeholder shows an example instead. */}
      <p id={hintId} className="sr-only">{m.hint}</p>
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        autoComplete="off"
        aria-describedby={hintId}
        value={query}
        onFocus={() => {
          setOpen(true);
          warm();
        }}
        onPointerEnter={warm}
        onChange={(e) => {
          setOpen(true);
          setQuery(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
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
        className="h-16 w-full rounded-[10px] border-0 bg-paper px-5 text-xl text-foreground placeholder:text-muted-foreground"
        placeholder={example ? m.placeholder(example) : undefined}
      />
      {/* The answers open over the page, so the first screen never jumps while someone types. */}
      <div className={showing ? "search-results" : undefined} data-lenis-prevent={showing ? "" : undefined}>
        <p aria-live="polite" className="px-2 text-lg text-foreground">
          {showing ? (matches.length === 0 ? m.noMatches : m.matches(matches.length, MAX_RESULTS)) : ""}
        </p>
        {showing && shown.length > 0 ? (
          <ul className="mt-2 space-y-1">
            {shown.map((i) => (
              <li key={`${i.kind}-${i.href}-${i.name}`}>
                <Link href={i.href} className="block rounded-[8px] px-2 py-2.5 text-lg text-foreground transition-[transform,background-color] hover:bg-accent active:translate-y-px">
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
    </div>
  );
}
