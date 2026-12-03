/**
 * PQPS DIGITAL ECOSYSTEM V1.4 — FUTURE GENERATION & HOLISTIC EDUCATION
 * CMS-ready structured data for:
 * 1. PQPS Future Generation (Robotics & STEAM)
 * 2. PQPS Personal Development (Pengembangan Diri Santri)
 * 3. PQPS Rihlah Santri (1–2 Bulan Sekali)
 * 4. Pesantren Ramah Anak & Sistem Pendampingan Santri
 *
 * Integrity rule:
 * Never fabricate robot models, devices, schedules, competitions, rihlah locations,
 * official child-friendly certifications, or unverified campus photos.
 */

export interface SteamElement {
  letter: 'S' | 'T' | 'E' | 'A' | 'M';
  english: string;
  indonesian: string;
  accentColor: string;
  surfaceTint: string;
  focusSummary: string;
}

export interface AdvantageCategory {
  code: 'A' | 'B' | 'C' | 'D';
  title: string;
  accentColor: string;
  summary: string;
  items: {
    number: string;
    title: string;
    detail: string;
    linkTo?: string;
    linkLabel?: string;
  }[];
}

export const categorizedAdvantages = {
  eyebrow: 'Keunggulan Utama PQPS',
  headline: 'Pendidikan Holistik: Aman, Qur’ani, Visioner, dan Membahagiakan.',
  subheadline:
    'Sebelas keunggulan pendidikan Pondok Qur’an Para Sahabat yang dirangkum dalam empat fondasi utama pendampingan dan pertumbuhan santri.',
  categories: [
    {
      code: 'A',
      title: 'PERLINDUNGAN DAN PENDAMPINGAN',
      accentColor: '#00B5B9',
      summary:
        'Lingkungan belajar yang aman, penuh perhatian, serta terhubung aktif dengan orang tua.',
      items: [
        {
          number: '01',
          title: 'Pesantren Ramah Anak',
          detail:
            'Pendampingan yang mengedepankan kasih sayang, penghormatan martabat anak, dan keseimbangan tumbuh kembang.',
          linkTo: '/pesantren-ramah-anak',
          linkLabel: 'Pelajari komitmen',
        },
        {
          number: '02',
          title: 'Komitmen Pencegahan Bullying',
          detail:
            'Pembinaan adab pergaulan serta pencegahan segala bentuk perundungan di lingkungan pondok.',
        },
        {
          number: '03',
          title: 'Sistem Kemusyrifan 24 Jam',
          detail:
            'Pendampingan kehidupan harian santri berasrama oleh musyrif dan musyrifah secara berkesinambungan.',
        },
        {
          number: '04',
          title: 'Grup WhatsApp Wali Santri Aktif',
          detail:
            'Komunikasi terbuka dan aktif antara pihak pondok dan orang tua dalam membersamai perkembangan anak.',
        },
      ],
    },
    {
      code: 'B',
      title: 'PENDIDIKAN AL-QUR’AN DAN AKHLAK',
      accentColor: '#126448',
      summary:
        'Fondasi keimanan, kualitas bacaan dan hafalan Al-Qur’an, bahasa Arab, serta keteladanan harian.',
      items: [
        {
          number: '05',
          title: 'Tahsin dan Tahfizhul Qur’an',
          detail:
            'Pembinaan bacaan dan hafalan Al-Qur’an secara bertahap yang berorientasi pada kualitas dan kemutqinan.',
          linkTo: '/program/tahfizhul-quran',
          linkLabel: 'Detail program',
        },
        {
          number: '06',
          title: 'Pembiasaan Bahasa Arab',
          detail:
            'Pengembangan kemampuan memahami dan menggunakan bahasa Arab dalam pembelajaran dan keseharian.',
          linkTo: '/program/bahasa-arab',
          linkLabel: 'Detail program',
        },
        {
          number: '07',
          title: 'Pendidikan Adab dan Keteladanan',
          detail:
            'Pembentukan karakter berlandaskan prinsip “Adab Sebelum Ilmu, Keteladanan Sebelum Pengajaran”.',
          linkTo: '/program/adab-dan-akhlak',
          linkLabel: 'Detail program',
        },
      ],
    },
    {
      code: 'C',
      title: 'TEKNOLOGI DAN PENGEMBANGAN POTENSI',
      accentColor: '#F97316',
      summary:
        'Menghubungkan ilmu dengan kreativitas, logika teknologi, dan keunikan potensi setiap santri.',
      items: [
        {
          number: '08',
          title: 'Pembelajaran Robotik dan STEAM',
          detail:
            'Sarana pengenalan teknologi serta latihan berpikir logis, kreatif, sistematis, dan kolaboratif.',
          linkTo: '/program/robotik-steam',
          linkLabel: 'Detail Robotik & STEAM',
        },
        {
          number: '09',
          title: 'Pengembangan Diri Santri',
          detail:
            'Arah pembinaan bakat, minat, kepemimpinan, komunikasi, dan kepercayaan diri setiap anak.',
          linkTo: '/program/pengembangan-diri',
          linkLabel: 'Detail Pengembangan Diri',
        },
      ],
    },
    {
      code: 'D',
      title: 'KEBAHAGIAAN DAN KEMANDIRIAN SANTRI',
      accentColor: '#D91E85',
      summary:
        'Menjaga kegembiraan masa pertumbuhan sekaligus menyiapkan kemandirian hidup santri.',
      items: [
        {
          number: '10',
          title: 'Rihlah Santri Setiap 1–2 Bulan Sekali',
          detail:
            'Pengalaman belajar di luar kelas untuk penyegaran pikiran, tadabbur alam, dan mempererat ukhuwah.',
          linkTo: '/program/rihlah-santri',
          linkLabel: 'Detail Rihlah Santri',
        },
        {
          number: '11',
          title: 'Pembinaan Kemandirian dan Keterampilan Hidup',
          detail:
            'Latihan tanggung jawab, merawat diri, kepedulian sosial, serta kesiapan mengabdi kepada masyarakat.',
          linkTo: '/program/kemandirian-life-skills',
          linkLabel: 'Detail Kemandirian',
        },
      ],
    },
  ] as AdvantageCategory[],
};

