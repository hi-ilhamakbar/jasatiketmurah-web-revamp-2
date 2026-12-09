/** A flight search, as carried in the /results/ query string. */
export type FlightSearch = {
  from: string;
  to: string;
  date: string;
  returnDate: string;
  adults: number;
  children: number;
  infants: number;
  /** 1 economy, 2 premium economy, 3 business, 4 first. */
  cabin: number;
  direct: boolean;
};

type Stop = { id: string; name: string; time: string };
export type FlightOption = {
  id: string;
  best: boolean;
  price: number;
  duration: number;
  airlines: string[];
  logo: string;
  segments: { airline: string; logo: string; flightNumber: string; aircraft: string; travelClass: string; duration: number; overnight: boolean; from: Stop; to: Stop }[];
  layovers: { id: string; name: string; duration: number; overnight: boolean }[];
  departureToken: string;
};

/** What the checkout shows, saved in sessionStorage by the results page. */
export type SelectedFlight = {
  search: FlightSearch;
  currency: string;
  price: number;
  legs: { airlines: string[]; logo: string; from: Stop; to: Stop; flightNumbers: string[]; stops: number; duration: number }[];
};

const isoDay = /^\d{4}-\d{2}-\d{2}$/;
const int = (value: string | null, fallback: number, min: number, max: number) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
};

export function readSearch(queryString: string): FlightSearch | null {
  const query = new URLSearchParams(queryString);
  const from = (query.get("from") || "").toUpperCase();
  const to = (query.get("to") || "").toUpperCase();
  const date = query.get("date") || "";
  const returnDate = query.get("return") || "";
  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || !isoDay.test(date)) return null;
  return {
    from,
    to,
    date,
    returnDate: isoDay.test(returnDate) ? returnDate : "",
    adults: int(query.get("adults"), 1, 1, 9),
    children: int(query.get("children"), 0, 0, 8),
    infants: int(query.get("infants"), 0, 0, 8),
    cabin: int(query.get("cabin"), 1, 1, 4),
    direct: query.get("direct") === "1",
  };
}

export function searchQuery(search: FlightSearch) {
  const params = new URLSearchParams({ from: search.from, to: search.to, date: search.date });
  if (search.returnDate) params.set("return", search.returnDate);
  params.set("adults", String(search.adults));
  if (search.children) params.set("children", String(search.children));
  if (search.infants) params.set("infants", String(search.infants));
  params.set("cabin", String(search.cabin));
  if (search.direct) params.set("direct", "1");
  return params;
}

export const formatPrice = (value: number, currency: string) => {
  try {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency, maximumFractionDigits: currency === "IDR" || currency === "JPY" || currency === "KRW" || currency === "VND" ? 0 : 2 }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString("id-ID")}`;
  }
};
