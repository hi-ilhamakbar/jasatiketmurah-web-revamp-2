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
    <main className="page">
      <div className="wrap contact-layout">
        <div>
          <h1>{t("contactTitle", "Bagaimana kami dapat membantu?")}</h1>
          <p className="page-lead">{t("contactSub", "Kirim pertanyaan, saran, kritik, atau detail pesanan Anda. Tim kami akan menindaklanjuti.")}</p>
          <a className="email-link" href="mailto:cs@jasatiketmurah.com">
            cs@jasatiketmurah.com
          </a>
        </div>
        <form id="contact-form" className="contact-form" onSubmit={submit} key={formKey}>
          <div className="field-grid">
            <label>
              <span>{t("fullName", "Nama lengkap")}</span>
              <input required autoComplete="name" />
            </label>
            <label>
              <span>{t("email", "Email")}</span>
              <input type="email" required autoComplete="email" />
            </label>
            <label>
              <span>{t("phone", "Nomor kontak")}</span>
              <div className="phone-input">
                <CountrySelect kind="dial" name="phoneCountry" defaultValue="+62" ariaLabel="Kode negara" required />
                <input name="phone" type="tel" required autoComplete="tel" />
              </div>
            </label>
            <label>
              <span>{t("topic", "Topik")}</span>
              <select required defaultValue="">
                <option value="">{t("selectTopic", "Pilih topik")}</option>
                <option>{t("suggestion", "Saran")}</option>
                <option>{t("criticism", "Kritik")}</option>
                <option>{t("appreciation", "Apresiasi")}</option>
                <option>{t("orderHelp", "Bantuan pesanan")}</option>
              </select>
            </label>
          </div>
          <label>
            <span>{t("orderOptional", "Nomor pesanan (opsional)")}</span>
            <input placeholder="JTMF1234567890" pattern="JTM[FHATV][0-9]{10}" />
          </label>
          <label>
            <span>{t("subject", "Subjek")}</span>
            <input required />
          </label>
          <label>
            <span>{t("message", "Pesan")}</span>
            <textarea required rows={5} />
          </label>
          <div className="captcha-row">
            <label id="captcha-label">
              <span>{t("verification", "Verifikasi")}</span>
              <strong id="captcha-question" aria-live="polite">
                {captcha.question(copy("verification"))}
              </strong>
              <input id="captcha" inputMode="numeric" required value={answer} onChange={(event) => setAnswer(event.target.value)} />
            </label>
            <BrandButton type="submit">{t("sendMessage", "Kirim pesan")}</BrandButton>
          </div>
          <p id="contact-feedback" className="form-feedback" aria-live="polite">
            {feedback}
          </p>
        </form>
      </div>
    </main>
  );
}
