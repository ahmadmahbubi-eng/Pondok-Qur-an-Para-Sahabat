export interface EducationHighlight {
  value: string;
  label: string;
  note: string;
}

export interface JourneyYear {
  yearNumber: number;
  yearLabel: string;
  phaseTitle: string;
  targets: string[];
}

export const quickHighlights: EducationHighlight[] = [
  {
    value: '30 JUZ',
    label: 'Target Hafalan Mutqin',
    note: 'Target program enam tahun berasrama',
  },
  {
    value: '6 TAHUN',
    label: 'Perjalanan Pendidikan',
    note: 'Pembinaan berjenjang & terarah',
  },
  {
    value: 'ADAB',
    label: 'Sebelum Ilmu',
    note: 'Keteladanan sebelum pengajaran',
  },
  {
    value: 'BAHASA ARAB',
    label: 'Pembiasaan Aktif',
    note: 'Pembelajaran & percakapan harian',
  },
  {
    value: 'Rp0',
    label: 'Biaya Pendaftaran',
    note: 'Sesuai brosur TP 2027/2028',
  },
];

export const sixYearJourneyContent = {
  eyebrow: 'The PQPS Education Journey',
  headlineLine1: 'Enam Tahun Perjalanan,',
  headlineLine2: 'Bekal untuk Seumur Hidup.',
  disclaimer:
    'Seluruh poin berikut merupakan target pendidikan berjenjang pada program pembinaan enam tahun berasrama PQPS, bukan klaim hasil otomatis untuk setiap individu maupun unit nonasrama. Capaian setiap santri dibina secara bertahap sesuai kesungguhan dan pendampingan.',
  years: [
    {
      yearNumber: 1,
      yearLabel: 'Tahun Pertama',
      phaseTitle: 'Membangun Fondasi',
      targets: [
        'Mampu membaca Al-Qur’an dengan baik.',
        'Mampu membenahi akhlak dengan baik.',
        'Memahami fikih dasar, thaharah, shalat, dan puasa.',
        'Memahami kitab tajwid dasar.',
        'Hafal Juz 30.',
      ],
    },
    {
      yearNumber: 2,
      yearLabel: 'Tahun Kedua',
      phaseTitle: 'Mengembangkan Kemampuan',
      targets: [
        'Mampu membaca kitab kuning dasar.',
        'Memahami akidah dasar.',
        'Hafal 5–10 juz Al-Qur’an.',
        'Mampu berbahasa Arab sehari-hari.',
      ],
    },
    {
      yearNumber: 3,
      yearLabel: 'Tahun Ketiga',
      phaseTitle: 'Memperluas Keilmuan',
      targets: [
        'Mampu bercerita dan mengarang menggunakan bahasa Arab.',
        'Target hafalan 15–30 juz Al-Qur’an.',
        'Memahami fikih dasar terkait zakat, haji, umrah, dan jenazah.',
      ],
    },
    {
      yearNumber: 4,
      yearLabel: 'Tahun Keempat',
      phaseTitle: 'Menumbuhkan Jiwa Pendidik',
      targets: [
        'Mampu mengajarkan Al-Qur’an dengan baik.',
        'Mampu mengajarkan bahasa Arab sehari-hari.',
        'Hafal Matan Jazariyah dan Tuhfatul Athfal.',
      ],
    },
    {
      yearNumber: 5,
      yearLabel: 'Tahun Kelima',
      phaseTitle: 'Memperdalam Keilmuan',
      targets: [
        'Hafal dua kitab hadis.',
        'Menguasai satu kitab fikih.',
      ],
    },
    {
      yearNumber: 6,
      yearLabel: 'Tahun Keenam',
      phaseTitle: 'Siap Mengabdi dan Mengajar',
      targets: [
        'Hafal 30 juz Al-Qur’an secara mutqin.',
        'Praktik mengajar.',
      ],
    },
  ] as JourneyYear[],
};
