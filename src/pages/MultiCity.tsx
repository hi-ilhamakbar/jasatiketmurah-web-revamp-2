import { ArrowLeft, Plus, Route, Search, Trash2 } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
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
    <main>
      <PageHero eyebrow={<><Route size={14} /> Multi-kota</>} title="Rencanakan penerbangan multi-kota." lead="Tambahkan hingga empat rute perjalanan." back={<a className="back-link" href="/#booking"><ArrowLeft size={16} /> Beranda</a>} />
      <div className="container-x page-body">
        <form className="card card-pad form" id="multi-city-form" onSubmit={submit} style={{ maxWidth: 920 }}>
          <div id="route-list" className="grid gap-3">
            {routes.map((route, index) => (
              <div className="route-row" key={route.id} style={{ display: "grid", gap: 12, padding: 16, borderRadius: 18, background: "var(--canvas)", border: "1px solid var(--line)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span className="badge blue">Rute {index + 1}</span>
                  <button
                    className="btn-soft remove-route"
                    style={{ height: 36 }}
                    type="button"
                    aria-label="Hapus rute"
                    disabled={routes.length === 1}
                    onClick={() => setRoutes((list) => (list.length > 1 ? list.filter((item) => item.id !== route.id) : list))}
                  >
                    <Trash2 size={16} /> Hapus
                  </button>
                </div>
                <div className="form-grid three">
                  <label className="field">
                    <span className="field-label">Dari</span>
                    <input required placeholder="Jakarta (CGK)" list="multi-city-airports" autoComplete="off" value={route.from} onChange={(event) => update(route.id, { from: event.target.value })} />
                  </label>
                  <label className="field">
                    <span className="field-label">Ke</span>
                    <input required placeholder="Pilih kota tujuan" list="multi-city-airports" autoComplete="off" value={route.to} onChange={(event) => update(route.id, { to: event.target.value })} />
                  </label>
                  <label className="field">
                    <span className="field-label">Tanggal</span>
                    <input type="date" required min={limits.min || undefined} max={limits.max || undefined} value={route.date} onChange={(event) => update(route.id, { date: event.target.value })} />
                  </label>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between" }}>
            <button className="btn-soft" style={{ height: 48 }} type="button" id="add-route" disabled={routes.length >= 4} onClick={() => setRoutes((list) => (list.length >= 4 ? list : [...list, emptyRoute()]))}>
              <Plus size={18} /> Tambah rute
            </button>
            <BrandButton type="submit">
              <Search size={18} /> Cari penerbangan
            </BrandButton>
          </div>
          <p className="feedback" id="multi-city-feedback" aria-live="polite">
            {feedback}
          </p>
        </form>
        <datalist id="multi-city-airports">
          {multiCityAirports.map((airport) => (
            <option key={airport} value={airport} />
          ))}
        </datalist>
      </div>
    </main>
  );
}
