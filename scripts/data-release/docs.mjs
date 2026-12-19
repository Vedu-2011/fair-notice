// Text of the documents in the v1 release: CODEBOOK.md, DATASHEET.md, LICENSE, CITATION.cff, zenodo.json.
// Every number comes from `facts` (counted from the rows) or the manifest. Nothing is typed in by hand.
import { EVIDENCE_COLUMNS, PAIRS_COLUMNS, VERDICTS_COLUMNS } from "./columns.mjs";
import { CONTACT_EMAIL, RELEASE_DATE, RELEASE_VERSION, SAFETY_NOTE, SITE_URL } from "./build.mjs";

const n = (x) => Number(x).toLocaleString("en-US");
const mdRow = (name, text) => `| \`${name}\` | ${text.replace(/\|/g, "\\|")} |`;
const mdTable = (cols) => ["| Column | What it means |", "| --- | --- |", ...cols.map(([a, b]) => mdRow(a, b))].join("\n");
const day = (iso) => iso.slice(0, 10);

const TITLE = "Fair Notice open data, release v1: are California school districts posting parent notices in the languages their families speak?";

export function buildCodebook(data, f) {
  const m = data.manifest;
  return `# Fair Notice open data v1: codebook

Release ${RELEASE_VERSION}, made ${RELEASE_DATE}. Data published ${day(m.publishedAt)}. Written by \`scripts/data-release/run.mjs\` from the same column list the CSV headers come from. Do not edit by hand.

## Read this first

${SAFETY_NOTE}

Never read a verdict as "this district broke the law". Never read "Can't tell" as "not posted".

## The files

| File | Rows | What it is |
| --- | --- | --- |
| \`verdicts.csv\` | ${n(f.verdictRows)} | One row per district and language that the 15% rule says needs a translated notice. The main file. |
| \`pairs.csv\` | ${n(f.pairRows)} | One row per school and language that reaches 15%. This is where the 15% rule is worked out. |
| \`evidence_urls.csv\` | ${n(f.evidenceRows)} | One row per web address that backs a verdict: a document I checked, or a district page I looked at. |
| \`CODEBOOK.md\` | | This file. |
| \`DATASHEET.md\` | | Why the data was made, how, its limits (the "datasheets for datasets" questions). |
| \`LICENSE\` | | CC BY 4.0, with a note about the sources. |
| \`CITATION.cff\` | | How to cite it. |
| \`zenodo.json\` | | Upload details for an archive. Not uploaded yet. |
| \`MANIFEST.sha256\` | | SHA-256 checksum of every other file. |

## How the files join

- \`pairs.csv\` joins to \`verdicts.csv\` on \`district_cds\` + \`language\`. Many schools can sit under one verdict.
- \`evidence_urls.csv\` joins to \`verdicts.csv\` on \`district_cds\` + \`language\`.
- A district's 14-digit CDS code always ends in 0000000. A school's 14-digit CDS code does not.

## Verdicts

- **Found**: a notice for that language and school year 2025-26 or 2026-27 is posted. ${n(f.found)} rows. For ${n(f.foundOpened)} of them I opened the file and read it (\`evidence_basis\` = opened). For ${n(f.foundLinkOnly)} I did not: the district's own page links to a file for that language and year, but I did not open the file (\`evidence_basis\` = link-only), because robots.txt asked robots not to, or because it is a web page.
- **Not found online**: I found a current English notice on the district's site but none in that language. ${n(f.notFoundOnline)} rows.
- **Can't tell**: not enough to say. My crawler found no current notice in any language, or found a copy in that language that was not clearly for a current school year, or could not read the language of a current notice, or could not open a page or file. ${n(f.cantTell)} rows.

## File format

CSV: UTF-8, comma separated, one header row, fields with commas or quotes wrapped in double quotes, lines end with CRLF. Booleans are \`true\` or \`false\`. A blank cell means no value. A text cell that would start with \`=\`, \`+\`, \`-\` or \`@\` gets a leading apostrophe so a spreadsheet does not run it as a formula. Rows are sorted by CDS code, then language.

## verdicts.csv

${mdTable(VERDICTS_COLUMNS)}

## pairs.csv

Counts are CDE's public school-level counts for ${m.languageDataYear}. A language counts for a school when the English learners plus the fluent English proficient students who speak it are 15% or more of the school's enrollment. Only rows at or above 15% are in this file. Schools below 15% in every language are not here. The file has ${n(f.schools)} schools. No row here has a hidden count.

${mdTable(PAIRS_COLUMNS)}

## evidence_urls.csv

Rows with no web address (for example "no current notice in any language" notes) are left out; their sentence is in \`reason\` in verdicts.csv.

${mdTable(EVIDENCE_COLUMNS)}

## Checking the files

\`MANIFEST.sha256\` is in the format \`shasum -a 256 -c\` reads. Put all the files from this release in one folder, then run this inside it: \`shasum -a 256 -c MANIFEST.sha256\`. It lists eight other files, so a missing file shows as FAILED.
`;
}

