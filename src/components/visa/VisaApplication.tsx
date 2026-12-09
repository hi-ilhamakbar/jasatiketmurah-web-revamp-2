import { useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";
import { CountrySelect } from "@/components/forms/CountrySelect";
import { useI18n } from "@/i18n";
import { flagUrl, money } from "@/site/data";
import type { DocumentCard, VisaConfig } from "./visaConfigs";
import { VisaTypeCombobox } from "./VisaTypeCombobox";

const clampApplicants = (value: string) => Math.min(10, Math.max(1, Number(value) || 1));

function ApplicantDocuments({
  index,
  cards,
  plain,
  open,
  onToggle,
}: {
  index: number;
  cards: DocumentCard[];
  plain?: boolean;
  open: boolean;
  onToggle: (open: boolean) => void;
}) {
  const [selected, setSelected] = useState(0);
  return (
    <details
      className="visa-applicant"
      open={open}
      onToggle={(event) => onToggle((event.currentTarget as HTMLDetailsElement).open)}
      onChange={(event) => {
        const inputs = event.currentTarget.querySelectorAll<HTMLInputElement>("input[type=file]");
        setSelected([...inputs].reduce((sum, input) => sum + (input.files?.length || 0), 0));
      }}
    >
      <summary>
        <b>Pemohon {index + 1} — Dokumen</b>
        <span>{selected} file dipilih</span>
      </summary>
      <div className="visa-upload-grid">
        {cards.map((doc) => {
          const multiple = plain ? doc.key.startsWith("additional-") : doc.key.startsWith("additional");
          const preview = plain ? undefined : doc.preview;
          return (
            <label key={doc.key} className={preview ? "visa-document-card has-preview" : "visa-document-card"}>
              <img className="visa-document-icon" src={`/assets/${doc.icon}`} alt="" aria-hidden="true" loading="lazy" />
              {preview ? (
                <span className="visa-document-preview">
                  <img src={`/assets/${preview}`} alt={`Contoh ${doc.label}`} loading="lazy" />
                </span>
              ) : null}
              <b>
                {doc.label}
                {doc.required ? " *" : ""}
              </b>
              <small>Klik untuk upload</small>
              <input name={`${doc.key}_${index + 1}${multiple ? "[]" : ""}`} type="file" required={doc.required} multiple={multiple} accept={doc.accept} />
            </label>
          );
        })}
      </div>
    </details>
  );
}

export function VisaApplication({ config }: { config: VisaConfig }) {
  const { t, lang } = useI18n();
  // Only the UAE page was translated; the others keep their Indonesian copy.
  const label = (key: string, text: string) => (config.translated ? t(key, text) : text);
  const [type, setType] = useState("");
  const [speed, setSpeed] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [openApplicant, setOpenApplicant] = useState(0);
  const [feedback, setFeedback] = useState("");

  const applicants = clampApplicants(quantity);
  const speedLabel = config.speeds.find((item) => item.value === speed)?.label;
  const unit = config.unitPrice(type, speed);
  // The legacy UAE page printed a bare "Rp0" until a visa type was chosen.
  const price = (value: number) => (config.country === "AE" && !type ? "Rp0" : money(value));
  const ready = config.isReady(type, speed);
  const cards = config.documents(type);
  const id = (suffix: string) => `${config.prefix}-${suffix}`;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (config.sendCountry) data.append("country", config.country);
    data.append("visaType", type);
    data.append("processingSpeed", speed);
    data.append("quantity", quantity);
    setFeedback("Mengirim aplikasi…");
    try {
      const response = await fetch("/api/visa/create.php", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.message || "Tidak dapat mengirim aplikasi.");
      setFeedback(config.successMessage(result.caseNumber));
      if (result.paymentUrl) location.href = result.paymentUrl;
    } catch (error) {
      setFeedback((error as Error).message || "Koneksi pembayaran belum tersedia. Silakan hubungi tim kami.");
    }
  };

  return (
    <main className="visa-application">
      <section className={config.heroClass}>
        <div className="wrap">
          <a className="visa-back" href="/visa/">
            {label("backToVisa", "← Semua negara visa")}
          </a>
          <p>
            <img className="country-hero-flag" src={flagUrl(config.country, 80)} alt={config.flagAlt} />
            {config.countryName}
          </p>
          <h1>{config.country === "AE" ? t("uaeVisaTitle", config.heroTitle) : config.heroTitle}</h1>
        </div>
      </section>
      <section className="wrap visa-application-grid">
        <aside className="visa-options">
          <h2>{label("chooseVisa", "Pilih jenis visa")}</h2>
          <label>
            <span>{label("visaType", "Jenis visa")}</span>
            <VisaTypeCombobox id={id("visa-type")} options={config.visaTypes(lang)} value={type} onChange={setType} />
          </label>
          <label>
            <span>{label("processingSpeed", "Kecepatan proses")}</span>
            <select id={id("speed")} required value={speed} onChange={(event) => setSpeed(event.target.value)}>
              <option value="" disabled>
                Pilih kecepatan proses
              </option>
              {config.speeds.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{label("applicantCount", "Jumlah pemohon")}</span>
            <input id={id("quantity")} type="number" min={1} max={10} value={quantity} onChange={(event) => setQuantity(event.target.value)} />
          </label>
          <div className="visa-price-box">
            <span>{label("pricePerApplicant", "Harga per pemohon")}</span>
            <b id={id("price")} suppressHydrationWarning>
              {price(unit)}
            </b>
            <small id={id("speed-note")}>{config.speedNote(type, speed, speedLabel)}</small>
            <hr />
            <span>{label("total", "Total")}</span>
            <b id={id("total")} suppressHydrationWarning>
              {price(unit * applicants)}
            </b>
          </div>
        </aside>
        <form id={id("visa-form")} className="visa-form" encType="multipart/form-data" onSubmit={submit}>
          <h2>{label("applicationDetails", "Detail aplikasi")}</h2>
          <div className="field-grid">
            <label>
              <span>{label("fullName", "Nama lengkap")}</span>
              <input name="fullName" required />
            </label>
            <label>
              <span>{label("email", "Email")}</span>
              <input name="email" type="email" required />
            </label>
          </div>
          <div className="field-grid">
            <label>
              <span>{label("phone", "Nomor kontak")}</span>
              <div className="phone-input">
                <CountrySelect kind="dial" name="phoneCountry" defaultValue="+62" ariaLabel="Kode negara" required />
                <input
                  name="phone"
                  type="tel"
                  inputMode={config.digitsOnlyPhone ? "numeric" : undefined}
                  required
                  autoComplete="tel"
                  onInput={config.digitsOnlyPhone ? (event) => (event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "")) : undefined}
                />
              </div>
            </label>
            <label>
              <span>{label("nationality", "Kewarganegaraan")}</span>
              <CountrySelect
                kind="country"
                name="nationality"
                defaultValue={config.nationality.defaultValue}
                exclude={config.nationality.exclude}
                only={config.nationality.only}
                placeholder="Pilih kewarganegaraan"
                required
              />
            </label>
          </div>
          <div className="visa-address-fields">
            <label className="visa-address-field">
              <span>Alamat lengkap</span>
              <textarea name="address" rows={3} required placeholder="Masukkan alamat lengkap" />
            </label>
            <div className="visa-address-row">
              <label>
                <span>Kota</span>
                <input name="city" required autoComplete="address-level2" />
              </label>
              <label>
                <span>Provinsi</span>
                <input name="province" required autoComplete="address-level1" />
              </label>
              <label>
                <span>Kode pos</span>
                <input name="postalCode" required inputMode="numeric" pattern="[0-9]{4,10}" autoComplete="postal-code" placeholder="Contoh: 10110" />
              </label>
            </div>
          </div>
          <div id={id("documents")} className="visa-documents" hidden={!ready}>
            {ready
              ? Array.from({ length: applicants }, (_, index) => (
                  <ApplicantDocuments
                    key={`${type}-${index}`}
                    index={index}
                    cards={cards}
                    plain={config.plainCards}
                    open={openApplicant === index}
                    onToggle={(open) => {
                      if (open) setOpenApplicant(index);
                      else if (openApplicant === index) setOpenApplicant(-1);
                    }}
                  />
                ))
              : null}
          </div>
          <label className="visa-consent">
            <input type="checkbox" required />
            <span>{label("visaConsent", "Saya menyetujui pemrosesan data dan dokumen untuk pengajuan visa ini.")}</span>
          </label>
          <BrandButton type="submit" disabled={!ready}>
            {label("continuePayment", config.submitLabel)}
          </BrandButton>
          <p id={id("feedback")} className="form-feedback" aria-live="polite">
            {feedback}
          </p>
        </form>
      </section>
    </main>
  );
}
