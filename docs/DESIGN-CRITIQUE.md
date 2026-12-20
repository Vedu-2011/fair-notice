# Design critique, round 3 (motion) — ui4 job 030

Recordings: `~/Hackathons/_coord/design/after/fair-notice-r3-start/` (start) and `fair-notice-r3-loop1/` and so on (each loop).
Each folder has load-*.jpg (frames from the first 4 s, pulled from the study .webm) and scroll-*.jpg (one per 700 px of scroll).
Benchmark: `~/Hackathons/_coord/design/benchmarks/juanmora/`. The Awwwards Sites of the Day page answered 403 to the headless
browser, so juanmora.co is the only benchmark (the job allows this).

## Start (commit ed03404, Dec 19 2026)

### Fresh-eyes scores (subagent shown only the frames, no other context)
| Score | Start |
|---|---|
| First-5-seconds motion | 5 |
| Scroll motion | 4 |
| Type | 6 |
| Color / glow | 4 |
| 3D object | 3 |
| Looks dated (lower is better) | 6 |
| Looks AI-made (lower is better) | 6 |

What it found, by frame:
- load-0.3 → 0.6: the headline rises from a mask, but it's over by 0.6 s and nothing frames it. No preloader or wipe. Juanmora holds a
  preloader for about 2.5 s, so its reveal feels like an event.
- load-1.2 → 1.6: the count jumps 84 → 228 and stops. Too fast to read as counting.
- load-1.6 → 4.0: the paper pops in at full size, then wobbles. A pop-in followed by an idle sway doesn't feel planned.
- scroll-02 → 04: the pinned steps are the right idea, but each state is a static swap in empty space. No progress marker, and no shared object moving through them.
- scroll-01, 05: dead gaps of about 300 px. scroll-07 → 12: nothing moves (map, list, footer). Three identical last frames.
- scroll-00: the story's display paragraph is a 7-line wall. scroll-08/09: 66 county rows read like a spreadsheet.
- Color: a muddy brown vignette on navy reads as a dirty screen. The navy hero cuts hard to pale blue-gray. The red and green badges on pale gray look like a stock admin panel.
- 3D: a flat rectangle with blurry text, no depth or real light. Red dashed box on its back looks like a debug outline.
- Dated: masking tape on papers (skeuomorphic), the "Point at a county…" box, the pale gov-site body.
- AI-made: the "What I found" stats block (two columns, top rule, big number), and the 3-column disclosure grid with mini bars.
Top fixes it asked for: a real beginning (curtain wipe, slower counts, paper eases in last, no wobble). One lit sheet that carries
through the steps. Close the dead space and scrub the story text. Make the lower page move. Swap the brown vignette for a gold glow,
and bring navy into the body so the page doesn't feel like two sites.

### impeccable critique (craft floor)
- Motion is scattered across three systems: CSS `.reveal` keyframes (520 ms, 70 ms stagger), GSAP SplitText, a separate count-up,
  and the 3D mounting on idle (about 1.2–1.6 s) with no entrance. Not one authored moment.
- Skeuomorphic surfaces break the "committed world": tape strips, dashed EmptySpace boxes, rotated stickers, taped step panels.
- The body flips to a pale wall after the hero, so the dark "door" world is only one screen deep.
- Display is a high-contrast serif. The job brief asks for a huge, tight grotesk (the brief wins).

### design-taste-frontend
- The opening is clear in 3 s (question + search). Keep it.
- Skip: badges as decoration, the uppercase-label look, the stats-trio feel in "What I found". Serif only for a supplied identity: the brief now asks for a grotesk.

### improve-animations (audit, read-only)
| # | Severity | Where | Finding | Fix |
|---|---|---|---|---|
| 1 | HIGH | notice-stage.tsx (idle mount) | The 3D object pops in when the browser is idle, outside any sequence | Mount right after fonts load. Give it an eased entrance (scale, turn, rise) started by the load timeline |
| 2 | HIGH | globals.css .reveal + motion-provider splitReveals/countUps | Three separate clocks for one load | One GSAP timeline (CustomEase), 1.8–2.5 s total |
| 3 | MEDIUM | countUps | 1.4 s power3 at 0.35 s: most of the count shows in the first 300 ms | Longer, gentler out-ease, started after the headline lands |
| 4 | MEDIUM | pinnedSteps | Opacity swaps only, so nothing physical carries between steps | The 3D sheet turns with the scrub. Add a progress rail |
| 5 | LOW | lower page | No scroll motion after the steps | Scrubbed text fill on the story. Counts and the map reveal on entry |
Cleared: reduced motion (every system checks it), transform/opacity-only keyframes, no transition-all.

## Loops (production build, `next start` on 3114, Dec 20 2026)

Each loop: a new subagent that saw only that loop's frames (no code, no earlier scores).

| Score | Start | Loop 1 (a1ae21f) | Loop 2 (00f25b5) | Loop 3 (ba54966) |
|---|---|---|---|---|
| First-5-seconds motion | 5 | 4 | 5 | 4 |
| Scroll motion | 4 | 5 | 6 | 4 |
| Type | 6 | 6 | 6 | 6 |
| Color / glow | 4 | 4 | 4 | 4 |
| 3D object | 3 | 4 | 5 | 3 |
| Looks dated (lower is better) | 6 | 6 | 5 | 5 |
| Looks AI-made (lower is better) | 6 | 6 | 6 | 6 |

The target (every score 8+, dated and AI-made 3 or lower) was NOT reached in the 3 loops the job allows. The scores move about
one point between judges looking at nearly the same page, so a single loop's change is within noise.

What each loop fixed:
- Loop 1 → 2: the search box is focusable during the opening (hero items fade with opacity, not visibility; a keyboard test
  caught it). No aria-label on the story paragraph (SplitText `aria: "none"`; axe caught it). The curtain slides up as one
  panel. A lit rim instead of a wide brown haze. Brighter, warm paper. Icon-only PDF badges (the face drew "✕✗"). Steps
  heading and words grouped beside the sheet.
- Loop 2 → 3: solid nav capsule, a tighter and dimmer glow behind the sheet, a wider sheet column, a quicker curtain.
  (A taller hero stage pushed the sheet below the fold, so I reverted it; its frames are in `after/_old/`.)
- After loop 3: the headline line masks clipped descenders ("g" in "rights" stayed cut). Fixed with padding plus negative
  margins. Final frames: `after/fair-notice-r3-final/`.

What every judge kept asking for (bigger than one job's polish):
1. The light "wall" half (facts, map, county list) has no motion and reads like a data report. Count 228 / 160 up on
   enter, fill the map as it arrives, fold the 66-row county list by default.
2. The hero sheet is small and its front face is a blurred picture. Make the readable "owed" face the hero face, or
   make the sheet much bigger.
3. The opening is "a template" (logo + bar + wipe). An opening about the product (the notice turning through languages)
   would score higher.
4. Mid-turn the sheet goes edge-on (a thin sliver) while the old step text blurs out: a weak frame.
5. Floating pill nav + big-number-beside-small-text + rounded light card = read as AI-made by every judge.
