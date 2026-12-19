// Video polish clips (Dec 17-18, 2026): longer, on-screen proof for the numbers spoken at 1:40-2:22, and a crisp phone clip.
// Same setup as record.mjs (local production server on :3032 built with FN_DATA=live). Run:
//   node scripts/clips/record-polish.mjs [shotId ...]
// Clips go to ~/Hackathons/Hack4Service/_video/clips (outside git).
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";

const BASE = process.env.CLIP_BASE ?? "http://localhost:3032";
const OUT = process.env.CLIP_OUT ?? join(homedir(), "Hackathons/Hack4Service/_video/clips");
const IRVINE = "/district/30736500000000";
const DESKTOP = { width: 1440, height: 900 };
const TEAL = "#14544a";

const wait = (page, ms) => page.waitForTimeout(ms);
const CURSOR_JS = `
  addEventListener("DOMContentLoaded", () => {
    const dot = document.createElement("div");
    dot.setAttribute("aria-hidden", "true");
    dot.style.cssText = "position:fixed;z-index:2147483647;width:22px;height:22px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.95);border:3px solid #111;pointer-events:none;left:-50px;top:-50px;box-shadow:0 2px 6px rgba(0,0,0,.35)";
    document.documentElement.appendChild(dot);
    addEventListener("mousemove", (e) => { dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; }, true);
  });`;

const SCROLL_FN = ([target, dur]) =>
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
  });
const scrollToY = (page, y, ms = 1800) => page.evaluate(SCROLL_FN, [y, ms]);
const scrollBy = async (page, dy, ms) => scrollToY(page, (await page.evaluate(() => scrollY)) + dy, ms);
async function scrollToEl(page, loc, { offset = 110, ms = 1800 } = {}) {
  const y = await loc.first().evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await scrollToY(page, y - offset, ms);
}
async function glide(page, loc, steps = 45) {
  const box = await loc.first().boundingBox();
  if (!box) throw new Error("glide target not visible");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps });
}
// Teal ring around an element (only one at a time), so the eye goes to the number being spoken.
const ring = (loc) =>
  loc.first().evaluate((el, color) => {
    document.querySelectorAll("[data-ring]").forEach((e) => { e.style.outline = ""; e.removeAttribute("data-ring"); });
    el.setAttribute("data-ring", "1");
    el.style.outline = `5px solid ${color}`; el.style.outlineOffset = "5px"; el.style.borderRadius = "8px";
  }, TEAL);
const clearRing = (page) => page.evaluate(() => document.querySelectorAll("[data-ring]").forEach((e) => { e.style.outline = ""; e.removeAttribute("data-ring"); }));
// The card around a card heading
const cardOf = (page, text) => page.getByText(text).first().locator("xpath=ancestor::*[self::div or self::li or self::section][1]");

const SHOTS = [
  // voice 1:36-1:58: "How sure am I? ... 27 out of 27 ... Not found online was right 28 out of 37"
  { id: "13a", file: "13a-method-accuracy-held", line: "4 Results: 27 of 27 (ring 1), 28 of 37 (ring 2) on /method 'How often is it right?'", async run(p, T) {
    await p.goto(BASE + "/method"); await wait(p, 600);
    await scrollToEl(p, p.locator("#accuracy-heading"), { offset: 60, ms: 1800 });
    await T(6.4);
    const found = cardOf(p, "Found: right 27 of 27");
    await glide(p, found.locator("xpath=.//*[1]"), 40); await ring(found);
    await T(15.7);
    const nf = cardOf(p, "Not found online: right 28 of 37");
    await glide(p, nf.locator("xpath=.//*[1]"), 40); await ring(nf);
    await T(24.5);
  } },
  // voice 1:57-2:03: "Of the 455 notice PDFs I opened, 284 have tags a screen reader reads" (home numbers panel)
  { id: "13b", file: "13b-home-pdf-numbers", line: "5 Impact: home panel '1 of 455 pass the full test; 284 of the 455 have tags'", async run(p, T) {
    await p.goto(BASE + "/"); await wait(p, 600);
    await scrollToEl(p, p.locator("#fact-reader"), { offset: 120, ms: 1400 });
    await T(2.2);
    const col = cardOf(p, "284 of the 455 have tags");
    await glide(p, p.getByText("284 of the 455 have tags"), 30); await ring(col);
    await T(7.5);
  } },
  // voice 2:03-2:09: "and 1 of 455 passed the full PDF/UA test" (method page: how the numbers fit together)
  { id: "13d", file: "13d-method-pdf-counts", line: "5 Impact: /method 'How the numbers fit together': 455 opened, 284 tags, 1 passed", async run(p, T) {
    await p.goto(BASE + "/method"); await wait(p, 600);
    await scrollToEl(p, p.getByText("How the numbers fit together").first(), { offset: 40, ms: 1400 });
    await T(2.4);
    const right = cardOf(p, "Only the yearly parent rights notice");
    await glide(p, right.locator("xpath=.//*[1]"), 30); await ring(right);
    await T(7.0);
  } },
  // voice 2:09-2:17: "Where I found no notice, 69,128 students speak that language." (the number gets a lower-third in the cut)
  { id: "13c", file: "13c-languages-not-found", line: "5 Impact: /languages table; 'Not found online' column (69,128 is added as a lower-third in build.py)", async run(p, T) {
    await p.goto(BASE + "/languages"); await wait(p, 600);
    await scrollToEl(p, p.locator("#by-language-heading"), { offset: 40, ms: 1500 });
    await T(2.4);
    const th = p.getByRole("columnheader", { name: /Not found online/ }).first();
    await glide(p, th, 35); await ring(th);
    await T(5.0); await scrollBy(p, 240, 2600);
    await T(9.5);
  } },
  // keyboard clip trimmed from the older clip 10; zoom from 11z. Phone clip is recorded by screenshots (see below).
];

