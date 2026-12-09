/**
 * World airport index (OurAirports, public domain), built by scripts/build-airports.mjs.
 * It is fetched once, the first time a visitor uses an airport field.
 */
export type Airport = { code: string; city: string; name: string; country: string; rank: number };
type Row = [string, string, string, string, number];

let index: Promise<Airport[]> | null = null;

export function loadAirports(): Promise<Airport[]> {
  index ??= fetch("/data/airports.json")
    .then((response) => {
      if (!response.ok) throw new Error(`airports ${response.status}`);
      return response.json() as Promise<Row[]>;
    })
    .then((rows) => rows.map(([code, city, name, country, rank]) => ({ code, city, name, country, rank })))
    .catch((error) => {
      index = null;
      throw error;
    });
  return index;
}

export const airportValue = (airport: Pick<Airport, "city" | "code">) => `${airport.city} (${airport.code})`;

/** The IATA code at the end of a field value such as "Jakarta (CGK)", or a bare code. */
export const airportCode = (value: string) => {
  const trimmed = value.trim().toUpperCase();
  return /^[A-Z]{3}$/.test(trimmed) ? trimmed : (/\(([A-Z]{3})\)$/.exec(trimmed)?.[1] ?? "");
};

const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Best matches for what the visitor typed: code, then city, then airport name, larger airports first. */
export function searchAirports(airports: Airport[], query: string, limit = 8): Airport[] {
  const term = fold(query.trim());
  if (!term) return airports.filter((airport) => popular.includes(airport.code)).sort((a, b) => popular.indexOf(a.code) - popular.indexOf(b.code));
  const scored: [number, Airport][] = [];
  for (const airport of airports) {
    const code = airport.code.toLowerCase();
    const city = fold(airport.city);
    const name = fold(airport.name);
    let score = -1;
    if (code === term) score = 100;
    else if (city.startsWith(term)) score = 60;
    else if (fold(airportValue(airport)) === term) score = 100;
    else if (name.startsWith(term)) score = 50;
    else if (city.includes(term) || name.includes(term)) score = 30;
    else if (term.length >= 3 && fold(`${airport.city} (${airport.code})`).includes(term)) score = 20;
    if (score >= 0) scored.push([score + airport.rank * 5, airport]);
  }
  return scored
    .sort((a, b) => b[0] - a[0] || a[1].city.localeCompare(b[1].city))
    .slice(0, limit)
    .map(([, airport]) => airport);
}

/** Shown before the visitor types. */
const popular = ["CGK", "DPS", "SUB", "KNO", "YIA", "UPG", "SIN", "KUL", "BKK", "HND", "ICN", "SYD", "DXB", "JED"];

/** Country name in the visitor's language, from its ISO code. */
export function countryName(code: string, lang: string) {
  try {
    return new Intl.DisplayNames([lang === "id" ? "id" : lang, "en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}
