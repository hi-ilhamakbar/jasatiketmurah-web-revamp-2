import type { VisaOption } from "./VisaTypeCombobox";

/** One upload card: form key, label, required, accepted types, icon, optional sample image. */
export type DocumentCard = {
  key: string;
  label: string;
  required: boolean;
  accept: string;
  icon: string;
  preview?: string;
};

type Speed = { value: string; label: string };

export type VisaConfig = {
  country: "AE" | "AU" | "ID" | "JP" | "TR";
  /** Prefix of the legacy element ids (uae-visa-type, japan-speed…). */
  prefix: string;
  heroClass: string;
  countryName: string;
  flagAlt: string;
  heroTitle: string;
  /** The UAE page was the only one wired to the translation catalogue. */
  translated: boolean;
  submitLabel: string;
  /** The UAE form did not send a country field (the API defaults to AE). */
  sendCountry: boolean;
  /** Strip non-digits from the phone number while typing. */
  digitsOnlyPhone: boolean;
  visaTypes: (lang: string) => VisaOption[];
  speeds: Speed[];
  /** Unit price for the selection, or 0. */
  unitPrice: (type: string, speed: string) => number;
  /** Ready when the price box is complete and documents can be uploaded. */
  isReady: (type: string, speed: string) => boolean;
  speedNote: (type: string, speed: string, speedLabel: string | undefined) => string;
  documents: (type: string) => DocumentCard[];
  /** Upload cards without sample previews (Australia). */
  plainCards?: boolean;
  nationality: { exclude?: string[]; only?: string[]; defaultValue: string };
  successMessage: (caseNumber?: string) => string;
};

const ANY = ".pdf,.jpg,.jpeg,.png";
const card = (key: string, label: string, required: boolean, accept: string, icon: string, preview?: string): DocumentCard => ({
  key, label, required, accept, icon, preview,
});
const face = card("face", "Foto diri (tanpa kacamata)", true, ".jpg,.jpeg,.png", "visa-face.png", "visa-face-sample.jpg");
const passport = card("passport", "Halaman biodata paspor", true, ANY, "visa-passport.png", "visa-passport-sample.jpg");
const ticket = (required: boolean) => card("ticket", "Tiket penerbangan", required, ANY, "visa-ticket.png");
const hotel = (required = false) => card("hotel", "Bukti reservasi hotel", required, ANY, "visa-hotel.png");
const extraOne = card("additional-one", "Dokumen tambahan 1", false, ANY, "visa-document.png");
const extraTwo = card("additional-two", "Dokumen tambahan 2", false, ANY, "visa-document.png");
const requiredDocument = (key: string, label: string) => card(key, label, true, ANY, "visa-document.png");
const standardDocuments = [face, passport, ticket(false), hotel(), extraOne, extraTwo];
const pending = "Pilih kecepatan proses";
const accepted = (caseNumber?: string) => `Aplikasi ${caseNumber ? `${caseNumber} ` : ""}diterima. Tim kami akan menghubungi Anda untuk instruksi pembayaran.`;

/* ---------------------------------------------------------------- UAE */
const uaePrices: Record<string, number> = {
  "transit-48": 500000,
  "transit-96": 1500000,
  "tourist-30-single": 3625000,
  "tourist-60-single": 5880000,
  "tourist-30-multiple": 7000000,
  "tourist-60-multiple": 11400000,
};
export const uae: VisaConfig = {
  country: "AE",
  prefix: "uae",
  heroClass: "visa-uae-hero",
  countryName: "Uni Emirat Arab",
  flagAlt: "Bendera Uni Emirat Arab",
  heroTitle: "Ajukan visa UAE dengan mudah.",
  translated: true,
  submitLabel: "Kirim aplikasi",
  sendCountry: false,
  digitsOnlyPhone: false,
  visaTypes: () => [
    { value: "transit-48", label: "Transit — single entry, 48 jam" },
    { value: "transit-96", label: "Transit — single entry, 96 jam" },
    { value: "tourist-30-single", label: "Tourist — single entry, 30 hari" },
    { value: "tourist-60-single", label: "Tourist — single entry, 60 hari" },
    { value: "tourist-30-multiple", label: "Tourist — multiple entry, 30 hari" },
    { value: "tourist-60-multiple", label: "Tourist — multiple entry, 60 hari" },
  ],
  speeds: [
    { value: "normal", label: "Normal · 3–5 hari kerja" },
    { value: "express", label: "Express · 2 hari kerja" },
    { value: "super-express", label: "Super Express · 1 hari kerja" },
  ],
  // As before: the speed surcharge is added on top of the visa price.
  unitPrice: (type, speed) => (uaePrices[type] || 0) + (speed === "express" ? 500000 : speed === "super-express" ? 1200000 : 0),
  isReady: (type, speed) => Boolean(type && speed),
  speedNote: (_type, _speed, label) => label ?? pending,
  documents: () => standardDocuments,
  nationality: { exclude: ["AE"], defaultValue: "ID" },
  successMessage: accepted,
};

