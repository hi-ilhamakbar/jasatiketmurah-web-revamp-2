import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { CURRENCY_STORAGE_KEY, languageOptions, useI18n } from "@/i18n";
import { currencies } from "@/site/data";

export function SiteHeader() {
  const { t, lang, setLang } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currency, setCurrency] = useState("IDR");
  const [path, setPath] = useState("");

  useEffect(() => {
    setPath(location.pathname);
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

  const links = [
    ["/", t("home", "Beranda")],
    ["/inspiration/", t("inspiration", "Inspirasi")],
    ["/about/", t("about", "Tentang kami")],
    ["/contact/", t("contact", "Hubungi kami")],
  ];
  const nav = links.map(([href, label]) => (
    <a key={href} href={href} aria-current={path === href ? "page" : undefined}>
      {label}
    </a>
  ));
  const languageSelect = (id?: string) => (
    <select id={id} className="pill-select" aria-label={t("language")} value={lang} onChange={(event) => setLang(event.target.value)}>
      {languageOptions.map((option) => (
        <option key={option.code} value={option.code}>
          {option.label}
        </option>
      ))}
    </select>
  );
  const currencySelect = (id?: string) => (
    <select id={id} className="pill-select" aria-label={t("currency")} value={currency} onChange={(event) => changeCurrency(event.target.value)}>
      {currencies.map((code) => (
        <option key={code} value={code}>
          {code}
        </option>
      ))}
    </select>
  );
  const login = (
    <button className="btn-link primary" type="button" style={{ minHeight: 40, padding: "0 18px", fontSize: 14 }}>
      {t("login", "Masuk")}
    </button>
  );

  return (
    <header className="hdr">
      <div className="container-x">
        <div className="hdr-inner">
          <a className="hdr-logo" href="/" aria-label="JasaTiketMurah.com">
            <img src="/assets/logo-wide.png" alt="JasaTiketMurah.com" width={177} height={42} />
          </a>
          <nav className="hdr-nav" aria-label={t("mainNav")}>
            {nav}
          </nav>
          <div className="hdr-tools">
            {languageSelect("language")}
            {currencySelect("currency")}
            {login}
          </div>
          <button className="hdr-menu" type="button" aria-label={t("menu")} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <div className="hdr-panel" hidden={!menuOpen}>
          <nav aria-label={t("mainNav")}>{nav}</nav>
          <div className="hdr-panel-tools">
            {languageSelect("language-mobile")}
            {currencySelect("currency-mobile")}
          </div>
          {login}
        </div>
      </div>
    </header>
  );
}
