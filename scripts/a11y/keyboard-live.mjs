// Keyboard walk, 200%/400% zoom reflow, reduced motion, forced colors on a live base URL. Usage: node scripts/a11y/keyboard-live.mjs <baseUrl>
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "https://fair-notice.vercel.app";
const paths = ["/", "/languages", "/method", "/research", "/es", "/district/01611190000000", "/district/01611430000000"];
const browser = await chromium.launch();
const problems = [];
const note = (p, m) => { problems.push(`${p}: ${m}`); console.log("PROBLEM", p, m); };

for (const width of [375, 1440]) for (const path of paths) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  const tag = `${path} @${width}`;
  const seen = []; let first = null; let back = 0;
  for (let i = 0; i < 400; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return { body: true };
      const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
      const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
      const shadow = cs.boxShadow !== "none";
      const name = (e.getAttribute("aria-label") || e.textContent || e.getAttribute("title") || e.getAttribute("alt") || "").trim().replace(/\s+/g, " ").slice(0, 40);
      const covered = (() => { const x = Math.min(Math.max(r.x + r.width / 2, 0), innerWidth - 1), y = Math.min(Math.max(r.y + r.height / 2, 0), innerHeight - 1); const t = document.elementFromPoint(x, y); return !(t && (e === t || e.contains(t) || t.contains(e))); })();
      return { id: `${e.tagName.toLowerCase()}|${e.getAttribute("href") || e.id || name}`, tag: e.tagName.toLowerCase(), svg: !!e.closest("svg"), name, outline, shadow, w: r.width, h: r.height, covered, inView: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth };
    });
    if (info.body) { back++; if (back > 1) break; continue; }
    if (first === null) first = info; 
    if (seen.some((s) => s.id === info.id) && seen.length > 3 && info.id === seen[0].id) break;
    seen.push(info);
    if (!info.outline && !info.shadow) note(tag, `no visible focus style on ${info.id}`);
    if (!info.inView) note(tag, `focused element off screen ${info.id}`);
    if (info.covered && info.inView && !info.svg) note(tag, `focused element covered by another element ${info.id} "${info.name}"`);
    if (info.w < 1 || info.h < 1) note(tag, `zero-size focus ${info.id}`);
  }
  const skip = seen[0];
  if (!/skip|jump|main|content/i.test(`${skip?.name} ${skip?.id}`)) note(tag, `first tab stop is not a skip link: ${skip?.id} "${skip?.name}"`);
  console.log(tag, "tab stops:", seen.length, "first:", skip?.name);
  if (seen.length >= 399) note(tag, "possible keyboard trap (never left page in 400 tabs)");
  // skip link works
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.keyboard.press("Tab"); await page.keyboard.press("Enter");
  const afterSkip = await page.evaluate(() => ({ hash: location.hash, active: document.activeElement?.id || document.activeElement?.tagName, scrolled: scrollY }));
  console.log("  skip link ->", JSON.stringify(afterSkip));
  await ctx.close();
}

// Zoom / reflow: 200% = 720 css px wide at 1440; 400% = 320 css px
for (const [label, width] of [["200%", 720], ["400%", 320]]) for (const path of paths) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  const r = await page.evaluate(() => {
    const over = []; for (const e of document.querySelectorAll("body *")) { const b = e.getBoundingClientRect(); if (b.right > innerWidth + 1 && b.width > 0) { let p = e.parentElement, scrollable = false; while (p) { const o = getComputedStyle(p).overflowX; if ((o === "auto" || o === "scroll" || o === "hidden") && p.getBoundingClientRect().right <= innerWidth + 1) { scrollable = true; break; } p = p.parentElement; } if (!scrollable) over.push(e.tagName + "." + String(e.className).slice(0, 40)); } }
    return { page: document.documentElement.scrollWidth - innerWidth, over: over.slice(0, 3) };
  });
  console.log("zoom", label, path, JSON.stringify(r));
  if (r.page > 1) note(`${path} zoom ${label}`, `page scrolls sideways by ${r.page}px; culprits ${r.over}`);
  await ctx.close();
}

// Reduced motion + forced colors
for (const path of paths) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", forcedColors: "active" });
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  const r = await page.evaluate(() => {
    const anim = []; for (const e of document.querySelectorAll("*")) { const cs = getComputedStyle(e); const d = parseFloat(cs.animationDuration) || 0; const t = parseFloat(cs.transitionDuration) || 0; if ((cs.animationName !== "none" && d > 0.05) || t > 0.2) anim.push(`${e.tagName}.${String(e.className).slice(0, 30)} anim=${cs.animationName}/${cs.animationDuration} trans=${cs.transitionDuration}`); }
    return { anim: anim.slice(0, 5), n: anim.length, smooth: getComputedStyle(document.documentElement).scrollBehavior, forced: matchMedia("(forced-colors: active)").matches };
  });
  console.log("motion/forced", path, JSON.stringify(r));
  if (r.n) note(`${path} reduced-motion`, `${r.n} animated elements still run: ${r.anim[0]}`);
  if (r.smooth === "smooth") note(`${path} reduced-motion`, "scroll-behavior: smooth still on");
  // focus visible under forced colors
  await page.keyboard.press("Tab"); await page.keyboard.press("Tab");
  const f = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return { outline: cs.outlineStyle + " " + cs.outlineWidth + " " + cs.outlineColor }; });
  if (/^none/.test(f.outline) || /^hidden/.test(f.outline)) note(`${path} forced-colors`, `no focus outline: ${f.outline}`);
  await page.screenshot({ path: `${process.env.OUT ?? "/tmp"}/forced-${path.replace(/\W/g, "_")}.png` });
  await ctx.close();
}
await browser.close();
console.log(problems.length ? `\n${problems.length} PROBLEMS` : "\nNO PROBLEMS");
