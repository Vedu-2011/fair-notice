// Shot 12: the axe / live-data Playwright run, shown as a terminal clip.
// Runs `npx playwright test tests/ui/live.spec.ts` against the FN_DATA=live server on :3032 (about 4 minutes), saves the real
// output with timings, then replays it as a dark terminal page and records that page as 12-axe-check.webm (1440x900).
// The replay is SPEEDED UP to about 11 seconds; the lines and the final "28 passed" are the real output of the real run.
// Usage: node scripts/clips/axe-terminal.mjs [saved-run.json]   (a saved run skips the 4-minute test)
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, renameSync, rmSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const OUT = process.env.CLIP_OUT ?? join(homedir(), "Hackathons/Hack4Service/_video/clips");
const BASE = process.env.CLIP_BASE ?? "http://localhost:3032";
const CMD = `FN_LIVE=1 BASE_URL=${BASE} npx playwright test tests/ui/live.spec.ts --reporter=list`;
const REPLAY_SECONDS = 10;
const saved = process.argv[2];

async function runTests() {
  const t0 = Date.now();
  const lines = [];
  const child = spawn("npx", ["playwright", "test", "tests/ui/live.spec.ts", "--reporter=list"], {
    env: { ...process.env, FN_LIVE: "1", BASE_URL: BASE, FORCE_COLOR: "0" },
  });
  let buf = "";
  const take = (d) => {
    buf += d.toString();
    const parts = buf.split("\n");
    buf = parts.pop();
    for (const l of parts) lines.push([(Date.now() - t0) / 1000, l]);
  };
  child.stdout.on("data", take);
  child.stderr.on("data", take);
  const code = await new Promise((r) => child.on("close", r));
  if (buf) lines.push([(Date.now() - t0) / 1000, buf]);
  return { cmd: CMD, exit: code, lines };
}

const run = saved ? JSON.parse(readFileSync(saved, "utf8")) : await runTests();
if (run.exit !== 0) console.error(`WARNING: the test run exited ${run.exit}; the clip would show a failure. Check before using it.`);
const total = run.lines.at(-1)?.[0] || 1;
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const html = `<!doctype html><meta charset="utf-8"><title>axe check</title>
<body style="margin:0;background:#0f1419;color:#e6edf3;font:23px/1.45 Menlo,monospace;height:100vh;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end">
<div style="padding:10px 28px;background:#1b222b;color:#9fb0c0;font:18px sans-serif">Terminal — fair-notice (a sped-up replay of one real run)</div>
<pre id="t" style="margin:0;padding:18px 28px;white-space:pre-wrap;flex:1;display:flex;flex-direction:column;justify-content:flex-end"></pre>
<script>
const run = ${JSON.stringify({ cmd: run.cmd, lines: run.lines })};
const total = ${total};
const t = document.getElementById("t");
const add = (txt, cls) => { const d = document.createElement("div"); d.textContent = txt; if (cls) d.style.color = cls; t.appendChild(d); };
add("$ " + run.cmd, "#7ee787");
const start = performance.now();
let i = 0;
(function tick() {
  const now = (performance.now() - start) / 1000 / ${REPLAY_SECONDS} * total;
  while (i < run.lines.length && run.lines[i][0] <= now) {
    const l = run.lines[i][1];
    add(l, /passed/.test(l) ? "#7ee787" : /fail|✘/.test(l) ? "#ff7b72" : "");
    i++;
  }
  if (i < run.lines.length) requestAnimationFrame(tick);
})();
</script>`;
mkdirSync(OUT, { recursive: true });
const page0 = join(OUT, ".axe-terminal.html");
writeFileSync(page0, html);
const tmp = join(OUT, ".tmp-12");
rmSync(tmp, { recursive: true, force: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: tmp, size: { width: 1440, height: 900 } } });
const page = await ctx.newPage();
await page.goto("file://" + page0);
await page.waitForTimeout((REPLAY_SECONDS + 4) * 1000);
const video = page.video();
await ctx.close();
renameSync(await video.path(), join(OUT, "12-axe-check.webm"));
rmSync(tmp, { recursive: true, force: true });
rmSync(page0, { force: true });
await browser.close();
console.log("ok  12-axe-check.webm");
