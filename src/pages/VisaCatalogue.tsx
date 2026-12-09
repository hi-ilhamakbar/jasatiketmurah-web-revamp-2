import { useState } from "react";
import { useI18n } from "@/i18n";
import { flagUrl } from "@/site/data";

const countries = [
  { code: "AU", className: "au", keywords: "au australia", name: "Australia", alt: "Bendera Australia" },
  { code: "ID", className: "id", keywords: "id indonesia", name: "Indonesia", alt: "Bendera Indonesia" },
  { code: "JP", className: "jp", keywords: "jp japan jepang", name: "Jepang", alt: "Bendera Jepang" },
  { code: "TR", className: "tr", keywords: "tr turkey turki", name: "Turki", alt: "Bendera Turki" },
  { code: "AE", className: "ae", keywords: "ae united arab emirates uae uni emirat arab", name: "Uni Emirat Arab", alt: "Bendera Uni Emirat Arab" },
];

export default function VisaCatalogue() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const needle = query.toLowerCase();
  return (
    <main className="visa-catalogue">
      <section className="wrap visa-catalogue-hero">
        <p className="visa-kicker">{t("visaKicker", "LAYANAN VISA")}</p>
        <h1>{t("visaCatalogueTitle", "Jelajahi dunia dengan layanan visa yang jelas.")}</h1>
        <p>{t("visaCatalogueSub", "Pilih negara tujuan Anda. Persyaratan dan proses ditampilkan secara transparan sebelum Anda mengajukan aplikasi.")}</p>
        <label className="visa-country-search">
          <span aria-hidden="true">⌕</span>
          <input
            id="visa-country-search"
            placeholder={t("visaSearchPlaceholder", "Cari negara tujuan")}
            aria-label={t("visaSearchPlaceholder", "Cari negara tujuan")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </section>
      <section className="wrap">
        <div className="visa-country-grid">
          {countries.map((country) => (
            <a
              key={country.code}
              className={`visa-country-card ${country.className}`}
              href={`/visa/${country.code}/`}
              data-country={country.keywords}
              hidden={!country.keywords.includes(needle)}
            >
              <img className="country-flag" src={flagUrl(country.code, 80)} alt={country.alt} />
              <div>
                <h2>{country.name}</h2>
                <p>Visa tersedia</p>
              </div>
              <span className="visa-card-cta">Mulai aplikasi →</span>
            </a>
          ))}
          <article className="visa-country-card coming" data-country="soon" hidden={!"soon".includes(needle)}>
            <span className="country-flag">＋</span>
            <div>
              <h2>{t("moreCountries", "Negara lainnya")}</h2>
              <p>{t("comingSoon", "Segera hadir")}</p>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
