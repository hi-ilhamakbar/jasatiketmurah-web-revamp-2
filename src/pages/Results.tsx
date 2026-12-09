import { ArrowLeft, ArrowRight, Clock, ExternalLink, Plane, PlaneLanding, PlaneTakeoff, RefreshCw, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { useI18n } from "@/i18n";
import { CURRENCY_STORAGE_KEY } from "@/i18n";
import { formatPrice, readSearch, searchQuery, type FlightOption, type FlightSearch } from "@/site/flights";

type Load = { state: "loading" } | { state: "error"; code: string } | { state: "done"; flights: FlightOption[]; currency: string; googleFlightsUrl: string };

const hhmm = (time: string) => time.slice(11, 16);
const longDate = (day: string, lang: string) => {
  const date = new Date(`${day}T00:00:00`);
  return Number.isNaN(date.getTime()) ? day : new Intl.DateTimeFormat(lang === "id" ? "id-ID" : lang, { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(date);
};
const dayShift = (from: string, to: string) => {
  const days = Math.round((Date.parse(to.slice(0, 10)) - Date.parse(from.slice(0, 10))) / 864e5);
  return days > 0 ? `+${days}` : "";
};

function useFlights(search: FlightSearch | null, token: string) {
  const { lang } = useI18n();
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!search) return;
    const controller = new AbortController();
    setLoad({ state: "loading" });
    let currency = "IDR";
    try {
      currency = localStorage.getItem(CURRENCY_STORAGE_KEY) || "IDR";
    } catch {
      /* storage unavailable */
    }
    const params = searchQuery(search);
    params.set("currency", currency);
    params.set("hl", lang === "id" ? "id" : "en");
    if (token) params.set("departure_token", token);
    fetch(`/api/flights.php?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok || !body.ok) throw new Error(body.code || "upstream");
        setLoad({ state: "done", flights: body.flights, currency: body.currency, googleFlightsUrl: body.googleFlightsUrl });
      })
      .catch((error: Error) => {
        if (error.name !== "AbortError") setLoad({ state: "error", code: error.message });
      });
    return () => controller.abort();
  }, [search, token, lang, attempt]);
  return [load, () => setAttempt((n) => n + 1)] as const;
}

function FlightCard({ flight, currency, priceNote, action, onChoose }: { flight: FlightOption; currency: string; priceNote: string; action: string; onChoose?: () => void }) {
  const { t } = useI18n();
  const [logoFailed, setLogoFailed] = useState(false);
  const first = flight.segments[0];
  const last = flight.segments[flight.segments.length - 1];
  const stops = flight.layovers.length;
  const hours = `${Math.floor(flight.duration / 60)}${t("hourShort")} ${flight.duration % 60}${t("minuteShort")}`;
  return (
    <article className="card flight" data-stops={stops}>
      <div className="airline">
        {flight.logo && !logoFailed ? (
          <img className="airline-logo" src={flight.logo} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" onError={() => setLogoFailed(true)} />
        ) : (
          <span className="airline-code">
            <Plane size={18} />
          </span>
        )}
        <div>
          <b>{flight.airlines.join(", ")}</b>
          <small>{flight.segments.map((segment) => segment.flightNumber).join(" · ")}</small>
        </div>
      </div>
      <div className="flight-route">
        <div className="flight-time">
          <span>{hhmm(first.from.time)}</span>
          <span className="flight-line" aria-hidden="true">
            <i />
            {flight.layovers.map((layover) => (
              <em key={layover.id + layover.duration} title={layover.name} />
            ))}
            <i />
          </span>
          <span>
            {hhmm(last.to.time)}
            <sup>{dayShift(first.from.time, last.to.time)}</sup>
          </span>
        </div>
        <small>
          {first.from.id} → {last.to.id} · <Clock size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> {hours} ·{" "}
          <span className={stops === 0 ? "badge green" : "badge"} style={{ padding: "2px 8px" }}>
            {stops === 0 ? t("directFlight") : `${stops} ${t("transit")}: ${flight.layovers.map((layover) => layover.id).join(", ")}`}
          </span>
        </small>
      </div>
      <div className="flight-price">
        <b>{formatPrice(flight.price, currency)}</b>
        <small>{priceNote}</small>
        {onChoose ? (
          <button type="button" className="btn-link primary choose-flight" style={{ minHeight: 42 }} onClick={onChoose}>
            {action}
          </button>
        ) : null}
      </div>
    </article>
  );
}

export default function Results() {
  const { t, lang } = useI18n();
  const [search, setSearch] = useState<FlightSearch | null>(null);
  const [outbound, setOutbound] = useState<FlightOption | null>(null);
  const [directOnly, setDirectOnly] = useState(false);
  const [sort, setSort] = useState("price-asc");

  // The search lives in the query string, which only the browser knows.
  useEffect(() => {
    const parsed = readSearch(location.search);
    setSearch(parsed);
    setDirectOnly(Boolean(parsed?.direct));
  }, []);

  const [load, retry] = useFlights(search, outbound?.departureToken ?? "");
  const roundTrip = Boolean(search?.returnDate);
  const travellers = search ? search.adults + search.children + search.infants : 1;
  const priceNote = `${roundTrip ? t("priceRoundTripTotal") : t("priceOneWayTotal")} · ${travellers} ${t("travellersShort")}`;

  const flights = useMemo(() => {
    if (load.state !== "done") return [];
    return load.flights
      .filter((flight) => !directOnly || flight.layovers.length === 0)
      .sort((a, b) =>
        sort === "price-desc" ? b.price - a.price : sort === "duration" ? a.duration - b.duration : sort === "departure" ? a.segments[0].from.time.localeCompare(b.segments[0].from.time) : a.price - b.price,
      );
  }, [load, directOnly, sort]);

  const choose = (flight: FlightOption) => {
    if (!search || load.state !== "done") return;
    if (roundTrip && !outbound) {
      setOutbound(flight);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const legs = outbound ? [outbound, flight] : [flight];
    const order = {
      search,
      currency: load.currency,
      price: flight.price,
      legs: legs.map((leg) => ({
        airlines: leg.airlines,
        logo: leg.logo,
        from: leg.segments[0].from,
        to: leg.segments[leg.segments.length - 1].to,
        flightNumbers: leg.segments.map((segment) => segment.flightNumber),
        stops: leg.layovers.length,
        duration: leg.duration,
      })),
    };
    sessionStorage.setItem("jtm-selected-flight", JSON.stringify(order));
    window.location.href = "/checkout/";
  };

  const routeText = search ? `${search.from} → ${search.to}` : "";
  const legTitle = roundTrip ? (outbound ? t("chooseReturnFlight") : t("chooseDepartureFlight")) : t("resultsTitle");

  return (
    <main className="results-page">
      <PageHero
        compact
        back={
          <a className="back-link" href="/#booking">
            <ArrowLeft size={16} /> {t("changeSearch").replace(/^←\s*/, "")}
          </a>
        }
        title={legTitle}
      >
        <p className="lead" id="result-route" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, fontWeight: 700, color: "var(--ink)" }}>
          {outbound ? <PlaneLanding size={20} /> : <PlaneTakeoff size={20} />} {outbound && search ? `${search.to} → ${search.from}` : routeText}
          {search ? (
            <span style={{ fontWeight: 500, color: "var(--muted)" }}>
              · {longDate(outbound ? search.returnDate : search.date, lang)} · {travellers} {t("travellersShort")}
            </span>
          ) : null}
        </p>
      </PageHero>
      <div className="container-x page-body">
        <div className="split results-layout">
          <aside className="card card-pad sticky-aside results-filter">
            <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <SlidersHorizontal size={18} /> {t("filter")}
            </h2>
            <label className="check" style={{ marginTop: 16 }}>
              <input id="filter-direct" type="checkbox" checked={directOnly} onChange={(event) => setDirectOnly(event.target.checked)} /> {t("directFlight")}
            </label>
            {outbound ? (
              <div className="selected-leg">
                <span className="eyebrow">{t("selectedDeparture")}</span>
                <b>{outbound.airlines.join(", ")}</b>
                <small>
                  {hhmm(outbound.segments[0].from.time)} {outbound.segments[0].from.id} <ArrowRight size={12} style={{ display: "inline" }} /> {hhmm(outbound.segments[outbound.segments.length - 1].to.time)}{" "}
                  {outbound.segments[outbound.segments.length - 1].to.id}
                </small>
                <button type="button" className="text-link" onClick={() => setOutbound(null)}>
                  {t("changeDeparture")}
                </button>
              </div>
            ) : null}
          </aside>
          <section className="grid gap-3">
            <div className="card results-toolbar">
              <span>{roundTrip ? t("roundTripPriceInfo") : t("includedTaxes")}</span>
              <label className="form">
                {t("sort")}
                <select id="sort-results" value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option value="price-asc">{t("lowestPrice")}</option>
                  <option value="price-desc">{t("highestPrice")}</option>
                  <option value="duration">{t("shortestDuration")}</option>
                  <option value="departure">{t("earliestDeparture")}</option>
                </select>
              </label>
            </div>
            <div id="flight-results" className="grid gap-3" aria-live="polite" aria-busy={load.state === "loading"}>
              {!search ? (
                <p className="card card-pad results-message">{t("searchMissing")}</p>
              ) : load.state === "loading" ? (
                [0, 1, 2].map((n) => <div className="card flight skeleton" key={n} />)
              ) : load.state === "error" ? (
                <div className="card card-pad results-message">
                  <p>{load.code === "not_configured" ? t("flightSearchNotConfigured") : load.code === "rate_limited" ? t("flightSearchBusy") : t("flightSearchFailed")}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
                    <button type="button" className="btn-soft" onClick={retry}>
                      <RefreshCw size={16} /> {t("tryAgain")}
                    </button>
                    <a className="btn-link outline" href="/contact/">
                      {t("contact")}
                    </a>
                  </div>
                </div>
              ) : flights.length ? (
                flights.map((flight) => (
                  <FlightCard
                    key={flight.id}
                    flight={flight}
                    currency={load.currency}
                    priceNote={priceNote}
                    action={roundTrip && !outbound ? t("chooseDeparture") : t("choose")}
                    onChoose={roundTrip && !outbound && !flight.departureToken ? undefined : () => choose(flight)}
                  />
                ))
              ) : (
                <p className="card card-pad results-message">{load.flights.length ? t("noFlightsForFilter") : t("noFlightsFound")}</p>
              )}
            </div>
            {load.state === "done" && load.googleFlightsUrl ? (
              <p className="results-source">
                {t("pricesFromGoogle")}{" "}
                <a href={load.googleFlightsUrl} target="_blank" rel="noopener noreferrer nofollow">
                  Google Flights <ExternalLink size={12} style={{ display: "inline" }} />
                </a>
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
