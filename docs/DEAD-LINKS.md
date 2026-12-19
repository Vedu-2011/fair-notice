# DEAD-LINKS — link check of the live site (fn7, Sat Dec 19, 2026)

Run on a production build of `next` (FN_DATA=live) at c9f2609 + lane-fn7-r2. $0. Scripts (re-runnable): `tests/bughunt/links.mjs`, `links-recheck.mjs`,
`links-browser.mjs`, `dead-links-md.mjs`. A district's own notice file can be gone or moved after the crawler saw it (Dec 12-17), so this is a
snapshot of Dec 19. Nothing here changes a verdict by itself: the finding says what the crawler saw on the day it checked.

## Internal links
- 3,872 pages fetched (home, languages, method, research, every district page and one-page summary, English and Spanish).
- 3,878 distinct internal links followed: **0 broken**.
- Same-page links (`#id` and `?lang=xx#id`): **0 point at an id that is missing**.

## External links cited on the pages
6,828 distinct web addresses (district notice files, district pages, state files, the "report a problem" form).
The "report a problem" link differs per district only in its pre-filled text (1,932 links); the form page is on a public repository (github.com/Vedu-2011/fair-notice) and opened once in Chromium with HTTP 200.
Not checked one by one, on purpose: my first run asked github.com for about 1,900 of them in a few minutes and github.com then answered 403 to this Mac for a while, so scripts here get 403 from that address. That 403 says nothing about the link.

| Pass | What | Result |
|---|---|---|
| 1 | Node fetch, HEAD then 1-byte GET, 24 at a time | 3,425 answered 2xx/3xx, 1,471 did not |
| 2 | Those again with curl, browser-like headers, one request at a time per website, 1.2 s pause | 91 more answered fine |
| 3 | Those still failing opened in a real Chromium (PDFs count as fine when a download starts; Google Drive pages are read) | 1,381 opened (the 73 that Chromium got a 429 for were tried again, 6 s apart: all 73 answered 429 again); see the table below |

Final sort of the 1,472 addresses that did not pass the first time (1,471 failed on their own, plus the one "report a problem" link that was opened once and failed with 403 because of the GitHub block):

| Sort | Count | Meaning |
|---|---|---|
| OK after retry | 189 | The first failure was rate limiting or a flaky connection |
| **Dead** | 5 | Site name does not exist, or Google Drive says the file does not exist |
| Server error | 1 | The site answered 5xx |
| Needs access | 6 | Google Drive file that asks you to sign in or request access |
| Blocked (403) | 1198 | The site refuses scripts AND headless Chromium (almost all sit behind Cloudflare). **Cannot tell** if the file is there; I did not call these dead |
| Rate limited (429) | 73 | Too many asks; cannot tell |
| Unclear | 0 | |

Blocked / rate-limited websites with the most addresses: drive.google.com (73), www.psusd.us (34), www.pbvusd.k12.ca.us (22), www.fcusd.org (21), www.santaclarausd.org (21), www.tracy.k12.ca.us (18), www.pleasantvalleysd.org (18), www.luhsd.net (17), www.husd.net (17), www.natomasunified.org (17), www.orangeusd.org (16), www.mylusd.org (15), www.lawndalesd.net (14), www.mcoe.org (14), www.svesd.net (14).

### Dead
| District | Link | What happened | Behind a Found verdict? |
|---|---|---|---|
| Carmel Unified | https://ca01000917.schoolwires.net/site/handlers/filedownload.ashx?moduleinstanceid=6251&dataid=28502&FileN... | ERR_NAME_NOT_RESOLVED | no |
| Carmel Unified | https://ca01000917.schoolwires.net/site/handlers/filedownload.ashx?moduleinstanceid=6251&dataid=16703&FileN... | ERR_NAME_NOT_RESOLVED | no |
| Carmel Unified | https://ca01000917.schoolwires.net/site/handlers/filedownload.ashx?moduleinstanceid=6251&dataid=16702&FileN... | ERR_NAME_NOT_RESOLVED | no |
| Davis Joint Unified | https://drive.google.com/file/d/1471vEEZ6covx0f9sLsAb9icMFzNkKl1u/view | drive: file does not exist | no |
| Davis Joint Unified | https://drive.google.com/file/d/15exPa4S3gMJ_s-CzacknuoC6qhpj37pz/view | drive: file does not exist | no |

### Server error
| District | Link | What happened | Behind a Found verdict? |
|---|---|---|---|
| Sylvan Union Elementary | https://drive.google.com/embeddedfolderview?id=15NQWRgbQas6B_Fe7HUMNqvYES3NuYUdI | HTTP 500 | no |

### Google Drive files that need sign-in or access
| District | Link | What happened | Behind a Found verdict? |
|---|---|---|---|
| Yuba City Unified | https://drive.google.com/file/d/1J20wNIaULp6qK9OOLjdUqRudLVyzLCIx/view | Drive asks for access | **yes** |
| Yuba City Unified | https://drive.google.com/file/d/1VxFMYQgtYTVCc04QP_VD1wNUgsrhKcDa/view | Drive asks for access | no |
| Trinity County Office of Education | https://drive.google.com/file/d/13x9OyJOYl5CLaPaeHEYmvycHAqB6PAfg/view | Drive asks for access | no |
| Mountain Valley Unified | https://drive.google.com/file/d/1LAC1D0PHN_FjEL-SRasmvDFp3BLJEul2/view | Drive asks for access | no |
| Esparto Unified | https://drive.google.com/file/d/1T4zOZsmzk-lO0ohpeRyP7hUeQzvF4xV4/view | Drive asks for access | no |
| Esparto Unified | https://drive.google.com/file/d/13mudRr-8mSO7_1g0woNVJ-ckCDwt6P4i/view | Drive asks for access | no |

**A "yes" in the last column matters:** the finding says Found and the crawler opened that file on its crawl date, but today Drive asks for access (it may have been shared with "anyone with the link" then and changed since, or Drive treats this Mac differently). Only a person opening it signed out can tell. I did not change any verdict.


### The statutes and the paper the site cites
| Link | Script | What it is |
|---|---|---|
| leginfo.legislature.ca.gov (EC 48980, EC 48985) | 403 to scripts and to headless Chromium | The state's own law site refuses automated visits. It opens for people. Same text: california.public.law/codes/education_code_section_48985 (HTTP 200) |
| doi.org/10.1145/2993420 | 403 | doi.org forwards to dl.acm.org, which refuses scripts. The DOI is the ACM one for the CACM paper |
| law.cornell.edu 5 CCR 11316, auditor.ca.gov 2005-137.pdf, verapdf.org | 200 | fine |

## What to do about it
1. The **dead** list above: each is a notice or handbook file that did not load on Dec 19 (the file or the whole site name is gone; 3 are a site name that no longer resolves, which could also be a DNS problem on this Mac, so check those from another network). The finding rows say what the crawler saw on its date, so the
   verdicts stay. If one of them sits behind a Found verdict (last column), the district page still says "Found" on the crawl date; re-run the crawler for that district before any re-publish.
2. The blocked sites are almost all Cloudflare-fronted district sites. A real person can open them; a script cannot. If the owner wants those checked, it takes a person or a residential-IP browser run.