export const futureGenerationContent = {
  eyebrow: 'PENDIDIKAN QUR’ANI DAN TEKNOLOGI',
  headlineLine1: 'Berakar pada Al-Qur’an,',
  headlineLine2: 'Siap Menghadapi Masa Depan.',
  subheadline:
    'Mempersiapkan generasi yang kokoh keimanannya, mulia akhlaknya, luas wawasannya, dan mampu mengikuti perkembangan teknologi.',
  paragraphs: [
    'Pondok Qur’an Para Sahabat meyakini bahwa pendidikan Islam dan perkembangan ilmu pengetahuan serta teknologi dapat berjalan beriringan.',
    'Selain membimbing santri dalam tahsin, tahfizhul Qur’an, bahasa Arab, adab, dan akhlak, PQPS juga menghadirkan pembelajaran Robotik dan STEAM sebagai bagian dari pengembangan kreativitas dan kemampuan berpikir santri.',
    'Kami ingin santri tidak hanya mampu memahami ilmu, tetapi juga mampu mengembangkan gagasan, menciptakan solusi, dan memberikan manfaat melalui ilmu yang dimilikinya.',
  ],
  scopeDisclaimer:
    'Cakupan jenjang serta detail teknis pelaksanaan pembelajaran Robotik dan STEAM dapat dikonfirmasikan langsung kepada admin pendaftaran PQPS.',
  robotics: {
    eyebrow: 'ROBOTICS EDUCATION',
    title: 'Robotik: Belajar Berpikir, Berkarya, dan Berinovasi.',
    narrative:
      'Pembelajaran Robotik menjadi sarana untuk mengembangkan kreativitas, logika, kemampuan berpikir sistematis, serta keterampilan memecahkan masalah melalui pengenalan teknologi.',
    objectives: [
      'Mengembangkan kemampuan berpikir logis.',
      'Menumbuhkan kreativitas.',
      'Melatih kemampuan memecahkan masalah.',
      'Mengembangkan kerja sama.',
      'Menumbuhkan rasa ingin tahu.',
      'Mengenalkan perkembangan teknologi.',
    ],
  },
  steam: {
    eyebrow: 'STEAM EDUCATION',
    title: 'STEAM: Menghubungkan Ilmu dengan Kehidupan.',
    narrative:
      'Melalui pendekatan STEAM, santri diarahkan untuk mengembangkan rasa ingin tahu, kreativitas, kemampuan berpikir kritis, kerja sama, dan keterampilan menyelesaikan berbagai persoalan.',
    elements: [
      {
        letter: 'S',
        english: 'SCIENCE',
        indonesian: 'Sains',
        accentColor: '#00B5B9',
        surfaceTint: 'rgba(0, 181, 185, 0.14)',
        focusSummary:
          'Menumbuhkan rasa ingin tahu terhadap fenomena alam sebagai bagian dari tadabbur dan pemahaman ilmiah.',
      },
      {
        letter: 'T',
        english: 'TECHNOLOGY',
        indonesian: 'Teknologi',
        accentColor: '#22C55E',
        surfaceTint: 'rgba(34, 197, 94, 0.14)',
        focusSummary:
          'Mengenalkan perkembangan teknologi secara bijak, terarah, dan bermanfaat bagi kehidupan.',
      },
      {
        letter: 'E',
        english: 'ENGINEERING',
        indonesian: 'Teknik dan rekayasa',
        accentColor: '#F97316',
        surfaceTint: 'rgba(249, 115, 22, 0.14)',
        focusSummary:
          'Melatih perancangan gagasan dan pola pikir sistematis dalam menyusun solusi atas persoalan nyata.',
      },
      {
        letter: 'A',
        english: 'ARTS',
        indonesian: 'Seni dan kreativitas',
        accentColor: '#D91E85',
        surfaceTint: 'rgba(217, 30, 133, 0.14)',
        focusSummary:
          'Mengasah daya cipta, kepekaan estetika, dan keberanian berekspresi dalam koridor adab Islam.',
      },
      {
        letter: 'M',
        english: 'MATHEMATICS',
        indonesian: 'Matematika',
        accentColor: '#3B82F6',
        surfaceTint: 'rgba(59, 130, 246, 0.14)',
        focusSummary:
          'Menguatkan ketelitian logika, penalaran pola, dan pengambilan keputusan yang terukur.',
      },
    ] as SteamElement[],
  },
};

