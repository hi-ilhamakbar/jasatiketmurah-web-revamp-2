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
    <main className="page checkout-page">
      <div className="wrap">
        <a className="back-link" href="/results/">
          ← Kembali ke hasil
        </a>
        <h1>Lengkapi pesanan Anda</h1>
        <div className="checkout-layout">
          <form id="checkout-form" className="contact-form" onSubmit={submit}>
            <fieldset className="checkout-choice">
              <legend>Bagaimana Anda ingin melanjutkan?</legend>
              <label>
                <input type="radio" name="bookingMode" value="guest" checked={!member} onChange={() => setMember(false)} /> Lanjut sebagai tamu
              </label>
              <label>
                <input type="radio" name="bookingMode" value="member" checked={member} onChange={() => setMember(true)} /> Masuk sebagai member
              </label>
            </fieldset>
            <div className="field-grid">
              <label>
                Nama lengkap
                <input name="fullName" required />
              </label>
              <label>
                Email
                <input name="email" type="email" required />
              </label>
            </div>
            <div className="field-grid">
              <label>
                No. kontak
                <input name="phone" inputMode="tel" required />
              </label>
              <label>
                Metode pembayaran
                <select name="payment">
                  <option>Transfer bank</option>
                  <option>Kartu kredit/debit</option>
                  <option>QRIS</option>
                </select>
              </label>
            </div>
            <label className="member-password" hidden={!member}>
              Kata sandi akun
              <input name="password" type="password" autoComplete="current-password" required={member} />
            </label>
            <BrandButton type="submit">Lanjutkan ke pembayaran</BrandButton>
            <p id="checkout-feedback" className="form-feedback"></p>
          </form>
          <aside className="order-summary">
            <h2>Ringkasan pesanan</h2>
            <p id="checkout-route">{summary.route}</p>
            <div>
              <span>Penerbangan</span>
              <b id="checkout-airline">{summary.airline}</b>
            </div>
            <div>
              <span>Tanggal</span>
              <b id="checkout-date">{summary.date}</b>
            </div>
            <div>
              <span>Penumpang</span>
              <b>1 dewasa</b>
            </div>
            <hr />
            <div className="order-total">
              <span>Total pembayaran</span>
              <b id="checkout-total">{summary.price}</b>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
