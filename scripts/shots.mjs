// Full-page screenshots at 375 and 1440 of the running server on :3030.
// SHOTS_DIR=docs/screenshots/<phase> DISTRICTS=cds1,cds2 [BASE=https://...] node scripts/shots.mjs
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const dir = process.env.SHOTS_DIR ?? "docs/screenshots/setup";
const base = process.env.BASE ?? "http://localhost:3030";
const districts = (process.env.DISTRICTS ?? "99000010000000").split(",");
const pages = [["home", "/"], ...districts.map((c) => [`district-${c}`, `/district/${c}`]), ["languages", "/languages"], ["method", "/method"]];
mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
for (const [w, h] of [[375, 812], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  for (const [name, path] of pages) {
    await p.goto(base + path, { waitUntil: "networkidle" });
    await p.screenshot({ path: `${dir}/${name}-${w}.png`, fullPage: true });
  }
}
await b.close();
