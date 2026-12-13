# SETUP — Hack4Service AccessHack + Ryze Hacks (Fair Notice)
Filled by the lead (owed1) from the planner's job 400 (Dec 12, 2026). It WINS over the "Three lanes" section in
~/Hackathons/CLAUDE.md. prompts/fn-rules.md wins over this file.

## Lanes
- Lanes used: owed1 (lead), owed2, owed3 — all Claude Code. Codex is OFF.
- Lead: owed1 works in the hackathon home folder ~/Hackathons/Hack4Service (branch `next` or feat/* off it).
- owed2: ~/Hackathons/_worktrees/fair-notice--b (branch lane-b)
- owed3: ~/Hackathons/_worktrees/fair-notice--c (branch lane-c)

## Ports
- owed1: 3030
- owed2: 3031
- owed3: 3032

## Agent team
- Off.

## Stack
- Site: Next.js 16.3 or newer (App Router, TypeScript) + Tailwind + shadcn/ui, zod, vitest, Playwright + @axe-core/playwright.
- Pipeline: Python in pipeline/ (crawler + 15% engine). It writes one published JSON set to public-data/<set>/ that the site reads.
- Data switch: FN_DATA=sample|live (default sample).
- Hosting: Vercel project `fair-notice`, PREVIEW deploys from `next` only. Never production until the planner says.

## Plugins / skills / MCPs for this folder
- Turn ON: (none extra)
- Turn OFF: Codex plugin (rule 1 of fn-rules.md: never run codex or /codex:*)

## Special rules
- See prompts/fn-rules.md (code decides, AI proposes; $0 paid API; Found / Not found online / Can't tell only; real data only;
  no private person's details; WCAG 2.2 AA).

## Merge gate changes
- Review = ONE fresh Sonnet subagent given `git diff <base>...HEAD` + the prompt file (no Codex).
- Gate into `next`: typecheck → vitest → next build → Playwright + axe on your port → Sonnet review → merge into next.
- main: only when a planner job says so.
