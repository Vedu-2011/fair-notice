# Key PDF features (Fair Notice)

Why this exists: a PDF/UA pass or fail is one blunt number. A failure count is not an accessibility score, and the
veraPDF checker cannot test most of what makes a PDF usable (is the reading order sensible, is the alt text good).
So Fair Notice also reports a few plain features of each notice PDF, the way a reader would ask about them. The
site never says a file is "accessible" or "inaccessible". It says what is inside.

Counts below were measured Dec 19, 2026 from `public-data/live/notices.json`. The site recounts them from the
published rows, so these numbers and the /research page cannot drift apart (a test checks the live file).

## What I record for every PDF I opened

| Feature | Meaning | How |
| --- | --- | --- |
| Tagged | The file has a tag tree (`/MarkInfo /Marked true` and a `/StructTreeRoot`) | pikepdf, same rule as `pipeline/crawl/fncrawl/pdfcheck.py` |
| Language set | The document language is set (`/Lang`) | same rule as above |
| Title set | A document title is set (Info `/Title` or XMP `dc:title`) | same rule as above |
| Real text | Words on at least half of up to 8 sampled pages (so it is not a scan) | same rule as above, PyMuPDF |
| Alt text | For each `Figure` tag, whether it has `/Alt` or `/ActualText` | tag tree walk |
| Pictures | Images drawn on the first 60 pages | PyMuPDF |
| Structure | Headings (H, H1–H6), paragraphs, lists, tables, table header cells (TH), links | tag tree walk |

Notes on method:

- The tag tree is walked even when the file is not marked "Marked true". Some of those files still hold Figure tags.
  Custom tag names are turned into the standard ones with the file's `/RoleMap` (up to 10 hops).
- Some files (40 of the 504 yearly notices) hold a tag tree but are not marked "Marked true", so they count as not tagged
  in the first four rows and still show headings or lists below. That is why "No tags at all" (141) is lower than the
  untagged count (181).
- The walk has a loop guard and stops at 200,000 tags. A cut-off file would be marked `truncated`. None were.
- The four basic features are re-computed by the same code the crawl used. I compared them with the already
  published checks on all 2,179 PDFs: 0 differences. A record is attached to a notice only if those four agree.
- Alt text results use five plain words:
  **No pictures** (no Figure tags, no images), **All have alt text**, **Some have alt text**,
  **None have alt text** (Figure tags, none with alt) and **Pictures without tags** (images on the page, no Figure tag
  for them: the file is untagged, or the pictures are marked as decoration).

## Counts (per notice, as the site shows them)

Yearly parent rights notices that are PDFs and were opened: **504**.

| Feature | Files | of 504 |
| --- | --- | --- |
| Tagged | 323 | 64% |
| Language set | 294 | 58% |
| Title set | 257 | 51% |
| Real text | 458 | 91% |
| Has headings | 250 | 50% |
| Has lists | 288 | 57% |
| Has tables | 193 | 38% |
| Tables with header cells (of 193) | 160 | 83% |
| Has links | 288 | 57% |
| Paragraph tags | 354 | 70% |
| No tags at all | 141 | 28% |

Pictures (504 files): no pictures 122 · all have alt text 28 · some have alt text 70 · none have alt text 110 ·
pictures without tags 174. Across those files there are 9,196 Figure tags and 556 of them carry alt text.

All 2,179 PDFs I opened (parent rights notices, uniform complaint procedures, handbooks):
tagged 1,543 · language set 1,413 · title set 1,289 · real text 2,053 · alt text: no pictures 569, all 152, some 269,
none 604, pictures without tags 585.

The district page shows the same counts for that district's own files, counting each web address once.
So a count by web address (499 parent rights files) is a little smaller than the count by notice (504).

## Cross-check against veraPDF

veraPDF reports "Figure tags shall include alternative text" as one rule, PDF/UA-1 7.3-1. I compared it with my alt
text answer on the **455** parent rights files veraPDF could test: **455 of 455 agree** (a file veraPDF fails on that
rule is one where I find a Figure tag without alt text, and the other way round).
My first version agreed on only 430, and the two causes were real bugs that this check found: I skipped the tag tree
of files that were not marked, and I did not count `/ActualText`, which veraPDF accepts as replacement text.
The other features have no single veraPDF rule, so I do not claim a cross-check for them. I looked at table header
cells against rule 7.5-1 and the two do not measure the same thing (26 files with a table and no header cell that
veraPDF did not fail, 109 that veraPDF failed although I found header cells), so I do not use it as proof.

## Limits (also on the site)

- A tag is not the same as a good tag. Alt text can be present and useless, and a heading can be in the wrong order.
  I count what is there. I do not judge how good it is. Only a person using a screen reader can do that.
- "No pictures" means no Figure tag and no image on the first 60 pages. A scanned page is one image, and it shows up
  as real text missing (see Real text).
- Files I could not open are not counted. the site's own count is 513 yearly notices (manifest `heroSkippedRobots`) that were not opened
  because the district's robots.txt asked crawlers to stay out.
- The feature cache (`crawl/pdf_features.json`) is keyed by notice id. After a re-crawl that replaces files, delete it
  before running the script again.
- This looks at the file I downloaded on the day of the check. A district can fix its file the next day.

## Sources

- pikepdf (QPDF) for the tag tree and catalog, PyMuPDF for text and images, veraPDF for the PDF/UA-1 cross-check.
- The Matterhorn Protocol (PDF Association) for which checks a machine can and cannot make.
- Lazar, J., et al. (2017). Making the Field of Computing More Inclusive. Communications of the ACM, 60(3), 50–59,
  https://doi.org/10.1145/2993420 (background reading, the same citation the site already uses; it is cited, not quoted).

## Reproduce

```bash
# needs the crawl venv (pikepdf, PyMuPDF) and the downloaded PDFs under ~/Hackathons/_data/fairnotice/crawl/out-honor
~/Hackathons/_data/fairnotice/crawl/.venv/bin/python pipeline/publish/pdf_features.py          # fills crawl/pdf_features.json
~/Hackathons/_data/fairnotice/crawl/.venv/bin/python pipeline/publish/pdf_features.py merge public-data/live
```

A full `publish.py` run attaches the same records when `crawl/pdf_features.json` exists.
Tests: `tests/pipeline/publish/test_pdf_features.py` (made-up PDFs) and `tests/schema/pdf-features.test.ts`.