/* ------------------------------------------------------------- Turkey */
const turkeyPrices: Record<string, number> = { normal: 1500000, express: 2000000, "super-express": 2500000 };
export const turkey: VisaConfig = {
  country: "TR",
  prefix: "turkey",
  heroClass: "visa-turkey-hero",
  countryName: "Turki",
  flagAlt: "Bendera Turki",
  heroTitle: "Ajukan visa Turki dengan mudah.",
  translated: false,
  submitLabel: "Kirim aplikasi",
  sendCountry: true,
  digitsOnlyPhone: true,
  visaTypes: () => [{ value: "turkey-single-30", label: "Single entry · 30 hari" }],
  speeds: [
    { value: "normal", label: "Normal · 4–5 hari kerja" },
    { value: "express", label: "Express · 2 hari kerja" },
    { value: "super-express", label: "Super Express · 1 hari kerja" },
  ],
  unitPrice: (type, speed) => (type && speed ? turkeyPrices[speed] || turkeyPrices.normal : 0),
  isReady: (type, speed) => Boolean(type && speed),
  speedNote: (_type, _speed, label) => label ?? pending,
  documents: () => standardDocuments,
  nationality: { exclude: ["TR"], defaultValue: "ID" },
  successMessage: accepted,
};

/* -------------------------------------------------------------- Japan */
const japanPrices: Record<string, number> = { normal: 250000, express: 500000 };
export const japan: VisaConfig = {
  country: "JP",
  prefix: "japan",
  heroClass: "visa-japan-hero",
  countryName: "Jepang",
  flagAlt: "Bendera Jepang",
  heroTitle: "Ajukan visa Jepang dengan mudah.",
  translated: false,
  submitLabel: "Kirim aplikasi",
  sendCountry: true,
  digitsOnlyPhone: true,
  visaTypes: () => [{ value: "japan-waiver-multiple-15", label: "Waiver multiple entry · 15 hari" }],
  speeds: [
    { value: "normal", label: "Normal · 4–5 hari kerja" },
    { value: "express", label: "Express · 2 hari kerja" },
  ],
  unitPrice: (type, speed) => (type && speed ? japanPrices[speed] : 0),
  isReady: (type, speed) => Boolean(type && speed),
  speedNote: (_type, _speed, label) => label ?? pending,
  documents: () => [passport, card("endorsement", "Halaman catatan pengesahan / Endorsement", true, ANY, "visa-document.png")],
  // The visa waiver is only processed for Indonesian and Qatari passports.
  nationality: { only: ["ID", "QA"], defaultValue: "ID" },
  successMessage: accepted,
};

