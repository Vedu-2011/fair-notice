// Renders report.html to a tagged PDF with a title and language. Run from Hack4Service: node docs/report/build/make-pdf.mjs
import { chromium } from "playwright";
import { resolve } from "node:path";
const dir = resolve("docs/report");
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("file://" + dir + "/report.html");
await page.pdf({
  path: dir + "/report.pdf",
  format: "Letter",
  printBackground: true,
  tagged: true,
  outline: true,
  margin: { top: "0.9in", bottom: "0.9in", left: "0.9in", right: "0.9in" },
  displayHeaderFooter: true,
  headerTemplate: "<span></span>",
  footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;font-family:Arial">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
});
await browser.close();
