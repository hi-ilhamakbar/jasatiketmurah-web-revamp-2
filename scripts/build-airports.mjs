// Builds public/data/airports.json from the OurAirports data (public domain),
// as packaged in ourairports-data-js. Usage:
//   node scripts/build-airports.mjs <path to ourairports-data-js/dist/data>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("Pass the ourairports-data-js dist/data directory.");
const read = (name) => JSON.parse(readFileSync(join(dir, name), "utf8"));
const regions = new Map(read("region.json").map((row) => [row.id, row]));
const rank = { large_airport: 2, medium_airport: 1, small_airport: 0 };

const rows = read("basic_info.json")
  .filter((row) => /^[A-Z]{3}$/.test(row.iata_code || "") && row.type in rank)
  .map((row) => {
    const region = regions.get(row.id) || {};
    const city = (region.municipality || row.name).replace(/\s*\(.*?\)\s*/g, " ").split(/[,/]/)[0].trim();
    return [row.iata_code, city, row.name, region.iso_country || "", rank[row.type]];
  })
  .sort((a, b) => b[4] - a[4] || a[0].localeCompare(b[0]));

const seen = new Set();
const unique = rows.filter((row) => !seen.has(row[0]) && seen.add(row[0]));
writeFileSync(new URL("../public/data/airports.json", import.meta.url), JSON.stringify(unique));
console.log(`${unique.length} airports`);