/* ---------------------------------------------------------- Australia */
const australiaPrices: Record<string, number> = { "australia-visitor-600": 4100000, "australia-transit-771": 500000 };
const auCard = (key: string, label: string, required = false, icon = "visa-document.png") => card(key, label, required, ANY, icon);
const australiaStandard = [
  auCard("face", "Foto diri (tanpa kacamata)", true, "visa-face.png"),
  auCard("passport", "Halaman biodata paspor", true, "visa-passport.png"),
  auCard("ticket", "Tiket penerbangan", false, "visa-ticket.png"),
  auCard("hotel", "Bukti reservasi hotel", false, "visa-hotel.png"),
  auCard("ktp", "Kartu Tanda Penduduk (KTP)", true),
  auCard("birth-certificate", "Akta lahir", true),
  auCard("driving-license", "Surat Izin Mengemudi (SIM)"),
  auCard("bank-mutation", "Mutasi rekening koran 3 bulan terakhir"),
  auCard("bank-recommendation", "Surat rekomendasi bank atau bank statement"),
  auCard("salary-slip", "Slip gaji 3 bulan terakhir"),
  auCard("annual-tax-return", "SPT tahunan"),
  auCard("leave-permit", "Surat izin cuti bagi karyawan"),
  auCard("company-establishment", "Surat pendirian perusahaan"),
  auCard("business-id", "Nomor Induk Berusaha (NIB)"),
  auCard("current-passport-visa", "Visa negara lain pada paspor saat ini"),
  auCard("previous-passport-visa", "Visa negara lain pada paspor lama"),
  auCard("health-insurance", "Asuransi kesehatan"),
  auCard("itinerary", "Itinerary"),
  ...Array.from({ length: 10 }, (_, index) => auCard(`additional-${index + 1}`, `Dokumen tambahan ${index + 1}`)),
];
export const australia: VisaConfig = {
  country: "AU",
  prefix: "australia",
  heroClass: "visa-australia-hero",
  countryName: "Australia",
  flagAlt: "Bendera Australia",
  heroTitle: "Ajukan visa Australia dengan mudah.",
  translated: false,
  submitLabel: "Kirim aplikasi",
  sendCountry: true,
  digitsOnlyPhone: true,
  visaTypes: () => [
    { value: "australia-visitor-600", label: "Visitor visa (Subclass 600) · multiple entry" },
    { value: "australia-transit-771", label: "Transit visa (Subclass 771) · single entry" },
  ],
  speeds: [{ value: "normal", label: "Normal · hingga 40 hari kerja" }],
  unitPrice: (type, speed) => (type && speed ? australiaPrices[type] : 0),
  isReady: (type, speed) => Boolean(type && speed),
  speedNote: (_type, _speed, label) => label ?? pending,
  documents: (type) => {
    const cards = australiaStandard.map((item) => ({ ...item }));
    if (type === "australia-transit-771") {
      cards[2].required = true;
      cards[3].required = true;
      cards.splice(4, 0, auCard("destination-visa", "Visa negara tujuan yang telah disetujui", true));
    }
    return cards;
  },
  plainCards: true,
  nationality: { exclude: ["AU"], defaultValue: "ID" },
  successMessage: accepted,
};

