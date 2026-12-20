# Fair Notice — design direction (redesign-ui, Dec 19 2026)

Written by lane ui4 from `_coord/design/DESIGN-GUIDE.md` section 6 ("the notice taped to the school door").
The planner owns the guide; this file refines it for Fair Notice only.

## The artifact
The yearly parent rights notice **taped to a school door**. A district posts sheets on its door (its website): one per
language. Fair Notice is the person standing in front of that door checking which sheets are up and which spaces are
empty. So the site borrows:

- **The door**: a deep painted navy field. The header, the home hero and the footer are the door.
- **The posted sheet**: plain white letter-size paper, held on by two strips of masking tape, a little crooked. When I have
  the real first page of the district's PDF (public/thumbs/), that picture IS the sheet. Never a drawn fake page on the hero.
- **The empty space where a sheet should be**: a dashed outline the size of a sheet with a red label stuck in it:
  "Not found online".
- **The placard**: the count a parent can read from across the hall, set big like a posted grade card
  ("0 of 2 required languages found online"). It is a count, never a letter grade: the site does not grade districts.
- **Languages side by side**: English first, then every required language, in one row, like sheets along a door.

## Palette (CSS variables in app/globals.css; each color has ONE job)
| Token | Hex | Its one job |
|---|---|---|
| `--door` (dominant) | `#16324F` | The door: header, home hero, footer, buttons and links. |
| `--ink` / `--missing` (accent) | `#B3261E` | "Not found online" and nothing else: the label in an empty space, the cross badge, the empty-slot dashes on paper. |
| `--foreground` (ink) | `#14181D` | Text. |
| `--card` (paper) | `#FFFFFF` | A posted sheet, the search box, anything a person reads up close. |
| `--background` (wall) | `#EEF1F4` | The painted wall around the door (cool gray, never cream). |
| `--found` / `--found-bg` | `#1C6B3A` / `#E1F0E6` | Status color only: "Found". |
| `--unknown` / `--unknown-bg` | `#465063` / `#E3E7EC` | Status color only: "Can't tell". |
| `--tape` | `rgb(236 224 186 / 0.88)` | Material, not a color with meaning: the masking tape strips. |

Contrast (WCAG AA): white on door 12.6:1; `#C9D6E3` small text on door 8.9:1; red on white 6.5:1; white on red 6.5:1;
ink on wall 16:1; muted text `#47505E` on wall 7.4:1. Red is never put straight on the navy as text.

## Type (next/font/google)
- **Noto Serif Display** — headings, the wordmark and the big placard numbers. 800 for display sizes, high contrast like
  the printed heading of an official notice. Assigned in guide section 6.
- **Atkinson Hyperlegible Next** — everything else. The guide names "Atkinson Hyperlegible"; I kept the *Next* cut of the
  same Braille Institute family the site already shipped (same letter shapes, more weights, so 300/400 vs 800 works).
- Scale jumps big: body 18 px / 400, labels 600, h1 up to 88 px / 800, placard numbers up to 120 px / 800.
- Numbers: `font-variant-numeric: tabular-nums` on every count.

## The signature move
**Taped sheets and empty spaces on the door.** A real posted notice held by two tape strips next to dashed empty
spaces that carry a red "Not found online" label. It is the home hero (Irvine Unified from the live data), the
district page's "what a parent gets" block, and the gallery/video frame. Nobody else on his list has it, and it only
makes sense for this subject.

## What I REMOVE from today's home page
1. The cream page and the tan/teal "newsprint" palette (`#f8f5ee`, `#0b5650`, Source Serif 4). Swapped for door/wall/paper.
2. The header tagline under the name and the 4 px black rule: the navy door band replaces both (tagline still in metadata).
3. The mint rounded box around the search and its 18-word visible hint (the hint stays for screen readers via aria-describedby).
4. The Irvine story paragraphs and the 48985 intro on the first screen: the hero now SHOWS Irvine's door; the
   sentences (including the "does not prove it was never sent" caveat) move just below the door, word for word.
5. Gray rounded boxes around the home stat lists (non-clickable cards). They become plain rows.
6. The colored left stripes on the district language cards and the closing quote (a listed tell).
Nothing is deleted from the content: every caveat stays, either right under the door (one short line + "How I got this"
to /method) or in the story/facts sections and on /method as before.

