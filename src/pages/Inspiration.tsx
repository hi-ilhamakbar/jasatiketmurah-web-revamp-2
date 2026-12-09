import { useI18n } from "@/i18n";

export default function Inspiration() {
  const { t } = useI18n();
  const guides = [
    ["01", "guideOneTitle", "Akhir pekan di Asia", "guideOneText", "Pilihan kota dengan penerbangan langsung dan waktu tempuh yang nyaman.", "/#booking", "bookNow", "Mulai pencarian →"],
    ["02", "guideTwoTitle", "Liburan keluarga", "guideTwoText", "Rencanakan hotel, aktivitas, dan transfer dalam satu perjalanan.", "/#booking", "bookNow", "Mulai pencarian →"],
    ["03", "guideThreeTitle", "Perjalanan lintas negara", "guideThreeText", "Persiapkan tiket, akomodasi, dan kebutuhan visa dengan lebih teratur.", "/contact/", "talkTeam", "Bicara dengan tim →"],
  ];
  return (
    <main className="page">
      <div className="wrap">
        <h1>{t("inspirationTitle", "Rencanakan perjalanan berikutnya.")}</h1>
        <p className="page-lead">
          {t("inspirationSub", "Temukan ide singkat untuk perjalanan akhir pekan, liburan keluarga, dan petualangan lintas negara.")}
        </p>
        <div className="guide-grid">
          {guides.map(([number, titleKey, title, textKey, text, href, linkKey, link]) => (
            <article key={number}>
              <span>{number}</span>
              <h2>{t(titleKey, title)}</h2>
              <p>{t(textKey, text)}</p>
              <a href={href}>{t(linkKey, link)}</a>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
