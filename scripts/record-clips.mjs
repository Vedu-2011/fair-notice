// Records the short, silent, looping clips of the REAL site that the home page shows (the tile row).
// Every frame is a 2x screenshot at a scripted scroll position, so the clips are sharp and loop cleanly.
// Needs a server built with FN_DATA=live, and ffmpeg. Run: node scripts/record-clips.mjs [baseUrl]
// Output: public/clips/<name>-<locale>.mp4 (H.264, no sound) and .jpg (the first frame).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.argv[2] ?? "http://localhost:3124";
const OUT = "public/clips";
const FPS = 24;
const CRF = "32";
const [WIDTH, HEIGHT] = [360, 450];
const OUT_W = 520;
const HOLD_S = 1.1;
const MOVE_S = 1.2;
const PICK_S = 1.6;
const TOP_GAP = 18;
const DISTRICT = "/district/30736500000000"; // Irvine Unified, the district the home page opens with
// stops: "top", or a CSS selector to bring near the top of the frame.
const CLIPS = [
  { name: "district", path: DISTRICT, stops: ["h1", "#answer-heading", "#langs-heading"] },
  { name: "hear", path: DISTRICT, stops: ["#hear-heading", "+260"] },
  // The tool at work: the request letter rewritten in one language after another.
  { name: "letter", path: DISTRICT, stops: ["label:has(+ select), select"], pick: ["zh-Hans", "es", "vi"], size: [460, 575], outW: 880 },
  { name: "languages", path: "/languages", stops: ["#by-language-heading", "+300", "+300"] },
  { name: "print", path: `${DISTRICT}/print`, stops: [".print-sheet", "+260"] },
];
// A clean frame: no floating bars, nothing moving by itself.
const CLEAN_CSS = `.site-header,.edge-glow,nextjs-portal{display:none!important} *{animation:none!important;transition:none!important;scroll-behavior:auto!important}`;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
await Promise.all(["en", "es"].map(async (locale) => {
  for (const clip of CLIPS) {
    const [w, h] = clip.size ?? [WIDTH, HEIGHT];
    const outW = clip.outW ?? OUT_W;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(`${BASE}${locale === "es" ? "/es" : ""}${clip.path}`, { waitUntil: "networkidle" });
    await page.addStyleTag({ content: CLEAN_CSS });
    await page.evaluate(() => document.fonts.ready);
    const ys = await page.evaluate(({ stops, gap }) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      let y = 0;
      return stops.map((stop) => {
        if (stop === "top") y = 0;
        else if (stop.startsWith("+")) y += Number(stop);
        else {
          const el = document.querySelector(stop);
          if (!el) throw new Error(`no element for ${stop}`);
          y = el.getBoundingClientRect().top + window.scrollY - gap;
        }
        y = Math.round(Math.max(0, Math.min(max, y)));
        return y;
      });
    }, { stops: clip.stops, gap: TOP_GAP });
    const loop = [...ys, ys[0]]; // ends where it starts
    const dir = mkdtempSync(join(tmpdir(), `fn-clip-${clip.name}-`));
    let frame = 0;
    const name = (n) => join(dir, `${String(n).padStart(4, "0")}.jpg`);
    const shot = async (y) => {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.screenshot({ path: name(frame++), type: "jpeg", quality: 92 });
    };
    for (const language of clip.pick ?? []) {
      await page.locator("select").first().selectOption(language);
      await page.waitForTimeout(300);
      await shot(ys[0]);
      const held = frame - 1;
      for (let f = 1; f < PICK_S * FPS; f++) copyFileSync(name(held), name(frame++));
    }
    for (let s = 0; !clip.pick && s < loop.length - 1; s++) {
      await shot(loop[s]);
      // Nothing moves while the clip holds, so the held frames are copies of the first.
      const held = frame - 1;
      for (let f = 1; f < HOLD_S * FPS; f++) copyFileSync(name(held), name(frame++));
      for (let f = 0; f < MOVE_S * FPS; f++) await shot(loop[s] + (loop[s + 1] - loop[s]) * ease((f + 1) / (MOVE_S * FPS)));
    }
    await ctx.close();
    const file = join(OUT, `${clip.name}-${locale}`);
    const scale = `scale=${outW}:${Math.round((outW * h) / w / 2) * 2}:flags=lanczos`;
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-framerate", String(FPS), "-i", join(dir, "%04d.jpg"), "-vf", scale, "-c:v", "libx264", "-preset", "slow", "-crf", CRF, "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", `${file}.mp4`]);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", join(dir, "0000.jpg"), "-vf", scale, "-q:v", "4", `${file}.jpg`]);
    console.log(`${clip.name}-${locale}: ${frame} frames, stops ${ys.join(", ")}`);
  }
}));
await browser.close();
