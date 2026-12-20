import type { ReactNode } from "react";
import { getData } from "@/lib/data/load";
import { formatDate, formatNumber } from "@/lib/content/format";
import { CONTACT_EMAIL } from "@/lib/content/research";
import { getReleaseFiles, RELEASE_PUBLIC_PATH, type ReleaseFile } from "@/lib/content/data-release";
import type { Locale } from "@/lib/i18n/locale";
import { EVIDENCE_COLUMNS, PAIRS_COLUMNS, VERDICTS_COLUMNS } from "@/scripts/data-release/columns.mjs";

const H2 = "text-3xl sm:text-4xl";
const LINK = "font-semibold text-primary underline";

/** What each file is, in plain words. File names are not translated. */
const ABOUT: Record<ReleaseFile, string> = {
  "verdicts.csv": "One row per district and language that the 15% rule says needs a translated notice. The main file.",
  "pairs.csv": "One row per school and language that reaches 15%. This is where the 15% rule is worked out.",
  "evidence_urls.csv": "One row per web address that backs a verdict: a document I checked, or a district page I looked at.",
  "CODEBOOK.md": "What every column means, how the files join, what each verdict says.",
  "DATASHEET.md": "Why I made the data, how, what is missing, and what not to use it for.",
  LICENSE: "CC BY 4.0, with a note about the sources.",
  "CITATION.cff": "How to cite it.",
  "zenodo.json": "Details for an archive upload. Not uploaded yet.",
  "MANIFEST.sha256": "A SHA-256 checksum for every other file.",
};

const COLUMN_SETS = [
  { id: "verdicts", file: "verdicts.csv", cols: VERDICTS_COLUMNS as [string, string][] },
  { id: "pairs", file: "pairs.csv", cols: PAIRS_COLUMNS as [string, string][] },
  { id: "evidence", file: "evidence_urls.csv", cols: EVIDENCE_COLUMNS as [string, string][] },
];

