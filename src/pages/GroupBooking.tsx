import { Users } from "lucide-react";
import { ContactAside } from "@/components/layout/ContactAside";
import { PageHero } from "@/components/layout/PageHero";
import { useState, type FormEvent } from "react";
import { BrandButton } from "@/components/forms/BrandButton";
import { PassengerRows, passengerSummary, type Passengers } from "@/components/forms/PassengerCounter";
import { useI18n } from "@/i18n";
import { useSubtractionCaptcha } from "@/lib/hooks";

const initialPassengers: Passengers = { adults: 1, children: 0, infants: 0 };

export default function GroupBooking() {
  const { copy } = useI18n();
  const captcha = useSubtractionCaptcha();
  const [answer, setAnswer] = useState("");
  const [passengers, setPassengers] = useState(initialPassengers);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [formKey, setFormKey] = useState(0);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!captcha.check(answer)) {
      setFeedback(copy("verificationIncorrect"));
      captcha.refresh();
      return;
    }
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    setFeedback("Mengirim permintaan Anda…");
    try {
      const response = await fetch("/api/group-booking.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error();
      setFeedback("Permintaan terkirim. Salinan email telah dikirim ke alamat Anda.");
      setPassengers(initialPassengers);
      setFormKey((key) => key + 1);
    } catch {
      sessionStorage.setItem("jtm-group-booking", JSON.stringify(payload));
      setFeedback("Permintaan tersimpan. Layanan email sedang tidak tersedia; tim kami akan menindaklanjuti.");
    }
    setAnswer("");
    captcha.refresh();
  };

  return (
    <main>
      <PageHero
        eyebrow={<><Users size={14} /> Group booking</>}
        title="Group booking"
        lead="Butuh perjalanan untuk lebih dari 10 orang? Kirim detail rencana Anda dan tim kami akan membantu menyiapkan pilihan terbaik."
      />
      <div className="container-x page-body">
        <div className="split">
          <form id="group-booking-form" className="card card-pad form" onSubmit={submit} key={formKey}>
            <div className="form-grid">
              <label className="field">
                <span className="field-label">Nama lengkap</span>
                <input name="name" required />
              </label>
              <label className="field">
                <span className="field-label">Email</span>
                <input name="email" type="email" required />
              </label>
              <label className="field">
                <span className="field-label">Dari</span>
                <input name="origin" placeholder="Jakarta (CGK)" required />
              </label>
              <label className="field">
                <span className="field-label">Ke</span>
                <input name="destination" required />
              </label>
              <label className="field">
                <span className="field-label">Jenis perjalanan</span>
                <select name="tripType">
                  <option>Sekali jalan</option>
                  <option>Pulang-pergi</option>
                  <option>Multi-kota</option>
                </select>
              </label>
              <label className="field">
                <span className="field-label">Tanggal</span>
                <input name="date" type="date" required />
              </label>
            </div>
            <div className="field group-passenger-field">
              <span className="field-label">Penumpang</span>
              <button
                type="button"
                className="btn-soft group-passenger-trigger"
                style={{ height: 48, justifyContent: "space-between", width: "100%", fontSize: 15 }}
                aria-expanded={popoverOpen}
                onClick={() => setPopoverOpen((open) => !open)}
              >
                {passengerSummary(passengers, { adult: "dewasa", child: "anak", infant: "bayi" })}
                <Users size={18} />
              </button>
              <div className="popover group-passenger-popover" hidden={!popoverOpen}>
                <PassengerRows value={passengers} onChange={setPassengers} names={{ adults: "Dewasa", children: "Anak", infants: "Bayi" }} />
                <button type="button" className="popover-done group-passenger-done" onClick={() => setPopoverOpen(false)}>
                  Selesai
                </button>
              </div>
              <input type="hidden" name="adults" value={passengers.adults} />
              <input type="hidden" name="children" value={passengers.children} />
              <input type="hidden" name="infants" value={passengers.infants} />
            </div>
            <div className="captcha">
              <label className="field" id="group-captcha-label" htmlFor="group-captcha">
                <span className="field-label">
                  <strong>{captcha.question("Verifikasi")}</strong>
                </span>
                <input id="group-captcha" inputMode="numeric" required value={answer} onChange={(event) => setAnswer(event.target.value)} />
              </label>
              <BrandButton type="submit">Kirim permintaan</BrandButton>
            </div>
            <p id="group-booking-feedback" className="feedback" aria-live="polite">
              {feedback}
            </p>
          </form>
          <ContactAside />
        </div>
      </div>
    </main>
  );
}