export const personalDevelopmentContent = {
  eyebrow: 'PENGEMBANGAN POTENSI SANTRI',
  headline: 'Setiap Anak Memiliki Potensi yang Berharga.',
  paragraphs: [
    'Kami meyakini bahwa setiap santri memiliki bakat, minat, kemampuan, dan keistimewaan yang berbeda.',
    'Pendidikan bukan tentang menjadikan semua anak sama, melainkan membantu setiap anak menemukan dan mengembangkan potensi terbaiknya.',
    'Melalui program pengembangan diri, PQPS berupaya membimbing santri agar tumbuh menjadi pribadi yang percaya diri, kreatif, mandiri, bertanggung jawab, dan mampu memberikan manfaat bagi masyarakat.',
  ],
  directionLabel: 'Arah Pengembangan Diri Santri',
  directionNote:
    'Daftar berikut merupakan arah pembinaan pengembangan diri di PQPS, bukan daftar kegiatan ekstrakurikuler terjadwal. Rincian bentuk pembinaan pada tiap jenjang dikonfirmasikan langsung oleh pihak pondok.',
  focusAreas: [
    'Bakat dan minat.',
    'Kepemimpinan.',
    'Kepercayaan diri.',
    'Kemampuan berkomunikasi.',
    'Kreativitas dan inovasi.',
    'Kemandirian.',
    'Kerja sama.',
    'Kepedulian sosial.',
    'Keterampilan hidup.',
  ],
  quote:
    'Kami tidak hanya mendidik santri agar mengetahui banyak hal, tetapi juga agar mampu melakukan banyak hal yang bermanfaat.',
};

export const rihlahSantriContent = {
  eyebrow: 'OUTDOOR LEARNING EXPERIENCE',
  headline: 'Belajar Tidak Selalu Harus di Dalam Kelas.',
  highlightFrequency: '1–2 BULAN SEKALI',
  highlightLabel: 'PROGRAM RIHLAH SANTRI',
  paragraphs: [
    'Pondok Qur’an Para Sahabat memahami bahwa santri membutuhkan keseimbangan antara belajar, menghafal Al-Qur’an, beribadah, beristirahat, dan menikmati masa pertumbuhannya.',
    'Melalui program Rihlah Santri yang dilaksanakan setiap satu atau dua bulan sekali, santri mendapatkan kesempatan untuk menyegarkan pikiran, menikmati suasana baru, mempererat ukhuwah, serta memperoleh pengalaman pendidikan di luar ruang kelas.',
  ],
  objectives: [
    'Penyegaran pikiran.',
    'Tadabbur alam.',
    'Mempererat ukhuwah.',
    'Mengembangkan kepedulian terhadap lingkungan.',
    'Melatih kemandirian.',
    'Mengembangkan kerja sama.',
    'Memberikan pengalaman baru.',
    'Mendukung kebahagiaan santri.',
  ],
  quote:
    'Santri juga berhak menikmati masa pertumbuhannya dengan bahagia, tetap dalam bimbingan, adab, dan nilai-nilai Islam.',
  executionNote:
    'Rihlah Santri dilaksanakan secara berkala setiap 1–2 bulan sekali dengan tetap berada dalam bimbingan, adab, dan pengawasan pembina. Detail agenda serta cakupan jenjang diinformasikan secara resmi kepada wali santri.',
};

