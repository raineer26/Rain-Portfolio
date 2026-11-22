// Lists every placeholder left in src/content: tbd() = missing facts, draft() = text to review.
// The OJT guidelines forbid placeholder text in the submitted site, so tbd() must reach zero.
// `--strict` exits with an error while any tbd() remains (use before deploying).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(import.meta.dirname, "..", "src", "content");
const found = { tbd: [], draft: [] };

for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts") && f !== "tbd.ts")) {
  readFileSync(join(dir, file), "utf8")
    .split("\n")
    .forEach((line, i) => {
      for (const kind of ["tbd", "draft"]) {
        const re = new RegExp(`\\b${kind}\\(\\s*\\n?\\s*"([^"]*)"`, "g");
        for (const m of line.matchAll(re)) found[kind].push(`${file}:${i + 1}  ${m[1]}`);
        if (new RegExp(`\\b${kind}\\(\\s*$`).test(line)) found[kind].push(`${file}:${i + 1}  (multi-line text)`);
      }
    });
}

console.log(`\nMissing (tbd): ${found.tbd.length}`);
for (const item of found.tbd) console.log(`  ${item}`);
console.log(`\nDrafts to review (draft): ${found.draft.length}`);
for (const item of found.draft) console.log(`  ${item}`);

if (process.argv.includes("--strict") && found.tbd.length > 0) {
  console.error(`\n${found.tbd.length} placeholder(s) still in the content. Fill them in before submitting.`);
  process.exit(1);
}