/* ---------------------------------------------------------- Indonesia */
type Tier = Record<string, [number, string]>;
const tier = (normal: number, express: number, superExpress: number, days: [string, string, string]): Tier => ({
  normal: [normal, days[0]],
  express: [express, days[1]],
  "super-express": [superExpress, days[2]],
});
const longDays: [string, string, string] = ["14 hari kerja", "10 hari kerja", "7 hari kerja"];
const b1 = tier(750000, 1000000, 1250000, ["3–5 hari kerja", "2 hari kerja", "1 hari kerja"]);
const c1 = tier(1800000, 2800000, 3800000, longDays);
const familyOne = tier(13500000, 15000000, 17000000, longDays);
const familyTwo = tier(16500000, 18000000, 20000000, longDays);
const nomad = tier(12500000, 15000000, 17000000, longDays);
const indonesiaVisas: Record<string, Tier> = { "id-b1": b1, "id-c1": c1, "id-e33g-1": nomad };
for (const letter of ["a", "b", "c", "d", "e", "f", "g", "h", "j"]) {
  indonesiaVisas[`id-e31${letter}-1`] = familyOne;
  indonesiaVisas[`id-e31${letter}-2`] = familyTwo;
}
/** English labels (shown for every language but Indonesian), in the legacy order. */
const indonesiaEnglish: VisaOption[] = [
  { value: "id-b1", label: "Electronic Visa on Arrival (B1) · single entry, 30 hari" },
  { value: "id-c1", label: "Tourist (C1) · single entry, 60 hari" },
  { value: "id-e31a-1", label: "Spouse of Indonesian Citizen (E31A) · 1 tahun" },
  { value: "id-e31a-2", label: "Spouse of Indonesian Citizen (E31A) · 2 tahun" },
  { value: "id-e31b-1", label: "Spouse of ITAS Holders (E31B) · 1 tahun" },
  { value: "id-e31b-2", label: "Spouse of ITAS Holders (E31B) · 2 tahun" },
  { value: "id-e31c-1", label: "Child of Indonesian Citizen (E31C) · 1 tahun" },
  { value: "id-e31c-2", label: "Child of Indonesian Citizen (E31C) · 2 tahun" },
  { value: "id-e31d-1", label: "Stepchild of Indonesian Citizen (E31D) · 1 tahun" },
  { value: "id-e31d-2", label: "Stepchild of Indonesian Citizen (E31D) · 2 tahun" },
  { value: "id-e31e-1", label: "Child of ITAS Holders (E31E) · 1 tahun" },
  { value: "id-e31e-2", label: "Child of ITAS Holders (E31E) · 2 tahun" },
  { value: "id-e31f-1", label: "An adopted child of Indonesian Citizen (E31F) · 1 tahun" },
  { value: "id-e31f-2", label: "An adopted child of Indonesian Citizen (E31F) · 2 tahun" },
  { value: "id-e31g-1", label: "Parent of Indonesian Citizen (E31G) · 1 tahun" },
  { value: "id-e31g-2", label: "Parent of Indonesian Citizen (E31G) · 2 tahun" },
  { value: "id-e31h-1", label: "Parent of ITAS Holders (E31H) · 1 tahun" },
  { value: "id-e31h-2", label: "Parent of ITAS Holders (E31H) · 2 tahun" },
  { value: "id-e31j-1", label: "Sibling of ITAS Holders (E31J) · 1 year" },
  { value: "id-e31j-2", label: "Sibling of ITAS Holders (E31J) · 2 years" },
  { value: "id-e33g-1", label: "Digital Nomad (E33G) · 1 tahun" },
];
const indonesiaIndonesian: Record<string, string> = {
  "id-b1": "Visa Elektronik Saat Kedatangan (B1) · sekali masuk, 30 hari",
  "id-c1": "Wisatawan (C1) · sekali masuk, 60 hari",
  "id-e31a-1": "Pasangan Warga Negara Indonesia (E31A) · 1 tahun",
  "id-e31a-2": "Pasangan Warga Negara Indonesia (E31A) · 2 tahun",
  "id-e31b-1": "Pasangan Pemegang ITAS (E31B) · 1 tahun",
  "id-e31b-2": "Pasangan Pemegang ITAS (E31B) · 2 tahun",
  "id-e31c-1": "Anak Warga Negara Indonesia (E31C) · 1 tahun",
  "id-e31c-2": "Anak Warga Negara Indonesia (E31C) · 2 tahun",
  "id-e31d-1": "Anak tiri Warga Negara Indonesia (E31D) · 1 tahun",
  "id-e31d-2": "Anak tiri Warga Negara Indonesia (E31D) · 2 tahun",
  "id-e31e-1": "Anak Pemegang ITAS (E31E) · 1 tahun",
  "id-e31e-2": "Anak Pemegang ITAS (E31E) · 2 tahun",
  "id-e31f-1": "Anak adopsi Warga Negara Indonesia (E31F) · 1 tahun",
  "id-e31f-2": "Anak adopsi Warga Negara Indonesia (E31F) · 2 tahun",
  "id-e31g-1": "Orang tua Warga Negara Indonesia (E31G) · 1 tahun",
  "id-e31g-2": "Orang tua Warga Negara Indonesia (E31G) · 2 tahun",
  "id-e31h-1": "Orang tua Pemegang ITAS (E31H) · 1 tahun",
  "id-e31h-2": "Orang tua Pemegang ITAS (E31H) · 2 tahun",
  "id-e31j-1": "Saudara kandung Pemegang ITAS (E31J) · 1 tahun",
  "id-e31j-2": "Saudara kandung Pemegang ITAS (E31J) · 2 tahun",
  "id-e33g-1": "Nomaden Digital (E33G) · 1 tahun",
};
const bankStatement = requiredDocument("bank-statement", "Rekening koran dengan saldo minimum USD 2.000 atau setara");
const curriculumVitae = requiredDocument("curriculum-vitae", "Daftar riwayat hidup (Curriculum Vitae)");
const longVisaBase = [face, passport, ticket(true), hotel(), bankStatement, curriculumVitae];
const marriageRecordTranslated = requiredDocument(
  "marriage-record",
  "Bukti pencatatan pernikahan dalam bahasa Inggris atau terjemahan tersumpah bahasa Indonesia",
);
const birthRecordTranslated = requiredDocument(
  "birth-record",
  "Bukti pencatatan kelahiran dalam bahasa Inggris atau terjemahan tersumpah bahasa Indonesia",
);
const indonesiaDocuments = (type: string): DocumentCard[] => {
  if (type === "id-b1") return [face, passport, ticket(true), hotel(true), extraOne, extraTwo];
  if (type === "id-c1") return [face, passport, ticket(false), hotel(), bankStatement, extraOne];
  if (/^id-e31a-/.test(type))
    return [
      ...longVisaBase,
      requiredDocument("spouse-application", "Permohonan dari suami atau istri (Warga Negara Indonesia)"),
      requiredDocument("marriage-record", "Bukti pencatatan pernikahan"),
    ];
  if (/^id-e31b-/.test(type))
    return [
      ...longVisaBase,
      requiredDocument("guarantor-commitment", "Bukti penjaminan dari penjamin atau surat pernyataan komitmen dari suami atau istri"),
      marriageRecordTranslated,
      requiredDocument("spouse-itas-itap", "ITAS/ITAP dari suami atau istri"),
    ];
  if (/^id-e31[cd]-/.test(type))
    return [
      ...longVisaBase,
      requiredDocument("family-card", "Kartu keluarga dari orang tua Warga Negara Indonesia"),
      requiredDocument("birth-record", "Bukti kelahiran anak"),
      requiredDocument("marriage-record", "Bukti pencatatan pernikahan"),
    ];
  if (/^id-e31e-/.test(type))
    return [...longVisaBase, marriageRecordTranslated, requiredDocument("parent-itas-itap", "ITAS/ITAP dari orang tua")];
  if (/^id-e31f-/.test(type))
    return [
      ...longVisaBase,
      requiredDocument("family-card", "Kartu keluarga orang tua Warga Negara Indonesia"),
      requiredDocument(
        "court-decision",
        "Putusan pengadilan Indonesia yang menjelaskan status hubungan hukum antara Warga Negara Asing dengan orang tua Warga Negara Indonesia",
      ),
    ];
  if (/^id-e31g-/.test(type)) return [...longVisaBase, requiredDocument("family-card", "Kartu keluarga"), birthRecordTranslated];
  if (/^id-e31h-/.test(type))
    return [
      ...longVisaBase,
      requiredDocument("guarantor-commitment", "Bukti penjaminan dari penjamin atau surat pernyataan komitmen dari orang tua"),
      birthRecordTranslated,
      requiredDocument("guarantor-itas-itap", "ITAS/ITAP dari penjamin"),
    ];
  if (/^id-e31j-/.test(type))
    return [
      ...longVisaBase,
      requiredDocument("guarantor-commitment", "Bukti penjaminan dari penjamin atau surat pernyataan komitmen dari saudara kandung"),
      birthRecordTranslated,
      requiredDocument("sibling-itas-itap", "ITAS/ITAP dari saudara kandung penjamin"),
    ];
  if (type === "id-e33g-1")
    return [
      ...longVisaBase,
      requiredDocument("income-bank-account", "Rekening bank yang membuktikan pendapatan berupa gaji atau penghasilan minimal USD 60.000 per tahun"),
      requiredDocument("employment-contract", "Kontrak kerja dengan perusahaan yang didirikan di luar wilayah Indonesia"),
    ];
  return standardDocuments;
};
export const indonesia: VisaConfig = {
  country: "ID",
  prefix: "indonesia",
  heroClass: "visa-indonesia-hero",
  countryName: "Indonesia",
  flagAlt: "Bendera Indonesia",
  heroTitle: "Ajukan visa Indonesia dengan mudah.",
  translated: false,
  submitLabel: "Kirim aplikasi",
  sendCountry: true,
  digitsOnlyPhone: true,
  visaTypes: (lang) =>
    indonesiaEnglish.map((option) => ({ value: option.value, label: lang === "id" ? indonesiaIndonesian[option.value] : option.label })),
  speeds: [
    { value: "normal", label: "Normal" },
    { value: "express", label: "Express" },
    { value: "super-express", label: "Super Express" },
  ],
  unitPrice: (type, speed) => indonesiaVisas[type]?.[speed]?.[0] || 0,
  isReady: (type, speed) => Boolean(indonesiaVisas[type]?.[speed]),
  speedNote: (type, speed, label) => {
    const selection = indonesiaVisas[type]?.[speed];
    return selection ? `${label} · ${selection[1]}` : pending;
  },
  documents: indonesiaDocuments,
  nationality: { exclude: ["ID"], defaultValue: "ID" },
  successMessage: accepted,
};
