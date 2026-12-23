/**
 * Opens every route at four widths in local Chrome and fails on: HTTP errors,
 * horizontal overflow, console errors, broken images and ids used twice. Saves a full-page
 * screenshot of each to output/screens for review. Motion is reduced so
 * pinned sections lay out flat in the screenshot. Several pages run at once.
 *
 *   BASE_URL=http://localhost:3000 ROUTES=/en,/id npm run check:routes
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const PAGES = ["", "/about", "/products", "/products/rock-melon", "/news", "/news/sorting-every-harvest-twice", "/contact"];
const BASE = process.env.BASE_URL || "http://localhost:3000";
const ROUTES = process.env.ROUTES?.split(",") ?? ["en", "id"].flatMap((lang) => PAGES.map((page) => `/${lang}${page}`));
const WIDTHS = (process.env.WIDTHS || "375,768,1440,1920").split(",").map(Number);
const AT_ONCE = 3;
const OUT = "output/screens";

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;

async function check(route, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  const res = await page.goto(BASE + route, { waitUntil: "load" });
  // walk down the page so lazy images load before checking them
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  const report = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    return {
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
      twice: [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))],
    };
  });
  await page.screenshot({ path: `${OUT}/${route.replace(/\//g, "_")}-${width}.png`, fullPage: true });

  const problems = [];
  if (!res || res.status() >= 400) problems.push(`status ${res?.status()}`);
  if (report.overflow > 0) problems.push(`horizontal overflow ${report.overflow}px`);
  if (report.broken.length) problems.push(`broken images: ${report.broken.join(", ")}`);
  if (report.twice.length) problems.push(`ids used twice: ${report.twice.join(", ")}`);
  if (errors.length) problems.push(`console: ${errors.join(" | ")}`);
  console.log(`${problems.length ? "FAIL" : "ok  "} ${route} @${width}${problems.length ? " — " + problems.join("; ") : ""}`);
  if (problems.length) failed++;
  await page.close();
}

const jobs = ROUTES.flatMap((route) => WIDTHS.map((width) => [route, width]));
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await check(...job);
  }),
);

await browser.close();
process.exit(failed ? 1 : 0);
