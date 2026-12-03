export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'profil' | 'pendidikan' | 'biaya' | 'pendaftaran';
}

export const faqItems: FaqItem[] = [
  {
    id: 'faq-apa-itu-pqps',
    category: 'profil',
    question: 'Apa itu Pondok Qur’an Para Sahabat?',
    answer:
      'Pondok Qur’an Para Sahabat (PQPS) adalah lembaga pendidikan Islam yang berlokasi di RT 001 Desa Pelayangan, Kecamatan Muara Tembesi, Kabupaten Batang Hari, Provinsi Jambi. PQPS berfokus pada pembinaan iman, ilmu, adab, akhlak, tahsin, tahfizhul Qur’an, bahasa Arab, serta kemandirian santri dengan motto resmi “Mencintai Allah dan Rasul Sekokoh Para Sahabat”.',
  },
  {
    id: 'faq-jenjang',
    category: 'pendidikan',
    question: 'Apa saja jenjang pendidikan yang tersedia?',
    answer:
      'Berdasarkan brosur resmi Tahun Pelajaran 2027/2028, PQPS menyelenggarakan empat unit pendidikan: SD Asrama, SD Nonasrama, SMP, dan SMA Asrama. Setiap unit memiliki pendekatan dan ketentuan tersendiri yang dapat dikonfirmasi langsung kepada admin.',
  },
  {
    id: 'faq-asrama',
    category: 'pendidikan',
    question: 'Apakah tersedia program asrama?',
    answer:
      'Ya, tersedia program pendidikan berasrama pada unit SD Asrama dan SMA Asrama, serta jenjang SMP (silakan konfirmasikan pilihan asrama untuk SMP bersama admin). Santri asrama mendapatkan pendampingan pembinaan ibadah, Al-Qur’an, adab, dan kemandirian harian.',
  },
  {
    id: 'faq-nonasrama',
    category: 'pendidikan',
    question: 'Apakah tersedia program nonasrama?',
    answer:
      'Ya, tersedia unit SD Nonasrama bagi calon santri yang pulang-pergi dari rumah. Program dan skema biaya unit nonasrama tersendiri dan tidak disamakan secara otomatis dengan program asrama.',
  },
  {
    id: 'faq-target-hafalan',
    category: 'pendidikan',
    question: 'Bagaimana target hafalan Al-Qur’an?',
    answer:
      'Pada program perjalanan pendidikan enam tahun berasrama, target hafalan disusun bertahap: Tahun Pertama hafal Juz 30, Tahun Kedua 5–10 juz, Tahun Ketiga 15–30 juz, hingga Tahun Keenam target hafalan 30 juz Al-Qur’an secara mutqin. Seluruhnya adalah target pendidikan yang dibina secara bertahap, bukan jaminan otomatis bagi seluruh unit atau individu.',
  },
  {
    id: 'faq-bahasa-arab',
    category: 'pendidikan',
    question: 'Bagaimana pembelajaran bahasa Arab?',
    answer:
      'Bahasa Arab dikembangkan melalui pembelajaran terstruktur dan pembiasaan aktif sehari-hari. Pada perjalanan enam tahun, santri ditargetkan mampu berbahasa Arab sehari-hari pada Tahun Kedua, bercerita dan mengarang berbahasa Arab pada Tahun Ketiga, hingga mampu mengajarkan bahasa Arab sehari-hari pada Tahun Keempat.',
  },
  {
    id: 'faq-pembelajaran-teknologi',
    category: 'pendidikan',
    question: 'Apakah santri juga mendapatkan pembelajaran teknologi?',
    answer:
      'Ya. PQPS memiliki pembelajaran Robotik dan STEAM sebagai bagian dari pengembangan kreativitas, kemampuan berpikir, dan pengenalan teknologi.',
  },
  {
    id: 'faq-pengembangan-bakat',
    category: 'pendidikan',
    question: 'Apakah ada program pengembangan bakat dan potensi santri?',
    answer:
      'Ya. PQPS memiliki program pengembangan diri santri yang diarahkan untuk membantu santri mengembangkan potensi, kreativitas, kepercayaan diri, dan kemandirian.',
  },
  {
    id: 'faq-rekreasi-rihlah',
    category: 'pendidikan',
    question: 'Apakah santri memiliki kegiatan rekreasi di luar pondok?',
    answer:
      'PQPS memiliki program Rihlah Santri yang dilaksanakan setiap satu atau dua bulan sekali sebagai bagian dari penyegaran, kebersamaan, dan pengalaman pendidikan santri.',
  },
  {
    id: 'faq-biaya',
    category: 'biaya',
    question: 'Berapa biaya pendidikan?',
    answer:
      'Berdasarkan brosur resmi TP 2027/2028, rincian biaya awal santri baru adalah Rp6.500.000 (atau Rp6.000.000 setelah potongan Rp500.000 bagi pelunasan sebelum bulan Februari, dengan batas akhir pelunasan bulan Juni). Biaya bulanan terdiri dari SPP Rp345.000 dan makan Rp650.000 (total Rp995.000, laundry opsional), serta gratis air minum sampai tamat. Mohon konfirmasikan cakupan biaya untuk unit tertentu (terutama nonasrama) kepada admin pendaftaran.',
  },
  {
    id: 'faq-biaya-pendaftaran',
    category: 'biaya',
    question: 'Apakah biaya pendaftaran gratis?',
    answer:
      'Ya. Berdasarkan brosur resmi Tahun Pelajaran 2027/2028, biaya pendaftaran adalah Rp0 (gratis). Untuk memastikan ketentuan terbaru pada unit yang dituju, silakan berkonsultasi dengan admin pendaftaran.',
  },
  {
    id: 'faq-potongan',
    category: 'biaya',
    question: 'Apakah tersedia potongan biaya?',
    answer:
      'Tersedia potongan sebesar Rp500.000 bagi pelunasan biaya awal sebelum bulan Februari, sehingga biaya awal menjadi Rp6.000.000. Detail tanggal pasti dan tata cara administrasi resmi dikonfirmasikan langsung melalui admin PQPS.',
  },
  {
    id: 'faq-persyaratan',
    category: 'pendaftaran',
    question: 'Apa saja persyaratan pendaftaran?',
    answer:
      'Persyaratan yang perlu disiapkan meliputi mengisi formulir pendaftaran, fotokopi Kartu Keluarga (2 rangkap), fotokopi KTP orang tua (2 rangkap), fotokopi Akta Kelahiran (2 rangkap), fotokopi ijazah terakhir (2 rangkap), pasfoto ukuran 3 × 4, surat pindah bagi santri pindahan, serta fotokopi kartu KIP/KIS/PKH/PIP (bagi yang memiliki atau sesuai ketentuan admin).',
  },
  {
    id: 'faq-cara-daftar',
    category: 'pendaftaran',
    question: 'Bagaimana cara mendaftar?',
    answer:
      'Bapak/Ibu dapat memulai dengan mempelajari informasi jenjang pendidikan, menyiapkan berkas menggunakan checklist persyaratan, lalu mengisi pratinjau formulir di halaman PPDB untuk diteruskan langsung ke WhatsApp resmi pendaftaran PQPS guna proses verifikasi dan pencatatan resmi oleh panitia.',
  },
  {
    id: 'faq-hubungi-admin',
    category: 'pendaftaran',
    question: 'Bagaimana cara menghubungi admin?',
    answer:
      'Bapak/Ibu dapat menghubungi Admin Pendaftaran PQPS melalui WhatsApp resmi di nomor 0853-6407-1134 (Admin 1) atau 0822-9916-5290 (Admin 2), atau mengunjungi langsung Pondok Qur’an Para Sahabat di RT 001 Desa Pelayangan, Kecamatan Muara Tembesi, Kabupaten Batang Hari, Provinsi Jambi.',
  },
];
