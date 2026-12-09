import { useEffect, useState } from "react";
import { useI18n } from "@/i18n";
import { airportValue, countryName, loadAirports, searchAirports, type Airport } from "@/site/airports";

type Props = {
  id?: string;
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  /** "search" is the home search box; "field" is a regular form field. */
  variant?: "search" | "field";
};

/** Airport input with suggestions from the world airport index. */
export function AirportField({ id, label, value, placeholder, onChange, variant = "search" }: Props) {
  const { lang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open || airports.length) return;
    let live = true;
    loadAirports()
      .then((list) => live && setAirports(list))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [open, airports.length]);

  const matches = open ? searchAirports(airports, value) : [];
  const status = failed ? t("airportLoadFailed") : !airports.length ? t("airportLoading") : !matches.length ? t("airportNoMatch") : "";

  return (
    <label className={variant === "search" ? "sf airport-field" : "field airport-field"}>
      {variant === "search" ? <small>{label}</small> : <span className="field-label">{label}</span>}
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        required
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onFocus={(event) => {
          setOpen(true);
          event.currentTarget.select();
        }}
        onBlur={() => setTimeout(() => setOpen(false), 160)}
      />
      <div className="suggestions" hidden={!open}>
        {status ? <p className="suggestions-status">{status}</p> : null}
        {matches.map((airport) => (
          <button
            type="button"
            key={airport.code}
            data-airport={airport.code}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onChange(airportValue(airport));
              setOpen(false);
            }}
          >
            <span className="suggestion-code">{airport.code}</span>
            <span>
              <b>{airport.city}</b>
              <small>
                {airport.name} · {countryName(airport.country, lang)}
              </small>
            </span>
          </button>
        ))}
      </div>
    </label>
  );
}
