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
Filled in after step 6 (see below).
