// Records each docs/SHOTLIST.md shot as a short .webm (Playwright, 1440x900) for the demo video.
// Needs a local production server on :3032 built with FN_DATA=live:
//   FN_DATA=live npx next build --webpack && FN_DATA=live npx next start -p 3032 &
// Worktree gotcha: node_modules is a symlink outside the repo, so the default (Turbopack) build fails with "Could not find the
// Next.js package". Add  turbopack: { root: "/Users/<you>/Hackathons" }  to next.config.ts for the build only, then revert it.
// Do NOT use `next build --webpack` for clips: that build skips Tailwind and the pages come out unstyled.
// Run:  node scripts/clips/record.mjs [shotId ...]      (no ids = all shots)
// Stop the server by port only:  lsof -ti tcp:3032 -sTCP:LISTEN | xargs kill
// Clips go to ~/Hackathons/Hack4Service/_video/clips (outside git; the folder carries its own .gitignore of "*").
import { mkdirSync, writeFileSync, readFileSync, renameSync, existsSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";

const BASE = process.env.CLIP_BASE ?? "http://localhost:3032";
const OUT = process.env.CLIP_OUT ?? join(homedir(), "Hackathons/Hack4Service/_video/clips");
const IRVINE = "/district/30736500000000";
const LOS_ANGELES = "/district/19647330000000"; // has AI-suggested language labels
const MIN_S = 4;
const MAX_S = 15;
const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 375, height: 812 };

// The Irvine 2026-27 notice card (80 pages) on its district page.
const irvineCard = (p) => p.locator("li").filter({ hasText: "80 pages" }).filter({ has: p.locator("summary") }).first();
const wait = (page, ms) => page.waitForTimeout(ms);

// Fake cursor so viewers can follow the mouse. It only moves with mouse events, never jumps while scrolling.
const CURSOR_JS = `
  addEventListener("DOMContentLoaded", () => {
    const dot = document.createElement("div");
    dot.setAttribute("aria-hidden", "true");
    dot.style.cssText = "position:fixed;z-index:2147483647;width:22px;height:22px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.95);border:3px solid #111;pointer-events:none;left:-50px;top:-50px;box-shadow:0 2px 6px rgba(0,0,0,.35)";
    document.documentElement.appendChild(dot);
    addEventListener("mousemove", (e) => { dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; }, true);
  });`;

// Eased scroll done inside the page with requestAnimationFrame: no wheel jumps, no cursor movement.
async function scrollToY(page, y, ms = 1800) {
  await page.evaluate(
    ([target, dur]) =>
      new Promise((resolve) => {
        const start = scrollY;
        const max = document.documentElement.scrollHeight - innerHeight;
        const to = Math.max(0, Math.min(target, max));
        const t0 = performance.now();
        const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
        const tick = (now) => {
          const t = Math.min(1, (now - t0) / dur);
          scrollTo(0, start + (to - start) * ease(t));
          t < 1 ? requestAnimationFrame(tick) : resolve();
        };
        requestAnimationFrame(tick);
      }),
    [y, ms],
  );
}
async function scrollBy(page, dy, ms) {
  await scrollToY(page, (await page.evaluate(() => scrollY)) + dy, ms);
}
async function scrollToEl(page, loc, { offset = 110, ms = 1800 } = {}) {
  const y = await loc.first().evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await scrollToY(page, y - offset, ms);
}
// Glide the mouse to the middle of an element in many small steps.
async function glide(page, loc, steps = 45) {
  const box = await loc.first().boundingBox();
  if (!box) throw new Error("glide target not visible");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps });
}

