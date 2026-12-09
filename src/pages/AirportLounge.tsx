import { Armchair, Paperclip, Send } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";

const accepted = new Set(["pdf", "jpg", "jpeg", "png"]);

export default function AirportLounge() {
  const [feedback, setFeedback] = useState("");
  const [sending, setSending] = useState(false);
  const [fileNames, setFileNames] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const files = [...(form.querySelector<HTMLInputElement>('[name="attachments[]"]')?.files ?? [])];
    if (!files.length) {
      setFeedback("Pilih setidaknya satu lampiran voucher.");
      return;
    }
    if (files.some((file) => !accepted.has(file.name.split(".").pop()!.toLowerCase()))) {
      setFeedback("Lampiran hanya boleh berupa PDF, JPG, atau PNG.");
      return;
    }
    setSending(true);
    setFeedback("Mengirim email dan lampiran…");
    try {
      const response = await fetch("/api/airport-lounge.php", { method: "POST", body: new FormData(form) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.message || "Email tidak dapat dikirim.");
      form.reset();
      setFileNames("");
      setFeedback("Email voucher berhasil dikirim kepada pelanggan.");
    } catch (error) {
      setFeedback((error as Error).message || "Email tidak dapat dikirim saat ini.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="lounge-page">
      <PageHero eyebrow={<><Armchair size={14} /> Airport lounge</>} title="Kirim voucher lounge" lead="Isi data pelanggan dan lampirkan voucher untuk dikirimkan melalui email." />
      <div className="container-x page-body">
        <div className="split" style={{ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)" }}>
          <form id="airport-lounge-form" className="card card-pad form" encType="multipart/form-data" noValidate onSubmit={submit}>
            <label className="field">
              <span className="field-label">Nama pelanggan</span>
              <input name="customerName" type="text" autoComplete="name" required />
            </label>
            <label className="field">
              <span className="field-label">Email pelanggan</span>
              <input name="customerEmail" type="email" autoComplete="email" required />
            </label>
            <label className="upload-tile" style={{ padding: 28 }}>
              <span className="icon-tile">
                <Paperclip size={20} />
              </span>
              <b>Lampiran voucher</b>
              <small>{fileNames || "Klik untuk memilih berkas"}</small>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>Anda dapat memilih beberapa berkas sekaligus. Format yang diterima: PDF, JPG, dan PNG.</span>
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
              <Send size={18} /> Kirim email voucher
            </BrandButton>
            <p id="airport-lounge-feedback" className="feedback" aria-live="polite">
              {feedback}
            </p>
          </form>
          <figure className="card" style={{ overflow: "hidden", alignSelf: "start" }}>
            <img src="/assets/banner.png" alt="Jasa Tiket Murah global travel services" style={{ width: "100%", height: "auto", display: "block" }} />
          </figure>
        </div>
      </div>
    </main>
  );
}