async function recordVideoShot(browser, shot) {
  const tmp = join(OUT, `.tmp-${shot.id}`);
  rmSync(tmp, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: DESKTOP, recordVideo: { dir: tmp, size: DESKTOP } });
  await ctx.addInitScript(CURSOR_JS);
  const page = await ctx.newPage();
  const t0 = Date.now();
  const T = async (s) => { const d = s * 1000 - (Date.now() - t0); if (d > 0) await page.waitForTimeout(d); };
  await page.mouse.move(DESKTOP.width * 0.72, DESKTOP.height * 0.78);
  await shot.run(page, T);
  const seconds = (Date.now() - t0) / 1000;
  const video = page.video();
  await ctx.close();
  renameSync(await video.path(), join(OUT, `${shot.file}.webm`));
  rmSync(tmp, { recursive: true, force: true });
  console.log(`ok  ${shot.file}.webm  ${seconds.toFixed(1)}s`);
}

// Phone clip, crisp: a 375 x 500 CSS px viewport at 2x, captured as screenshots while the page scrolls by itself.
// (Playwright's own video would be 1x and soft.) Frames are joined with their real timestamps.
async function recordPhone(browser) {
  const dir = join(OUT, ".tmp-phone");
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 500 }, deviceScaleFactor: 2, isMobile: false });
  const page = await ctx.newPage();
  await page.goto(BASE + IRVINE); await wait(page, 900);
  const stamps = [];
  const t0 = Date.now();
  const grab = async () => { const i = stamps.length; await page.screenshot({ path: join(dir, `f${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 92 }); stamps.push((Date.now() - t0) / 1000); };
  // hold at the top (0.9 s), glide down the page (5 s), hold (1 s)
  const until = async (s) => { while ((Date.now() - t0) / 1000 < s) await grab(); };
  await until(0.9);
  const scrolling = scrollToY(page, 980, 5200);
  await until(6.1);
  await scrolling;
  await until(7.4);
  await ctx.close();
  // concat list with real durations
  let list = "";
  stamps.forEach((s, i) => { const d = (stamps[i + 1] ?? s + 0.1) - s; list += `file 'f${String(i).padStart(4, "0")}.jpg'\nduration ${d.toFixed(4)}\n`; });
  list += `file 'f${String(stamps.length - 1).padStart(4, "0")}.jpg'\n`;
  writeFileSync(join(dir, "list.txt"), list);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(dir, "list.txt"), "-vf", "fps=30", "-c:v", "libvpx-vp9", "-b:v", "3M", "-an", join(OUT, "11c-phone-375-crisp.webm")]);
  rmSync(dir, { recursive: true, force: true });
  console.log(`ok  11c-phone-375-crisp.webm  ${stamps.length} frames, ${stamps.at(-1).toFixed(1)}s`);
}

const wanted = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
for (const shot of SHOTS) if (!wanted.length || wanted.includes(shot.id)) await recordVideoShot(browser, shot);
if (!wanted.length || wanted.includes("11c")) await recordPhone(browser);
await browser.close();
