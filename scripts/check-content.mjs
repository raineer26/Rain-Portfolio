// Lists every placeholder left in src/content: tbd() = facts still needed, draft() = text to review.
// tbd("note", "sample") shows the sample on the site until the real fact replaces it; it still counts as missing.
// The OJT guidelines forbid placeholder text in the submitted site, so tbd() must reach zero.
// `--strict` exits with an error while any tbd() remains (use before deploying).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(import.meta.dirname, "..", "src", "content");
const found = { sample: [], blank: [], draft: [] };

for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts") && f !== "tbd.ts")) {
  const lines = readFileSync(join(dir, file), "utf8").split("\n");
  lines.forEach((line, i) => {
    const where = `${file}:${i + 1}`;
    for (const m of line.matchAll(/\btbd\(\s*"([^"]*)"\s*(,)?/g)) {
      // A sample follows the note on the same line, or on the next line for long ones.
      const hasSample = m[2] === "," && !/^\s*\)/.test(line.slice(m.index + m[0].length));
      (hasSample ? found.sample : found.blank).push(`${where}  ${m[1]}`);
    }
    if (/\btbd\(\s*$/.test(line)) {
      const note = (lines[i + 1] ?? "").match(/"([^"]*)"/)?.[1] ?? "(multi-line)";
      found.sample.push(`${where}  ${note}`);
    }
    for (const m of line.matchAll(/\bdraft\(\s*"([^"]*)"/g)) found.draft.push(`${where}  ${m[1]}`);
    if (/\bdraft\(\s*$/.test(line)) found.draft.push(`${where}  (multi-line text)`);
  });
}

const section = (title, items) => {
  console.log(`\n${title}: ${items.length}`);
  for (const item of items) console.log(`  ${item}`);
};
section("Missing, showing a sample for now (tbd with sample)", found.sample);
section("Missing, nothing shown yet (tbd)", found.blank);
section("Drafts to review (draft)", found.draft);

const missing = found.sample.length + found.blank.length;
console.log(`\nTotal still to replace: ${missing}. Open the site with ?tbd to outline every sample on the page.`);
if (process.argv.includes("--strict") && missing > 0) {
  console.error(`\n${missing} placeholder(s) still in the content. Replace them before submitting.`);
  process.exit(1);
}
