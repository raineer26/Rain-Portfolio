// The "sketch" each monitor in the digital wing shows before it inks into the real site: the screenshot redrawn as
// a lilac blueprint (edges as lines, a dim negative for the blocks). Pre-rendered, so the page never has to run
// filters or blend modes over big images while scrolling.
// Reads public/art/web/<slug>.webp, writes public/art/web/<slug>-sketch.webp.   Run: npm run art:sketches
import { readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const DIR = join("public", "art", "web");
const W = 960;
const BG = [18, 16, 25];
const INK = [186, 192, 255];

for (const file of readdirSync(DIR)) {
  if (!/^[a-z]+\.webp$/.test(file)) continue; // the first-screen captures only
  const src = join(DIR, file);
  const edges = await sharp(src)
    .resize(W)
    .grayscale()
    .convolve({ width: 3, height: 3, kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1] })
    .linear(4, 0)
    .threshold(30)
    .toColourspace("b-w")
    .raw()
    .toBuffer({ resolveWithObject: true });
  const neg = await sharp(src).resize(W).grayscale().negate().linear(0.22, 12).toColourspace("b-w").raw().toBuffer();
  const { data, info } = edges;
  const px = Buffer.alloc(info.width * info.height * 3);
  for (let i = 0; i < info.width * info.height; i++) {
    const t = Math.min(1, (data[i * info.channels] / 255) * 0.95 + (neg[i] / 255) * 0.32);
    for (let c = 0; c < 3; c++) px[i * 3 + c] = Math.round(BG[c] + (INK[c] - BG[c]) * t);
  }
  const out = join(DIR, file.replace(".webp", "-sketch.webp"));
  await sharp(px, { raw: { width: info.width, height: info.height, channels: 3 } }).webp({ quality: 72 }).toFile(out);
  console.log("wrote", out);
}
