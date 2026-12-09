import { Counter } from "@/components/bencho/rolling-counter/Counter";
import { useI18n } from "@/i18n";

export type Passengers = { adults: number; children: number; infants: number };

const rows: { key: keyof Passengers; age: string }[] = [
  { key: "adults", age: "adultAge" },
  { key: "children", age: "childAge" },
  { key: "infants", age: "infantAge" },
];

export const passengerSummary = (value: Passengers, words: { adult: string; child: string; infant: string }) =>
  [
    value.adults && `${value.adults} ${words.adult}`,
    value.children && `${value.children} ${words.child}`,
    value.infants && `${value.infants} ${words.infant}`,
  ]
    .filter(Boolean)
    .join(", ");

/**
 * Adult / child / infant rows with the bencho rolling counter. At least one
 * adult; `maxTotal` caps the whole booking (seven for a flight search).
 */
export function PassengerRows({
  value,
  onChange,
  maxTotal,
  names,
}: {
  value: Passengers;
  onChange: (value: Passengers) => void;
  maxTotal?: number;
  /** Row titles, e.g. { adults: "dewasa", … }. */
  names: Record<keyof Passengers, string>;
}) {
  const { t } = useI18n();
  const total = value.adults + value.children + value.infants;
  return (
    <>
      {rows.map(({ key, age }) => (
        <div className="traveller-row" key={key}>
          <span>
            <b>{names[key]}</b>
            <small>{t(age)}</small>
          </span>
          <div className="ui-scope" data-count={key}>
            <Counter
              value={value[key]}
              min={key === "adults" ? 1 : 0}
              max={maxTotal === undefined ? 999 : value[key] + Math.max(0, maxTotal - total)}
              places={maxTotal === undefined ? 3 : 2}
              cell={28}
              corner={10}
              label={names[key]}
              lessLabel={t("decrease").replace("{name}", names[key])}
              moreLabel={t("increase").replace("{name}", names[key])}
              onChange={(next) => onChange({ ...value, [key]: next })}
            />
          </div>
        </div>
      ))}
    </>
  );
}
