import { useMemo, useState, type CSSProperties } from "react";
import { useI18n } from "@/i18n";
import { countryDialCodes, flagUrl } from "@/site/data";

type Props = {
  /** "dial" lists calling codes (+62), "country" lists ISO codes (ID). */
  kind: "dial" | "country";
  name: string;
  defaultValue: string;
  /** ISO codes removed from the list (a visa form never lists its own country). */
  exclude?: string[];
  /** When set, only these ISO codes are listed. */
  only?: string[];
  /** Adds a disabled placeholder option, shown when the default is excluded. */
  placeholder?: string;
  required?: boolean;
  ariaLabel?: string;
};

/** Country or calling-code select with the flag of the chosen country painted inside it. */
export function CountrySelect({ kind, name, defaultValue, exclude = [], only, placeholder, required, ariaLabel }: Props) {
  const { lang } = useI18n();
  const entries = useMemo(
    () => countryDialCodes.filter(([code]) => !exclude.includes(code) && (!only || only.includes(code))),
    [exclude, only],
  );
  const optionValue = (code: string, dial: string) => (kind === "dial" ? `+${dial}` : code);
  const valid = entries.some(([code, dial]) => optionValue(code, dial) === defaultValue);
  const [value, setValue] = useState(valid ? defaultValue : "");

  const names = useMemo(() => {
    try {
      return new Intl.DisplayNames([lang === "id" ? "id" : "en"], { type: "region" });
    } catch {
      return null;
    }
  }, [lang]);

  const selected = entries.find(([code, dial]) => optionValue(code, dial) === value);
  const style = selected ? ({ "--country-flag": `url("${flagUrl(selected[0])}")` } as CSSProperties) : undefined;

  return (
    <select
      className={[kind === "dial" ? "country-code-select" : "country-select", selected ? "country-flag-select" : ""].filter(Boolean).join(" ")}
      name={name}
      aria-label={ariaLabel}
      required={required}
      value={value}
      style={style}
      onChange={(event) => setValue(event.target.value)}
    >
      {placeholder && !valid ? (
        <option value="" disabled>
          {placeholder}
        </option>
      ) : null}
      {entries.map(([code, dial]) => (
        <option suppressHydrationWarning key={code} value={optionValue(code, dial)}>
          {`${names?.of(code) || code}${kind === "dial" ? ` (+${dial})` : ""}`}
        </option>
      ))}
    </select>
  );
}
