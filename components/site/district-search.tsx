"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { SearchItem } from "@/lib/data/derive";

const MAX_RESULTS = 8;

function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function DistrictSearch({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const hintId = useId();
  const q = normalize(query.trim());
  const matches = q ? items.filter((i) => [i.name, i.districtName, i.place].some((t) => normalize(t).includes(q))) : [];
  const shown = matches.slice(0, MAX_RESULTS);

  return (
    <div role="search" aria-label="District search" className="space-y-3">
      <label htmlFor={inputId} className="block text-xl font-semibold">
        Find your school district
      </label>
      <p id={hintId} className="text-lg text-muted-foreground">Type a district, school, city or county name. Results show below as you type.</p>
      <input
        id={inputId}
        type="search"
        autoComplete="off"
        aria-describedby={hintId}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-xl shadow-sm"
        placeholder={items[0] ? `For example: ${items[0].name}` : undefined}
      />
      <p aria-live="polite" className="text-lg">
        {q ? (matches.length === 0 ? "No matches. Try a shorter part of the name." : `${matches.length} ${matches.length === 1 ? "match" : "matches"}${matches.length > MAX_RESULTS ? `, showing the first ${MAX_RESULTS}` : ""}.`) : ""}
      </p>
      {shown.length > 0 ? (
        <ul className="space-y-2">
          {shown.map((i) => (
            <li key={`${i.kind}-${i.href}-${i.name}`}>
              <Link href={i.href} className="block rounded-xl bg-card px-4 py-3 text-lg shadow-sm hover:bg-accent">
                <span className="font-semibold underline">{i.name}</span>
                <span className="block text-muted-foreground">
                  {i.kind === "district" ? "School district" : `School in ${i.districtName}`}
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