## Slop check (guide section 5) — results
Run Dec 19, 2026 against the live-data production build on port 3114.

- [x] **Squint test: PASS.** Blurred, the home is a navy door band with white paper sheets taped on it and red stickers on
  the empty spaces. It reads as "notices on a door", not as "a cream page with a number".
- [x] **Swap test: PASS.** Put "Owed" or "By the Book" on it and it doesn't fit: the hero is one district's parent-rights
  notices, with the missing languages shown as empty taped-up spaces.
- [x] **Zero section-2 items: PASS.** `git diff origin/next...HEAD | grep -E "indigo|violet|purple|Inter|border-gray-200|hairline"`
  matches only one line, and it's this doc's own sentence "No hairline borders". No ban-list fonts. I removed the
  cream+serif+big-number template, the left accent stripes on quotes, cards and closing lines, the boxed 3-up card grid
  in the method accuracy section, and the boxed stat lists on home. Tinted blocks left in place are real groupings
  (tables, the letter box, details panels), not wrappers around plain text. On the district page, "What a screen reader does" still has
  white panels with tinted rows inside. I left it because it's a real two-column comparison, but it's the closest
  thing left to nested cards. Next pass could flatten it.
- [x] **Hero is real data plus one action: PASS.** It shows Irvine Unified's real English 2026-27 first page (stored thumbnail), its real
  required languages (Chinese, Spanish) as empty spaces marked Not found online, and the real count "0 of 2". The one action is the
  district search. The nav has 4 links plus the language switch.
- [~] **Under 25 words of small text on the first screen: PARTIAL.** I measured it with Playwright: text 18px or smaller inside the
  first viewport. Leaving out the nav (8 words), it's 44 words at 375 and about 51 at 1440, after I moved the sheet file/school lines to screen-reader-only.
  12 of those words are the artifact's own labels (3 language names, 3 "Not found online" stickers). Most of the rest are the hero line
  (district count and check dates) and the caveat. fn-rules says every page must carry the caveat, so I kept it, cut to
  two short sentences. The guide asks for under 25, so this is still a gap, and it's logged as a question for the planner.
- [x] **Before/after screenshots: see step 8** (`_coord/design/after/fair-notice-{375,1440}.jpg`).
- [x] **Tests, typecheck, lint, Playwright + axe: PASS.** typecheck clean; lint 0 errors (9 old warnings in scripts/tests); vitest 274/274; live Playwright 371 passed / 33 skipped (sample-only tests), axe 0 serious/critical at 375 + 1440 in en + es. Sample run: see the handoff.

---

# Round 2 — house style (VEDHANTH-TASTE, juanmora.co feel), job ui4/020, Dec 19 2026

Round 1 (above) stays the base: the door, the taped sheets, the empty spaces, the same palette jobs and font pair.
Round 2 adds the feel and the motion on top. Inspiration only: no juanmora code, images, fonts or text.

## Packages added (step 1)
| Package | Version | License |
|---|---|---|
| gsap (incl. ScrollTrigger, SplitText, CustomEase) | 3.15.1 | GreenSock Standard "no charge" license (gsap.com/standard-license), per the npm README. Free for commercial use since Webflow; all plugins included in the public package. |
| lenis | 1.3.32 | MIT |
| three | 0.187.0 | MIT |
| @react-three/fiber | 9.8.2 | MIT |
| @react-three/drei | 10.7.9 | MIT |
| @types/three (dev) | — | MIT |

## Palette for round 2 (one new color, one job)
| Token | Hex | Job |
|---|---|---|
| `--door` | `#16324F` | still the dominant: hero, capsule nav, footer, buttons |
| `--door-deep` | `#0F2439` | the hero's lower field and the 3D object's shadow side |
| `--hall-light` (new) | `#F3B562` | LIGHT only: the warm glow around the viewport edges, the 3D rim light, the second tone of the huge headline. Never a status. Picked from the masking-tape family so it belongs to the door, not to juanmora's peach. Contrast on door: 7.9:1 (AAA large). |
| `--ink` | `#B3261E` | still "Not found online" and nothing else |
| `--paper` / `--wall` | `#FFFFFF` / `#EEF1F4` | unchanged |

Why not juanmora's cream base: DESIGN-GUIDE bans the cream+serif+big-number template, and round 1 already proved the
navy door passes the squint test. The house "warm base + glow" is met by warm hallway light falling on the navy door.

