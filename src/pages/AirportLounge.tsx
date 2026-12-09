import { useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";

const accepted = new Set(["pdf", "jpg", "jpeg", "png"]);

export default function AirportLounge() {
  const [feedback, setFeedback] = useState("");
  const [sending, setSending] = useState(false);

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
      setFeedback("Email voucher berhasil dikirim kepada pelanggan.");
    } catch (error) {
      setFeedback((error as Error).message || "Email tidak dapat dikirim saat ini.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="page lounge-page">
      <div className="wrap lounge-wrap">
        <section className="lounge-card" aria-labelledby="lounge-title">
          <img className="lounge-banner" src="/assets/banner.png" alt="Jasa Tiket Murah global travel services" />
          <div className="lounge-content">
            <p className="lounge-eyebrow">Airport lounge</p>
            <h1 id="lounge-title">Kirim voucher lounge</h1>
            <p className="page-lead">Isi data pelanggan dan lampirkan voucher untuk dikirimkan melalui email.</p>
            <form id="airport-lounge-form" className="lounge-form" encType="multipart/form-data" noValidate onSubmit={submit}>
              <label>
                <span>Nama pelanggan</span>
                <input name="customerName" type="text" autoComplete="name" required />
              </label>
              <label>
                <span>Email pelanggan</span>
                <input name="customerEmail" type="email" autoComplete="email" required />
              </label>
              <label>
                <span>Lampiran voucher</span>
                <input name="attachments[]" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple required />
                <small>Anda dapat memilih beberapa berkas sekaligus. Format yang diterima: PDF, JPG, dan PNG.</small>
              </label>
              <label className="lounge-honeypot" aria-hidden="true">
                <span>Website</span>
                <input name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
              <BrandButton type="submit" disabled={sending} loading={sending}>
                Kirim email voucher
              </BrandButton>
              <p id="airport-lounge-feedback" className="form-feedback" aria-live="polite">
                {feedback}
              </p>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
