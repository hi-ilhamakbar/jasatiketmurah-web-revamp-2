import { useEffect, useState } from "react";
import { CURRENCY_STORAGE_KEY, languageOptions, useI18n } from "@/i18n";
import { currencies } from "@/site/data";

export function SiteHeader() {
  const { t, lang, setLang } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currency, setCurrency] = useState("IDR");

  useEffect(() => {
    try {
      setCurrency(localStorage.getItem(CURRENCY_STORAGE_KEY) || "IDR");
    } catch {
      /* storage unavailable */
    }
  }, []);

  const changeCurrency = (value: string) => {
    setCurrency(value);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, value);
    } catch {
      /* storage unavailable */
    }
  };

  return (
    <div id="site-header">
      <header className="site-header">
        <a className="brand" href="/">
          <img src="/assets/logo.png" alt="JasaTiketMurah.com" width={205} height={75} />
        </a>
        <button className="menu-toggle" type="button" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          ☰
        </button>
        <nav className={menuOpen ? "main-nav open" : "main-nav"}>
          <a href="/">{t("home", "Beranda")}</a>
          <a href="/inspiration/">{t("inspiration", "Inspirasi")}</a>
          <a href="/about/">{t("about", "Tentang kami")}</a>
          <a href="/contact/">{t("contact", "Hubungi kami")}</a>
        </nav>
        <div className="header-right">
          <select id="language" className="language-select" aria-label="Language" value={lang} onChange={(event) => setLang(event.target.value)}>
            {languageOptions.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
          <select id="currency" className="currency-select" aria-label="Mata uang" value={currency} onChange={(event) => changeCurrency(event.target.value)}>
            {currencies.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <button className="account-button" type="button">
            {t("login", "Masuk")}
          </button>
        </div>
      </header>
    </div>
  );
}
