// Web-sized copies of the artwork for the personal site (src/art). The originals in public/ are 1600 to 5000 px wide;
// the museum shows them at a few hundred. For every image in public/ (top level, cards/, logos/, maps/) this writes
// public/art/img/<name>-480.webp and -960.webp (never larger than the original), and src/art/sizes.json with each
// original's width and height, so images reserve their space before they load.
// Run: npm run art:images   (only needed when artwork is added or replaced)
import { readdirSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import sharp from "sharp";

const PUBLIC = "public";
const OUT = join(PUBLIC, "art", "img");
const DIRS = ["", "cards", "logos", "maps"];
const WIDTHS = [480, 960];
mkdirSync(OUT, { recursive: true });

const sizes = {};
let made = 0;
for (const dir of DIRS) {
  for (const file of readdirSync(join(PUBLIC, dir))) {
    if (![".webp", ".png", ".jpg", ".jpeg"].includes(extname(file).toLowerCase())) continue;
    const src = join(PUBLIC, dir, file);
    const key = "/" + (dir ? `${dir}/` : "") + file;
    const meta = await sharp(src).metadata();
    sizes[key] = [meta.width, meta.height];
    const base = (dir ? `${dir}_` : "") + file.replace(/\.\w+$/, "");
    for (const w of WIDTHS) {
      const out = join(OUT, `${base}-${w}.webp`);
      if (existsSync(out)) continue;
      await sharp(src)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: w <= 480 ? 74 : 78, alphaQuality: 90 })
        .toFile(out);
      made++;
    }
  }
}
writeFileSync(join("src", "art", "sizes.json"), JSON.stringify(sizes, null, 0) + "\n");
console.log(`${Object.keys(sizes).length} images, ${made} copies written to ${OUT}`);
