/**
 * Responsive photo variants for static hosting (no image service needed).
 * For every photo under public/img it writes smaller WebP copies next to the
 * original (photo-640w.webp, -1080w, -1600w, -2400w, plus one at the original
 * width when that is not a standard width) and a manifest that <Img>
 * (src/shared/ui/Img.tsx) uses to build `srcset`. <Img> serves only these
 * WebP files, never the original, so every photo gets at least one.
 *
 * Run after adding or replacing photos:  npm run images
 */
import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public");
const DIR = path.join(ROOT, "img");
const WIDTHS = [640, 1080, 1600, 2400];
const SKIP = [/-\d+w\.webp$/, /world-tropics\.webp$/];
const manifest = {};

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(webp|jpe?g|png)$/i.test(e.name) && !SKIP.some((r) => r.test(p))) yield p;
  }
}

for await (const file of walk(DIR)) {
  const { width, height } = await sharp(file).metadata();
  const widths = [...WIDTHS.filter((w) => w < width), width];
  const srcMtime = (await stat(file)).mtimeMs;
  for (const w of widths) {
    const out = file.replace(/\.(webp|jpe?g|png)$/i, `-${w}w.webp`);
    const fresh = await stat(out).then((s) => s.mtimeMs >= srcMtime, () => false);
    if (!fresh) await sharp(file).resize({ width: w }).webp({ quality: 78, effort: 6 }).toFile(out);
  }
  manifest["/" + path.relative(ROOT, file).split(path.sep).join("/")] = { w: width, h: height, v: widths };
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile("src/shared/ui/image-manifest.json", JSON.stringify(sorted, null, 2) + "\n");
console.log(`image variants: ${Object.keys(sorted).length} photos`);
