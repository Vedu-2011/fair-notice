# Datasheet: Fair Notice open data, release v1: are California school districts posting parent notices in the languages their families speak?

This follows the questions in "Datasheets for Datasets" (Gebru and others, 2021, https://arxiv.org/abs/1803.09010). Release 1.0.0, 2026-12-19.

## Motivation

- **Why was it made?** California Education Code 48985 says that when 15% or more of a school's students speak one language other than English, notices to their parents must also be written in that language. Each year districts owe parents one big notice, the Annual Notification of Parent Rights (Education Code 48980). I wanted to know, school by school and language by language, which districts post that notice online in the languages their families speak, and whether a screen reader can read the posted file.
- **Who made it?** Vedhanth Mellamputi, a high school student at Irvington High School, working alone. It started as an entry in two student hackathons (Ryze Hacks and the Hack4Service AccessHack).
- **What was it not made for?** It was not made to decide whether any district follows the law. Posting online is not the only way to send a notice.

## Composition

- **What is one row?** In verdicts.csv, one district and one language. In pairs.csv, one school and one language. In evidence_urls.csv, one web address that backs a verdict.
- **How many?** 803 verdict rows (227 Found, 20 Not found online, 556 Can't tell) across 692 districts and 24 languages. 6,511 school-and-language rows across 6,346 schools. 294 evidence web addresses.
- **Languages in verdicts.csv:** Arabic, Armenian, Chaldean Neo-Aramaic (Chaldean), Chinese, Farsi, French, Hebrew, Hindi, Hmong, Japanese, Khmer, Korean, Mayan languages, Mixteco, Pashto, Philippine languages, Punjabi, Russian, Somali, Spanish, Telugu, Turkish, Ukrainian, Vietnamese. The names are CDE's names.
- **Is it a sample or everything?** pairs.csv holds every school-and-language row at 15% or more in CDE's 2025-26 files (6,535 statewide). My crawler read 966 districts; 692 of them owe at least one language, and those are the districts in verdicts.csv. 21 districts that owe a language were not crawled, so their 24 school-and-language rows are not in pairs.csv or verdicts.csv.
- **Is anything missing?** Yes. 556 of 803 verdicts are Can't tell. 2,420 documents were not opened because a district's robots.txt asked robots not to. A language is counted only through the students CDE lists as English learners or as fluent English proficient.
- **Is there private information?** The files hold school and district names, public counts and web addresses of public documents. They hold no PDF text, no staff names, no email addresses and no phone numbers, and no student-level records.

## Collection process

- **Who owes which language.** CDE school files, downloaded by hand in a browser because CDE's site blocks scripts: English learners by school, fluent English proficient students by school and Census Day enrollment. Sources:
  - NCES district list + crawl districts table (districts.csv (2026-12-18), school year 2024-25)
  - Fair Notice crawl: notices (out-honor/notices.jsonl (2026-12-18), school year 2025-26)
  - CDE enrollment (Census Day) (cdenroll2526.txt (2026-12-14), school year 2025-26)
  - CDE English learners by school (elsch25.txt (2026-12-14), school year 2025-26)
  - CDE FEP students by school (fepsch25.txt (2026-12-14), school year 2025-26)
- **What districts posted.** A crawler I wrote read each district's own website between 2026-12-12T16:50:46-08:00 and 2026-12-18T06:27:36-08:00 (Pacific time). It followed each site's robots.txt. For every document it kept the web address, the date it was seen and how it was found.
- **Screen-reader checks.** For each PDF it could open, the crawler recorded whether the file is tagged, has real text, names its language and has a title, and ran the veraPDF checker for PDF/UA-1. Those results are in the site's data download (notices.csv at https://fair-notice.vercel.app/data/notices.csv), not in this release.

## Preprocessing, cleaning and labeling

- **Code decides every verdict.** The same rules run on every district. They are written out at https://fair-notice.vercel.app/method.
- **AI labels.** An AI model (claude-haiku) proposed labels for 745 documents: the language, the kind of notice and the school year. Code checks the language against the text. Where code could not tell the kind of notice or the school year, the AI's answer is used. 6 of 803 verdicts would come out differently with no AI label. They have `ai_dependent` set to true. A second, separate AI reader re-checked a random sample of the labels. No trained person has checked them yet.
- **Raw data.** The raw CDE files and the downloaded documents are not in this release. Downloaded PDFs are other people's documents and are not redistributed.

## Uses

- **Good uses.** Counting how many languages a district's schools reach 15% in. Comparing how many districts post a notice in Spanish with other languages. Finding districts whose posted PDFs are hard to read with a screen reader (from the site's notices.csv). Planning a hand check of a district's site.
- **Do not use it for.** Saying a district broke the law. Naming a district for a failure on the strength of one row. A Can't tell row is not a missing notice.
- **Known gaps.** 87 of the 227 Found verdicts rest on a link I did not open (see `evidence_basis`). Only the notice posted online is checked, not what a district mails or sends home. A handbook counts as holding the notice unless my crawler could tell it does not. A school year is read from the document, so a notice with no year printed is Can't tell, not Found.
- **How sure am I?** The accuracy tests, with 95% ranges, are on https://fair-notice.vercel.app/research.

## Distribution

- **Where.** https://fair-notice.vercel.app/data. These files are also in the project's code repository under data/release/v1. A Zenodo upload is prepared (zenodo.json) but not done, so there is no DOI yet.
- **License.** CC BY 4.0 for what I made: the verdicts, the evidence list and the way the files are put together. The school counts come from CDE's public files. See LICENSE for the note about sources.
- **Checksums.** MANIFEST.sha256.

## Maintenance

- **Who keeps it up?** Vedhanth Mellamputi, vmellamputi3@gmail.com.
- **Will it be updated?** No update schedule is set. This is a snapshot. A new crawl would be published as a new version, and v1 would stay as it is.
- **Errors.** Send a district name, a language and the web address of the notice. A confirmed mistake is fixed in a new version, and the change is written down in docs/CORRECTIONS.md in the repository.
