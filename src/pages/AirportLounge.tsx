import { Armchair, Paperclip, Send } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";
import { useI18n } from "@/i18n";

const accepted = new Set(["pdf", "jpg", "jpeg", "png"]);

export default function AirportLounge() {
  const { t } = useI18n();
  const [feedback, setFeedback] = useState("");
  const [sending, setSending] = useState(false);
  const [fileNames, setFileNames] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const files = [...(form.querySelector<HTMLInputElement>('[name="attachments[]"]')?.files ?? [])];
    if (!files.length) {
      setFeedback(t("voucherRequired"));
      return;
    }
    if (files.some((file) => !accepted.has(file.name.split(".").pop()!.toLowerCase()))) {
      setFeedback(t("voucherType"));
      return;
    }
    setSending(true);
    setFeedback(t("voucherSending"));
    try {
      const response = await fetch("/api/airport-lounge.php", { method: "POST", body: new FormData(form) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.message || t("voucherFailed"));
      form.reset();
      setFileNames("");
      setFeedback(t("voucherSent"));
    } catch (error) {
      setFeedback((error as Error).message || t("voucherFailed"));
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="lounge-page">
      <PageHero eyebrow={<><Armchair size={14} /> Airport lounge</>} title={t("loungeTitle")} lead={t("loungeLead")} />
      <div className="container-x page-body">
        <div className="split" style={{ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)" }}>
          <form id="airport-lounge-form" className="card card-pad form" encType="multipart/form-data" noValidate onSubmit={submit}>
            <label className="field">
              <span className="field-label">{t("customerName")}</span>
              <input name="customerName" type="text" autoComplete="name" required />
            </label>
            <label className="field">
              <span className="field-label">{t("customerEmail")}</span>
              <input name="customerEmail" type="email" autoComplete="email" required />
            </label>
            <label className="upload-tile" style={{ padding: 28 }}>
              <span className="icon-tile">
                <Paperclip size={20} />
              </span>
              <b>{t("voucherAttachment")}</b>
              <small>{fileNames || t("chooseFiles")}</small>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>{t("voucherHelp")}</span>
              <input
                name="attachments[]"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                multiple
                required
                onChange={(event) => {
                  const list = [...(event.currentTarget.files ?? [])];
                  setFileNames(list.length ? list.map((file) => file.name).join(", ") : "");
                }}
              />
            </label>
            <label className="lounge-honeypot" aria-hidden="true" style={{ position: "absolute", left: -10000, width: 1, height: 1, overflow: "hidden" }}>
              <span>Website</span>
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
            <BrandButton type="submit" disabled={sending} loading={sending} block>
              <Send size={18} /> {t("sendVoucher")}
            </BrandButton>
            <p id="airport-lounge-feedback" className="feedback" aria-live="polite">
              {feedback}
            </p>
          </form>
          <figure className="card" style={{ overflow: "hidden", alignSelf: "start" }}>
            <img src="/assets/banner.png" alt={t("bannerAlt")} style={{ width: "100%", height: "auto", display: "block" }} />
          </figure>
        </div>
      </div>
    </main>
  );
}
