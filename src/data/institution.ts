export interface EducationPillar {
  number: string;
  title: string;
  description: string;
}

export interface BeyondClassroomItem {
  id: string;
  title: string;
  category: string;
  description: string;
  span: 'large' | 'wide' | 'normal';
}

export interface StudentSupplyItem {
  id: string;
  name: string;
  detail: string;
  iconKey: 'wardrobe' | 'shirt' | 'bed' | 'quran' | 'book-heart' | 'book-open' | 'graduation';
}

export const aboutContent = {
  eyebrow: 'Mengenal PQPS',
  headlineLine1: 'Bukan Sekadar Menghafal Al-Qur’an,',
  headlineLine2: 'Tetapi Belajar Hidup Bersama Al-Qur’an.',
  paragraphs: [
    'Pondok Qur’an Para Sahabat merupakan lembaga pendidikan Islam yang berfokus pada pembinaan iman, ilmu, adab, akhlak, tahsin, tahfizhul Qur’an, bahasa Arab, serta kemandirian santri.',
    'Kami meyakini bahwa pendidikan bukan hanya tentang banyaknya ilmu yang dimiliki seorang anak, tetapi bagaimana ilmu tersebut membentuk kepribadian, memperbaiki akhlak, dan menjadi bekal kehidupannya.',
    'Melalui pendidikan dan keteladanan, kami berupaya membimbing santri agar tumbuh menjadi pribadi yang mencintai Allah dan Rasul-Nya serta menjadikan Al-Qur’an sebagai pedoman kehidupan.',
  ],
  philosophy: {
    label: 'Filosofi Pendidikan',
    line1: 'Adab Sebelum Ilmu,',
    line2: 'Keteladanan Sebelum Pengajaran.',
  },
};

export const heroContent = {
  eyebrowInstitution: 'Pondok Qur’an Para Sahabat',
  eyebrowAdmission: 'Penerimaan Santri Baru 2027/2028',
  headlineLine1: 'Mencintai Allah dan Rasul',
  headlineLine2: 'Sekokoh Para Sahabat',
  subheadline:
    'Membimbing generasi yang mencintai Allah dan Rasul-Nya, menjadikan Al-Qur’an sebagai pedoman hidup, serta meneladani keimanan, ilmu, adab, dan akhlak para sahabat Rasulullah ﷺ.',
  primaryCta: 'Daftar Santri Baru',
  secondaryCta: 'Jelajahi Pondok',
  videoCta: 'Tonton Video Profil',
};

export const pillarsContent = {
  eyebrow: 'Mengapa Memilih PQPS',
  headline: 'Lebih dari Sekadar Tempat Belajar.',
  subheadline:
    'Pendidikan yang membangun keimanan, membentuk kepribadian, dan mempersiapkan masa depan.',
  items: [
    {
      number: '01',
      title: 'Iman, Islam dan Ihsan',
      description:
        'Penanaman fondasi keimanan, pembiasaan ibadah, dan kecintaan kepada Allah serta Rasul-Nya.',
    },
    {
      number: '02',
      title: 'Adab dan Akhlak',
      description:
        'Pembinaan karakter melalui keteladanan, pembiasaan, dan pendampingan sehari-hari.',
    },
    {
      number: '03',
      title: 'Tahsin dan Tahfizh',
      description:
        'Pembelajaran Al-Qur’an yang terarah, bertahap, dan berorientasi pada kualitas bacaan serta hafalan.',
    },
    {
      number: '04',
      title: 'Bahasa Arab',
      description:
        'Pengembangan kemampuan memahami dan menggunakan bahasa Arab dalam kehidupan sehari-hari.',
    },
    {
      number: '05',
      title: 'Kemandirian',
      description:
        'Pembinaan kedisiplinan, tanggung jawab, dan kemampuan merawat diri.',
    },
    {
      number: '06',
      title: 'Kesiapan Mengabdi',
      description:
        'Mempersiapkan santri agar mampu mengajarkan ilmu dan memberikan manfaat bagi masyarakat.',
    },
  ] as EducationPillar[],
};

export const leadershipGreeting = {
  eyebrow: 'Pesan dari Pimpinan',
  headlineLine1: 'Setiap Anak Adalah Amanah,',
  headlineLine2: 'Setiap Pendidikan Adalah Tanggung Jawab.',
  leaderName: 'AHMAD MAHBUBI AN, S.H., M.Pd.',
  leaderRole: 'Pimpinan Pondok Qur’an Para Sahabat',
  publicationStatus: 'draft' as 'draft' | 'published',
  draftNotice:
    'Naskah sambutan ini tersimpan sebagai draft resmi yang dapat disunting dan disetujui pimpinan sebelum publikasi final.',
  opening: 'Bismillāhirraḥmānirraḥīm.',
  paragraphs: [
    'Setiap anak adalah amanah yang sangat berharga dari Allah. Pendidikan terbaik bukan hanya pendidikan yang menjadikan anak cerdas, tetapi juga pendidikan yang mendekatkannya kepada Allah, memperindah akhlaknya, dan mempersiapkannya untuk memberikan manfaat bagi kehidupan.',
    'Di Pondok Qur’an Para Sahabat, kami berupaya menghadirkan pendidikan yang menggabungkan ilmu, keteladanan, pembinaan adab, kecintaan terhadap Al-Qur’an, dan kemandirian.',
    'Kami berharap setiap santri tidak hanya membawa hafalan Al-Qur’an ketika menyelesaikan pendidikannya, tetapi juga membawa keimanan, akhlak, ilmu, dan semangat pengabdian.',
    'Semoga Allah memberikan keberkahan dalam setiap langkah pendidikan kita dan menjadikan anak-anak kita generasi yang mencintai Allah dan Rasul sekokoh para sahabat.',
  ],
};

