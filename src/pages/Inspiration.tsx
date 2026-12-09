import { ArrowRight, Building2, Globe2, Sun } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { useI18n } from "@/i18n";

const looks = [
  { icon: <Sun size={28} />, bg: "linear-gradient(135deg, #fde68a, #fb923c)" },
  { icon: <Building2 size={28} />, bg: "linear-gradient(135deg, #bfdbfe, #6366f1)" },
  { icon: <Globe2 size={28} />, bg: "linear-gradient(135deg, #a7f3d0, #0d9488)" },
];

export default function Inspiration() {
  const { t } = useI18n();
  const guides = [
    ["01", "guideOneTitle", "Akhir pekan di Asia", "guideOneText", "Pilihan kota dengan penerbangan langsung dan waktu tempuh yang nyaman.", "/#booking", "bookNow", "Mulai pencarian →"],
    ["02", "guideTwoTitle", "Liburan keluarga", "guideTwoText", "Rencanakan hotel, aktivitas, dan transfer dalam satu perjalanan.", "/#booking", "bookNow", "Mulai pencarian →"],
    ["03", "guideThreeTitle", "Perjalanan lintas negara", "guideThreeText", "Persiapkan tiket, akomodasi, dan kebutuhan visa dengan lebih teratur.", "/contact/", "talkTeam", "Bicara dengan tim →"],
  ];
  return (
    <main>
      <PageHero
        eyebrow={t("inspiration", "Inspirasi")}
        title={t("inspirationTitle", "Rencanakan perjalanan berikutnya.")}
        lead={t("inspirationSub", "Temukan ide singkat untuk perjalanan akhir pekan, liburan keluarga, dan petualangan lintas negara.")}
      />
      <div className="container-x page-body">
        <div className="service-cards" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          {guides.map(([number, titleKey, title, textKey, text, href, linkKey, link], index) => (
            <a key={number} href={href} className="card service-card" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ position: "relative", height: 150, background: looks[index].bg, display: "grid", placeItems: "center", color: "#fff" }}>
                <span style={{ position: "absolute", left: 20, top: 16, fontWeight: 800, fontSize: 14, opacity: 0.85 }}>{number}</span>
                {looks[index].icon}
              </div>
              <div style={{ display: "grid", gap: 10, padding: "4px 24px 24px", flex: 1 }}>
                <h2 style={{ fontSize: 20 }}>{t(titleKey, title)}</h2>
                <p>{t(textKey, text)}</p>
                <span className="go">
                  {t(linkKey, link).replace(/\s*→\s*$/, "")} <ArrowRight size={16} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
