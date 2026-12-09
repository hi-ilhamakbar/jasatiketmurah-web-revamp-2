import { ArrowLeft, Send, UserRound } from "lucide-react";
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
      className="applicant visa-applicant"
      open={open}
      onToggle={(event) => onToggle((event.currentTarget as HTMLDetailsElement).open)}
      onChange={(event) => {
        const inputs = event.currentTarget.querySelectorAll<HTMLInputElement>("input[type=file]");
        setSelected([...inputs].reduce((sum, input) => sum + (input.files?.length || 0), 0));
      }}
    >
      <summary>
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="icon-tile" style={{ width: 34, height: 34, borderRadius: 10 }}>
            <UserRound size={18} />
          </span>
          Pemohon {index + 1} — Dokumen
        </span>
        <span className={selected ? "badge green" : "badge"}>{selected} file dipilih</span>
      </summary>
      <div className="upload-grid">
        {cards.map((doc) => {
          const multiple = plain ? doc.key.startsWith("additional-") : doc.key.startsWith("additional");
          const preview = plain ? undefined : doc.preview;
          return (
            <label key={doc.key} className="upload-tile">
              <img src={`/assets/${doc.icon}`} alt="" aria-hidden="true" loading="lazy" />
              {preview ? (
                <span className="preview">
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
    } catch (error) {
      setFeedback((error as Error).message || "Aplikasi belum dapat dikirim. Silakan hubungi tim kami.");
    }
  };

  return (
    <main className="visa-application" data-country-theme={config.country}>
      <section className="visa-hero">
        <div className="container-x">
          <a className="back-link" href="/visa/">
            <ArrowLeft size={16} /> {label("backToVisa", "← Semua negara visa").replace(/^←\s*/, "")}
          </a>
          <div>
            <span className="visa-country">
              <img className="country-hero-flag" src={flagUrl(config.country, 80)} alt={config.flagAlt} />
              {config.countryName}
            </span>
          </div>
          <h1>{config.country === "AE" ? t("uaeVisaTitle", config.heroTitle) : config.heroTitle}</h1>
        </div>
      </section>
      <div className="container-x page-body">
        <div className="split left-aside">
          <aside className="card card-pad sticky-aside form visa-options">
            <h2 className="section-title">{label("chooseVisa", "Pilih jenis visa")}</h2>
            <div className="field">
              <span className="field-label">{label("visaType", "Jenis visa")}</span>
              <VisaTypeCombobox id={id("visa-type")} options={config.visaTypes(lang)} value={type} onChange={setType} />
            </div>
            <label className="field">
              <span className="field-label">{label("processingSpeed", "Kecepatan proses")}</span>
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
            <label className="field">
              <span className="field-label">{label("applicantCount", "Jumlah pemohon")}</span>
              <input id={id("quantity")} type="number" min={1} max={10} value={quantity} onChange={(event) => setQuantity(event.target.value)} />
            </label>
            <div className="price-panel">
              <span>{label("pricePerApplicant", "Harga per pemohon")}</span>
              <b id={id("price")} suppressHydrationWarning>
                {price(unit)}
              </b>
              <small id={id("speed-note")}>{config.speedNote(type, speed, speedLabel)}</small>
              <hr />
              <span>{label("total", "Total")}</span>
              <b id={id("total")} suppressHydrationWarning style={{ fontSize: 28 }}>
                {price(unit * applicants)}
              </b>
            </div>
          </aside>
          <form id={id("visa-form")} className="card card-pad form" encType="multipart/form-data" onSubmit={submit}>
            <div>
              <h2 className="section-title">{label("applicationDetails", "Detail aplikasi")}</h2>
            </div>
            <div className="form-grid">
              <label className="field">
                <span className="field-label">{label("fullName", "Nama lengkap")}</span>
                <input name="fullName" required />
              </label>
              <label className="field">
                <span className="field-label">{label("email", "Email")}</span>
                <input name="email" type="email" required />
              </label>
              <div className="field">
                <span className="field-label">{label("phone", "Nomor kontak")}</span>
                <div className="phone-input">
                  <CountrySelect kind="dial" name="phoneCountry" defaultValue="+62" ariaLabel="Kode negara" required />
                  <input
                    name="phone"
                    type="tel"
                    aria-label={label("phone", "Nomor kontak")}
                    inputMode={config.digitsOnlyPhone ? "numeric" : undefined}
                    required
                    autoComplete="tel"
                    onInput={config.digitsOnlyPhone ? (event) => (event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "")) : undefined}
                  />
                </div>
              </div>
              <label className="field">
                <span className="field-label">{label("nationality", "Kewarganegaraan")}</span>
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
            <label className="field">
              <span className="field-label">Alamat lengkap</span>
              <textarea name="address" rows={3} required placeholder="Masukkan alamat lengkap" />
            </label>
            <div className="form-grid three">
              <label className="field">
                <span className="field-label">Kota</span>
                <input name="city" required autoComplete="address-level2" />
              </label>
              <label className="field">
                <span className="field-label">Provinsi</span>
                <input name="province" required autoComplete="address-level1" />
              </label>
              <label className="field">
                <span className="field-label">Kode pos</span>
                <input name="postalCode" required inputMode="numeric" pattern="[0-9]{4,10}" autoComplete="postal-code" placeholder="Contoh: 10110" />
              </label>
            </div>
            {!ready ? (
              <p className="feedback" style={{ background: "var(--canvas)", color: "var(--muted)", fontWeight: 500 }}>
                Pilih jenis visa dan kecepatan proses untuk mengunggah dokumen.
              </p>
            ) : null}
            <div id={id("documents")} hidden={!ready}>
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
            <label className="check visa-consent">
              <input type="checkbox" required />
              <span>{label("visaConsent", "Saya menyetujui pemrosesan data dan dokumen untuk pengajuan visa ini.")}</span>
            </label>
            <BrandButton type="submit" disabled={!ready} block>
              <Send size={18} /> {label("submitApplication", config.submitLabel)}
            </BrandButton>
            <p id={id("feedback")} className="feedback" aria-live="polite">
              {feedback}
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