export const beyondClassroomContent = {
  eyebrow: 'Pendidikan di Luar Kelas',
  headline: 'Pendidikan yang Melampaui Ruang Kelas.',
  narrative:
    'Kami ingin santri tidak hanya memiliki ilmu, tetapi juga keterampilan untuk menjalani kehidupan dan memberikan manfaat kepada masyarakat.',
  items: [
    {
      id: 'sopan-santun',
      title: 'Sopan Santun',
      category: 'Adab Harian',
      description: 'Pembiasaan tutur kata lembut, penghormatan kepada guru, orang tua, dan sesama santri.',
      span: 'large',
    },
    {
      id: 'berenang',
      title: 'Mampu Berenang',
      category: 'Kebugaran',
      description: 'Target penguasaan keterampilan berenang sebagai bekal ketangkasan dan kebugaran jasmani.',
      span: 'normal',
    },
    {
      id: 'peduli-lingkungan',
      title: 'Peduli Lingkungan',
      category: 'Tanggung Jawab',
      description: 'Menumbuhkan kesadaran menjaga kebersihan, kerapian, dan kelestarian lingkungan sekitar.',
      span: 'normal',
    },
    {
      id: 'mandiri-merawat-diri',
      title: 'Mandiri dalam Merawat Diri',
      category: 'Kemandirian',
      description: 'Membiasakan santri mengelola kebutuhan pribadi, kerapian, dan kedisiplinan sehari-hari.',
      span: 'wide',
    },
    {
      id: 'siap-mengajar',
      title: 'Siap Mengajar',
      category: 'Pengabdian',
      description: 'Melatih keberanian dan kemampuan menyampaikan ilmu Al-Qur’an serta bahasa Arab kepada sesama.',
      span: 'normal',
    },
    {
      id: 'musyrif-musyrifah',
      title: 'Siap Menjadi Musyrif atau Musyrifah',
      category: 'Kepemimpinan',
      description: 'Menumbuhkan jiwa keteladanan dan tanggung jawab dalam mendampingi adik-adik santri.',
      span: 'normal',
    },
    {
      id: 'ruqyah',
      title: 'Memahami Keterampilan Ruqyah',
      category: 'Bekal Syar’i',
      description: 'Pengenalan dasar ruqyah syar’iyyah sesuai tuntunan sebagai bekal bagi diri dan keluarga.',
      span: 'normal',
    },
    {
      id: 'bekam',
      title: 'Pengenalan Keterampilan Bekam',
      category: 'Pendampingan Khusus',
      description: 'Pengenalan keterampilan bekam dengan pendampingan yang sesuai dan terkontrol.',
      span: 'normal',
    },
    {
      id: 'jenazah',
      title: 'Tata Cara Penyelenggaraan Jenazah',
      category: 'Fardhu Kifayah',
      description: 'Memahami tata cara pengurusan jenazah agar santri siap hadir melayani kebutuhan masyarakat.',
      span: 'wide',
    },
  ] as BeyondClassroomItem[],
};

export const studentSuppliesContent = {
  eyebrow: 'Perlengkapan & Fasilitas Santri',
  headline: 'Perlengkapan Resmi Santri Berdasarkan Brosur.',
  distinctionNote:
    'Rincian berikut merupakan perlengkapan santri yang tercantum pada brosur resmi PQPS Tahun Pelajaran 2027/2028. Informasi detail fasilitas fisik kampus untuk masing-masing unit akan dipublikasikan setelah verifikasi dan dokumentasi resmi tersedia.',
  items: [
    {
      id: 'lemari',
      name: 'Sewa Satu Pintu Lemari',
      detail: 'Penyediaan akses penyimpanan pribadi untuk menjaga kerapian perlengkapan santri.',
      iconKey: 'wardrobe',
    },
    {
      id: 'seragam',
      name: 'Tiga Helai Seragam',
      detail: 'Perlengkapan seragam resmi kegiatan belajar dan keseharian santri.',
      iconKey: 'shirt',
    },
    {
      id: 'kasur',
      name: 'Satu Buah Kasur',
      detail: 'Perlengkapan istirahat santri di lingkungan asrama.',
      iconKey: 'bed',
    },
    {
      id: 'mushaf',
      name: 'Satu Mushaf Al-Qur’an',
      detail: 'Mushaf pegangan utama dalam program tahsin dan tahfizhul Qur’an.',
      iconKey: 'quran',
    },
    {
      id: 'zikir',
      name: 'Satu Buku Zikir Pagi dan Sore',
      detail: 'Panduan pembiasaan zikir harian pagi dan petang bagi santri.',
      iconKey: 'book-heart',
    },
    {
      id: 'tajwid',
      name: 'Kitab Tajwid',
      detail: 'Buku pegangan pembelajaran kaidah bacaan Al-Qur’an yang benar.',
      iconKey: 'book-open',
    },
    {
      id: 'el-mahbub',
      name: 'Buku Metode El Mahbub',
      detail: 'Materi pembelajaran khusus yang digunakan di Pondok Qur’an Para Sahabat.',
      iconKey: 'graduation',
    },
  ] as StudentSupplyItem[],
};

export const finalCtaContent = {
  headlineLines: [
    'Hafalan Adalah Bekal.',
    'Akhlak Adalah Perhiasan.',
    'Keimanan Adalah Fondasi Kehidupan.',
  ],
  narrative:
    'Mari bersama mempersiapkan putra-putri kita menjadi generasi yang mencintai Al-Qur’an, berakhlak mulia, berilmu, mandiri, dan siap memberikan manfaat bagi umat.',
  primaryCta: 'Daftar Santri Baru',
  secondaryCta: 'Konsultasi dengan Admin',
};
