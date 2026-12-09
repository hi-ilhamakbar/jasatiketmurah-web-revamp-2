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
  const { t, copy, runtime } = useI18n();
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
    setFeedback(t("groupSending"));
    try {
      const response = await fetch("/api/group-booking.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error();
      setFeedback(t("groupSent"));
      setPassengers(initialPassengers);
      setFormKey((key) => key + 1);
    } catch {
      sessionStorage.setItem("jtm-group-booking", JSON.stringify(payload));
      setFeedback(t("groupSaved"));
    }
    setAnswer("");
    captcha.refresh();
  };

  return (
    <main>
      <PageHero
        eyebrow={<><Users size={14} /> {t("groupBookingTitle")}</>}
        title={t("groupBookingTitle")}
        lead={t("groupBookingLead")}
      />
      <div className="container-x page-body">
        <div className="split">
          <form id="group-booking-form" className="card card-pad form" onSubmit={submit} key={formKey}>
            <div className="form-grid">
              <label className="field">
                <span className="field-label">{t("fullName")}</span>
                <input name="name" required />
              </label>
              <label className="field">
                <span className="field-label">{t("email")}</span>
                <input name="email" type="email" required />
              </label>
              <label className="field">
                <span className="field-label">{t("from")}</span>
                <input name="origin" placeholder="Jakarta (CGK)" required />
              </label>
              <label className="field">
                <span className="field-label">{t("to")}</span>
                <input name="destination" required />
              </label>
              <label className="field">
                <span className="field-label">{t("tripType")}</span>
                <select name="tripType">
                  <option value="One way">{runtime.oneWay}</option>
                  <option value="Round trip">{runtime.roundTrip}</option>
                  <option value="Multi-city">{runtime.multiCity}</option>
                </select>
              </label>
              <label className="field">
                <span className="field-label">{t("date")}</span>
                <input name="date" type="date" required />
              </label>
            </div>
            <div className="field group-passenger-field">
              <span className="field-label">{runtime.passengers}</span>
              <button
                type="button"
                className="btn-soft group-passenger-trigger"
                style={{ height: 48, justifyContent: "space-between", width: "100%", fontSize: 15 }}
                aria-expanded={popoverOpen}
                onClick={() => setPopoverOpen((open) => !open)}
              >
                {passengerSummary(passengers, runtime as { adult: string; child: string; infant: string })}
                <Users size={18} />
              </button>
              <div className="popover group-passenger-popover" hidden={!popoverOpen}>
                <PassengerRows value={passengers} onChange={setPassengers} names={{ adults: t("adults"), children: t("children"), infants: t("infants") }} />
                <button type="button" className="popover-done group-passenger-done" onClick={() => setPopoverOpen(false)}>
                  {t("done")}
                </button>
              </div>
              <input type="hidden" name="adults" value={passengers.adults} />
              <input type="hidden" name="children" value={passengers.children} />
              <input type="hidden" name="infants" value={passengers.infants} />
            </div>
            <div className="captcha">
              <label className="field" id="group-captcha-label" htmlFor="group-captcha">
                <span className="field-label">
                  <strong>{captcha.question(copy("verification"))}</strong>
                </span>
                <input id="group-captcha" inputMode="numeric" required value={answer} onChange={(event) => setAnswer(event.target.value)} />
              </label>
              <BrandButton type="submit">{t("sendRequest")}</BrandButton>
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
