import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n";

export type VisaOption = { value: string; label: string };

/**
 * Searchable visa-type picker. A hidden <select> keeps the chosen value, as in
 * the legacy page; the visible field filters the options as the visitor types.
 */
export function VisaTypeCombobox({
  id,
  options,
  value,
  onChange,
}: {
  id: string;
  options: VisaOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useI18n();
  const selectedLabel = options.find((option) => option.value === value)?.label ?? "";
  const [text, setText] = useState(selectedLabel);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const blurTimer = useRef<number | undefined>(undefined);

  // Keep the field in step with the selection (and with a language switch).
  useEffect(() => setText(selectedLabel), [selectedLabel]);
  useEffect(() => () => window.clearTimeout(blurTimer.current), []);

  const needle = query.trim().toLocaleLowerCase();
  const matches = options.filter((option) => option.label.toLocaleLowerCase().includes(needle));

  const show = (next: string) => {
    setQuery(next);
    setOpen(true);
  };
  const choose = (option: VisaOption) => {
    onChange(option.value);
    setText(option.label);
    setOpen(false);
  };

  return (
    <>
      <select id={id} required hidden value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="" disabled>
          {t("chooseVisa")}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <div className="combobox visa-type-combobox">
        <input
          type="search"
          autoComplete="off"
          placeholder={t("searchVisaType")}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-options`}
          value={text}
          onFocus={(event) => show(event.target.value)}
          onChange={(event) => {
            setText(event.target.value);
            show(event.target.value);
          }}
          onBlur={() => {
            blurTimer.current = window.setTimeout(() => {
              setText(selectedLabel);
              setOpen(false);
            }, 120);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              event.currentTarget.blur();
            }
            if (event.key === "Enter" && open && matches[0]) {
              event.preventDefault();
              choose(matches[0]);
            }
          }}
        />
        <div className="combobox-list visa-type-options" id={`${id}-options`} role="listbox" hidden={!open}>
          {matches.length ? (
            matches.map((option) => (
              <button
                key={option.value}
                type="button"
                className="visa-type-option"
                role="option"
                aria-selected={option.value === value}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
              >
                {option.label}
              </button>
            ))
          ) : (
            <p className="visa-type-empty">Jenis visa tidak ditemukan.</p>
          )}
        </div>
      </div>
    </>
  );
}