export function buildDatasheet(data, f) {
  const m = data.manifest;
  const s = m.summary ?? {};
  const sources = m.sources.map((x) => `  - ${x.name} (${x.file}, school year ${x.year})`).join("\n");
  const languages = [...new Set(data.findings.map((x) => x.language))].sort();
  return `# Datasheet: ${TITLE}

This follows the questions in "Datasheets for Datasets" (Gebru and others, 2021, https://arxiv.org/abs/1803.09010). Release ${RELEASE_VERSION}, ${RELEASE_DATE}.

## Motivation

- **Why was it made?** California Education Code 48985 says that when 15% or more of a school's students speak one language other than English, notices to their parents must also be written in that language. Each year districts owe parents one big notice, the Annual Notification of Parent Rights (Education Code 48980). I wanted to know, school by school and language by language, which districts post that notice online in the languages their families speak, and whether a screen reader can read the posted file.
- **Who made it?** Vedhanth Mellamputi, a high school student at Irvington High School, working alone. It started as an entry in two student hackathons (Ryze Hacks and the Hack4Service AccessHack).
- **What was it not made for?** It was not made to decide whether any district follows the law. Posting online is not the only way to send a notice.

## Composition

- **What is one row?** In verdicts.csv, one district and one language. In pairs.csv, one school and one language. In evidence_urls.csv, one web address that backs a verdict.
- **How many?** ${n(f.verdictRows)} verdict rows (${n(f.found)} Found, ${n(f.notFoundOnline)} Not found online, ${n(f.cantTell)} Can't tell) across ${n(f.districtsOwing)} districts and ${n(f.languages)} languages. ${n(f.pairRows)} school-and-language rows across ${n(f.schools)} schools. ${n(f.evidenceRows)} evidence web addresses.
- **Languages in verdicts.csv:** ${languages.join(", ")}. The names are CDE's names.
- **Is it a sample or everything?** pairs.csv holds every school-and-language row at 15% or more in CDE's ${m.languageDataYear} files (${n(f.schoolPairsStatewide ?? f.pairRows)} statewide). My crawler read ${n(f.districtsCrawled)} districts; ${n(f.districtsOwing)} of them owe at least one language, and those are the districts in verdicts.csv. ${f.districtsNotCrawled ? `${n(f.districtsNotCrawled)} districts that owe a language were not crawled, so their ${n(f.schoolPairsInUncrawledDistricts)} school-and-language rows are not in pairs.csv or verdicts.csv.` : ""}
- **Is anything missing?** Yes. ${n(f.cantTell)} of ${n(f.verdictRows)} verdicts are Can't tell. ${s.documentsNotOpenedForRobots ? `${n(s.documentsNotOpenedForRobots)} documents were not opened because a district's robots.txt asked robots not to. ` : ""}A language is counted only through the students CDE lists as English learners or as fluent English proficient.
- **Is there private information?** The files hold school and district names, public counts and web addresses of public documents. They hold no PDF text, no staff names, no email addresses and no phone numbers, and no student-level records.

## Collection process

- **Who owes which language.** CDE school files, downloaded by hand in a browser because CDE's site blocks scripts: English learners by school, fluent English proficient students by school and Census Day enrollment. Sources:
${sources}
- **What districts posted.** A crawler I wrote read each district's own website between ${m.checkedFrom} and ${m.checkedTo} (Pacific time). It followed each site's robots.txt. For every document it kept the web address, the date it was seen and how it was found.
- **Screen-reader checks.** For each PDF it could open, the crawler recorded whether the file is tagged, has real text, names its language and has a title, and ran the veraPDF checker for PDF/UA-1. Those results are in the site's data download (notices.csv at ${SITE_URL}/data/notices.csv), not in this release.

## Preprocessing, cleaning and labeling

- **Code decides every verdict.** The same rules run on every district. They are written out at ${SITE_URL}/method.
- **AI labels.** An AI model (${(m.ai?.model ?? "Claude Haiku").replace(/\s*\(headless, subscription\)$/, "")}) proposed labels for ${n(m.ai?.labeled ?? 0)} documents: the language, the kind of notice and the school year. Code checks the language against the text. Where code could not tell the kind of notice or the school year, the AI's answer is used. ${n(f.aiDependent)} of ${n(f.verdictRows)} verdicts would come out differently with no AI label. They have \`ai_dependent\` set to true. A second, separate AI reader re-checked a random sample of the labels. No trained person has checked them yet.
- **Raw data.** The raw CDE files and the downloaded documents are not in this release. Downloaded PDFs are other people's documents and are not redistributed.

## Uses

- **Good uses.** Counting how many languages a district's schools reach 15% in. Comparing how many districts post a notice in Spanish with other languages. Finding districts whose posted PDFs are hard to read with a screen reader (from the site's notices.csv). Planning a hand check of a district's site.
- **Do not use it for.** Saying a district broke the law. Naming a district for a failure on the strength of one row. A Can't tell row is not a missing notice.
- **Known gaps.** ${n(f.foundLinkOnly)} of the ${n(f.found)} Found verdicts rest on a link I did not open (see \`evidence_basis\`). Only the notice posted online is checked, not what a district mails or sends home. A handbook counts as holding the notice unless my crawler could tell it does not. A school year is read from the document, so a notice with no year printed is Can't tell, not Found.
- **How sure am I?** The accuracy tests, with 95% ranges, are on ${SITE_URL}/research.

## Distribution

- **Where.** ${SITE_URL}/data. These files are also in the project's code repository under data/release/v1. A Zenodo upload is prepared (zenodo.json) but not done, so there is no DOI yet.
- **License.** CC BY 4.0 for what I made: the verdicts, the evidence list and the way the files are put together. The school counts come from CDE's public files. See LICENSE for the note about sources.
- **Checksums.** MANIFEST.sha256.

## Maintenance

- **Who keeps it up?** Vedhanth Mellamputi, ${CONTACT_EMAIL}.
- **Will it be updated?** No update schedule is set. This is a snapshot. A new crawl would be published as a new version, and v1 would stay as it is.
- **Errors.** Send a district name, a language and the web address of the notice. A confirmed mistake is fixed in a new version, and the change is written down in docs/CORRECTIONS.md in the repository.
`;
}

