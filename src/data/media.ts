/**
 * PQPS Media & Digital Brochure Registry
 * Supports official brochure scan images (7 pages), photos, videos, and social embeds.
 * When official scanned brochure images are uploaded to /public/brochures/,
 * populate `imageUrl` and the Digital Brochure Viewer renders them seamlessly.
 * Until image files are attached, each plate renders its verified official text sheet
 * without fabricating any visual claims.
 */

export interface BrochurePageItem {
  pageNumber: number;
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string; // Drop official brochure scan URL here, e.g. '/brochures/pqps-2027-01.webp'
  highlights: string[];
  keyDetails: { label: string; value: string }[];
  footnote?: string;
}

export interface MediaAssetItem {
  id: string;
  type: 'photo' | 'video' | 'facebook' | 'instagram' | 'youtube';
  category:
    | 'tahfizh'
    | 'tahsin'
    | 'halaqah'
    | 'bahasa-arab'
    | 'ibadah'
    | 'olahraga'
    | 'adab'
    | 'asrama'
    | 'kebersamaan'
    | 'pengabdian'
    | 'bangunan'
    | 'guru'
    | 'profil'
    | 'robotik-steam'
    | 'pengembangan-diri'
    | 'rihlah';
  title: string;
  caption: string;
  url: string;
  thumbnailUrl?: string;
  parentalConsentVerified: boolean;
  published: boolean;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  relationship: string;
  quote: string;
  videoUrl?: string;
  photoUrl?: string;
  publicationConsentVerified: boolean;
  published: boolean;
}

export interface NewsArticleItem {
  id: string;
  slug: string;
  category: 'Berita Pondok' | 'Kegiatan Santri' | 'Pengumuman' | 'Prestasi' | 'Artikel Pendidikan';
  title: string;
  excerpt: string;
  body: string;
  author: string;
  publishedDate: string;
  coverImageUrl?: string;
  facebookEmbedUrl?: string;
  youtubeVideoUrl?: string;
  featured: boolean;
  published: boolean;
}

/**
 * 7 Official Brochure Sheets — Tahun Pelajaran 2027/2028
 * Mirrors the 7-page brochure structure while keeping all facts strictly verified.
 */
