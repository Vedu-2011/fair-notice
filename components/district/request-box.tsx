"use client";

import { useEffect, useId, useRef, useState } from "react";
import { fillLetter, type RequestLetter } from "@/lib/content/request-letters";

type Props = { districtName: string; required: RequestLetter[]; other: RequestLetter[]; missing: string[] };

const COPIED_MS = 4000;

function translationNote(l: RequestLetter): string | null {
  if (!l.machineTranslated) return null;
  const how = l.check.by === "words" ? "uses common words of this language" : "is written in this language";
  return `Machine-translated. Code checked that it ${how}. No person has checked the wording.`;
}

export function RequestBox({ districtName, required, other, missing }: Props) {
  const all = [...required, ...other];
  const [lang, setLang] = useState(all[0]?.lang ?? "en");
  const [status, setStatus] = useState("");
  const selectId = useId();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const letter = all.find((l) => l.lang === lang) ?? all[0];
  if (!letter) return null;
  const text = `${letter.subject}\n\n${fillLetter(letter, districtName)}`;
  const note = translationNote(letter);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied. Paste it into an email or a note to the school office.");
    } catch {
      setStatus("Copying did not work here. Select the text below and copy it yourself.");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), COPIED_MS);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor={selectId} className="block text-xl font-semibold">Language of the request</label>
        <select
          id={selectId}
          value={letter.lang}
          onChange={(e) => setLang(e.target.value)}
          className="w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-lg sm:w-auto"
        >
          {required.length > 0 ? (
            <optgroup label="Languages this district must use">
              {required.map((l) => <option key={l.lang} value={l.lang}>{l.label}</option>)}
            </optgroup>
          ) : null}
          <optgroup label={required.length > 0 ? "Other languages" : "Languages"}>
            {other.map((l) => <option key={l.lang} value={l.lang}>{l.label}</option>)}
          </optgroup>
        </select>
        {missing.length > 0 ? (
          <p>No ready-made version yet in {missing.join(", ")}. The English one has a blank where you can write your language.</p>
        ) : null}
      </div>
      {note ? <p className="font-semibold">{note}</p> : null}
      <div lang={letter.lang} dir={letter.dir} className="whitespace-pre-wrap rounded-2xl bg-card p-5 text-lg shadow-sm">
        <p className="font-semibold">{letter.subject}</p>
        <p className="mt-3">{fillLetter(letter, districtName)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={copy} className="rounded-xl bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground shadow-sm hover:opacity-90">
          Copy the request
        </button>
        <p role="status" aria-live="polite" className="text-lg">{status}</p>
      </div>
    </div>
  );
}
