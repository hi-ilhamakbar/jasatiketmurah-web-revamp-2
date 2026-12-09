import { ArrowLeft, BadgeCheck, PlaneTakeoff, UserRound } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { useEffect, useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";
import { generateOrderNumber } from "@/site/data";

export default function Checkout() {
  const [summary, setSummary] = useState({ route: "CGK → DPS", airline: "Batik Air", price: "Rp1.189.000", date: "—", rawRoute: "", rawPrice: "" });
  const [member, setMember] = useState(false);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    setSummary({
      route: query.get("route") || "CGK → DPS",
      airline: query.get("airline") || "Batik Air",
      price: query.get("price") || "Rp1.189.000",
      date: new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date()),
      rawRoute: query.get("route") ?? "",
      rawPrice: query.get("price") ?? "",
    });
  }, []);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const orderNumber = generateOrderNumber("F");
    const customer = Object.fromEntries(new FormData(event.currentTarget));
    // The account password is never kept in browser storage.
    delete customer.password;
    sessionStorage.setItem(
      "jtm-order",
      JSON.stringify({ number: orderNumber, customer, route: summary.rawRoute || null, price: summary.rawPrice || null }),
    );
    window.location.href = `/order-confirmation/?order=${orderNumber}`;
  };

  return (
    <main className="checkout-page">
      <PageHero
        compact
        back={
          <a className="back-link" href="/results/">
            <ArrowLeft size={16} /> Kembali ke hasil
          </a>
        }
        title="Lengkapi pesanan Anda"
      />
      <div className="container-x page-body">
        <div className="split">
          <form id="checkout-form" className="card card-pad form" onSubmit={submit}>
            <fieldset className="grid gap-3">
              <legend className="field-label" style={{ marginBottom: 10 }}>
                Bagaimana Anda ingin melanjutkan?
              </legend>
              <div className="choice-cards">
                <label>
                  <input type="radio" name="bookingMode" value="guest" checked={!member} onChange={() => setMember(false)} /> <UserRound size={18} /> Lanjut sebagai tamu
                </label>
                <label>
                  <input type="radio" name="bookingMode" value="member" checked={member} onChange={() => setMember(true)} /> <BadgeCheck size={18} /> Masuk sebagai member
                </label>
              </div>
            </fieldset>
            <div className="form-grid">
              <label className="field">
                <span className="field-label">Nama lengkap</span>
                <input name="fullName" required />
              </label>
              <label className="field">
                <span className="field-label">Email</span>
                <input name="email" type="email" required />
              </label>
              <label className="field">
                <span className="field-label">No. kontak</span>
                <input name="phone" inputMode="tel" required />
              </label>
              <label className="field">
                <span className="field-label">Metode pembayaran</span>
                <select name="payment">
                  <option>Transfer bank</option>
                  <option>Kartu kredit/debit</option>
                  <option>QRIS</option>
                </select>
              </label>
            </div>
            <label className="field member-password" hidden={!member}>
              <span className="field-label">Kata sandi akun</span>
              <input name="password" type="password" autoComplete="current-password" required={member} />
            </label>
            <BrandButton type="submit" block>
              Lanjutkan ke pembayaran
            </BrandButton>
            <p id="checkout-feedback" className="feedback"></p>
          </form>
          <aside className="card card-pad sticky-aside order-summary grid gap-4">
            <h2 className="section-title">Ringkasan pesanan</h2>
            <p id="checkout-route" style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 18 }}>
              <PlaneTakeoff size={18} /> {summary.route}
            </p>
            <div className="summary-row">
              <span>Penerbangan</span>
              <b id="checkout-airline">{summary.airline}</b>
            </div>
            <div className="summary-row">
              <span>Tanggal</span>
              <b id="checkout-date">{summary.date}</b>
            </div>
            <div className="summary-row">
              <span>Penumpang</span>
              <b>1 dewasa</b>
            </div>
            <hr className="divider" />
            <div className="summary-row" style={{ alignItems: "center" }}>
              <span>Total pembayaran</span>
              <b id="checkout-total" style={{ fontSize: 22, color: "var(--accent-blue)" }}>
                {summary.price}
              </b>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