function kb(bytes: number, n: (x: number) => string): string {
  return bytes < 1024 * 1024 ? `${n(Math.max(1, Math.round(bytes / 1024)))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Section({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} id={id} className="scroll-mt-6 space-y-4">
      <h2 id={`${id}-heading`} className={H2}>{heading}</h2>
      {children}
    </section>
  );
}

function ColumnTable({ id, file, cols }: { id: string; file: string; cols: [string, string][] }) {
  return (
    <div className="space-y-3">
      <h3 id={`${id}-columns`} className="font-mono text-2xl">{file}</h3>
      <div role="region" aria-labelledby={`${id}-columns`} tabIndex={0} className="overflow-x-auto rounded-[3px] bg-card focus-visible:outline-3">
        <table className="w-full min-w-[34rem] text-lg">
          <caption className="sr-only">Columns in {file}</caption>
          <thead className="bg-door text-on-door">
            <tr>
              <th scope="col" className="px-4 py-3 text-left">Column</th>
              <th scope="col" className="px-4 py-3 text-left">What it means</th>
            </tr>
          </thead>
          <tbody>
            {cols.map(([name, text]) => (
              <tr key={name} className="align-top even:bg-wall">
                <th scope="row" className="px-4 py-3 text-left font-mono text-base font-semibold [overflow-wrap:anywhere]">{name}</th>
                <td className="px-4 py-3">{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * /data — the open data release (v1). English only: the files are in English, so the Spanish page (/es/data) shows
 * the same English text with a short Spanish note on top.
 */
export function DataPage({ locale }: { locale: Locale }) {
  const { manifest } = getData();
  const files = getReleaseFiles();
  const n = (x: number) => formatNumber(x, "en");
  const csv = (name: string) => files.find((f) => f.name === name)?.rows ?? null;
  const s = manifest.summary;
  const published = formatDate(manifest.publishedAt, "en");
  const href = (name: string) => `${RELEASE_PUBLIC_PATH}/${name}`;
  return (
    <div className="space-y-12">
      {locale === "es" ? (
        <p lang="es" className="max-w-[65ch] rounded-[3px] bg-wall p-4">
          Esta página está solo en inglés, igual que los archivos. Si necesita ayuda con los datos en español, escriba a{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>{CONTACT_EMAIL}</a>.
        </p>
      ) : null}
      <div lang="en" className="space-y-12">
        <section className="space-y-4">
          <h1 className="text-4xl sm:text-6xl">Open data</h1>
          <p className="max-w-[65ch] text-xl">
            Release v1 of the Fair Notice data. {n(csv("verdicts.csv") ?? 0)} district-and-language verdicts, the {n(csv("pairs.csv") ?? 0)} school-and-language
            counts that set them, and the web addresses that back them. Data published {published}. Free to use with credit (CC BY 4.0).
          </p>
          <p className="max-w-[65ch] font-semibold">
            A verdict only says whether a copy is posted on the district&apos;s website. Posting online is not the only way a district can send notices, so Not found online and Can&apos;t tell are not findings that a district broke the law.
          </p>
          <nav aria-label="On this page">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-lg">
              <li><a href="#files" className={LINK}>The files</a></li>
              <li><a href="#codebook" className={LINK}>Codebook</a></li>
              <li><a href="#check" className={LINK}>Check the files</a></li>
              <li><a href="#use" className={LINK}>License and citation</a></li>
              <li><a href="#older" className={LINK}>Older download</a></li>
            </ul>
          </nav>
        </section>

        <Section id="files" heading="The files">
          <div role="region" aria-label="Release files" tabIndex={0} className="overflow-x-auto rounded-[3px] bg-card focus-visible:outline-3">
            <table className="w-full min-w-[34rem] text-lg">
              <caption className="sr-only">Files in release v1</caption>
              <thead className="bg-door text-on-door">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left">File</th>
                  <th scope="col" className="px-4 py-3 text-left">What it is</th>
                  <th scope="col" className="px-4 py-3 text-right">Rows</th>
                  <th scope="col" className="px-4 py-3 text-right">Size</th>
                </tr>
              </thead>
              <tbody>
                {files.map((f) => (
                  <tr key={f.name} className="align-top even:bg-wall">
                    <th scope="row" className="px-4 py-3 text-left font-mono text-base font-semibold [overflow-wrap:anywhere]">
                      <a href={href(f.name)} download className={LINK}>{f.name}</a>
                    </th>
                    <td className="px-4 py-3">{ABOUT[f.name]}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{f.rows === null ? "" : n(f.rows)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{kb(f.bytes, n)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="max-w-[65ch]">
            The CSV files are UTF-8, comma separated, with one header row. Open them in any spreadsheet, or read them with code.
            pairs.csv joins to verdicts.csv on <code className="font-mono text-base">district_cds</code> and <code className="font-mono text-base">language</code>;
            so does evidence_urls.csv.
          </p>
        </Section>

        <Section id="codebook" heading="Codebook">
          <p className="max-w-[65ch]">The same text is in CODEBOOK.md. The columns of each CSV are below.</p>
          <h3 className="text-2xl">The three verdicts</h3>
          <ul className="max-w-[65ch] list-disc space-y-2 pl-6">
            <li><strong>Found</strong>: a notice for that language and school year 2025-26 or 2026-27 is posted. {s?.found !== undefined ? `${n(s.found)} rows.` : ""}{s?.foundOpened !== undefined && s?.foundLinkOnly !== undefined ? ` For ${n(s.foundOpened)} I opened the file and read it. For ${n(s.foundLinkOnly)} the district's own page links to a file for that language and year, but I did not open it (because robots.txt asked robots not to, or because it is a web page).` : ""}</li>
            <li><strong>Not found online</strong>: I found a current English notice on the district&apos;s site but none in that language. {s?.notFoundOnline !== undefined ? `${n(s.notFoundOnline)} rows.` : ""}</li>
            <li><strong>Can&apos;t tell</strong>: not enough to say. My crawler found no current notice in any language, or found a copy in that language that was not clearly for a current school year, or could not read or open it. {s?.cantTell !== undefined ? `${n(s.cantTell)} rows.` : ""}</li>
          </ul>
          <p className="max-w-[65ch]">Can&apos;t tell does not mean &quot;not posted&quot;.</p>
          {COLUMN_SETS.map((c) => <ColumnTable key={c.id} id={c.id} file={c.file} cols={c.cols} />)}
        </Section>

        <Section id="check" heading="Check the files">
          <p className="max-w-[65ch]">
            Each file has a SHA-256 checksum. Download all the files into one folder, then run <code className="font-mono text-base">shasum -a 256 -c MANIFEST.sha256</code> inside it.
            Every line should say OK; a missing file shows as FAILED.
          </p>
          <div role="region" aria-label="Checksums" tabIndex={0} className="overflow-x-auto rounded-[3px] bg-card focus-visible:outline-3">
            <table className="w-full min-w-[34rem] text-lg">
              <caption className="sr-only">SHA-256 checksum of each release file</caption>
              <thead className="bg-door text-on-door">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left">File</th>
                  <th scope="col" className="px-4 py-3 text-left">SHA-256</th>
                </tr>
              </thead>
              <tbody>
                {files.filter((f) => f.name !== "MANIFEST.sha256").map((f) => (
                  <tr key={f.name} className="align-top even:bg-wall">
                    <th scope="row" className="px-4 py-3 text-left font-mono text-base font-semibold [overflow-wrap:anywhere]">{f.name}</th>
                    <td className="px-4 py-3 font-mono text-sm [overflow-wrap:anywhere]">{f.sha256}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="use" heading="License and citation">
          <p className="max-w-[65ch]">
            What I made (the verdicts, the evidence list, the checks) is CC BY 4.0: use it for anything, as long as you give credit and say if you changed it.
            The school counts in pairs.csv come from the California Department of Education&apos;s public files for {manifest.languageDataYear ?? "2025-26"}.
            CDE&apos;s own terms page blocks my scripts, so I could not read its terms. Check it before you reuse those counts on their own.
            The web addresses point to documents that belong to the districts; the documents are not in the release.
          </p>
          <p className="max-w-[65ch]">
            Cite it with <a href={href("CITATION.cff")} download className={LINK}>CITATION.cff</a>. There is no DOI yet; an archive upload is prepared but not done.
            Questions or a mistake to report: <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Fair Notice open data")}`} className={LINK}>{CONTACT_EMAIL}</a>.
            How sure I am about the verdicts is on the <a href="/research" className={LINK}>research page</a>.
          </p>
        </Section>

        <Section id="older" heading="Older download">
          <p className="max-w-[65ch]">
            The first download is still here: <a href="/data/findings.csv" download className={LINK}>findings.csv</a>,{" "}
            <a href="/data/findings.json" download className={LINK}>findings.json</a>,{" "}
            <a href="/data/districts.csv" download className={LINK}>districts.csv</a> and{" "}
            <a href="/data/notices.csv" download className={LINK}>notices.csv</a> (with the screen-reader checks of each PDF), and its{" "}
            <a href="/data/DATA-DICTIONARY.md" download className={LINK}>data dictionary</a>. Same data set, laid out a different way.
          </p>
        </Section>
      </div>
    </div>
  );
}
