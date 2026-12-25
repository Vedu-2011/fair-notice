import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const LIVE = Boolean(process.env.FN_LIVE);
const DISTRICT = LIVE ? "/district/38684780000000" : "/district/99000010000000";
const SITE = "https://fair-notice.vercel.app";
const PAGES = ["/", "/languages", "/method", "/research", "/privacy", DISTRICT, `${DISTRICT}/print`];
const ALL = [...PAGES, ...PAGES.map((p) => (p === "/" ? "/es" : `/es${p}`))];
const UNKNOWN = ["/no-such-page", "/es/no-such-page"];
const WIDTHS = [375, 1440];

test("every kind of answer carries the protective headers", async ({ request }) => {
  for (const path of [...ALL, ...UNKNOWN, "/district/nope", "/search-index/en", "/data/findings.csv", "/robots.txt", "/sitemap.xml"]) {
    const h = (await request.get(path)).headers();
    const csp = h["content-security-policy"] ?? "";
    for (const rule of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'", "connect-src 'self'"]) {
      expect(csp, path).toContain(rule);
    }
    expect(csp, path).not.toContain("unsafe-eval");
    expect(h["x-content-type-options"], path).toBe("nosniff");
    expect(h["x-frame-options"], path).toBe("DENY");
    expect(h["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"], path).toContain("camera=()");
    expect(h["x-powered-by"], path).toBeUndefined();
  }
});

for (const path of [...ALL, ...UNKNOWN]) {
  test(`${path}: nothing blocked or broken, fits the screen, axe 0, footer links to privacy`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => { if (["error", "warning"].includes(m.type())) problems.push(m.text()); });
    page.on("pageerror", (e) => problems.push(e.message));
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path, { waitUntil: "networkidle" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}`).toBeLessThanOrEqual(0);
      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`), `${width}`).toEqual([]);
    }
    const spanish = path.startsWith("/es") && !UNKNOWN.includes(path); // the 404 page is one page, in both languages
    await expect(page.locator("footer").getByRole("link", { name: spanish ? "Privacidad" : "Privacy" })).toHaveAttribute("href", spanish ? "/es/privacy" : "/privacy");
    // The browser itself logs the 404 of a page that does not exist.
    expect(problems.filter((p) => !(UNKNOWN.includes(path) && /status of 404/.test(p)))).toEqual([]);
  });
}

test("each page has one full canonical address without a query, a title, a description and preview tags", async ({ page }) => {
  for (const path of ALL) {
    await page.goto(`${path}?utm=x`);
    const head = await page.evaluate(() => {
      const all = (s: string, a: string) => [...document.head.querySelectorAll(s)].map((e) => e.getAttribute(a));
      return {
        canonical: all('link[rel="canonical"]', "href"),
        description: all('meta[name="description"]', "content"),
        ogTitle: all('meta[property="og:title"]', "content"),
        ogUrl: all('meta[property="og:url"]', "content"),
        ogImage: all('meta[property="og:image"]', "content"),
      };
    });
    const address = path === "/" ? SITE : SITE + path;
    expect(head.canonical, path).toEqual([address]);
    expect(head.ogUrl, path).toEqual([address]);
    expect(await page.title(), path).not.toBe("");
    expect(head.description, path).toHaveLength(1);
    expect(head.ogTitle, path).toHaveLength(1);
    expect(head.ogImage[0], path).toMatch(new RegExp(`^${SITE}/`));
  }
});

test("a made-up address is a real 404 with no script in it", async ({ request }) => {
  const stamp = Date.now();
  for (const path of ["/no-such-page", `/district/${stamp}`, `/es/district/${stamp}`, `/district/${stamp}/print`, `/es/district/${stamp}/print`, "/search-index/zz", `/district/%3Cscript%3Ealert(${stamp})%3C%2Fscript%3E`]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(404);
    expect(await res.text(), path).not.toContain(`<script>alert(${stamp})`);
  }
});

test("another page can't put the site in a frame", async ({ page, baseURL }) => {
  await page.setContent(`<iframe src="${baseURL}/" width="600" height="400"></iframe>`);
  await page.waitForTimeout(1500);
  const inner = page.frames().find((f) => f !== page.mainFrame());
  expect(await inner?.locator("h1").count().catch(() => 0)).toBe(0);
});

test("robots.txt names the sitemap; the sitemap lists real pages only", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  expect(robots).not.toMatch(/disallow: *\S/i);
  const urls = [...(await (await request.get("/sitemap.xml")).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls).toContain(`${SITE}/es/privacy`);
  expect(urls).toContain(`${SITE}${DISTRICT}`);
  expect(urls.filter((u) => u.endsWith("/print"))).toEqual([]);
  const sample = urls.filter((_, i) => i % Math.ceil(urls.length / 40) === 0);
  for (const u of sample) expect((await request.get(new URL(u).pathname)).status(), u).toBe(200);
});