export function buildLicense(ccText) {
  return `Fair Notice open data, release v1

What I made (the verdicts, the evidence list, the checks, and the way the files are put together) is licensed under
Creative Commons Attribution 4.0 International (CC BY 4.0). The full text follows this note. Short version: copy it,
change it, use it for anything, including selling it, as long as you give credit and say if you changed it.
To give credit, use CITATION.cff.

What I did not make:

- The school counts in pairs.csv (English learners, fluent English proficient students, enrollment) come from the
  California Department of Education's public data files for 2025-26. CC BY 4.0 does not change any rights CDE has.
  CDE's own terms of use page could not be read by my scripts (CDE's site blocks them), so I have not checked its terms.
  Check CDE's page before you reuse those counts on their own.
- The web addresses in evidence_urls.csv point to documents on district websites. Those documents belong to the districts.
  They are not in this release.
- District and school names come from CDE and NCES public lists.

Nothing in these files is legal advice or a finding that a district broke the law.

========================================================================

${ccText}`;
}

export function buildCitation(data, f) {
  return `cff-version: 1.2.0
message: "If you use these data or this method, please cite it as below."
title: "Fair Notice open data, release v1: are California school districts posting parent notices in the languages their families speak?"
type: dataset
authors:
  - family-names: Mellamputi
    given-names: Vedhanth
    affiliation: "Irvington High School"
version: "${RELEASE_VERSION}"
date-released: "${RELEASE_DATE}"
license: CC-BY-4.0
url: "${SITE_URL}/data"
abstract: >-
  ${n(f.verdictRows)} district-and-language verdicts for California Education Code 48985, with the school counts that
  set them (${n(f.pairRows)} school-and-language rows at 15% or more) and the web addresses that back them. Each verdict
  says whether the district's Annual Notification of Parent Rights (Education Code 48980) is posted on its own website
  in that language: Found, Not found online or Can't tell. Posting online is not the only way a district can send notices,
  so no verdict says a district broke the law.
keywords:
  - Education Code 48985
  - parent notices
  - language access
  - California
references:
  - type: report
    title: "California Public Schools: Compliance With Translation Requirements Is High for Spanish but Significantly Lower for Some Other Languages"
    authors:
      - name: "California State Auditor"
    number: "2005-137"
    year: 2006
    url: "https://www.auditor.ca.gov/pdfs/reports/2005-137.pdf"
`;
}

export function buildZenodo(data, f) {
  const meta = {
    upload_type: "dataset",
    title: TITLE,
    version: RELEASE_VERSION,
    publication_date: RELEASE_DATE,
    creators: [{ name: "Mellamputi, Vedhanth", affiliation: "Irvington High School" }],
    description:
      `${n(f.verdictRows)} district-and-language verdicts for California Education Code 48985 (${n(f.found)} Found, ${n(f.notFoundOnline)} Not found online, ${n(f.cantTell)} Can't tell), ` +
      `the ${n(f.pairRows)} school-and-language rows at 15% or more that set them, and ${n(f.evidenceRows)} evidence web addresses. ` +
      `Each verdict says whether the district's Annual Notification of Parent Rights (Education Code 48980) is posted on its own website in that language. ` +
      `${SAFETY_NOTE} See DATASHEET.md and CODEBOOK.md.`,
    access_right: "open",
    license: "cc-by-4.0",
    language: "eng",
    keywords: ["Education Code 48985", "parent notices", "language access", "California", "school districts"],
    notes: "School counts come from California Department of Education public files for 2025-26. Not uploaded yet: this file only holds the details for an upload.",
    related_identifiers: [
      { relation: "isDocumentedBy", identifier: `${SITE_URL}/research`, resource_type: "publication-other" },
      { relation: "cites", identifier: "https://www.auditor.ca.gov/pdfs/reports/2005-137.pdf", resource_type: "publication-report" },
    ],
  };
  return JSON.stringify(meta, null, 2) + "\n";
}
