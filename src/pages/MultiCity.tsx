import { ArrowLeft, Plus, Route, Search, Trash2 } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { useEffect, useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";
import { AirportField } from "@/components/forms/AirportField";
import { useI18n } from "@/i18n";
import { isoDate } from "@/site/data";

type Route = { id: number; from: string; to: string; date: string };
let nextId = 1;
const emptyRoute = (): Route => ({ id: nextId++, from: "", to: "", date: "" });

export default function MultiCity() {
  const { t } = useI18n();
  const [routes, setRoutes] = useState<Route[]>(() => [emptyRoute()]);
  const [limits, setLimits] = useState({ min: "", max: "" });
  const [feedback, setFeedback] = useState("");
  useEffect(() => setLimits({ min: isoDate(new Date()), max: isoDate(new Date(Date.now() + 300 * 864e5)) }), []);

  const update = (id: number, patch: Partial<Route>) => setRoutes((list) => list.map((route) => (route.id === id ? { ...route, ...patch } : route)));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setFeedback(t("multiCityReady"));
  };

  return (
    <main>
      <PageHero eyebrow={<><Route size={14} /> {t("multiCityLabel")}</>} title={t("multiCityTitle")} lead={t("multiCityIntro")} back={<a className="back-link" href="/#booking"><ArrowLeft size={16} /> {t("home")}</a>} />
      <div className="container-x page-body">
        <form className="card card-pad form" id="multi-city-form" onSubmit={submit} style={{ maxWidth: 920 }}>
          <div id="route-list" className="grid gap-3">
            {routes.map((route, index) => (
              <div className="route-row" key={route.id} style={{ display: "grid", gap: 12, padding: 16, borderRadius: 18, background: "var(--canvas)", border: "1px solid var(--line)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span className="badge blue">{t("routeNumber").replace("{number}", String(index + 1))}</span>
                  <button
                    className="btn-soft remove-route"
                    style={{ height: 36 }}
                    type="button"
                    aria-label={t("removeRoute")}
                    disabled={routes.length === 1}
                    onClick={() => setRoutes((list) => (list.length > 1 ? list.filter((item) => item.id !== route.id) : list))}
                  >
                    <Trash2 size={16} /> {t("remove")}
                  </button>
                </div>
                <div className="form-grid three">
                  <AirportField variant="field" label={t("from")} placeholder="Jakarta (CGK)" value={route.from} onChange={(value) => update(route.id, { from: value })} />
                  <AirportField variant="field" label={t("to")} placeholder={t("destinationPlaceholder")} value={route.to} onChange={(value) => update(route.id, { to: value })} />
                  <label className="field">
                    <span className="field-label">{t("date")}</span>
                    <input type="date" required min={limits.min || undefined} max={limits.max || undefined} value={route.date} onChange={(event) => update(route.id, { date: event.target.value })} />
                  </label>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between" }}>
            <button className="btn-soft" style={{ height: 48 }} type="button" id="add-route" disabled={routes.length >= 4} onClick={() => setRoutes((list) => (list.length >= 4 ? list : [...list, emptyRoute()]))}>
              <Plus size={18} /> {t("addRoute").replace(/^\+\s*/, "")}
            </button>
            <BrandButton type="submit">
              <Search size={18} /> {t("searchFlights")}
            </BrandButton>
          </div>
          <p className="feedback" id="multi-city-feedback" aria-live="polite">
            {feedback}
          </p>
        </form>
      </div>
    </main>
  );
}
