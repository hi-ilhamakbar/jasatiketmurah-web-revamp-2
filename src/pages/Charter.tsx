import { useEffect, useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";
import { useI18n } from "@/i18n";
import { useSubtractionCaptcha } from "@/lib/hooks";
import { isoDate } from "@/site/data";

export default function Charter() {
  const { t, copy } = useI18n();
  const captcha = useSubtractionCaptcha();
  const [answer, setAnswer] = useState("");
  const [tripType, setTripType] = useState("one-way");
  const [today, setToday] = useState("");
  const [departure, setDeparture] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [feedback, setFeedback] = useState("");
  const [formKey, setFormKey] = useState(0);
  useEffect(() => setToday(isoDate(new Date())), []);

  const returning = tripType === "return";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!captcha.check(answer)) {
      setFeedback(copy("verificationIncorrect"));
      captcha.refresh();
      return;
    }
    if (returning && returnDate < departure) {
      setFeedback("Tanggal pulang tidak boleh lebih awal dari tanggal pergi.");
      return;
    }
    const payload = Object.fromEntries(new FormData(form));
    setFeedback(copy("requestSending"));
    try {
      const response = await fetch("/api/charter-request.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error();
      setFeedback(copy("requestSent"));
      setTripType("one-way");
      setDeparture("");
      setReturnDate("");
      setFormKey((key) => key + 1);
    } catch {
      setFeedback(copy("requestUnavailable"));
    }
    setAnswer("");
    captcha.refresh();
  };

  return (
    <main className="page">
      <section className="wrap contact-layout">
        <div>
          <h1>{t("charterTitle", "Private Jet Charter")}</h1>
          <p className="page-lead">
            {t(
              "charterIntro",
              "Atur perjalanan privat domestik maupun internasional dengan jadwal yang fleksibel. Kirim detail kebutuhan Anda, dan tim charter kami akan menghubungi Anda.",
            )}
          </p>
          <a className="email-link" href="mailto:cs@jasatiketmurah.com">
            cs@jasatiketmurah.com
          </a>
        </div>
        <form id="charter-form" className="contact-form" onSubmit={submit} key={formKey}>
          <div className="field-grid">
            <label>
              <span>{t("fullName", "Nama lengkap")}</span>
              <input name="name" required />
            </label>
            <label>
              <span>{t("email", "Email")}</span>
              <input name="email" type="email" required />
            </label>
          </div>
          <div className="field-grid">
            <label>
              <span>{t("from", "Dari")}</span>
              <input name="origin" placeholder="Jakarta (CGK)" required />
            </label>
            <label>
              <span>{t("to", "Ke")}</span>
              <input name="destination" placeholder="Bali (DPS)" required />
            </label>
          </div>
          <div className="field-grid">
            <label>
              <span>{t("tripType", "Jenis perjalanan")}</span>
              <select name="tripType" value={tripType} onChange={(event) => setTripType(event.target.value)}>
                <option value="one-way">{t("oneWay", "Sekali jalan")}</option>
                <option value="return">{t("roundTrip", "Pulang-pergi")}</option>
              </select>
            </label>
            <label>
              <span>{t("pax", "Jumlah pax")}</span>
              <input name="pax" type="number" min={1} max={200} defaultValue={1} required />
            </label>
          </div>
          <label>
            <span>{t("departure", "Tanggal pergi")}</span>
            <input name="departureDate" type="date" required min={today || undefined} value={departure} onChange={(event) => setDeparture(event.target.value)} />
          </label>
          <label className="charter-return" hidden={!returning}>
            <span>{t("return", "Tanggal pulang")}</span>
            <input
              name="returnDate"
              type="date"
              required={returning}
              min={departure || today || undefined}
              value={returnDate}
              onChange={(event) => setReturnDate(event.target.value)}
            />
          </label>
          <label className="optional-label">
            <span>
              <b>{t("specialRequest", "Permintaan khusus")}</b> <small>{t("optional", "(opsional)")}</small>
            </span>
            <textarea name="request" rows={3} placeholder={t("specialRequestPlaceholder", "Contoh: kebutuhan catering, bagasi, atau jadwal pilihan")} />
          </label>
          <label id="charter-captcha-label" htmlFor="charter-captcha">
            {captcha.question(copy("verification"))}
          </label>
          <input id="charter-captcha" inputMode="numeric" required value={answer} onChange={(event) => setAnswer(event.target.value)} />
          <BrandButton type="submit">{t("requestSubmit", "Request")}</BrandButton>
          <p id="charter-feedback" className="form-feedback" aria-live="polite">
            {feedback}
          </p>
        </form>
      </section>
    </main>
  );
}
