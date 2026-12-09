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
    <main className="page results-page">
      <div className="wrap">
        <a className="back-link" href="/#booking">
          ← Ubah pencarian
        </a>
        <h1>Pilih penerbangan Anda</h1>
        <p className="page-lead" id="result-route">
          {routeText}
        </p>
        <div className="results-layout">
          <aside className="results-filter">
            <h2>Filter</h2>
            <label>
              <input id="filter-direct" type="checkbox" checked={directOnly} onChange={(event) => setDirectOnly(event.target.checked)} /> Penerbangan langsung
            </label>
          </aside>
          <section>
            <div className="results-toolbar">
              <span>Harga sudah termasuk estimasi pajak</span>
              <label>
                Urutkan{" "}
                <select id="sort-results" value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option value="price-asc">Harga terendah</option>
                  <option value="price-desc">Harga tertinggi</option>
                </select>
              </label>
            </div>
            <div id="flight-results" className="flight-results" aria-live="polite">
              {ordered.length ? (
                ordered.map((item) => (
                  <article className="flight-result" key={item.code}>
                    <div>
                      <b>{item.airline}</b>
                      <small>{item.code} · Economy</small>
                    </div>
                    <div>
                      <b>{item.time}</b>
                      <small>
                        {route.from} → {route.to} · {item.duration}
                      </small>
                    </div>
                    <div>
                      <small>{item.stops === 0 ? "Langsung" : "1 transit"}</small>
                    </div>
                    <div className="result-price">
                      <b>Rp{item.price.toLocaleString("id-ID")}</b>
                      <button type="button" onClick={() => choose(item)}>
                        Pilih
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <p>Tidak ada penerbangan yang cocok dengan filter Anda.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