export const childFriendlyPesantrenContent = {
  eyebrow: 'PESANTREN RAMAH ANAK · PQPS',
  headline: 'Lingkungan Pendidikan yang Aman, Hangat, dan Mendukung Tumbuh Kembang Anak.',
  leadQuote:
    'Anak-anak membutuhkan ilmu, perhatian, kasih sayang, kesempatan berkembang, dan ruang untuk menikmati masa pertumbuhannya.',
  introParagraphs: [
    'Di Pondok Qur’an Para Sahabat, ketenangan hati orang tua saat menitipkan putra-putrinya merupakan amanah besar yang kami jaga dengan sungguh-sungguh.',
    'Komitmen pesantren ramah anak di PQPS dibangun melalui pendampingan kehidupan santri yang dekat, keteladanan adab, pencegahan bullying, komunikasi terbuka dengan wali santri, serta pembelajaran yang menyeimbangkan kecerdasan, kreativitas, dan kebahagiaan anak.',
  ],
  certificationNote:
    'Komitmen Pesantren Ramah Anak merupakan nilai dan ikhtiar pendampingan internal Pondok Qur’an Para Sahabat dalam merawat keamanan, adab, dan kebahagiaan santri. Kami tidak mencantumkan klaim sertifikasi formal eksternal yang belum dikonfirmasi.',
  pillars: [
    {
      number: '01',
      title: 'Pendampingan Kehidupan Santri (Kemusyrifan 24 Jam)',
      description:
        'Santri berasrama didampingi dalam keseharian melalui sistem kemusyrifan 24 jam agar kebutuhan pembinaan ibadah, adab, kebersihan, dan kenyamanan harian tetap terjaga.',
      tag: 'Kemusyrifan 24 Jam',
    },
    {
      number: '02',
      title: 'Pencegahan Bullying',
      description:
        'PQPS berkomitmen membangun budaya saling menghormati, saling menyayangi, dan tegas mencegah perilaku perundungan maupun kekerasan verbal dan fisik antar santri.',
      tag: 'Lingkungan Aman',
    },
    {
      number: '03',
      title: 'Komunikasi Aktif dengan Orang Tua',
      description:
        'Melalui Grup WhatsApp Wali Santri yang aktif, pondok dan orang tua menjalin komunikasi berkala agar perkembangan pendidikan dan kondisi santri selalu terpantau bersama.',
      tag: 'Grup WhatsApp Wali Santri',
    },
    {
      number: '04',
      title: 'Pengembangan Potensi Anak',
      description:
        'Menghargai keunikan bakat, minat, dan karakter setiap santri melalui arah pengembangan diri agar anak tumbuh percaya diri, mandiri, dan bermanfaat.',
      tag: 'Pengembangan Diri',
      linkTo: '/program/pengembangan-diri',
    },
    {
      number: '05',
      title: 'Pembelajaran Kreatif',
      description:
        'Menghadirkan pengalaman belajar yang menumbuhkan rasa ingin tahu dan daya cipta, termasuk pengenalan Robotik dan pendekatan STEAM berdampingan dengan pendidikan Al-Qur’an.',
      tag: 'Robotik & STEAM',
      linkTo: '/program/robotik-steam',
    },
    {
      number: '06',
      title: 'Keseimbangan Belajar dan Istirahat',
      description:
        'Menjaga ritme pembinaan yang sehat antara belajar, menghafal Al-Qur’an, beribadah, beristirahat, serta ruang interaksi positif bersama teman sebaya.',
      tag: 'Keseimbangan Tumbuh Kembang',
    },
    {
      number: '07',
      title: 'Program Rihlah Santri',
      description:
        'Menghadirkan Program Rihlah Santri setiap 1–2 bulan sekali sebagai ruang penyegaran pikiran, tadabbur alam, penguatan ukhuwah, dan kebahagiaan santri di luar ruang kelas.',
      tag: '1–2 Bulan Sekali',
      linkTo: '/program/rihlah-santri',
    },
  ],
};