const SHOTS = [
  { id: "01", file: "01-irvine-notice-card", line: "1 Problem: 'I found the English notice for 2026-27, 80 pages with no tags'", async run(p) {
    await p.goto(BASE + IRVINE); await wait(p, 1800);
    await scrollToEl(p, irvineCard(p), { offset: 140, ms: 2400 }); await wait(p, 3200);
    await scrollToEl(p, p.locator("#lang-chinese"), { offset: 60, ms: 2000 }); await wait(p, 3200);
  } },
  { id: "02", file: "02-irvine-pdf-checks", line: "1 Problem: 'no tags' (the PDF checks box, failed rules)", async run(p) {
    await p.goto(BASE + IRVINE); await wait(p, 1200);
    const card = irvineCard(p);
    await scrollToEl(p, card, { offset: 100, ms: 2000 });
    const sum = card.locator("summary");
    await glide(p, sum); await wait(p, 400); await sum.click(); await wait(p, 600);
    await scrollBy(p, 260, 1500); await wait(p, 4000);
  } },
  { id: "03", file: "03-home-search", line: "2 Demo: 'I built Fair Notice. It reads California's own data files'", async run(p) {
    await p.goto(BASE + "/"); await wait(p, 4200); // the Irvine story at the top of the new home page
    const box = p.getByRole("searchbox").first();
    await scrollToEl(p, box, { offset: 260, ms: 1500 });
    await glide(p, box); await box.click(); await box.pressSequentially("Irvine", { delay: 170 }); await wait(p, 2200);
  } },
  { id: "04", file: "04-irvine-notice-list", line: "2 Demo: 'opens the PDFs it finds. Each language gets one of three answers'", async run(p) {
    await p.goto(BASE + IRVINE); await wait(p, 1200);
    await scrollToEl(p, p.locator("#answer-heading"), { offset: 40, ms: 2200 }); await wait(p, 2200);
    await scrollBy(p, 520, 2600); await wait(p, 2600);
  } },
  { id: "05", file: "05-hear-it", line: "2 Demo: 'Each district page has a section called What a screen reader does with these files'", async run(p) {
    await p.goto(BASE + IRVINE); await wait(p, 1000);
    await scrollToEl(p, p.locator("#hear-heading"), { offset: 40, ms: 2600 }); await wait(p, 2500);
    await scrollBy(p, 360, 3000); await wait(p, 2500);
  } },
  { id: "06", file: "06-languages-and-request", line: "2 Demo: 'Each language gets one answer: Found, Not found online, or Can't tell' (also shows the request letter; not in the v4 voice-over)", async run(p) {
    await p.goto(BASE + IRVINE); await wait(p, 1000);
    await scrollToEl(p, p.locator("#langs-heading"), { offset: 40, ms: 1800 }); await wait(p, 2200);
    await scrollToEl(p, p.locator("#do-heading"), { offset: 40, ms: 2200 }); await wait(p, 800);
    await glide(p, p.locator("select").last(), 30); await wait(p, 1000);
    await scrollBy(p, 300, 1500); await wait(p, 1200);
  } },
  { id: "07", file: "07-method-steps", line: "3 How it works: 'The rule is plain code ... respects robots dot text'", async run(p) {
    await p.goto(BASE + "/method"); await wait(p, 1500);
    await scrollBy(p, 1500, 4500); await wait(p, 900);
    await scrollBy(p, 1500, 4500); await wait(p, 900);
  } },
  { id: "08", file: "08-ai-label-note", line: "3 How it works: 'Claude Haiku proposes a label, and the page marks it'", async run(p) {
    await p.goto(BASE + LOS_ANGELES); await wait(p, 1200);
    // The AI note sits inside the "Handbooks, other documents" box, which starts closed: open it first.
    const more = p.locator("summary").filter({ hasText: "Handbooks, other documents" }).first();
    await scrollToEl(p, more, { offset: 300, ms: 2400 });
    await glide(p, more, 35); await wait(p, 300); await more.click(); await wait(p, 500);
    await scrollToEl(p, p.getByText("Language suggested by an AI helper").first(), { offset: 330, ms: 2200 }); await wait(p, 3500);
  } },
  { id: "09a", file: "09a-home-language-numbers", line: "4 Results: '[pairs] district-and-language pairs are required. I found a notice for ...'", async run(p) {
    await p.goto(BASE + "/"); await wait(p, 1200);
    await scrollToEl(p, p.locator("#fact-language"), { offset: 120, ms: 2600 }); await wait(p, 5500);
  } },
  { id: "09b", file: "09b-method-accuracy", line: "4 Results: 'How sure am I? Two AI checkers ... Found was right 27 of 27 ... not a new blind test'", async run(p) {
    await p.goto(BASE + "/method"); await wait(p, 1000);
    await scrollToEl(p, p.locator("#accuracy-heading"), { offset: 60, ms: 3000 }); await wait(p, 4500);
    await scrollBy(p, 360, 2400); await wait(p, 2200);
  } },
  { id: "09", file: "09-home-access-numbers", line: "5 Impact: 'Of the 455 notice PDFs I opened, 284 have tags ...'", async run(p) {
    await p.goto(BASE + "/"); await wait(p, 1200);
    await scrollToEl(p, p.locator("#fact-reader"), { offset: 120, ms: 2600 }); await wait(p, 6500);
  } },
  { id: "10", file: "10-keyboard-only", line: "6 Accessibility: 'It works with only a keyboard'", async run(p) {
    await p.goto(BASE + IRVINE); await wait(p, 1500);
    for (let i = 0; i < 20; i++) { await p.keyboard.press("Tab"); await wait(p, 420); }
    await wait(p, 800);
  } },
  { id: "11", file: "11-phone-375", line: "6 Accessibility: 'at 375 pixels wide' (phone size)", size: PHONE, async run(p) {
    await p.goto(BASE + "/"); await wait(p, 1500);
    await scrollBy(p, 1200, 3500); await wait(p, 600);
    await p.goto(BASE + IRVINE); await wait(p, 1200);
    await scrollBy(p, 1300, 3500); await wait(p, 1200);
  } },
  { id: "11z", file: "11z-zoom-200", line: "6 Accessibility: 'and at 200 percent zoom' (720x450 CSS px at 2x = browser zoom 200)", size: { width: 720, height: 450 }, scale: 2, async run(p) {
    await p.goto(BASE + IRVINE); await wait(p, 1500);
    await scrollBy(p, 1100, 4200); await wait(p, 1500);
  } },
];
// Shot 12 (axe passing) is a terminal capture, not a browser clip: run `npm run e2e` and screen-record it by hand.

