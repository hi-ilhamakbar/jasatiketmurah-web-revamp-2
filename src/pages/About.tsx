import { CalendarCheck2, Handshake, Layers } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { useI18n } from "@/i18n";

/** Long-form "about" copy per language (Chinese has no `zh` entry here, as before, so it falls back to Indonesian). */
const aboutCopy: Record<string, string[]> = {
  id: [
    "Jasa Tiket Murah hadir untuk membantu pelanggan menyusun perjalanan dengan lebih tenang. Kami memahami bahwa setiap perjalanan memiliki kebutuhan yang berbeda: perjalanan bisnis yang terjadwal, liburan keluarga, kunjungan singkat, hingga perjalanan internasional yang memerlukan persiapan visa.",
    "Layanan kami mencakup pencarian tiket pesawat, hotel, tur dan aktivitas, pengurusan visa, serta transfer. Kami berfokus pada informasi yang jelas, pilihan yang relevan, dan bantuan yang mudah dijangkau saat pelanggan memerlukannya.",
    "Di balik setiap pesanan, Jasa Tiket Murah ingin menjadi partner yang dapat diandalkan—dari tahap perencanaan hingga perjalanan selesai.",
  ],
  en: [
    "Jasa Tiket Murah helps travellers plan with greater confidence. Every trip has different needs: a scheduled business journey, a family holiday, a short visit, or an international itinerary that requires visa preparation.",
    "Our services cover flights, hotels, tours and activities, visa assistance, and transfers. We focus on clear information, relevant options, and accessible support when travellers need it.",
    "Behind every booking, Jasa Tiket Murah aims to be a dependable partner from planning through the end of your journey.",
  ],
  th: ["Jasa Tiket Murah ช่วยให้ผู้เดินทางวางแผนได้อย่างมั่นใจยิ่งขึ้น เราให้บริการเที่ยวบิน โรงแรม ทัวร์ วีซ่า และรถรับส่ง พร้อมข้อมูลที่ชัดเจนและการสนับสนุนที่เข้าถึงได้"],
  zh: ["Jasa Tiket Murah 协助旅客更安心地规划行程。我们提供机票、酒店、旅游活动、签证协助和接送服务，并提供清晰的信息与支持。"],
  ja: ["Jasa Tiket Murah は、お客様が安心して旅を計画できるよう支援します。航空券、ホテル、ツアー、ビザ、送迎をわかりやすい情報とともにご案内します。"],
  ko: ["Jasa Tiket Murah는 고객이 더 안심하고 여행을 계획하도록 돕습니다. 항공권, 호텔, 투어, 비자, 픽업 서비스를 명확한 정보와 함께 제공합니다."],
};

export default function About() {
  const { t, lang } = useI18n();
  const stats = [
    [<CalendarCheck2 size={22} key="a" />, "2011", t("founded", "Tahun layanan dimulai")],
    [<Layers size={22} key="b" />, "5", t("categories", "Kategori kebutuhan perjalanan")],
    [<Handshake size={22} key="c" />, "1", t("partner", "Partner untuk perjalanan Anda")],
  ];
  return (
    <main>
      <PageHero eyebrow="JasaTiketMurah.com" title={t("aboutTitle", "Perjalanan yang terencana terasa lebih ringan.")} lead={t("aboutSub")} />
      <div className="container-x page-body">
        <div className="split">
          <article className="card card-pad">
            <h2 className="section-title" style={{ fontSize: 26 }}>
              {t("aboutDetailTitle", "Partner perjalanan sejak 2011")}
            </h2>
            <div id="about-copy" className="grid gap-4" style={{ marginTop: 18, color: "var(--ink-2)", fontSize: 16, lineHeight: 1.75 }}>
              {(aboutCopy[lang] || aboutCopy[lang.split("-")[0]] || aboutCopy.en).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
          </article>
          <aside className="grid gap-4">
            <figure className="promo dark" style={{ minHeight: 0 }}>
              <blockquote style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.45 }}>{t("aboutQuote", "“Kami percaya perjalanan yang baik berawal dari pilihan yang mudah dipahami.”")}</blockquote>
              <figcaption style={{ color: "rgb(255 255 255 / .7)", fontSize: 14 }}>— Jasa Tiket Murah</figcaption>
            </figure>
          </aside>
        </div>
        <section className="value-row" style={{ marginTop: 24 }}>
          {stats.map(([icon, value, label], index) => (
            <article className="card" key={index} style={{ alignItems: "center" }}>
              <span className="icon-tile">{icon}</span>
              <div>
                <b style={{ fontSize: 28, fontWeight: 800 }}>{value}</b>
                <p>{label}</p>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
