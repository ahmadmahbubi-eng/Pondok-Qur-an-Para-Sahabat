export type EducationLevelType = 'TK' | 'SD' | 'SMP' | 'SMA' | 'Dauroh' | 'Bahasa Arab' | 'Lainnya';
export type EducationModeType = 'Asrama' | 'Nonasrama' | 'Asrama / Konfirmasi Admin';
export type AdmissionStatus = 'dibuka' | 'segera' | 'ditutup';

export interface EducationUnit {
  id: string;
  slug: string;
  code: string;
  name: string;
  shortTitle: string;
  level: EducationLevelType;
  mode: EducationModeType;
  campusBranch: string;
  location: string;
  summary: string;
  profile: string;
  featuredPrograms: string[];
  curriculumNotes: string[];
  appliesSixYearBoardingJourney: boolean;
  achievementTargets: string[];
  suppliesAndFacilitiesNote: string;
  feeReferenceNote: string;
  usesBrochureBoardingFeeReference: boolean;
  requirementsSummary: string[];
  admissionStatus: AdmissionStatus;
  admissionPeriod: string;
  adminContactIndex: 0 | 1;
  galleryImages: string[]; // Populated via CMS when verified unit photos are uploaded
  published: boolean;
  sortOrder: number;
}

/**
 * Multi-Unit Management Data Registry
 * Structured so PQPS Smart CMS can add new units (TK, cabang baru, program dauroh,
 * program bahasa Arab, dll.) without overwriting existing unit configurations.
 */
