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
    <main className="page">
      <section className="wrap contact-layout">
        <div>
          <h1>Group booking</h1>
          <p className="page-lead">
            Butuh perjalanan untuk lebih dari 10 orang? Kirim detail rencana Anda dan tim kami akan membantu menyiapkan pilihan terbaik.
          </p>
          <a className="email-link" href="mailto:cs@jasatiketmurah.com">
            cs@jasatiketmurah.com
          </a>
        </div>
        <form id="group-booking-form" className="contact-form" onSubmit={submit} key={formKey}>
          <div className="field-grid">
            <label>
              Nama lengkap
              <input name="name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" required />
            </label>
          </div>
          <div className="field-grid">
            <label>
              Dari
              <input name="origin" placeholder="Jakarta (CGK)" required />
            </label>
            <label>
              Ke
              <input name="destination" required />
            </label>
          </div>
          <div className="field-grid">
            <label>
              Jenis perjalanan
              <select name="tripType">
                <option>Sekali jalan</option>
                <option>Pulang-pergi</option>
                <option>Multi-kota</option>
              </select>
            </label>
            <label>
              Tanggal
              <input name="date" type="date" required />
            </label>
          </div>
          <label className="group-passenger-field" onClick={(event) => (event.target as Element).closest(".group-passenger-popover") && event.preventDefault()}>
            <span>Penumpang</span>
            <button type="button" className="group-passenger-trigger" aria-expanded={popoverOpen} onClick={() => setPopoverOpen((open) => !open)}>
              {passengerSummary(passengers, { adult: "dewasa", child: "anak", infant: "bayi" })}
            </button>
            <div className="group-passenger-popover" hidden={!popoverOpen}>
              <PassengerRows value={passengers} onChange={setPassengers} names={{ adults: "Dewasa", children: "Anak", infants: "Bayi" }} />
              <button type="button" className="group-passenger-done" onClick={() => setPopoverOpen(false)}>
                Selesai
              </button>
            </div>
            <input type="hidden" name="adults" value={passengers.adults} />
            <input type="hidden" name="children" value={passengers.children} />
            <input type="hidden" name="infants" value={passengers.infants} />
          </label>
          <div className="captcha-row">
            <label id="group-captcha-label" htmlFor="group-captcha">
              {captcha.question("Verifikasi")}
            </label>
            <input id="group-captcha" inputMode="numeric" required value={answer} onChange={(event) => setAnswer(event.target.value)} />
          </div>
          <BrandButton type="submit">Kirim permintaan</BrandButton>
          <p id="group-booking-feedback" className="form-feedback" aria-live="polite">
            {feedback}
          </p>
        </form>
      </section>
    </main>
  );
}
