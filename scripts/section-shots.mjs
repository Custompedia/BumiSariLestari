/*
 * The pictures of the website's sections in the dashboard (admin/public/sections/<page>-<section>.webp), which an
 * editor picks a section by. Run it again when a section looks clearly different:
 *
 *   npm run build && npm start -- -p 3100      (another terminal)
 *   npm run shots                              all of them; `npm run shots -- about` one page
 *
 * Every section of cms/pages.ts has a line here, except "google" (admin/tests/test-pages.mjs compares the two).
 */
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { SHOTS } from "./section-shots.config.mjs";

const BASE = process.env.BASE_URL || "http://localhost:3100";
const OUT = fileURLToPath(new URL("../admin/public/sections/", import.meta.url));
const VIEW = { width: 1280, height: 800 };
const only = process.argv.slice(2);

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const jobs = Object.entries(SHOTS)
  .filter(([page]) => !only.length || only.includes(page))
  .flatMap(([page, sections]) => Object.entries(sections).map(([id, shot]) => ({ name: `${page}-${id}`, ...shot })));
const failed = [];

async function shoot({ name, path, at, move = 0, clip, click, keepBars }) {
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 1 });
  try {
    await page.goto(`${BASE}/id${path}`, { waitUntil: "load" });
    // the loading screen, then the opening animation
    await page.waitForFunction(() => ![...document.querySelectorAll(".loader")].some((l) => l.checkVisibility({ opacityProperty: true })), null, { timeout: 12_000 });
    await page.waitForTimeout(2200);
    if (click) {
      await page.locator(click).filter({ visible: true }).first().click({ timeout: 6000 });
      await page.waitForTimeout(3500);
    }
    // twice: what loads on the way can move the section
    for (let i = 0; at && i < 2; i++) {
      const found = await page.evaluate(
        ([selector, screens]) => {
          const el = document.querySelector(selector);
          if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + screens * window.innerHeight);
          return !!el;
        },
        [at, move],
      );
      if (!found) throw new Error(`"${at}" tidak ada di halaman`);
      await page.waitForTimeout(1300);
    }
    if (!keepBars) await page.addStyleTag({ content: "header.fixed, .fixed.right-0.z-40, .fixed.bottom-6.right-6 { visibility: hidden !important; transition: none !important }" });
    const png = await page.screenshot(clip ? { clip } : {});
    await sharp(png).resize(800, 500).webp({ quality: 74 }).toFile(`${OUT}${name}.webp`);
  } catch (error) {
    failed.push(`${name}: ${error.message.split("\n")[0]}`);
  } finally {
    await page.close();
  }
}

await Promise.all(Array.from({ length: 5 }, async () => {
  for (let job; (job = jobs.shift()); ) await shoot(job);
}));
await browser.close();
if (failed.length) {
  console.error(failed.join("\n"));
  process.exitCode = 1;
} else console.log("Gambar bagian selesai.");
