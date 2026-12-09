import { useState } from "react";
import { ArrowRight, Plus, Search } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { useI18n } from "@/i18n";
import { flagUrl } from "@/site/data";
import { countryName } from "@/site/airports";

const countries = [
  { code: "AU", keywords: "au australia", name: "Australia", alt: "Bendera Australia" },
  { code: "ID", keywords: "id indonesia", name: "Indonesia", alt: "Bendera Indonesia" },
  { code: "JP", keywords: "jp japan jepang", name: "Jepang", alt: "Bendera Jepang" },
  { code: "TR", keywords: "tr turkey turki", name: "Turki", alt: "Bendera Turki" },
  { code: "AE", keywords: "ae united arab emirates uae uni emirat arab", name: "Uni Emirat Arab", alt: "Bendera Uni Emirat Arab" },
];

export default function VisaCatalogue() {
  const { t, lang } = useI18n();
  const [query, setQuery] = useState("");
  const needle = query.toLowerCase();
  return (
    <main className="visa-catalogue">
      <PageHero
        eyebrow={t("visaKicker", "LAYANAN VISA")}
        title={t("visaCatalogueTitle", "Jelajahi dunia dengan layanan visa yang jelas.")}
        lead={t("visaCatalogueSub", "Pilih negara tujuan Anda. Persyaratan dan proses ditampilkan secara transparan sebelum Anda mengajukan aplikasi.")}
      >
        <label className="visa-search">
          <Search size={20} color="var(--muted)" aria-hidden="true" />
          <input
            id="visa-country-search"
            placeholder={t("visaSearchPlaceholder", "Cari negara tujuan")}
            aria-label={t("visaSearchPlaceholder", "Cari negara tujuan")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </PageHero>
      <div className="container-x page-body">
        <div className="country-grid">
          {countries.map((country) => (
            <a
              key={country.code}
              className="card country-card visa-country-card"
              data-country-theme={country.code}
              href={`/visa/${country.code}/`}
              data-country={country.keywords}
              hidden={!country.keywords.includes(needle)}
            >
              <div className="country-art">
                <img className="country-flag" src={flagUrl(country.code, 80)} alt={t("flagOf").replace("{country}", countryName(country.code, lang))} />
              </div>
              <div className="country-body">
                <div>
                  <h2>{countryName(country.code, lang)}</h2>
                  <span className="badge green" style={{ marginTop: 8 }}>
                    {t("visaAvailable")}
                  </span>
                </div>
                <span className="text-link">
                  {t("startApplication").replace(/\s*→\s*$/, "")} <ArrowRight size={16} />
                </span>
              </div>
            </a>
          ))}
          <article className="card country-card coming visa-country-card" data-country="soon" hidden={!"soon".includes(needle)}>
            <span className="icon-tile">
              <Plus size={20} />
            </span>
            <h2 style={{ marginTop: 12, fontSize: 18 }}>{t("moreCountries", "Negara lainnya")}</h2>
            <p style={{ fontSize: 14 }}>{t("comingSoon", "Segera hadir")}</p>
          </article>
        </div>
      </div>
    </main>
  );
}
