import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeftRight, ArrowRight, BadgeCheck, BedDouble, Compass, FileCheck2, Headset, LayoutGrid, Plane, PlaneTakeoff, Search, Users } from "lucide-react";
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
    <label className="sf">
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
      <div className="suggestions" hidden={!open || !matches.length}>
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
      <section id="booking" className="home-hero">
        <img src="/assets/hero-booking.png" alt="" fetchPriority="high" />
        <div className="container-x">
          <div className="home-hero-copy">
            <span className="eyebrow">Flight · Hotel · Tour · Visa · Transfer</span>
            <h1 style={{ marginTop: 20 }}>{t("heroTitle", "Pesan perjalanan, dengan cara yang lebih mudah.")}</h1>
            <p>{t("heroSub", "Tiket pesawat, hotel, tur, visa, dan transfer dalam satu tempat.")}</p>
          </div>
        </div>
      </section>

      <div className="container-x">
        <section className="search-panel" aria-label={t("search", "Cari")}>
          <Tabs value={service} onValueChange={chooseService} className="service-tabs">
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
          <div className="search-options">
            <div className="segmented" role="radiogroup" aria-label="Jenis perjalanan">
              {(["one-way", "round-trip", "multi-city"] as const).map((value) => (
                <label key={value}>
                  <input type="radio" name="trip-type" value={value} checked={tripType === value} onChange={() => changeTripType(value)} />
                  {value === "one-way" ? runtime.oneWay : value === "round-trip" ? runtime.roundTrip : runtime.multiCity}
                </label>
              ))}
            </div>
            <label className="check">
              <input type="checkbox" name="direct-only" /> <span>{runtime.direct}</span>
            </label>
          </div>
          <form id="search-form" className="search-grid" onSubmit={submit}>
            <div className="route">
              <AirportField id="origin" label={t("from", "Dari")} value={origin} onChange={setOrigin} />
              <button
                className="swap-btn"
                type="button"
                aria-label="Tukar asal dan tujuan"
                onClick={() => {
                  setOrigin(destination);
                  setDestination(origin);
                }}
              >
                <ArrowLeftRight size={16} />
              </button>
              <AirportField id="destination" label={t("to", "Ke")} value={destination} placeholder={placeholder} onChange={setDestination} />
            </div>
            <div className="dates">
              <label className="sf">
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
              <label className="sf">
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
            </div>
            <div className="passengers sf">
              <small>{runtime.passengers}</small>
              <button type="button" className="sf-value traveller-trigger" aria-expanded={popoverOpen} onClick={() => setPopoverOpen((open) => !open)}>
                {passengerSummary(passengers, runtime as { adult: string; child: string; infant: string })}
              </button>
              <div className="popover traveller-popover" hidden={!popoverOpen}>
                <PassengerRows value={passengers} onChange={setPassengers} maxTotal={7} names={{ adults: runtime.adult, children: runtime.child, infants: runtime.infant }} />
                <p className="popover-note traveller-note">Maksimal 7 penumpang per pemesanan.</p>
                <button type="button" className="popover-done traveller-done" onClick={() => setPopoverOpen(false)}>
                  Selesai
                </button>
              </div>
            </div>
            <label className="cabin sf">
              <small>{runtime.bookingClass}</small>
              <select id="booking-class" name="booking-class">
                <option>Ekonomi</option>
                <option>Ekonomi Premium</option>
                <option>Bisnis</option>
                <option>Kelas Utama / Suites</option>
              </select>
            </label>
            <div className="submit">
              <BrandButton type="submit">
                <Search size={18} /> {t("search", "Cari")}
              </BrandButton>
            </div>
          </form>
          <div className="search-foot">
            <a className="group-cta" href="/group-booking/">
              <Users size={18} /> {t("groupBookingCta", "Ingin melakukan group booking lebih dari 10 orang? Bisa. Yuk klik di sini.")}
            </a>
          </div>
          <p id="search-feedback" className="feedback" aria-live="polite" style={{ marginTop: feedback ? 12 : 0 }}>
            {feedback}
          </p>
        </section>

        <section className="value-row" aria-label="Keunggulan">
          {[
            [<BadgeCheck size={22} key="a" />, t("valueTitle", "Pilihan yang relevan"), t("valueText", "Bandingkan opsi perjalanan sesuai kebutuhan Anda.")],
            [<Headset size={22} key="b" />, t("supportTitle", "Bantuan saat dibutuhkan"), t("supportText", "Tim kami siap membantu sebelum dan sesudah berangkat.")],
            [<LayoutGrid size={22} key="c" />, t("serviceTitle", "Satu tempat, lengkap"), t("serviceText", "Pesawat, hotel, visa, tur, hingga transfer.")],
          ].map(([icon, title, text], index) => (
            <article className="card" key={index}>
              <span className="icon-tile">{icon}</span>
              <div>
                <b>{title}</b>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="section">
          <div className="section-head">
            <h2>{t("servicesTitle", "Perjalanan Anda dimulai di sini.")}</h2>
            <a className="text-link" href="/inspiration/">
              {t("inspirationLink", "Lihat inspirasi →")}
            </a>
          </div>
          <div className="service-cards">
            {[
              ["#booking", <Plane size={22} key="p" />, t("flight", "Pesawat"), t("flightDesc", "Rute domestik dan internasional."), false],
              ["#booking", <BedDouble size={22} key="h" />, t("hotel", "Hotel"), t("hotelDesc", "Tempat menginap untuk setiap perjalanan."), false],
              [klookTourAffiliateUrl, <Compass size={22} key="t" />, t("tour", "Tur"), t("tourDesc", "Aktivitas pilihan di tujuan Anda."), true],
              ["/visa/", <FileCheck2 size={22} key="v" />, t("visa", "Visa"), t("visaDesc", "Bantuan persiapan dokumen perjalanan."), false],
            ].map(([href, icon, title, text, external]) => (
              <a key={href as string + title} href={href as string} className="card service-card" rel={external ? "sponsored noopener" : undefined}>
                <span className="icon-tile">{icon}</span>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="go">
                  <ArrowRight size={16} />
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="section promo-grid">
          <div className="promo dark">
            <div>
              <span className="eyebrow" style={{ background: "rgb(255 255 255 / .12)", color: "#fff" }}>
                <PlaneTakeoff size={14} /> Private Jet Charter
              </span>
              <h3 style={{ marginTop: 16 }}>{t("charterTitle", "Private Jet Charter")}</h3>
              <p>
                {t(
                  "charterIntro",
                  "Atur perjalanan privat domestik maupun internasional dengan jadwal yang fleksibel. Kirim detail kebutuhan Anda, dan tim charter kami akan menghubungi Anda.",
                )}
              </p>
            </div>
            <a className="btn-link primary" href="/charter/" style={{ alignSelf: "start" }}>
              {t("requestSubmit", "Request")} <ArrowRight size={16} />
            </a>
          </div>
          <div className="promo light">
            <div>
              <span className="eyebrow">
                <Users size={14} /> Group booking
              </span>
              <h3 style={{ marginTop: 16 }}>Group booking</h3>
              <p>{t("groupBookingCta", "Ingin melakukan group booking lebih dari 10 orang? Bisa. Yuk klik di sini.")}</p>
            </div>
            <a className="btn-link outline" href="/group-booking/" style={{ alignSelf: "start" }}>
              Kirim permintaan <ArrowRight size={16} />
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
