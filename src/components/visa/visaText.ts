/**
 * The visa configs are written in Indonesian. Every other language reads them
 * in English: exact labels first, then the duration words inside labels.
 */
const english: Record<string, string> = {
  "Foto diri (tanpa kacamata)": "Photo of yourself (no glasses)",
  "Halaman biodata paspor": "Passport bio page",
  "Tiket penerbangan": "Flight ticket",
  "Bukti reservasi hotel": "Hotel reservation",
  "Halaman catatan pengesahan / Endorsement": "Endorsement page",
  "Kartu Tanda Penduduk (KTP)": "Indonesian ID card (KTP)",
  "Akta lahir": "Birth certificate",
  "Surat Izin Mengemudi (SIM)": "Driving licence (SIM)",
  "Mutasi rekening koran 3 bulan terakhir": "Bank statements for the last 3 months",
  "Surat rekomendasi bank atau bank statement": "Bank reference letter or bank statement",
  "Slip gaji 3 bulan terakhir": "Payslips for the last 3 months",
  "SPT tahunan": "Annual tax return (SPT)",
  "Surat izin cuti bagi karyawan": "Leave approval letter (for employees)",
  "Surat pendirian perusahaan": "Company deed of establishment",
  "Nomor Induk Berusaha (NIB)": "Business identification number (NIB)",
  "Visa negara lain pada paspor saat ini": "Other visas in your current passport",
  "Visa negara lain pada paspor lama": "Other visas in your previous passport",
  "Asuransi kesehatan": "Health insurance",
  "Visa negara tujuan yang telah disetujui": "Approved visa for your destination country",
  "Rekening koran dengan saldo minimum USD 2.000 atau setara": "Bank statement with a minimum balance of USD 2,000 or equivalent",
  "Daftar riwayat hidup (Curriculum Vitae)": "Curriculum vitae",
  "Bukti pencatatan pernikahan dalam bahasa Inggris atau terjemahan tersumpah bahasa Indonesia":
    "Marriage registration in English or a sworn Indonesian translation",
  "Bukti pencatatan kelahiran dalam bahasa Inggris atau terjemahan tersumpah bahasa Indonesia":
    "Birth registration in English or a sworn Indonesian translation",
  "Permohonan dari suami atau istri (Warga Negara Indonesia)": "Application from the Indonesian spouse",
  "Bukti pencatatan pernikahan": "Marriage registration",
  "Bukti penjaminan dari penjamin atau surat pernyataan komitmen dari suami atau istri": "Sponsor guarantee or commitment letter from the spouse",
  "ITAS/ITAP dari suami atau istri": "Spouse's ITAS/ITAP",
  "Kartu keluarga dari orang tua Warga Negara Indonesia": "Family card of the Indonesian parent",
  "Bukti kelahiran anak": "Child's birth record",
  "ITAS/ITAP dari orang tua": "Parent's ITAS/ITAP",
  "Kartu keluarga orang tua Warga Negara Indonesia": "Family card of the Indonesian parent",
  "Putusan pengadilan Indonesia yang menjelaskan status hubungan hukum antara Warga Negara Asing dengan orang tua Warga Negara Indonesia":
    "Indonesian court decision on the legal relationship between the foreign national and the Indonesian parent",
  "Kartu keluarga": "Family card",
  "Pilih kecepatan proses": "Choose a processing speed",
  "Bukti penjaminan dari penjamin atau surat pernyataan komitmen dari orang tua": "Sponsor guarantee or commitment letter from the parent",
  "ITAS/ITAP dari penjamin": "Sponsor's ITAS/ITAP",
  "Bukti penjaminan dari penjamin atau surat pernyataan komitmen dari saudara kandung": "Sponsor guarantee or commitment letter from the sibling",
  "ITAS/ITAP dari saudara kandung penjamin": "Sponsoring sibling's ITAS/ITAP",
  "Rekening bank yang membuktikan pendapatan berupa gaji atau penghasilan minimal USD 60.000 per tahun":
    "Bank account showing a salary or income of at least USD 60,000 a year",
  "Kontrak kerja dengan perusahaan yang didirikan di luar wilayah Indonesia": "Employment contract with a company established outside Indonesia",
};

export function visaText(text: string, lang: string) {
  if (lang === "id") return text;
  return (
    english[text] ??
    text
      .replace(/Dokumen tambahan (\d+)/, "Additional document $1")
      .replace(/hingga (\d+) hari kerja/, "up to $1 working days")
      .replace(/\b1 hari kerja/, "1 working day")
      .replace(/hari kerja/, "working days")
      .replace(/\b1 tahun\b/, "1 year")
      .replace(/(\d+) tahun\b/, "$1 years")
      .replace(/(\d+) hari\b/, "$1 days")
      .replace(/(\d+) jam\b/, "$1 hours")
  );
}
