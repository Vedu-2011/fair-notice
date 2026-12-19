// Renders docs/paper/fair-notice-preprint.html to a tagged PDF with a title and a language.
// Usage (from a folder that has node_modules/playwright):
//   node <repo>/docs/paper/build/make-pdf.mjs <repo>/docs/paper
// Playwright is looked up from the current folder, so a git worktree without node_modules can borrow the main checkout's.
import { createRequire } from "node:module";
import { resolve } from "node:path";
const { chromium } = createRequire(process.cwd() + "/")("playwright");
const dir = resolve(process.argv[2] ?? "docs/paper");
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("file://" + dir + "/fair-notice-preprint.html");
await page.pdf({
  path: dir + "/fair-notice-preprint.pdf",
  format: "Letter",
  printBackground: true,
  tagged: true,
  outline: true,
  margin: { top: "0.9in", bottom: "0.9in", left: "0.9in", right: "0.9in" },
  displayHeaderFooter: true,
  headerTemplate: "<span></span>",
  footerTemplate:
    '<div style="font-size:8px;width:100%;text-align:center;font-family:Arial">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
});
await browser.close();
