import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import catalogue from "./translations.js";

type Dict = Record<string, string>;
type Catalogue = {
  translations: Record<string, Dict>;
  runtime: Record<string, Dict>;
  languageNames: Record<string, string>;
};

const i18n = catalogue as Catalogue;
const langs = i18n.translations;

// Runtime adjustments the legacy script.js applied on every page load.
Object.values(langs).forEach((dict) =>
  ["heroEyebrow", "inspirationEyebrow", "aboutEyebrow", "contactEyebrow"].forEach((key) => delete dict[key]),
);
langs.id.aboutSub =
  "Sejak 2011, Jasa Tiket Murah membantu pelanggan menyusun perjalanan domestik dan internasional dengan layanan yang jelas dan personal.";
langs.en.aboutSub =
  "Since 2011, Jasa Tiket Murah has helped travellers arrange domestic and international journeys with clear, personal service.";

export const LANGUAGE_STORAGE_KEY = "jtm-language";
export const CURRENCY_STORAGE_KEY = "jtm-currency";
export const DEFAULT_LANG = "id";

export const languageOrder = ["id", "en", "zh-Hans", "zh-Hant", "ja", "km", "ko", "lo", "ms", "my", "pt", "fil", "th", "tr", "vi"];
const languageFlags: Record<string, string> = {
  id: "🇮🇩", en: "🇬🇧", "zh-Hans": "🇨🇳", "zh-Hant": "🇹🇼", ja: "🇯🇵", km: "🇰🇭", ko: "🇰🇷", lo: "🇱🇦",
  ms: "🇲🇾", my: "🇲🇲", pt: "🇵🇹", fil: "🇵🇭", th: "🇹🇭", tr: "🇹🇷", vi: "🇻🇳",
};
export const languageOptions = languageOrder.map((code) => ({ code, label: `${languageFlags[code]} ${i18n.languageNames[code]}` }));

const runtimeFallback: Dict = {
  departure: "Tanggal pergi", return: "Tanggal pulang", passengers: "Penumpang", bookingClass: "Kelas pemesanan",
  oneWay: "Sekali jalan", roundTrip: "Pulang-pergi", multiCity: "Multi-kota", direct: "Penerbangan langsung saja",
  adult: "dewasa", child: "anak", infant: "bayi",
};

/** The language stored by the visitor, read only in the browser. */
export function readStoredLanguage(): string {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) || DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

type I18nValue = {
  lang: string;
  setLang: (lang: string) => void;
  /** Text of a `data-i18n` element: the active locale, then English, then Indonesian; else the page's own text. */
  t: (key: string, fallback?: string) => string;
  /** The legacy `copy()` helper: the active locale over Indonesian, else the key. */
  copy: (key: string) => string;
  /** Strings of the flight search widget. */
  runtime: Dict;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ initialLang = DEFAULT_LANG, children }: { initialLang?: string; children: ReactNode }) {
  const [lang, setLangState] = useState(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: string) => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      /* storage unavailable: the choice lasts for this page only */
    }
    setLangState(next);
  }, []);

  const value = useMemo<I18nValue>(() => {
    const pageDict: Dict = { ...langs.id, ...langs.en, ...langs[lang] };
    const copyDict: Dict = { ...langs.id, ...langs[lang] };
    return {
      lang,
      setLang,
      t: (key, fallback = "") => pageDict[key] || fallback,
      copy: (key) => copyDict[key] || key,
      runtime: i18n.runtime[lang] || i18n.runtime.id || runtimeFallback,
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  return value;
}

/** Shorthand for a translated element that keeps its Indonesian text in the HTML. */
export function T({ k, children }: { k: string; children?: string }) {
  const { t } = useI18n();
  return <>{t(k, children)}</>;
}
