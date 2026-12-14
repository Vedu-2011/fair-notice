import type { CheckedNotice, HearItPair } from "@/lib/data/hear-it";
import { noticeLanguage } from "@/lib/data/derive";
import { KIND_LABEL } from "@/lib/content/notice-labels";

type Line = { measured: string; heard: string };

/** What was measured, and what a screen reader usually does because of it. The second half is explanation, not a recording. */
function lines(n: CheckedNotice): Line[] {
  const p = n.pdf;
  const out: Line[] = [];
  out.push(
    p.titleSet
      ? { measured: "Has a title", heard: "Announces the document's title when it opens." }
      : { measured: "No title", heard: "Announces the file name instead, often a string of letters and numbers." },
  );
  if (!p.hasText) {
    out.push({ measured: "No real text (pages are pictures)", heard: "Says nothing, or \"blank\", on every page. There are no words to read." });
  } else if (p.tagged) {
    out.push({ measured: "Tagged", heard: "Reads in the order the author set. (Whether it has headings to jump between is not measured.)" });
  } else {
    out.push({
      measured: "Not tagged",
      heard: "Guesses the reading order from the file. Columns, page numbers and headers can come out mixed together, and there are no headings to jump between.",
    });
  }
  out.push(
    p.langSet
      ? { measured: "Language set", heard: "Picks the right voice for the language." }
      : { measured: "No language set", heard: "Uses the reader's default voice. A Spanish or Vietnamese notice read by an English voice is hard to follow." },
  );
  return out;
}

function Side({ n, title, elsewhere }: { n: CheckedNotice; title: string; elsewhere: boolean }) {
  const lang = noticeLanguage(n) ?? "Unknown language";
  return (
    <div className="space-y-4 rounded-3xl bg-card p-6 shadow-sm">
      <h3 className="text-2xl font-bold">{title}</h3>
      <p>
        <a href={n.url} className="font-semibold text-primary underline" rel="noopener noreferrer">
          {lang} {KIND_LABEL[n.kind]}{n.schoolYear ? `, ${n.schoolYear}` : ""} (PDF, {n.pdf.pages} {n.pdf.pages === 1 ? "page" : "pages"})
        </a>
        {elsewhere ? <span className="block text-muted-foreground">From another district: this one has no example of this kind.</span> : null}
      </p>
      <dl className="space-y-3">
        {lines(n).map((l) => (
          <div key={l.measured} className="rounded-2xl bg-muted p-4">
            <dt className="font-semibold">Measured: {l.measured}</dt>
            <dd>What a screen reader usually does: {l.heard}</dd>
          </div>
        ))}
      </dl>
      {n.pdf.verapdf ? (
        <p>
          Full PDF/UA test: {n.pdf.verapdf.passed ? "passed" : `did not pass (${n.pdf.verapdf.failedRules} ${n.pdf.verapdf.failedRules === 1 ? "rule" : "rules"} failed)`}.
        </p>
      ) : null}
    </div>
  );
}

export function HearIt({ pair }: { pair: HearItPair }) {
  return (
    <section aria-labelledby="hear-heading" className="space-y-4">
      <h2 id="hear-heading" className="text-3xl font-bold">Hear it: what a screen reader gets</h2>
      <p className="max-w-3xl">
        The &quot;Measured&quot; lines are checks I ran on the actual files. The &quot;What a screen reader usually does&quot; lines
        explain what those results mean for a listener. They are not a recording.
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        <Side n={pair.untagged} title="Harder to hear" elsewhere={pair.untaggedFromElsewhere} />
        <Side n={pair.tagged} title="Easier to hear" elsewhere={pair.taggedFromElsewhere} />
      </div>
    </section>
  );
}
