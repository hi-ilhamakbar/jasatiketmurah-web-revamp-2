// Lists translation keys used in src/ that Indonesian or English lacks.
// Run: node scripts/check-i18n.mjs
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const { default: i18n } = await import("../src/i18n/translations.js");
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : /\.tsx?$/.test(name) ? [path] : [];
});
const used = new Map();
for (const file of walk("src").filter((path) => !path.includes("motion"))) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(/\bt\(\s*"([A-Za-z0-9_]+)"/g)) used.set(match[1], file);
  for (const match of text.matchAll(/\b(?:label|copy)\(\s*"([A-Za-z0-9_]+)"/g)) used.set(match[1], file);
}
const missing = [...used].filter(([key]) => !i18n.translations.id[key] || !i18n.translations.en[key]);
for (const [key, file] of missing) console.log(`${key}\t${i18n.translations.id[key] ? "" : "id "}${i18n.translations.en[key] ? "" : "en"}\t${file}`);
console.log(`${used.size} keys used, ${missing.length} missing`);
process.exit(missing.length ? 1 : 0);