export const officialBrochurePages: BrochurePageItem[] = [
  {
    pageNumber: 1,
    id: 'lembar-01-sampul',
    title: 'Sampul Resmi PPDB TP 2027/2028',
    subtitle: 'Jenjang SD (Asrama / Nonasrama) · SMP · SMA (Asrama)',
    imageUrl: '/assets/aistudio/1_386ea2e4.png',
    highlights: [
      'Penerimaan Santri Baru Pondok Qur’an Para Sahabat Tahun Pelajaran 2027/2028.',
      'Jenjang pendidikan tersedia: SD Asrama, SD Nonasrama, SMP, dan SMA Asrama.',
      'Alamat resmi: RT 001 Desa Pelayangan, Kec. Muara Tembesi, Kab. Batang Hari, Prov. Jambi.',
    ],
    keyDetails: [
      { label: 'Lembaga', value: 'Pondok Qur’an Para Sahabat (PQPS)' },
      { label: 'Tahun Pelajaran', value: '2027/2028' },
      { label: 'Jenjang', value: 'SD (Asrama / Nonasrama) · SMP · SMA (Asrama)' },
      { label: 'Informasi Pendaftaran', value: '0853-6407-1134 / 0822-9916-5290' },
    ],
  },
  {
    pageNumber: 2,
    id: 'lembar-02-target-pencapaian',
    title: 'Target Pencapaian Enam Tahun',
    subtitle: 'Tahun Pertama hingga Tahun Keenam',
    imageUrl: '/assets/aistudio/2_1b9cc940.png',
    highlights: [
      'Tahun 1: Mampu membaca Al-Qur’an dengan baik, membenahi akhlak, fikih dasar (thaharah, shalat, puasa), kitab tajwid dasar, hafal Juz 30.',
      'Tahun 2: Mampu membaca kitab kuning dasar, memahami akidah dasar, hafal 5–10 juz Al-Qur’an, berbahasa Arab sehari-hari.',
      'Tahun 3: Mampu bercerita & mengarang bahasa Arab, target hafalan minimal 15–30 juz Al-Qur’an, fikih zakat, haji/umrah, dan jenazah.',
      'Tahun 4–6: Mampu mengajarkan Al-Qur’an & bahasa Arab, hafal Matan Jazariyah & Tuhfatul Athfal, hafal 2 kitab hadis, menguasai 1 kitab fikih, target hafal 30 juz mutqin, serta praktik mengajar.',
    ],
    keyDetails: [
      { label: 'Sifat Informasi', value: 'Target Pendidikan Berjenjang (6 Tahun)' },
      { label: 'Cakupan', value: 'Program Pembinaan Enam Tahun Berasrama' },
    ],
  },
  {
    pageNumber: 3,
    id: 'lembar-03-target-luar-kelas',
    title: 'Target Pencapaian di Luar Kelas',
    subtitle: 'Pembinaan Karakter, Kemandirian & Kesiapan Mengabdi',
    imageUrl: '/assets/aistudio/3_b2ee97dc.png',
    highlights: [
      'Sopan santun, mampu berenang, peduli lingkungan, dan mandiri dalam merawat diri.',
      'Siap mengajar dan siap menjadi musyrif/musyrifah.',
      'Memahami keterampilan ruqyah, pengenalan keterampilan bekam dengan pendampingan yang sesuai, serta tata cara penyelenggaraan jenazah.',
    ],
    keyDetails: [
      { label: 'Fokus Pembinaan', value: 'Karakter, Kemandirian & Pengabdian Masyarakat' },
      { label: 'Total Target', value: '8 Poin Utama di Luar Kelas' },
    ],
  },
  {
    pageNumber: 4,
    id: 'lembar-04-persyaratan-berkas',
    title: 'Persyaratan Berkas Pendaftaran',
    subtitle: 'Dokumen Administrasi Calon Santri Baru',
    imageUrl: '/assets/aistudio/4_195d8b0c.png',
    highlights: [
      '01. Mengisi formulir pendaftaran & fotokopi Kartu Keluarga (2 rangkap).',
      '02. Fotokopi KTP orang tua (2 rangkap) & fotokopi Akta Kelahiran (2 rangkap).',
      '03. Fotokopi ijazah terakhir (2 rangkap) & pasfoto ukuran 3 × 4.',
      '04. Surat pindah (khusus bagi pindahan) & fotokopi kartu KIP/KIS/PKH/PIP (bagi yang memiliki / konfirmasi admin).',
    ],
    keyDetails: [
      { label: 'Kelengkapan', value: 'Diserahkan saat verifikasi resmi ke panitia' },
      { label: 'Kontak Konfirmasi', value: '0853-6407-1134 / 0822-9916-5290' },
    ],
  },
  {
    pageNumber: 5,
    id: 'lembar-05-biaya-awal',
    title: 'Biaya Awal Santri Baru',
    subtitle: 'Rincian Biaya Awal, Potongan & Gratis Air Minum',
    imageUrl: '/assets/aistudio/5_eba12ac2.png',
    highlights: [
      'Biaya Awal Santri Baru: Rp6.500.000 dengan Biaya Pendaftaran Rp0 (Gratis).',
      'Pelunasan sebelum bulan Februari mendapatkan potongan Rp500.000 (menjadi Rp6.000.000).',
      'Batas akhir pelunasan: Bulan Juni.',
      'Keunggulan tambahan: Gratis air minum sampai tamat.',
    ],
    keyDetails: [
      { label: 'Biaya Awal', value: 'Rp6.500.000 (Rp6.000.000 sebelum Februari)' },
      { label: 'Biaya Pendaftaran', value: 'Rp0 (Gratis)' },
      { label: 'Batas Pelunasan', value: 'Bulan Juni' },
      { label: 'Catatan', value: 'Konfirmasikan cakupan biaya per unit kepada admin' },
    ],
  },
  {
    pageNumber: 6,
    id: 'lembar-06-fasilitas',
    title: 'Fasilitas & Perlengkapan Santri',
    subtitle: 'Perlengkapan Resmi Berdasarkan Brosur TP 2027/2028',
    imageUrl: '/assets/aistudio/6_584e4f92.png',
    highlights: [
      'Sewa 1 pintu lemari, 3 helai seragam, dan 1 buah kasur.',
      '1 mushaf Al-Qur’an, 1 buku zikir pagi sore, Kitab Tajwid, dan Buku Metode El Mahbub.',
    ],
    keyDetails: [
      { label: 'Jumlah Item', value: '7 Perlengkapan Resmi Santri' },
      { label: 'Catatan', value: 'Perlengkapan santri dibedakan dari fasilitas fisik kampus' },
    ],
  },
  {
    pageNumber: 7,
    id: 'lembar-07-biaya-bulanan',
    title: 'Rincian Biaya Bulanan',
    subtitle: 'SPP, Makan, Laundry Opsional & Total Biaya Bulanan',
    imageUrl: '/assets/aistudio/7_08fee500.png',
    highlights: [
      '01. SPP: Rp345.000 / bulan.',
      '02. Makan: Rp650.000 / bulan.',
      '03. Laundry: Opsional.',
      '04. Total Biaya Bulanan: Rp995.000 (tanpa laundry).',
    ],
    keyDetails: [
      { label: 'SPP + Makan', value: 'Rp345.000 + Rp650.000' },
      { label: 'Total Bulanan', value: 'Rp995.000 / bulan (Laundry Opsional)' },
      { label: 'Media Sosial', value: 'IG/FB: pondokquranparasahabat · YT: parasahabat tv' },
      { label: 'WhatsApp', value: '0853-6407-1134 / 0822-9916-5290' },
    ],
  },
];

// Kept intentionally empty until verified, parent-consented documentation is uploaded.
export const verifiedMediaAssets: MediaAssetItem[] = [];
export const verifiedTestimonials: TestimonialItem[] = [];
export const verifiedNewsArticles: NewsArticleItem[] = [];