const wanted = process.argv.slice(2);
const todo = wanted.length ? SHOTS.filter((s) => wanted.includes(s.id)) : SHOTS;
const unknown = wanted.filter((id) => !SHOTS.some((s) => s.id === id));
if (unknown.length) { console.error(`unknown shot id(s): ${unknown.join(", ")}`); process.exit(1); }
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, ".gitignore"), "*\n");
const browser = await chromium.launch();
const report = [];
let failed = false;
for (const shot of todo) {
  const size = shot.size ?? DESKTOP;
  const tmp = join(OUT, `.tmp-${shot.id}`);
  rmSync(tmp, { recursive: true, force: true });
  const ctx = await browser.newContext({
    viewport: size,
    deviceScaleFactor: shot.scale ?? 1,
    recordVideo: { dir: tmp, size }, // Playwright pads (grey) if the video is bigger than the viewport, so record at viewport size
  });
  await ctx.addInitScript(CURSOR_JS);
  const page = await ctx.newPage();
  const t0 = Date.now();
  let shotFailed = false;
  try {
    await page.mouse.move(size.width * 0.7, size.height * 0.75);
    await shot.run(page);
    const spent = (Date.now() - t0) / 1000;
    if (spent < MIN_S) await wait(page, (MIN_S - spent) * 1000 + 500);
  } catch (err) {
    shotFailed = true;
    console.error(`shot ${shot.id} FAILED: ${err.message}`);
  }
  const seconds = (Date.now() - t0) / 1000;
  const video = page.video();
  await ctx.close();
  const target = join(OUT, `${shot.file}.webm`);
  if (video) renameSync(await video.path(), target);
  // Zoom shot: the page is 720x450 CSS px at 2x. Upscale the recording to 1440x900 so it matches the other clips.
  if (shot.scale && existsSync(target)) {
    const big = join(OUT, `.big-${shot.id}.webm`);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", target, "-vf", `scale=${size.width * shot.scale}:${size.height * shot.scale}:flags=lanczos`, "-c:v", "libvpx-vp9", "-b:v", "2M", big]);
    renameSync(big, target);
  }
  rmSync(tmp, { recursive: true, force: true });
  const ok = !shotFailed && seconds >= MIN_S && seconds <= MAX_S;
  if (!ok) failed = true;
  report.push({ id: shot.id, file: `${shot.file}.webm`, seconds: Math.round(seconds * 10) / 10, ok, line: shot.line });
  console.log(`${ok ? "ok " : "BAD"} ${shot.file}.webm  ${seconds.toFixed(1)}s`);
}
await browser.close();
// Keep entries from earlier partial runs; this run's entries replace the same ids.
const indexPath = join(OUT, "clips.json");
const earlier = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, "utf8")) : [];
const merged = [...earlier.filter((e) => !report.some((r) => r.id === e.id)), ...report];
writeFileSync(indexPath, JSON.stringify(merged.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true })), null, 2));
if (failed) { console.error("some clips failed or are outside 4-15 s"); process.exit(1); }