export const educationUnits: EducationUnit[] = [
  {
    id: 'unit-sd-asrama',
    slug: 'sd-asrama',
    code: '01',
    name: 'SD Asrama',
    shortTitle: 'Sekolah Dasar Berasrama',
    level: 'SD',
    mode: 'Asrama',
    campusBranch: 'Kampus Utama PQPS — Desa Pelayangan',
    location: 'RT 001 Desa Pelayangan, Kec. Muara Tembesi, Kab. Batang Hari, Prov. Jambi',
    summary:
      'Jenjang pendidikan dasar dengan pendampingan kehidupan asrama untuk menanamkan adab, kecintaan Al-Qur’an, dan kemandirian sejak dini.',
    profile:
      'Unit SD Asrama Pondok Qur’an Para Sahabat dirancang untuk membimbing anak sejak usia sekolah dasar dalam lingkungan pendidikan Islami yang hangat, terarah, dan penuh keteladanan. Pembinaan berfokus pada fondasi iman, adab, bacaan Al-Qur’an yang benar, serta kebiasaan mandiri sehari-hari.',
    featuredPrograms: [
      'Tahsin Al-Qur’an',
      'Tahfizhul Qur’an',
      'Adab dan Akhlak',
      'Pembiasaan Bahasa Arab',
      'Kemandirian dan Life Skills',
    ],
    curriculumNotes: [
      'Pembinaan bacaan Al-Qur’an secara bertahap menggunakan kaidah tajwid dan Metode El Mahbub.',
      'Pembiasaan ibadah harian, zikir pagi dan sore, serta adab terhadap guru, orang tua, dan sesama.',
      'Rincian kurikulum akademik lengkap per tingkat dapat dikonfirmasikan langsung melalui admin pendaftaran PQPS.',
    ],
    appliesSixYearBoardingJourney: false,
    achievementTargets: [
      'Membangun kecintaan kepada Allah, Rasul-Nya, dan Al-Qur’an sejak usia dini.',
      'Mampu membaca Al-Qur’an dengan kaidah tahsin dan tajwid yang baik secara bertahap.',
      'Membiasakan adab, sopan santun, ibadah harian, dan kemandirian merawat diri.',
      'Target capaian spesifik jenjang SD Asrama dikonfirmasikan sesuai tingkat masuk bersama admin PQPS.',
    ],
    suppliesAndFacilitiesNote:
      'Perlengkapan santri mengacu pada ketentuan resmi brosur PQPS (sewa satu pintu lemari, tiga helai seragam, kasur, mushaf Al-Qur’an, buku zikir pagi-sore, kitab tajwid, dan buku Metode El Mahbub) setelah konfirmasi cakupan unit dengan admin.',
    feeReferenceNote:
      'Skema biaya pada brosur TP 2027/2028 tersedia sebagai referensi awal dan perlu dikonfirmasi cakupan unitnya kepada admin pendaftaran PQPS.',
    usesBrochureBoardingFeeReference: true,
    requirementsSummary: [
      'Mengisi formulir pendaftaran.',
      'Fotokopi Kartu Keluarga, KTP orang tua, dan Akta Kelahiran (masing-masing 2 rangkap).',
      'Pasfoto ukuran 3 × 4.',
      'Surat pindah (khusus bagi santri pindahan) dan fotokopi KIP/KIS/PKH/PIP apabila memiliki.',
    ],
    admissionStatus: 'dibuka',
    admissionPeriod: 'Tahun Pelajaran 2027/2028',
    adminContactIndex: 0,
    galleryImages: [],
    published: true,
    sortOrder: 1,
  },
  {
    id: 'unit-sd-non-asrama',
    slug: 'sd-non-asrama',
    code: '02',
    name: 'SD Nonasrama',
    shortTitle: 'Sekolah Dasar Nonasrama',
    level: 'SD',
    mode: 'Nonasrama',
    campusBranch: 'Kampus Utama PQPS — Desa Pelayangan',
    location: 'RT 001 Desa Pelayangan, Kec. Muara Tembesi, Kab. Batang Hari, Prov. Jambi',
    summary:
      'Jenjang pendidikan dasar pulang-pergi bagi keluarga di sekitar Muara Tembesi yang menginginkan pembinaan adab dan Al-Qur’an tanpa bermukim di asrama.',
    profile:
      'Unit SD Nonasrama menghadirkan pendidikan dasar berbasis pembinaan iman, adab, tahsin, dan tahfizhul Qur’an bagi putra-putri yang tetap tinggal bersama keluarga di rumah. Sinergi antara keteladanan di pondok dan pendampingan orang tua di rumah menjadi kunci pembinaan santri.',
    featuredPrograms: [
      'Tahsin Al-Qur’an',
      'Tahfizhul Qur’an',
      'Adab dan Akhlak',
      'Pengenalan Bahasa Arab',
    ],
    curriculumNotes: [
      'Berfokus pada kualitas bacaan Al-Qur’an (tahsin), pembinaan hafalan bertahap, serta penanaman adab dan akhlak.',
      'Program pembelajaran disesuaikan untuk santri nonasrama (tidak otomatis mengikuti pola asrama enam tahun).',
      'Jadwal belajar dan rincian kurikulum SD Nonasrama dapat diperoleh langsung melalui admin pendaftaran PQPS.',
    ],
    appliesSixYearBoardingJourney: false,
    achievementTargets: [
      'Menumbuhkan kebiasaan cinta Al-Qur’an dan adab mulia sejak usia sekolah dasar.',
      'Membina kemampuan membaca Al-Qur’an dengan baik secara bertahap.',
      'Target capaian dan ketentuan khusus unit SD Nonasrama berbeda dengan program asrama dan dapat dikonfirmasi langsung kepada admin.',
    ],
    suppliesAndFacilitiesNote:
      'Kebutuhan perlengkapan santri nonasrama (seragam, mushaf, buku panduan, dan lainnya) disesuaikan dengan ketentuan unit SD Nonasrama melalui konfirmasi admin.',
    feeReferenceNote:
      'Unit SD Nonasrama memiliki skema biaya tersendiri yang tidak disamakan secara otomatis dengan rincian biaya program asrama pada brosur. Silakan hubungi admin pendaftaran untuk rincian biaya SD Nonasrama.',
    usesBrochureBoardingFeeReference: false,
    requirementsSummary: [
      'Mengisi formulir pendaftaran.',
      'Fotokopi Kartu Keluarga, KTP orang tua, dan Akta Kelahiran (masing-masing 2 rangkap).',
      'Pasfoto ukuran 3 × 4.',
      'Surat pindah (khusus bagi santri pindahan) dan fotokopi KIP/KIS/PKH/PIP apabila memiliki.',
    ],
    admissionStatus: 'dibuka',
    admissionPeriod: 'Tahun Pelajaran 2027/2028',
    adminContactIndex: 0,
    galleryImages: [],
    published: true,
    sortOrder: 2,
  },
  {
    id: 'unit-smp',
    slug: 'smp',
    code: '03',
    name: 'SMP',
    shortTitle: 'Sekolah Menengah Pertama',
    level: 'SMP',
    mode: 'Asrama / Konfirmasi Admin',
    campusBranch: 'Kampus Utama PQPS — Desa Pelayangan',
    location: 'RT 001 Desa Pelayangan, Kec. Muara Tembesi, Kab. Batang Hari, Prov. Jambi',
    summary:
      'Jenjang menengah pertama untuk memperkuat fondasi keilmuan Islam, hafalan Al-Qur’an, bahasa Arab aktif, dan pembentukan karakter remaja.',
    profile:
      'Unit SMP Pondok Qur’an Para Sahabat mendampingi masa pertumbuhan remaja dengan pembinaan terpadu antara Al-Qur’an, akidah, fikih dasar, kitab kuning dasar, bahasa Arab, serta kedisiplinan hidup. Pada jenjang ini, santri diarahkan membangun fondasi kuat menuju perjalanan pendidikan berkelanjutan enam tahun (SMP–SMA).',
    featuredPrograms: [
      'Tahsin Al-Qur’an',
      'Tahfizhul Qur’an',
      'Bahasa Arab',
      'Adab dan Akhlak',
      'Kitab Kuning',
      'Kemandirian dan Life Skills',
    ],
    curriculumNotes: [
      'Pembinaan bertahap: tajwid dasar, fikih thaharah-shalat-puasa hingga zakat-haji-umrah-jenazah, akidah dasar, dan kitab kuning dasar.',
      'Pembiasaan bahasa Arab sehari-hari hingga kemampuan bercerita dan mengarang berbahasa Arab.',
      'Konfirmasi status asrama/nonasrama serta rincian kurikulum akademik dapat ditanyakan langsung kepada admin PQPS.',
    ],
    appliesSixYearBoardingJourney: true,
    achievementTargets: [
      'Mengikuti tahapan target perjalanan pendidikan enam tahun PQPS (Tahun Pertama hingga Tahun Ketiga pada fase menengah pertama).',
      'Membina kualitas bacaan Al-Qur’an, hafalan bertahap, penguasaan bahasa Arab, dan kitab dasar.',
      'Membentuk kemandirian, sopan santun, dan kepedulian sosial di luar kelas.',
    ],
    suppliesAndFacilitiesNote:
      'Perlengkapan santri mengacu pada ketentuan resmi brosur TP 2027/2028 (sewa satu pintu lemari, tiga helai seragam, kasur, mushaf Al-Qur’an, buku zikir pagi dan sore, kitab tajwid, serta buku Metode El Mahbub) sesuai konfirmasi cakupan unit.',
    feeReferenceNote:
      'Rincian biaya pada brosur TP 2027/2028 dapat dijadikan acuan informasi awal; konfirmasikan cakupan biaya unit SMP kepada admin pendaftaran.',
    usesBrochureBoardingFeeReference: true,
    requirementsSummary: [
      'Mengisi formulir pendaftaran.',
      'Fotokopi KK, KTP orang tua, Akta Kelahiran, dan Ijazah terakhir (masing-masing 2 rangkap).',
      'Pasfoto ukuran 3 × 4.',
      'Surat pindah (bagi pindahan) serta fotokopi kartu KIP/KIS/PKH/PIP jika memiliki.',
    ],
    admissionStatus: 'dibuka',
    admissionPeriod: 'Tahun Pelajaran 2027/2028',
    adminContactIndex: 0,
    galleryImages: [],
    published: true,
    sortOrder: 3,
  },
  {
    id: 'unit-sma-asrama',
    slug: 'sma-asrama',
    code: '04',
    name: 'SMA Asrama',
    shortTitle: 'Sekolah Menengah Atas Berasrama',
    level: 'SMA',
    mode: 'Asrama',
    campusBranch: 'Kampus Utama PQPS — Desa Pelayangan',
    location: 'RT 001 Desa Pelayangan, Kec. Muara Tembesi, Kab. Batang Hari, Prov. Jambi',
    summary:
      'Jenjang menengah atas berasrama yang memperdalam keilmuan Al-Qur’an, matan tajwid, hadis, fikih, jiwa pendidik, serta kesiapan mengabdi.',
    profile:
      'Unit SMA Asrama Pondok Qur’an Para Sahabat mempersiapkan generasi muda agar matang dalam iman, akhlak, keilmuan Islam, dan kemampuan mengajar. Santri dibina tidak hanya untuk menjaga hafalan secara mutqin, tetapi juga dilatih menjadi pendidik, teladan, dan pengabdi di tengah masyarakat.',
    featuredPrograms: [
      'Tahfizhul Qur’an Mutqin',
      'Tahsin & Matan Tajwid',
      'Bahasa Arab Lanjutan',
      'Kitab Kuning (Hadis & Fikih)',
      'Adab dan Akhlak',
      'Kemandirian, Kepemimpinan & Praktik Mengajar',
    ],
    curriculumNotes: [
      'Pendalaman keilmuan: target hafalan Matan Jazariyah & Tuhfatul Athfal, dua kitab hadis, serta penguasaan satu kitab fikih pada jalur enam tahun.',
      'Pelatihan mengajar Al-Qur’an dan bahasa Arab sehari-hari serta praktik mengajar pada tahun akhir.',
      'Pembinaan keterampilan hidup dan pengabdian (kesiapan menjadi musyrif/musyrifah, penyelenggaraan jenazah, dan kemandirian).',
    ],
    appliesSixYearBoardingJourney: true,
    achievementTargets: [
      'Melanjutkan dan mematangkan target perjalanan pendidikan enam tahun (Tahun Keempat hingga Tahun Keenam bagi santri jalur berkesinambungan).',
      'Menumbuhkan jiwa pendidik yang mampu mengajarkan Al-Qur’an dan bahasa Arab.',
      'Mempersiapkan hafalan 30 juz Al-Qur’an secara mutqin (sebagai target pendidikan) dan praktik mengajar.',
    ],
    suppliesAndFacilitiesNote:
      'Perlengkapan santri mengacu pada ketentuan brosur resmi TP 2027/2028 (sewa satu pintu lemari, tiga helai seragam, kasur, mushaf Al-Qur’an, buku zikir pagi-sore, kitab tajwid, dan buku Metode El Mahbub) sesuai konfirmasi unit.',
    feeReferenceNote:
      'Rincian biaya brosur TP 2027/2028 tersedia sebagai referensi informasi; konfirmasikan rincian final unit SMA Asrama bersama admin pendaftaran.',
    usesBrochureBoardingFeeReference: true,
    requirementsSummary: [
      'Mengisi formulir pendaftaran.',
      'Fotokopi KK, KTP orang tua, Akta Kelahiran, dan Ijazah terakhir (masing-masing 2 rangkap).',
      'Pasfoto ukuran 3 × 4.',
      'Surat pindah (bagi pindahan) serta fotokopi kartu KIP/KIS/PKH/PIP jika memiliki.',
    ],
    admissionStatus: 'dibuka',
    admissionPeriod: 'Tahun Pelajaran 2027/2028',
    adminContactIndex: 1,
    galleryImages: [],
    published: true,
    sortOrder: 4,
  },
];

export function getEducationUnitBySlug(slug: string): EducationUnit | undefined {
  return educationUnits.find((unit) => unit.slug === slug && unit.published);
}
