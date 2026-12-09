import { ArrowLeft, BadgeCheck, PlaneLanding, PlaneTakeoff, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";
import { PageHero } from "@/components/layout/PageHero";
import { useI18n } from "@/i18n";
import { generateOrderNumber } from "@/site/data";
import { formatPrice, searchQuery, type SelectedFlight } from "@/site/flights";

export default function Checkout() {
  const { t, lang, runtime } = useI18n();
  const [selected, setSelected] = useState<SelectedFlight | null>(null);
  const [ready, setReady] = useState(false);
  const [member, setMember] = useState(false);

  useEffect(() => {
    try {
      setSelected(JSON.parse(sessionStorage.getItem("jtm-selected-flight") || "null"));
    } catch {
      setSelected(null);
    }
    setReady(true);
  }, []);

  const dateText = (value: string) => {
    const date = new Date(`${value.slice(0, 10)}T00:00:00`);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "medium" }).format(date);
  };
  const total = selected ? formatPrice(selected.price, selected.currency) : "";
  const travellers = selected ? selected.search.adults + selected.search.children + selected.search.infants : 0;
  const routeText = selected ? `${selected.search.from} → ${selected.search.to}${selected.search.returnDate ? ` → ${selected.search.from}` : ""}` : "";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const orderNumber = generateOrderNumber("F");
    const customer = Object.fromEntries(new FormData(event.currentTarget));
    // The account password is never kept in browser storage.
    delete customer.password;
    sessionStorage.setItem("jtm-order", JSON.stringify({ number: orderNumber, customer, route: routeText, price: total, flight: selected }));
    window.location.href = `/order-confirmation/?order=${orderNumber}`;
  };

  const backHref = selected ? `/results/?${searchQuery(selected.search)}` : "/#booking";

  return (
    <main className="checkout-page">
      <PageHero
        compact
        back={
          <a className="back-link" href={backHref}>
            <ArrowLeft size={16} /> {t("backToResults").replace(/^←\s*/, "")}
          </a>
        }
        title={t("checkoutTitle")}
      />
      <div className="container-x page-body">
        {ready && !selected ? (
          <section className="card card-pad" style={{ maxWidth: 640 }}>
            <p>{t("noFlightSelected")}</p>
            <a className="btn-link primary" href="/#booking" style={{ marginTop: 16 }}>
              {t("searchFlights")}
            </a>
          </section>
        ) : (
          <div className="split">
            <form id="checkout-form" className="card card-pad form" onSubmit={submit}>
              <fieldset className="grid gap-3">
                <legend className="field-label" style={{ marginBottom: 10 }}>
                  {t("checkoutChoice")}
                </legend>
                <div className="choice-cards">
                  <label>
                    <input type="radio" name="bookingMode" value="guest" checked={!member} onChange={() => setMember(false)} /> <UserRound size={18} /> {t("guestBooking")}
                  </label>
                  <label>
                    <input type="radio" name="bookingMode" value="member" checked={member} onChange={() => setMember(true)} /> <BadgeCheck size={18} /> {t("memberBooking")}
                  </label>
                </div>
              </fieldset>
              <div className="form-grid">
                <label className="field">
                  <span className="field-label">{t("fullName")}</span>
                  <input name="fullName" required autoComplete="name" />
                </label>
                <label className="field">
                  <span className="field-label">{t("email")}</span>
                  <input name="email" type="email" required autoComplete="email" />
                </label>
                <label className="field">
                  <span className="field-label">{t("contactNumber")}</span>
                  <input name="phone" inputMode="tel" required autoComplete="tel" />
                </label>
                <label className="field">
                  <span className="field-label">{t("paymentMethod")}</span>
                  <select name="payment">
                    <option value="bank-transfer">{t("bankTransfer")}</option>
                    <option value="card">{t("cardPayment")}</option>
                    <option value="qris">QRIS</option>
                  </select>
                </label>
              </div>
              <label className="field member-password" hidden={!member}>
                <span className="field-label">{t("password")}</span>
                <input name="password" type="password" autoComplete="current-password" required={member} />
              </label>
              <BrandButton type="submit" block disabled={!selected}>
                {t("continuePayment")}
              </BrandButton>
              <p id="checkout-feedback" className="feedback"></p>
            </form>
            <aside className="card card-pad sticky-aside order-summary grid gap-4">
              <h2 className="section-title">{t("orderSummary")}</h2>
              <p id="checkout-route" style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 18 }}>
                <PlaneTakeoff size={18} /> {routeText}
              </p>
              {selected?.legs.map((leg, index) => (
                <div className="summary-leg" key={index}>
                  {leg.logo ? <img src={leg.logo} alt="" width={32} height={32} referrerPolicy="no-referrer" /> : index ? <PlaneLanding size={20} /> : <PlaneTakeoff size={20} />}
                  <div>
                    <small>{index ? t("returnFlight") : t("departureFlight")}</small>
                    <b id={index ? undefined : "checkout-airline"}>{leg.airlines.join(", ")}</b>
                    <small>
                      <span id={index ? undefined : "checkout-date"}>{dateText(leg.from.time)}</span> · {leg.from.time.slice(11, 16)} {leg.from.id} → {leg.to.time.slice(11, 16)} {leg.to.id} ·{" "}
                      {leg.stops ? `${leg.stops} ${t("transit")}` : t("directFlight")}
                    </small>
                  </div>
                </div>
              ))}
              <div className="summary-row">
                <span>{t("passengersLabel")}</span>
                <b>
                  {selected
                    ? [
                        `${selected.search.adults} ${runtime.adult}`,
                        selected.search.children ? `${selected.search.children} ${runtime.child}` : "",
                        selected.search.infants ? `${selected.search.infants} ${runtime.infant}` : "",
                      ]
                        .filter(Boolean)
                        .join(", ")
                    : ""}
                </b>
              </div>
              <hr className="divider" />
              <div className="summary-row" style={{ alignItems: "center" }}>
                <span>
                  {t("totalPayment")}
                  <small style={{ display: "block", color: "var(--muted)", fontWeight: 500 }}>
                    {selected?.search.returnDate ? t("priceRoundTripTotal") : t("priceOneWayTotal")} · {travellers} {t("travellersShort")}
                  </small>
                </span>
                <b id="checkout-total" style={{ fontSize: 22, color: "var(--accent-blue)" }}>
                  {total}
                </b>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
