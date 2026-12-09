import { CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { generateOrderNumber } from "@/site/data";
import { useI18n } from "@/i18n";

export default function OrderConfirmation() {
  const { t } = useI18n();
  const [order, setOrder] = useState("JTMF0000000000");
  const [email, setEmail] = useState("");

  useEffect(() => {
    let stored: { number?: string; customer?: { email?: string } } = {};
    try {
      stored = JSON.parse(sessionStorage.getItem("jtm-order") || "{}");
    } catch {
      stored = {};
    }
    setOrder(new URLSearchParams(location.search).get("order") || stored.number || generateOrderNumber("F"));
    if (stored.customer?.email) setEmail(stored.customer.email);
  }, []);

  return (
    <main>
      <section className="page-hero compact" style={{ paddingBottom: 120 }} />
      <div className="container-x page-body" style={{ marginTop: -96 }}>
        <section className="card card-pad" style={{ maxWidth: 640, margin: "0 auto", textAlign: "center", padding: 40 }}>
          <span style={{ display: "inline-grid", placeItems: "center", width: 64, height: 64, borderRadius: 999, background: "#e7f6ee", color: "var(--success)" }}>
            <CircleCheck size={34} />
          </span>
          <h1 style={{ marginTop: 18, fontSize: 30 }}>{t("orderReceived")}</h1>
          <p style={{ marginTop: 10, color: "var(--muted)" }}>{t("orderKeepNumber")}</p>
          <div className="order-code" id="order-number">
            {order}
          </div>
          <p id="order-confirmation-detail" style={{ color: "var(--ink-2)" }}>
            {email ? t("orderSummarySentTo").replace("{email}", email) : t("orderPaymentByEmail")}
          </p>
          <a className="btn-link primary" href="/" style={{ marginTop: 24 }}>
            {t("backHome")}
          </a>
        </section>
      </div>
    </main>
  );
}
