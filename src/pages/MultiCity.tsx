import { useEffect, useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";
import { isoDate, multiCityAirports } from "@/site/data";

type Route = { id: number; from: string; to: string; date: string };
let nextId = 1;
const emptyRoute = (): Route => ({ id: nextId++, from: "", to: "", date: "" });

export default function MultiCity() {
  const [routes, setRoutes] = useState<Route[]>(() => [emptyRoute()]);
  const [limits, setLimits] = useState({ min: "", max: "" });
  const [feedback, setFeedback] = useState("");
  useEffect(() => setLimits({ min: isoDate(new Date()), max: isoDate(new Date(Date.now() + 300 * 864e5)) }), []);

  const update = (id: number, patch: Partial<Route>) => setRoutes((list) => list.map((route) => (route.id === id ? { ...route, ...patch } : route)));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setFeedback("Pencarian multi-kota siap.");
  };

  return (
    <main className="page">
      <section className="wrap">
        <h1>Rencanakan penerbangan multi-kota.</h1>
        <p className="page-lead">Tambahkan hingga empat rute perjalanan.</p>
        <form className="contact-form" id="multi-city-form" onSubmit={submit}>
          <div id="route-list">
            {routes.map((route, index) => (
              <div className="field-grid route-row" key={route.id}>
                <label>
                  Rute {index + 1}: Dari
                  <input required placeholder="Jakarta (CGK)" list="multi-city-airports" autoComplete="off" value={route.from} onChange={(event) => update(route.id, { from: event.target.value })} />
                </label>
                <label>
                  Ke
                  <input required placeholder="Pilih kota tujuan" list="multi-city-airports" autoComplete="off" value={route.to} onChange={(event) => update(route.id, { to: event.target.value })} />
                </label>
                <label>
                  Tanggal
                  <input type="date" required min={limits.min || undefined} max={limits.max || undefined} value={route.date} onChange={(event) => update(route.id, { date: event.target.value })} />
                </label>
                <button
                  className="remove-route"
                  type="button"
                  aria-label="Hapus rute"
                  onClick={() => setRoutes((list) => (list.length > 1 ? list.filter((item) => item.id !== route.id) : list))}
                >
                  🗑 Hapus
                </button>
              </div>
            ))}
          </div>
          <div className="multi-actions">
            <BrandButton type="button" id="add-route" disabled={routes.length >= 4} onClick={() => setRoutes((list) => (list.length >= 4 ? list : [...list, emptyRoute()]))}>
              + Tambah rute
            </BrandButton>
            <BrandButton type="submit">Cari penerbangan</BrandButton>
          </div>
          <p className="form-feedback" id="multi-city-feedback" aria-live="polite">
            {feedback}
          </p>
        </form>
        <datalist id="multi-city-airports">
          {multiCityAirports.map((airport) => (
            <option key={airport} value={airport} />
          ))}
        </datalist>
      </section>
    </main>
  );
}
