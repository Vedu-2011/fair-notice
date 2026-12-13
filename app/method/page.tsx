import type { Metadata } from "next";
import { CCR_11316, EC_48985, NOT_THE_WHOLE_STORY } from "@/lib/content/law";
import { THRESHOLD_PERCENT } from "@/lib/schema";
import { getData } from "@/lib/data/load";

export const metadata: Metadata = { title: "How it works" };

function Quote({ text, cite, url, note }: { text: string; cite: string; url: string; note?: string }) {
  return (
    <figure className="space-y-3 rounded-3xl bg-card p-6 shadow-sm">
      <blockquote cite={url} className="text-lg italic">“{text}”</blockquote>
      <figcaption>
        <a href={url} className="font-semibold text-primary underline" rel="noopener noreferrer">{cite}</a>
        {note ? <span className="block text-muted-foreground">{note}</span> : null}
      </figcaption>
    </figure>
  );
}

export default function MethodPage() {
  const { manifest } = getData();
  return (
    <div className="space-y-12">
      <section className="space-y-3">
        <h1 className="text-4xl font-bold sm:text-5xl">How Fair Notice works</h1>
        <p className="max-w-3xl text-xl">
          Code makes every decision on this site. AI only helps sort files, and code checks its answers. Here is the law, the math,
          how I look for notices, and what the check cannot see.
        </p>
      </section>

      <section aria-labelledby="law-heading" className="space-y-4">
        <h2 id="law-heading" className="text-3xl font-bold">The law</h2>
        <Quote text={EC_48985.a} cite={`${EC_48985.cite}(a)`} url={EC_48985.url}
          note="Text copied December 12, 2026 from california.public.law, which republishes the official text." />
        <Quote text={EC_48985.c} cite={`${EC_48985.cite}(c)`} url={EC_48985.url} />
        <Quote text={CCR_11316.text} cite={CCR_11316.cite} url={CCR_11316.url} note={`History: ${CCR_11316.history}`} />
        <p>
          The notice I look for is the yearly notification of parent rights that every district sends at the start of the school
          year (Education Code § 48980). Families get it, so it is one of the notices § 48985 covers.
        </p>
      </section>

      <section aria-labelledby="math-heading" className="space-y-4">
        <h2 id="math-heading" className="text-3xl font-bold">How the {THRESHOLD_PERCENT}% is worked out</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>For each school, I take the California Department of Education&apos;s counts of students by home language.</li>
          <li>
            For one language, I add English learners and students who were English learners or were found fluent in English
            (&quot;fluent English proficient&quot;). CDE counts both groups by the language spoken at home.
          </li>
          <li>I divide by the school&apos;s total enrollment. If the result is {THRESHOLD_PERCENT}% or more, that school must translate notices into that language.</li>
          <li>
            A district owes a language if at least one of its schools does. The yearly notice goes to every family, so the district
            needs that language version.
          </li>
        </ol>
        <p className="rounded-2xl bg-muted p-4 font-mono text-base">
          (English learners + fluent English proficient) ÷ enrollment × 100 ≥ {THRESHOLD_PERCENT}
        </p>
        <p>The counts come from the {manifest.languageDataYear} school year. The law uses the year before the notice goes out.</p>
      </section>

      <section aria-labelledby="find-heading" className="space-y-4">
        <h2 id="find-heading" className="text-3xl font-bold">How notices are found</h2>
        {manifest.madeUp ? (
          <p className="rounded-2xl bg-sample-bg p-4 font-semibold text-sample-fg">
            The crawler is still being built. Right now the site shows made-up sample data.
          </p>
        ) : null}
        <ol className="list-decimal space-y-2 pl-6">
          <li>A crawler visits each district&apos;s website and its parent pages, and uses the site&apos;s own search.</li>
          <li>It saves every link that looks like the yearly notice, and keeps the address and the date it checked.</li>
          <li>Code reads the file and finds its language. When code cannot tell which notice, language or year a file is, a small AI model suggests an answer, and that answer is logged.</li>
          <li>Code then decides one of three answers for each required language: <strong>Found</strong>, <strong>Not found online</strong> or <strong>Can&apos;t tell</strong>.</li>
        </ol>
      </section>

      <section aria-labelledby="pdf-heading" className="space-y-4">
        <h2 id="pdf-heading" className="text-3xl font-bold">The screen reader check</h2>
        <p>For every notice that is a PDF, I check four things:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>It has real text, not just pictures of pages.</li>
          <li>It has tags, which tell a screen reader what to read and in what order.</li>
          <li>It says which language it is in, so the screen reader uses the right voice.</li>
          <li>It has a title.</li>
        </ul>
        <p>A PDF counts as readable by a screen reader only if it has both real text and tags.</p>
      </section>

      <section aria-labelledby="limits-heading" className="space-y-4">
        <h2 id="limits-heading" className="text-3xl font-bold">What this check cannot see</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>{NOT_THE_WHOLE_STORY} Districts also mail notices, hand them out, or send them through apps. Fair Notice only sees websites.</li>
          <li>&quot;Not found online&quot; means I did not find it on the pages I checked. It does not mean the district broke the law.</li>
          <li>Some sites block automated checks. Those show as &quot;Can&apos;t tell&quot;.</li>
          <li>The {THRESHOLD_PERCENT}% list uses last year&apos;s counts. A school near {THRESHOLD_PERCENT}% can move above or below it.</li>
          <li>Passing the four PDF checks does not prove a file is fully accessible. Failing them means a screen reader will likely struggle.</li>
        </ul>
      </section>
    </div>
  );
}