## First screen (1440)
```
          ( [FN] Find a district  By language  How it works  For researchers | EN/ES )   <- floating capsule
 .-----------------------------------------------------------------------------------.
 | 966 districts checked Dec 12–19                                                     |  warm amber glow
 |  Can every California parent           <- 9–11vw, white, Noto Serif Display 800     |  on the edges
 |  read the notice of their rights?      <- second line in hall-light amber          |
 |                                                                                     |
 |  [ big search box ............ ][Find]          ( 3D: Irvine's real notice, turning  |
 |  0 of 2  Irvine Unified languages found          to show Chinese / Spanish = empty ) |
 '-----------------------------------------------------------------------------------'
   pinned "how it works": 1 find → 2 which languages the law asks → 3 the door → 4 can a reader open it
```
## The ONE memorable thing
The real Irvine Unified notice, as a 3D sheet of paper, slowly turning on the navy door. Its back sides are the
languages the law asks for, and each is blank with a red "Not found online" sticker. It only makes sense for this app.
Fallback (phones < 768px, no WebGL, reduced motion): the round-1 taped door, which is the same real data, flat.

## What I built and the calls I made (round 2)
- **Hero:** the question is two lines at 9vw on laptops ("Can every parent" white, "read their rights?" in hall-light). It's
  shown with SplitText line masks, and the full sentence stays as the h1's screen-reader text. The statewide count (228)
  counts up from 0 in 1.4 s. Everything is done by about 2.2 s, with a CSS fail-safe that shows the text at 2.5 s if JS
  never runs.
- **3D notice (notice-3d.tsx):** Irvine's real stored first page on a paper slab with two translucent tape strips and warm
  rim lights from behind. It turns slowly, also turns with scroll, and tilts toward the pointer (read from the window, so
  the canvas never takes clicks). Each time it turns, the back shows the next required language with its label (Chinese /
  Spanish, "Not found online"). It loads with next/dynamic ssr:false after idle time and fonts. It never shows under 768px,
  with reduced motion, or without WebGL; the flat taped door shows instead and stays in the page as screen-reader text.
  It sits in the right column next to the district count and caveat, so it never covers the headline or the search.
  I left the stored page blurred on purpose: make-thumbs.py blurs it so no name or phone number can be read.
- **Capsule nav:** a fixed navy capsule with a "F" chip in hall-light and the 4 links plus EN/ES. On phones the links
  stay on one row and scroll sideways, with a fade on the right edge.
- **Pinned "The three steps":** uses the method page's own three sentences (en + es already existed, so no new copy). On
  laptops with motion the block pins and each step hands off as you scroll. The pictures are real rows for Irvine
  (languages owed and how many schools, what the search found, the three plain checks on its English PDF). They are
  taped paper, not cards. They are inert and aria-hidden because each step's sentence already says it. Phones and
  reduced motion get the steps stacked.
- **No horizontal/parallax row:** the only list on home is the county list, which is a real table people read. Moving it
  sideways would make it harder to use, so I skipped this optional item.

## Subtraction pass (step 8): removed
1. The edge glow everywhere except the home page's first screen. On the light wall it read as a beige stain.
2. The magnetic-button helper: nothing used it.
3. The "1 / 2 / 3" markers on the steps: the heading already says "The three steps".
Also turned the step panels from rounded cards into taped paper (the guide bans cards around non-clickable blocks).

## Slop check, round 2 (DESIGN-GUIDE section 5)
- [x] Squint: a navy door with a huge white/amber question and a taped paper sheet turning on it. Not a cream page.
- [x] Swap: the turning notice and its language backs only fit this app.
- [x] Section-2 items: no indigo/violet/purple, no Inter, no border-gray, no pill buttons (radius 8–10px, capsule nav is
  18px as a container, not a button), no transition-all. Step panels are taped paper, not cards.
- [x] Hero = real data (Irvine's real page, its 2 required languages, the 228 of 803 count) + one action (search).
- [~] Under 25 small words on the first screen: still PARTIAL, the same as round 1. The date line, the summary (a test
  needs it right under the title) and the caveat (every page must carry it) are each needed. Logged for the planner.
- [ ] Screenshots at 375/1440 and the motion study: see the handoff (they need a production build; the disk was full).
