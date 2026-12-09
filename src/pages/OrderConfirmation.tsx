import { useEffect, useState } from "react";
import { generateOrderNumber } from "@/site/data";

export default function OrderConfirmation() {
  const [order, setOrder] = useState("JTMF0000000000");
  const [detail, setDetail] = useState("Detail pembayaran akan dikirim ke email Anda.");

  useEffect(() => {
    let stored: { number?: string; customer?: { email?: string } } = {};
    try {
      stored = JSON.parse(sessionStorage.getItem("jtm-order") || "{}");
    } catch {
      stored = {};
    }
    setOrder(new URLSearchParams(location.search).get("order") || stored.number || generateOrderNumber("F"));
    if (stored.customer?.email) setDetail(`Ringkasan pesanan dikirim ke ${stored.customer.email}.`);
  }, []);

  return (
    <main className="page">
      <section className="wrap confirmation-card">
        <span className="confirmation-mark">✓</span>
        <h1>Pesanan Anda diterima</h1>
        <p className="page-lead">Simpan nomor pesanan ini untuk memeriksa status atau menghubungi tim kami.</p>
        <div className="order-code" id="order-number">
          {order}
        </div>
        <p id="order-confirmation-detail">{detail}</p>
        <a className="primary-button" href="/">
          Kembali ke beranda
        </a>
      </section>
    </main>
  );
}
