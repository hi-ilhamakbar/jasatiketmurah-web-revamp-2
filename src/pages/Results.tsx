import { ArrowLeft, PlaneTakeoff, SlidersHorizontal } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { useEffect, useState } from "react";

const samples = [
  { airline: "Garuda Indonesia", code: "GA", time: "07:10 – 10:05", duration: "1j 55m", stops: 0, price: 1425000 },
  { airline: "Batik Air", code: "ID", time: "09:20 – 12:15", duration: "1j 55m", stops: 0, price: 1189000 },
  { airline: "Singapore Airlines", code: "SQ", time: "12:15 – 20:10", duration: "6j 55m", stops: 1, price: 2099000 },
];

export default function Results() {
  const [route, setRoute] = useState({ from: "CGK", to: "DPS" });
  const [directOnly, setDirectOnly] = useState(false);
  const [sort, setSort] = useState("price-asc");

  // The route lives in the query string, which only the browser knows.
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    setRoute({ from: query.get("from") || "CGK", to: query.get("to") || "DPS" });
  }, []);

  const routeText = `${route.from} ke ${route.to}`;
  const ordered = samples
    .filter((item) => !directOnly || item.stops === 0)
    .sort((a, b) => (sort === "price-desc" ? b.price - a.price : a.price - b.price));

  const choose = (item: (typeof samples)[number]) => {
    const price = `Rp${item.price.toLocaleString("id-ID")}`;
    window.location.href = `/checkout/?airline=${encodeURIComponent(item.airline)}&price=${encodeURIComponent(price)}&route=${encodeURIComponent(routeText)}`;
  };

  return (
    <main className="results-page">
      <PageHero
        compact
        back={
          <a className="back-link" href="/#booking">
            <ArrowLeft size={16} /> Ubah pencarian
          </a>
        }
        title="Pilih penerbangan Anda"
      >
        <p className="lead" id="result-route" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, color: "var(--ink)" }}>
          <PlaneTakeoff size={20} /> {routeText}
        </p>
      </PageHero>
      <div className="container-x page-body">
        <div className="split left-aside" style={{ gridTemplateColumns: "280px minmax(0, 1fr)" }}>
          <aside className="card card-pad sticky-aside results-filter">
            <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <SlidersHorizontal size={18} /> Filter
            </h2>
            <label className="check" style={{ marginTop: 16 }}>
              <input id="filter-direct" type="checkbox" checked={directOnly} onChange={(event) => setDirectOnly(event.target.checked)} /> Penerbangan langsung
            </label>
          </aside>
          <section className="grid gap-3">
            <div className="card" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 16px" }}>
              <span style={{ fontSize: 14, color: "var(--muted)" }}>Harga sudah termasuk estimasi pajak</span>
              <label className="form" style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, fontWeight: 600 }}>
                Urutkan
                <select id="sort-results" value={sort} onChange={(event) => setSort(event.target.value)} style={{ minHeight: 40, width: "auto" }}>
                  <option value="price-asc">Harga terendah</option>
                  <option value="price-desc">Harga tertinggi</option>
                </select>
              </label>
            </div>
            <div id="flight-results" className="grid gap-3" aria-live="polite">
              {ordered.length ? (
                ordered.map((item) => (
                  <article className="card flight" key={item.code}>
                    <div className="airline">
                      <span className="airline-code">{item.code}</span>
                      <div>
                        <b>{item.airline}</b>
                        <small>{item.code} · Economy</small>
                      </div>
                    </div>
                    <div>
                      <div className="flight-time">{item.time}</div>
                      <small>
                        {route.from} → {route.to} · {item.duration} ·{" "}
                        <span className={item.stops === 0 ? "badge green" : "badge"} style={{ padding: "2px 8px" }}>
                          {item.stops === 0 ? "Langsung" : "1 transit"}
                        </span>
                      </small>
                    </div>
                    <div className="flight-price">
                      <b>Rp{item.price.toLocaleString("id-ID")}</b>
                      <button type="button" className="btn-link primary" style={{ minHeight: 42 }} onClick={() => choose(item)}>
                        Pilih
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <p className="card card-pad" style={{ color: "var(--muted)" }}>
                  Tidak ada penerbangan yang cocok dengan filter Anda.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
