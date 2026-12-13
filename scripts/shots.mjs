import { chromium } from "@playwright/test";
const b = await chromium.launch();
for (const [w,h] of [[375,812],[1440,900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  for (const [name, path] of [["home","/"],["district","/district/99000010000000"],["method","/method"]]) {
    await p.goto("http://localhost:3030"+path);
    await p.screenshot({ path: `docs/screenshots/setup/${name}-${w}.png`, fullPage: true });
  }
}
await b.close();
