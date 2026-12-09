import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { BedDouble, Compass, FileCheck2, Plane, PlaneTakeoff } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { BrandButton } from "@/components/forms/BrandButton";
import { PassengerRows, passengerSummary, type Passengers } from "@/components/forms/PassengerCounter";
import { useI18n } from "@/i18n";
import { addDays, airportCatalogue, airportMatch, airportValue, isoDate, klookTourAffiliateUrl } from "@/site/data";

type Service = "flight" | "hotel" | "tour" | "visa" | "charter";
const presets: Record<"flight" | "hotel", [string, string]> = {
  flight: ["Jakarta (CGK)", "Pilih kota tujuan"],
  hotel: ["", "Contoh: Ubud, Bali"],
};
/** Tabs that leave the search card for another page. */
const destinations: Partial<Record<Service, string>> = { tour: klookTourAffiliateUrl, visa: "/visa/", charter: "/charter/" };

function AirportField({ id, label, value, placeholder, onChange }: { id: string; label: string; value: string; placeholder?: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const term = value.trim().toLowerCase();
  const matches = airportCatalogue.filter((airport) => `${airport.code} ${airport.city} ${airport.name}`.toLowerCase().includes(term)).slice(0, 6);
  return (
    <label>
      <small>{label}</small>
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        required
        autoComplete="off"
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 140)}
      />
      <div className="airport-suggestions" hidden={!open || !matches.length}>
        {matches.map((airport) => (
          <button
            type="button"
            key={airport.code}
            data-airport={airport.code}
            onClick={() => {
              onChange(airportValue(airport));
              setOpen(false);
            }}
          >
            <b>{airportValue(airport)}</b>
            <small>{airport.name}</small>
          </button>
        ))}
      </div>
    </label>
  );
}

