import { ContactAside } from "@/components/layout/ContactAside";
import { PageHero } from "@/components/layout/PageHero";
import { useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";
import { CountrySelect } from "@/components/forms/CountrySelect";
import { useI18n } from "@/i18n";
import { useSubtractionCaptcha } from "@/lib/hooks";

export default function Contact() {
  const { t, copy } = useI18n();
  const captcha = useSubtractionCaptcha();
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [formKey, setFormKey] = useState(0);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!captcha.check(answer)) {
      setFeedback(copy("verificationIncorrect"));
      captcha.refresh();
      return;
    }
    // As on the static site, the message is confirmed in the page only; it is not sent anywhere yet.
    setFeedback("Terima kasih. Pesan Anda siap dikirim ke tim kami.");
    setAnswer("");
    setFormKey((key) => key + 1);
    captcha.refresh();
  };

  return (
    <main>
      <PageHero
        eyebrow={t("contact", "Hubungi kami")}
        title={t("contactTitle", "Bagaimana kami dapat membantu?")}
        lead={t("contactSub", "Kirim pertanyaan, saran, kritik, atau detail pesanan Anda. Tim kami akan menindaklanjuti.")}
      />
      <div className="container-x page-body">
        <div className="split">
          <form id="contact-form" className="card card-pad form" onSubmit={submit} key={formKey}>
            <div className="form-grid">
              <label className="field">
                <span className="field-label">{t("fullName", "Nama lengkap")}</span>
                <input required autoComplete="name" />
              </label>
              <label className="field">
                <span className="field-label">{t("email", "Email")}</span>
                <input type="email" required autoComplete="email" />
              </label>
              <div className="field">
                <span className="field-label">{t("phone", "Nomor kontak")}</span>
                <div className="phone-input">
                  <CountrySelect kind="dial" name="phoneCountry" defaultValue="+62" ariaLabel="Kode negara" required />
                  <input name="phone" type="tel" required autoComplete="tel" aria-label={t("phone", "Nomor kontak")} />
                </div>
              </div>
              <label className="field">
                <span className="field-label">{t("topic", "Topik")}</span>
                <select required defaultValue="">
                  <option value="">{t("selectTopic", "Pilih topik")}</option>
                  <option>{t("suggestion", "Saran")}</option>
                  <option>{t("criticism", "Kritik")}</option>
                  <option>{t("appreciation", "Apresiasi")}</option>
                  <option>{t("orderHelp", "Bantuan pesanan")}</option>
                </select>
              </label>
            </div>
            <div className="form-grid">
              <label className="field">
                <span className="field-label">{t("orderOptional", "Nomor pesanan (opsional)")}</span>
                <input placeholder="JTMF1234567890" pattern="JTM[FHATV][0-9]{10}" />
              </label>
              <label className="field">
                <span className="field-label">{t("subject", "Subjek")}</span>
                <input required />
              </label>
            </div>
            <label className="field">
              <span className="field-label">{t("message", "Pesan")}</span>
              <textarea required rows={5} />
            </label>
            <div className="captcha">
              <label className="field" id="captcha-label">
                <span className="field-label">
                  <strong id="captcha-question" aria-live="polite">
                    {captcha.question(copy("verification"))}
                  </strong>
                </span>
                <input id="captcha" inputMode="numeric" required value={answer} onChange={(event) => setAnswer(event.target.value)} />
              </label>
              <BrandButton type="submit">{t("sendMessage", "Kirim pesan")}</BrandButton>
            </div>
            <p id="contact-feedback" className="feedback" aria-live="polite">
              {feedback}
            </p>
          </form>
          <ContactAside />
        </div>
      </div>
    </main>
  );
}
