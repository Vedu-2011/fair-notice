# Try Fair Notice — a judge's path (about 3 minutes)

Live site: `{{DEMO_URL}}` (the link to paste is in docs/SUBMIT-CHECKLIST.md). Everything below works with a mouse, with a
keyboard alone (Tab, Enter, Space) and at 375 pixels wide. Data: district websites checked Dec 12–13, 2026; CDE language files
for 2025-26.

## The 60-second version (3 clicks)
1. **Open the home page `/`.** Read the first story: Irvine Unified has 20 schools where 15 percent or more of students speak
   Chinese, so its yearly notice of parent rights must also go out in Chinese. The only copy I found online is the English one.
   Click **"Read what I found for Irvine Unified"**.
2. **On the Irvine page (`/district/30736500000000`)**, the answer line comes first, then one row per required language with its
   verdict and the reason. Scroll to **"What a screen reader does with these files"**: it says in plain words what a screen
   reader will probably do with the 80-page English PDF (no tags, so it guesses the reading order).
3. **Open "How it works" (`/method`)** and jump to **"How often is it right?"**: the blind accuracy check, with its misses shown,
   and **"Where AI helps, and where code decides"**.

## If you have two more minutes
- **Search.** On the home page, type part of any California district or school name (try "fremont", "oakland" or
  "los angeles"). Results show as you type; Enter opens the first one.
- **A "Found" example.** San Francisco Unified (search "san francisco unified"): Arabic, Chinese and Spanish are all Found, and
  each row links to the file I opened. A
  "Found (link only)" row means I saw a link that names the language and the year but did not open the file, and the page says so.
- **A "Can't tell" example.** Los Angeles Unified (search "los angeles unified"): its 2026-27 handbooks sit on a file host that no
  page within 3 clicks links to, so my crawler never found them. The answer is Can't tell, not Not found online.
- **"What you can do"** on any district page: a letter a parent can copy to ask the district for the notice in their language. It
  comes in English and thirteen other languages; each translated one says it was machine-translated and that no person checked it.
- **`/languages`**: every language that is required somewhere in California, how many district pairs, and what was found.
- **Keyboard only.** Press Tab on any page: the first stop is "Skip to main content". Every status is written as a word; its color
  and small shape only repeat the word.

## What to keep in mind
- Every verdict is about what is **posted online**. A district can send notices on paper or through an app. The site never says a
  district broke the law, and every page says posting online is not the only way.
- "Can't tell" is the biggest group on purpose: when the crawler couldn't open or read a file (often because robots.txt asked it
  not to), I don't guess.
- Every number on the site is computed from the published files in `public-data/live/`. Nothing is typed in by hand.