export default function Home() {
  const { t, runtime } = useI18n();
  const [service, setService] = useState<Service>("flight");
  const [tripType, setTripType] = useState("one-way");
  const [origin, setOrigin] = useState(presets.flight[0]);
  const [destination, setDestination] = useState("");
  const [placeholder, setPlaceholder] = useState(presets.flight[1]);
  const [dates, setDates] = useState({ today: "", max: "", departure: "", return: "" });
  const [passengers, setPassengers] = useState<Passengers>({ adults: 1, children: 0, infants: 0 });
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const searchState = useRef<"" | "stored" | "expired">("");
  const idleTimer = useRef<number | undefined>(undefined);

  // Dates depend on the visitor's clock, so they are filled in once in the browser.
  useEffect(() => {
    const now = new Date();
    setDates({ today: isoDate(now), max: isoDate(addDays(now, 300)), departure: isoDate(new Date(Date.now() + 12096e5)), return: "" });
  }, []);

  // Search state is session-only and forgotten after 30 seconds of inactivity.
  const clearSearchSession = () => {
    sessionStorage.removeItem("jtm-last-search");
    sessionStorage.removeItem("jtm-search-results");
    if (searchState.current === "stored") {
      setFeedback("Sesi pencarian berakhir. Cari lagi untuk mendapatkan data terbaru dari API.");
      searchState.current = "expired";
    }
  };
  const resetIdleTimer = () => {
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(clearSearchSession, 30000);
  };
  useEffect(() => {
    resetIdleTimer();
    window.addEventListener("pagehide", clearSearchSession);
    return () => {
      window.clearTimeout(idleTimer.current);
      window.removeEventListener("pagehide", clearSearchSession);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const returnMin = dates.departure || dates.today;
  const returning = tripType === "round-trip";

  const changeDeparture = (value: string) => {
    setDates((current) => ({ ...current, departure: value, return: current.return && current.return < (value || current.today) ? value || current.today : current.return }));
  };
  const changeTripType = (value: string) => {
    if (value === "multi-city") {
      window.location.href = "/multi-city/";
      return;
    }
    setTripType(value);
    if (value === "round-trip" && !dates.return) setDates((current) => ({ ...current, return: returnMin }));
  };
  const chooseService = (value: string) => {
    const next = value as Service;
    if (next !== "flight" && next !== "hotel") return;
    setService(next);
    setOrigin(presets[next][0]);
    setDestination("");
    setPlaceholder(presets[next][1]);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sessionStorage.setItem("jtm-last-search", JSON.stringify({ origin, destination, travelDate: dates.departure, savedAt: Date.now() }));
    searchState.current = "stored";
    resetIdleTimer();
    const from = airportMatch(origin);
    const to = airportMatch(destination);
    if (!from || !to) {
      setFeedback("Pilih bandara dari daftar saran agar rute dapat divalidasi.");
      return;
    }
    if (from.code === to.code) {
      setFeedback("Bandara keberangkatan dan tujuan harus berbeda.");
      return;
    }
    if (returning && dates.return < dates.departure) {
      setFeedback("Tanggal pulang tidak boleh lebih awal dari tanggal berangkat.");
      return;
    }
    setFeedback("Pencarian Anda siap. Harga live akan tersedia setelah integrasi API.");
    window.location.href = `/results/?${new URLSearchParams({ from: from.code, to: to.code, date: dates.departure })}`;
  };

  const tabs: { value: Service; icon: ReactNode; label: string }[] = [
    { value: "flight", icon: <Plane size={16} />, label: t("flight", "Pesawat") },
    { value: "hotel", icon: <BedDouble size={16} />, label: t("hotel", "Hotel") },
    { value: "tour", icon: <Compass size={16} />, label: t("tour", "Tur") },
    { value: "visa", icon: <FileCheck2 size={16} />, label: t("visa", "Visa") },
    { value: "charter", icon: <PlaneTakeoff size={16} />, label: "Private Jet Charter" },
  ];

  return (
    <main onInput={resetIdleTimer} onFocus={resetIdleTimer} onClick={resetIdleTimer}>
      <section id="booking" className="booking-hero">
        <div className="wrap">
          <h1>{t("heroTitle", "Pesan perjalanan, dengan cara yang lebih mudah.")}</h1>
          <p className="hero-sub">{t("heroSub", "Tiket pesawat, hotel, tur, visa, dan transfer dalam satu tempat.")}</p>
          <section className="search-card">
            <Tabs value={service} onValueChange={chooseService} className="service-tabs-motion ui-scope">
              <TabsList aria-label="Layanan">
                {tabs.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    icon={tab.icon}
                    data-service={tab.value}
                    onClick={(event) => {
                      const target = destinations[tab.value];
                      if (!target) return;
                      event.preventDefault();
                      window.location.assign(target);
                    }}
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className="trip-types">
              {(["one-way", "round-trip", "multi-city"] as const).map((value) => (
                <label key={value}>
                  <input type="radio" name="trip-type" value={value} checked={tripType === value} onChange={() => changeTripType(value)} />{" "}
                  {value === "one-way" ? runtime.oneWay : value === "round-trip" ? runtime.roundTrip : runtime.multiCity}
                </label>
              ))}
              <label className="direct-choice">
                <input type="checkbox" name="direct-only" /> <span>{runtime.direct}</span>
              </label>
            </div>
            <form id="search-form" className="search-form" onSubmit={submit}>
              <AirportField id="origin" label={t("from", "Dari")} value={origin} onChange={setOrigin} />
              <button
                className="swap"
                type="button"
                aria-label="Tukar asal dan tujuan"
                onClick={() => {
                  setOrigin(destination);
                  setDestination(origin);
                }}
              >
                ⇄
              </button>
              <AirportField id="destination" label={t("to", "Ke")} value={destination} placeholder={placeholder} onChange={setDestination} />
              <label>
                <small>{t("date", "Tanggal")}</small>
                <input
                  id="travel-date"
                  type="date"
                  required
                  min={dates.today || undefined}
                  max={dates.max || undefined}
                  value={dates.departure}
                  onChange={(event) => changeDeparture(event.target.value)}
                />
              </label>
              <label className="return-date">
                <small>{runtime.return}</small>
                <input
                  id="return-date"
                  type="date"
                  disabled={!returning}
                  aria-disabled={!returning}
                  required={returning}
                  min={returnMin || undefined}
                  max={dates.max || undefined}
                  value={dates.return}
                  onChange={(event) => setDates((current) => ({ ...current, return: event.target.value }))}
                />
              </label>
              {/* A label, as in the legacy markup the grid CSS targets; clicks inside the popover must not re-activate the trigger. */}
              <label onClick={(event) => (event.target as Element).closest(".traveller-popover") && event.preventDefault()}>
                <small>{runtime.passengers}</small>
                <button type="button" className="traveller-trigger" aria-expanded={popoverOpen} onClick={() => setPopoverOpen((open) => !open)}>
                  {passengerSummary(passengers, runtime as { adult: string; child: string; infant: string })}
                </button>
                <div className="traveller-popover" hidden={!popoverOpen}>
                  <PassengerRows value={passengers} onChange={setPassengers} maxTotal={7} names={{ adults: runtime.adult, children: runtime.child, infants: runtime.infant }} />
                  <p className="traveller-note">Maksimal 7 penumpang per pemesanan.</p>
                  <button type="button" className="traveller-done" onClick={() => setPopoverOpen(false)}>
                    Selesai
                  </button>
                </div>
              </label>
              <label>
                <small>{runtime.bookingClass}</small>
                <select id="booking-class" name="booking-class">
                  <option>Ekonomi</option>
                  <option>Ekonomi Premium</option>
                  <option>Bisnis</option>
                  <option>Kelas Utama / Suites</option>
                </select>
              </label>
              <a className="group-booking-inline" href="/group-booking/">
                {t("groupBookingCta", "Ingin melakukan group booking lebih dari 10 orang? Bisa. Yuk klik di sini.")}
              </a>
              <BrandButton type="submit">{t("search", "Cari")}</BrandButton>
            </form>
            <p id="search-feedback" className="form-feedback" aria-live="polite">
              {feedback}
            </p>
          </section>
        </div>
      </section>
      <section className="wrap product-band">
        <article>
          <span className="round-icon">✓</span>
          <div>
            <b>{t("valueTitle", "Pilihan yang relevan")}</b>
            <p>{t("valueText", "Bandingkan opsi perjalanan sesuai kebutuhan Anda.")}</p>
          </div>
        </article>
        <article>
          <span className="round-icon">◎</span>
          <div>
            <b>{t("supportTitle", "Bantuan saat dibutuhkan")}</b>
            <p>{t("supportText", "Tim kami siap membantu sebelum dan sesudah berangkat.")}</p>
          </div>
        </article>
        <article>
          <span className="round-icon">▣</span>
          <div>
            <b>{t("serviceTitle", "Satu tempat, lengkap")}</b>
            <p>{t("serviceText", "Pesawat, hotel, visa, tur, hingga transfer.")}</p>
          </div>
        </article>
      </section>
      <section className="wrap offers">
        <div className="section-top">
          <h2>{t("servicesTitle", "Perjalanan Anda dimulai di sini.")}</h2>
          <a href="/inspiration/">{t("inspirationLink", "Lihat inspirasi →")}</a>
        </div>
        <div className="service-grid">
          <a href="#booking" className="service-tile">
            <Plane size={20} aria-hidden="true" />
            <h3>{t("flight", "Pesawat")}</h3>
            <p>{t("flightDesc", "Rute domestik dan internasional.")}</p>
          </a>
          <a href="#booking" className="service-tile">
            <BedDouble size={20} aria-hidden="true" />
            <h3>{t("hotel", "Hotel")}</h3>
            <p>{t("hotelDesc", "Tempat menginap untuk setiap perjalanan.")}</p>
          </a>
          <a href={klookTourAffiliateUrl} className="service-tile" rel="sponsored noopener">
            <Compass size={20} aria-hidden="true" />
            <h3>{t("tour", "Tur")}</h3>
            <p>{t("tourDesc", "Aktivitas pilihan di tujuan Anda.")}</p>
          </a>
          <a href="/visa/" className="service-tile">
            <FileCheck2 size={20} aria-hidden="true" />
            <h3>{t("visa", "Visa")}</h3>
            <p>{t("visaDesc", "Bantuan persiapan dokumen perjalanan.")}</p>
          </a>
        </div>
      </section>
    </main>
  );
}
