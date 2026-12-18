import type { Locale } from "@/lib/i18n/locale";
import { CCR_11316, EC_48985, NOT_THE_WHOLE_STORY } from "@/lib/content/law";
import { THRESHOLD_PERCENT } from "@/lib/schema";
import { getData, getPdfUaRules } from "@/lib/data/load";
import { plainRule, type PdfUaRules } from "@/lib/content/pdfua-rules";
import { accessFacts, methodCounts } from "@/lib/data/facts";
import { formatNumber, plural } from "@/lib/content/format";
import { REQUEST_LETTERS } from "@/lib/content/request-letters";
import { getAccuracy } from "@/lib/data/accuracy-load";
import type { Accuracy } from "@/lib/content/accuracy";

const AI_FIELD_TEXT: Record<string, string> = {
  kind: "what kind of document it is",
  language: "its language",
  schoolYear: "its school year",
  containsNotice: "whether a handbook holds the parent rights notice",
};


function Quote({ text, cite, url, note }: { text: string; cite: string; url: string; note?: string }) {
  return (
    <figure className="max-w-[70ch] space-y-3 border-l-[6px] border-primary py-1 pl-5">
      <blockquote cite={url} className="font-serif text-xl">“{text}”</blockquote>
      <figcaption>
        <a href={url} className="font-semibold text-primary underline" rel="noopener noreferrer">{cite}</a>
        {note ? <span className="block text-muted-foreground">{note}</span> : null}
      </figcaption>
    </figure>
  );
}

