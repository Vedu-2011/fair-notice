import type { CheckedNotice, HearItPair } from "@/lib/data/hear-it";
import { linkText } from "@/lib/data/notice-view";
import { readingLine } from "@/lib/content/readability";

type Line = { lead: string; heard: string };

/** One plain sentence per check: what was measured, then what a screen reader usually does because of it. */
function lines(n: CheckedNotice): Line[] {
  const p = n.pdf;
  const out: Line[] = [];
  out.push(
    p.titleSet
      ? { lead: "It has a title.", heard: "The reader says the title when it opens." }
      : { lead: "It has no title.", heard: "The reader says the file name instead, often a string of letters and numbers." },
  );
  if (!p.hasText) {
    out.push({ lead: "The pages are pictures.", heard: "The reader says nothing, or \"blank\", on every page. There are no words to read." });
  } else if (p.tagged) {
    out.push({ lead: "It has tags.", heard: "The reader follows the order the author set." });
  } else {
    out.push({
      lead: "It has no tags.",
      heard: "The reader guesses the order. Columns, page numbers and headers can come out mixed together.",
    });
  }
  out.push(
    p.langSet
      ? { lead: "It says which language it is in.", heard: "The reader picks the right voice." }
      : { lead: "It does not say which language it is in.", heard: "The reader uses its default voice. A Spanish or Vietnamese notice read by an English voice is hard to follow." },
  );
  return out;
}

function Side({ n, title, elsewhere }: { n: CheckedNotice; title: string; elsewhere: boolean }) {
  return (
    <div className="space-y-4 rounded-3xl bg-card p-6 shadow-sm">
      <h3 className="text-2xl font-bold">{title}</h3>
      <p>
        <a href={n.url} className="font-semibold text-primary underline" rel="noopener noreferrer">{linkText(n)}</a>
        {elsewhere ? <span className="block text-muted-foreground">From another district: this one has no example of this kind.</span> : null}
        {n.kind !== "annual-parent-rights" ? (
          <span className="block text-muted-foreground">This is not the yearly parent rights notice. It is the closest file of this kind I could check.</span>
        ) : null}
      </p>
      {readingLine(n) ? <p>Length and reading level: {readingLine(n)}</p> : null}
      <ul className="space-y-3">
        {lines(n).map((l) => (
          <li key={l.lead} className="rounded-2xl bg-muted p-4">
            <strong>{l.lead}</strong> {l.heard}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HearIt({ pair }: { pair: HearItPair }) {
  return (
    <section aria-labelledby="hear-heading" className="space-y-4">
      <h2 id="hear-heading" className="text-3xl font-bold">What a screen reader does with these files</h2>
      <p className="max-w-3xl">
        This is not a recording. I checked each file, and the lines below say what a screen reader usually does because of what I found.
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        <Side n={pair.untagged} title="Harder to hear" elsewhere={pair.untaggedFromElsewhere} />
        <Side n={pair.tagged} title="Easier to hear" elsewhere={pair.taggedFromElsewhere} />
      </div>
    </section>
  );
}
