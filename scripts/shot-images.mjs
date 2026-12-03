// 800px copies of the website and system screenshots (name-800.webp beside each one), so the laptop's project cards
// can load a phone-sized picture. Run after adding a screenshot: `npm run shot:images`. Skips copies already made.
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const DIRS = [["public/ojt", /^web-.*\.webp$/], ["public/ojt/systems", /\.webp$/], ["public/art/web", /\.webp$/]];
let made = 0;
for (const [dir, match] of DIRS) {
  for (const f of readdirSync(dir)) {
    if (!match.test(f) || /-(full|800)\.webp$/.test(f)) continue;
    const out = join(dir, f.replace(/\.webp$/, "-800.webp"));
    if (existsSync(out)) continue;
    await sharp(join(dir, f)).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
    made++;
  }
}
console.log(`${made} screenshot copies made`);
