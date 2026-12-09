import { Fragment } from "react";
import { useI18n } from "@/i18n";

type Section = [titleKey: string, title: string, textKey: string, text: string];

function LegalPage({ titleKey, title, introKey, intro, sections }: { titleKey: string; title: string; introKey: string; intro: string; sections: Section[] }) {
  const { t } = useI18n();
  return (
    <main className="page">
      <article className="wrap legal">
        <h1>{t(titleKey, title)}</h1>
        <p>{t(introKey, intro)}</p>
        {sections.map(([headingKey, heading, bodyKey, body]) => (
          <Fragment key={headingKey}>
            <h2>{t(headingKey, heading)}</h2>
            <p>{t(bodyKey, body)}</p>
          </Fragment>
        ))}
      </article>
    </main>
  );
}

export function Privacy() {
  return (
    <LegalPage
      titleKey="privacyTitle"
      title="Kebijakan Privasi"
      introKey="privacyIntro"
      intro="Jasa Tiket Murah menghargai dan melindungi data pribadi pelanggan."
      sections={[
        ["privacyOneTitle", "Data yang kami gunakan", "privacyOne", "Kami dapat memproses data kontak, data penumpang, detail pesanan, dan informasi pembayaran yang diperlukan untuk menyediakan layanan serta menanggapi pertanyaan Anda."],
        ["privacyTwoTitle", "Tujuan penggunaan", "privacyTwo", "Data digunakan untuk pemesanan, layanan pelanggan, verifikasi, pemenuhan kewajiban hukum, dan peningkatan layanan. Kami tidak menjual data pribadi Anda."],
        ["privacyThreeTitle", "Keamanan dan kontak", "privacyThree", "Akses data dibatasi sesuai kebutuhan layanan. Untuk pertanyaan mengenai privasi, hubungi cs@jasatiketmurah.com."],
      ]}
    />
  );
}

export function Terms() {
  return (
    <LegalPage
      titleKey="termsTitle"
      title="Syarat dan Ketentuan"
      introKey="termsIntro"
      intro="Dengan menggunakan layanan Jasa Tiket Murah, Anda menyetujui syarat berikut."
      sections={[
        ["termsOneTitle", "Pemesanan dan harga", "termsOne", "Harga, ketersediaan, dan ketentuan supplier dapat berubah sampai pesanan berhasil dikonfirmasi. Pelanggan wajib memeriksa detail penumpang, rute, tanggal, dan dokumen sebelum melakukan pembayaran."],
        ["termsTwoTitle", "Pembayaran dan perubahan", "termsTwo", "Pemesanan hanya dinyatakan selesai setelah pembayaran diterima dan dikonfirmasi. Perubahan, pembatalan, refund, serta biaya terkait mengikuti aturan produk dan supplier yang dipilih."],
        ["termsThreeTitle", "Dokumen perjalanan", "termsThree", "Pelanggan bertanggung jawab memastikan paspor, visa, izin masuk, kesehatan, dan dokumen perjalanan lain memenuhi persyaratan negara tujuan."],
      ]}
    />
  );
}