function CommonRules({ rules }: { rules: PdfUaRules }) {
  if (rules.rules.length === 0) return null;
  return (
    <div className="space-y-3">
      <h3 id="rules-heading" className="pt-2 text-2xl">The rules files break most often</h3>
      <p>
        Out of {formatNumber(rules.tested)} yearly parent rights PDFs that went through the full test, these are the rules the most files
        break. One file usually breaks several.
      </p>
      <ol className="space-y-3">
        {[...rules.rules].sort((a, b) => a.rank - b.rank).map((r) => (
          <li key={r.rule} className="space-y-1 rounded-md bg-card p-4">
            <p className="text-lg"><strong>{formatNumber(r.pdfsFailing)} of {formatNumber(rules.tested)} files:</strong> {plainRule(r.rule, r.description)}</p>
            <p className="text-muted-foreground">veraPDF rule {r.rule}: &quot;{r.description}&quot;</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

const pct = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : "no pairs");

/** Headline of the blind check (docs/ACCURACY.md), counted from bench/results.json. Live data only. */
function AccuracySection({ acc }: { acc: Accuracy }) {
  const { found, notFound, cantTell } = acc;
  const foundSettled = found.yes + found.no;
  const nfSettled = notFound.yes + notFound.no;
  return (
    <section aria-labelledby="accuracy-heading" className="space-y-4 border-t-4 border-foreground pt-6">
      <h2 id="accuracy-heading" className="text-3xl sm:text-4xl">How often is it right?</h2>
      <p className="max-w-[65ch]">
        I picked {formatNumber(acc.scored)} district and language pairs at random before checking any of them. Two separate AI agents
        (Claude Sonnet, no person) checked each pair on the district&apos;s website, without seeing my answer. When they
        disagreed, a third one decided.
      </p>
      <ul className="grid gap-4 lg:grid-cols-3">
        <li className="space-y-1 rounded-md bg-muted p-5">
          <p className="text-2xl font-semibold">Found: right {formatNumber(found.yes)} of {formatNumber(foundSettled)}</p>
          {found.cantCheck > 0 ? <p>{plural(found.cantCheck, "more pair", "more pairs")} could not be checked.</p> : null}
        </li>
        <li className="space-y-1 rounded-md bg-muted p-5">
          <p className="text-2xl font-semibold">Not found online: right {formatNumber(notFound.no)} of {formatNumber(nfSettled)} ({pct(notFound.no, nfSettled)})</p>
          <p>
            In {formatNumber(notFound.yes)}, the checkers found the notice. Most were inside handbooks, on Google Drive, or in translation links my search tool did not follow.
            {notFound.cantCheck > 0 ? ` ${plural(notFound.cantCheck, "more pair", "more pairs")} could not be checked.` : ""}
          </p>
        </li>
        <li className="space-y-1 rounded-md bg-muted p-5">
          <p className="text-2xl font-semibold">Can&apos;t tell: posted in {formatNumber(cantTell.yes)} of {formatNumber(cantTell.pairs)}</p>
          <p>
            Not posted in {formatNumber(cantTell.no)}; {formatNumber(cantTell.cantCheck)} could not be checked. So &quot;Can&apos;t
            tell&quot; really means I don&apos;t know.
          </p>
        </li>
      </ul>
      <p className="max-w-[65ch]">
        This is a small sample, so treat the numbers as rough. &quot;Not found online&quot; is the weakest answer: it can miss a notice
        that is posted. I did not change any answer on this site because of this check.
      </p>
    </section>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- filled in by the translation step
export function MethodPage({ locale }: { locale: Locale }) {
  const data = getData();
  const rules = getPdfUaRules();
  const { manifest } = data;
  const c = methodCounts(data);
  const a = accessFacts(data);
  const otherDocuments = c.documents - c.pdfsChecked - c.skippedRobots;
  const fields = Object.entries(c.aiByField).sort((a, b) => b[1] - a[1]);
  const accuracy = manifest.madeUp ? null : getAccuracy();
  return (
    <div className="space-y-12">
      <section className="space-y-3">
        <h1 className="text-4xl sm:text-6xl">How Fair Notice works</h1>
        <p className="max-w-[65ch] text-xl">
          Code makes every decision on this site. AI only helps sort files, and code checks its answers. Here is the law, the math,
          how I look for notices, and what the check cannot see.
        </p>
      </section>

      {accuracy ? <AccuracySection acc={accuracy} /> : null}

      <section aria-labelledby="law-heading" className="space-y-4">
        <h2 id="law-heading" className="text-3xl sm:text-4xl">The law</h2>
        <Quote text={EC_48985.a} cite={`${EC_48985.cite}(a)`} url={EC_48985.url}
          note="Text copied December 12, 2026 from california.public.law, which republishes the official text." />
        <Quote text={EC_48985.c} cite={`${EC_48985.cite}(c)`} url={EC_48985.url} />
        <Quote text={CCR_11316.text} cite={CCR_11316.cite} url={CCR_11316.url} note={`History: ${CCR_11316.history}`} />
        <p>
          The notice I look for is the yearly notification of parent rights that every district sends at the start of the school
          year (Education Code § 48980). § 48980 itself says nothing about translation. The translation duty comes from § 48985(a):
          the yearly notice is sent to every family, so where a school is at {THRESHOLD_PERCENT}%, it is one of the notices that must
          also be in that language. (5 CCR § 11316 says the same for notices under the state&apos;s English learner rules.)
        </p>
      </section>

      <section aria-labelledby="math-heading" className="space-y-4">
        <h2 id="math-heading" className="text-3xl sm:text-4xl">How the {THRESHOLD_PERCENT}% is worked out</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>For each school, I take the California Department of Education&apos;s counts of students by home language.</li>
          <li>
            For one language, I add English learners and students who were English learners or were found fluent in English
            (&quot;fluent English proficient&quot;). CDE counts both groups by the language spoken at home.
          </li>
          <li>
            The law says &quot;a single primary language&quot;, so I follow it literally: each language is counted alone. At one school,
            Mandarin and Cantonese add up as Chinese only when each one is already at {THRESHOLD_PERCENT}% by itself. CDE&apos;s files list Mandarin and
            Cantonese separately, and Fremont&apos;s own list matched mine (20 of 20).
          </li>
          <li>I divide by the school&apos;s total enrollment. If the result is {THRESHOLD_PERCENT}% or more, that school must translate notices into that language.</li>
          <li>
            A district owes a language if at least one of its schools does. The yearly notice goes to every family, so the district
            needs that language version.
          </li>
        </ol>
        <p className="rounded-md bg-muted p-4 font-mono text-base">
          (English learners + fluent English proficient) ÷ enrollment × 100 ≥ {THRESHOLD_PERCENT}
        </p>
        {manifest.languageDataYear ? (
          <p>The counts come from the {manifest.languageDataYear} school year. The law uses the year before the notice goes out.</p>
        ) : (
          <p className="rounded-md bg-muted p-4">
            The state&apos;s language counts are not loaded into this version yet. Until they are, the site shows the screen reader
            checks only and does not say which translations a district owes.
          </p>
        )}
      </section>

      <section aria-labelledby="find-heading" className="space-y-4">
        <h2 id="find-heading" className="text-3xl sm:text-4xl">How notices are found</h2>
        {manifest.madeUp ? (
          <p className="rounded-md bg-sample-bg p-4 font-semibold text-sample-fg">
            The crawler is still being built. Right now the site shows made-up sample data.
          </p>
        ) : null}
        <ol className="list-decimal space-y-2 pl-6">
          <li>A crawler visits each district&apos;s website and its parent pages, and uses the site&apos;s own search.</li>
          <li>It saves every link that looks like the yearly notice, and keeps the address and the date it checked.</li>
          <li>Code reads the file and finds its language and school year. When code cannot tell, a small AI model suggests an answer (see below).</li>
          <li>
            Code then decides one of three answers for each required language: <strong>Found</strong> (a 2026-27 or 2025-26 notice in
            that language), <strong>Not found online</strong> or <strong>Can&apos;t tell</strong>.
          </li>
          <li>
            A <strong>Found</strong> has two kinds, and I never mix them. <em>Opened</em>: I read the file and found its language.{" "}
            <em>Link only</em>: I did not open the file (the site&apos;s robots rule, or it is a web page), but a link on the
            district&apos;s own page spells out the language and a 2026-27 or 2025-26 year, in the link text or the file name. Link only
            is weaker, and the reason on each district page says which kind it is.
          </li>
        </ol>
        <h3 id="counts-heading" className="pt-2 text-2xl">How the numbers fit together</h3>
        <p>The home page and this page count different things, so the numbers differ. Both are right.</p>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3 rounded-lg bg-card p-6">
            <h4 className="text-xl font-bold">Every file I found</h4>
            <ul className="space-y-2">
              <li><strong>{formatNumber(c.districts)}</strong> districts in this data set</li>
              <li><strong>{formatNumber(c.districtsWithDocuments)}</strong> of them had at least one parent file on their website</li>
              <li><strong>{formatNumber(c.documents)}</strong> files found: notices, handbooks, complaint procedures and others, from any year</li>
              <li><strong>{formatNumber(c.pdfsChecked)}</strong> PDFs opened and checked</li>
              <li><strong>{formatNumber(c.skippedRobots)}</strong> files not opened because of the robots rule below</li>
              <li><strong>{formatNumber(otherDocuments)}</strong> more were web pages, or PDFs that could not be opened</li>
            </ul>
          </div>
          <div className="space-y-3 rounded-lg bg-card p-6">
            <h4 className="text-xl font-bold">Only the yearly parent rights notice (the home page)</h4>
            <ul className="space-y-2">
              <li><strong>{formatNumber(a.pdfsChecked)}</strong> yearly notice PDFs opened and checked, from any year</li>
              <li><strong>{formatNumber(a.tagged)}</strong> of them have tags</li>
              <li><strong>{formatNumber(a.pdfUaTested)}</strong> got the strict PDF/UA test, and <strong>{formatNumber(a.pdfUaPassed)}</strong> passed</li>
              <li><strong>{formatNumber(a.skippedRobots)}</strong> yearly notices not opened because of the robots rule</li>
              <li><strong>{formatNumber(a.districtsWithCurrentNotice)}</strong> districts have a 2025-26 or 2026-27 notice (or a handbook that holds it) that I could open</li>
            </ul>
          </div>
        </div>
        <h3 className="pt-2 text-2xl">Robots rule</h3>
        <p>
          Some websites have a robots.txt file that asks automated programs not to download certain files. I follow it. A file it
          covers is still listed, with the link text and the page it was on, but it is marked &quot;Not checked: the site asked robots
          not to download it.&quot; {c.skippedRobots > 0 ? `${plural(c.skippedRobots, "file is", "files are")} marked that way.` : "No file in this data set is marked that way."}{" "}
          The crawler also waits between requests to the same site.
        </p>
      </section>

      <section aria-labelledby="ai-heading" className="space-y-4">
        <h2 id="ai-heading" className="text-3xl sm:text-4xl">Where AI helps, and where code decides</h2>
        <p>
          Verdicts are worked out by code, but AI labels can feed into them. When code cannot tell what a file is from its name, link
          text and first page, a small AI model suggests a label. The suggestion is logged with the file. For language, code checks the
          suggestion against the text itself and wins when they disagree. For the other labels (what kind of file it is, its school year,
          and whether a handbook holds the notice) code has nothing to measure them against, so it uses the AI&apos;s answer, and the
          district page says so next to that file.
        </p>
        {c.aiLabeled > 0 ? (
          <>
            <p>
              In this data set, {plural(c.aiLabeled, "document has", "documents have")} at least one AI-suggested label
              {c.aiModels.length > 0 ? ` (model: ${c.aiModels.join(", ")})` : ""}. Each such file says so on its district page.
            </p>
            <ul className="list-disc space-y-1 pl-6">
              {fields.map(([f, n]) => <li key={f}>{AI_FIELD_TEXT[f] ?? f}: {formatNumber(n)}</li>)}
            </ul>
          </>
        ) : (
          <p>No document in this data set has an AI-suggested label.</p>
        )}
        {manifest.ai ? (
          <p>
            The labeling run used {manifest.ai.model} on {plural(manifest.ai.labeled, "item", "items")}
            {manifest.ai.overriddenByCode !== undefined ? `; code overrode ${formatNumber(manifest.ai.overriddenByCode)} of its labels` : ""}.
            {manifest.ai.note ? ` ${manifest.ai.note}` : ""}
          </p>
        ) : null}
        <p>
          The parent request on each district page was written in English and machine-translated into{" "}
          {REQUEST_LETTERS.filter((l) => l.machineTranslated).length} languages. Code checks that each version is in the right
          language. No person has checked the wording, and each version says so.
        </p>
      </section>

      <section aria-labelledby="pdf-heading" className="space-y-4">
        <h2 id="pdf-heading" className="text-3xl sm:text-4xl">The screen reader check</h2>
        <p>For every notice that is a PDF, I check four things:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>It has real text, not just pictures of pages.</li>
          <li>It is tagged: it is marked as tagged and has a structure tree, which tells a screen reader what to read and in what order. I count only files that have both.</li>
          <li>It says which language it is in, so the screen reader uses the right voice.</li>
          <li>It has a title.</li>
        </ul>
        <p>A PDF passes the basic screen reader checks only if it has both real text and tags.</p>
        <p>
          Then a stricter test: veraPDF, a free, open-source checker, tests each PDF against PDF/UA-1, the international standard for
          accessible PDFs. A file passes only if it breaks none of the rules veraPDF can test by machine. This is the number on the home page.
        </p>
        {rules ? <CommonRules rules={rules} /> : null}
      </section>

      <section aria-labelledby="reading-heading" className="space-y-4">
        <h2 id="reading-heading" className="text-3xl sm:text-4xl">How hard the words are to read</h2>
        <p>
          For each PDF I opened, I count its pages and words from the file&apos;s own text. For English files I also work out a US school
          grade with the Flesch-Kincaid formula, which looks at sentence length and syllables per word. Grade 13 and up is college-level
          text. For Spanish files I use the Fernández-Huerta score instead: a number from 0 to 100 where higher is easier. It is not a
          grade, so I don&apos;t show it as one. Other languages get pages only.
        </p>
        <p>
          These formulas are rough. Legal words are long, so legal text scores high, and the score covers the whole file, forms
          included. Read it as &quot;how this compares to a short letter home&quot;, not as an exact grade.
        </p>
      </section>

      <section aria-labelledby="design-heading" className="space-y-4">
        <h2 id="design-heading" className="text-3xl sm:text-4xl">How this site is built to be read</h2>
        <ul className="max-w-[65ch] list-disc space-y-2 pl-6">
          <li>
            The body text is Atkinson Hyperlegible Next, a free font from the Braille Institute made for readers with low vision. Letters
            that often look alike, like capital I, small l and the number 1, are drawn differently on purpose. Headlines use Source Serif 4.
          </li>
          <li>Every status is written out in words. Its color and its small shape (a check, a square with an x, a dashed circle with a question mark) only repeat the word, so nothing depends on seeing color.</li>
          <li>Every page has real headings for screen readers. Automated tests check the main pages at phone size (375 pixels wide) and desktop size: axe finds no serious or critical problems, nothing scrolls sideways at 200% zoom, and a keyboard alone can search and open a district.</li>
        </ul>
      </section>

      <section aria-labelledby="limits-heading" className="space-y-4">
        <h2 id="limits-heading" className="text-3xl sm:text-4xl">What this check cannot see</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>{NOT_THE_WHOLE_STORY} Districts also mail notices, hand them out, or send them through apps. Fair Notice only sees websites.</li>
          <li>&quot;Not found online&quot; means I did not find it on the pages I checked. It does not mean the district broke the law.</li>
          <li>Some sites block automated checks. Those show as &quot;Can&apos;t tell&quot;.</li>
          <li>The {THRESHOLD_PERCENT}% list uses last year&apos;s counts. A school near {THRESHOLD_PERCENT}% can move above or below it.</li>
          <li>Passing the four PDF checks does not prove a file is fully accessible. Failing them means a screen reader will likely struggle.</li>
          <li>Even veraPDF cannot check everything PDF/UA asks for, such as whether alt text is accurate. A person still has to read the file for that.</li>
          <li>Files covered by a site&apos;s robots.txt are not downloaded, so their screen reader checks are missing.</li>
          <li>A notice older than 2025-26 does not count as Found. A district may have a newer one I did not find.</li>
        </ul>
      </section>
    </div>
  );
}
