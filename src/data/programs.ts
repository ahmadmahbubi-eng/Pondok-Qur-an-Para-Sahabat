export interface SignatureProgram {
  id: string;
  slug: string;
  code: string;
  name: string;
  shortDescription: string;
  editorialLead: string;
  focusPoints: string[];
  connectionToJourney: string;
  published: boolean;
  sortOrder: number;
}

export const signaturePrograms: SignatureProgram[] = [
  {
    id: 'prog-tahsin',
    slug: 'tahsin-al-quran',
    code: '01',
    name: 'Tahsin Al-Qur’an',
    shortDescription: 'Pembinaan kualitas bacaan Al-Qur’an secara bertahap.',
    editorialLead:
      'Sebelum melangkah jauh dalam hafalan, setiap santri dibina untuk mencintai ketepatan huruf, makhraj, sifat huruf, dan kaidah tajwid agar bacaan Al-Qur’annya benar dan indah.',
    focusPoints: [
      'Perbaikan bacaan Al-Qur’an secara bertahap dan terarah sejak tahun pertama.',
      'Pemahaman kitab tajwid dasar serta pembelajaran menggunakan buku Metode El Mahbub.',
      'Target pendalaman matan tajwid (Matan Jazariyah dan Tuhfatul Athfal) pada tahap lanjutan program enam tahun.',
      'Menumbuhkan kemampuan mengajarkan bacaan Al-Qur’an dengan baik kepada orang lain.',
    ],
    connectionToJourney:
      'Menjadi fondasi utama pada Tahun Pertama dan terus dijaga hingga santri mampu mengajarkan Al-Qur’an dengan baik pada Tahun Keempat.',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'prog-tahfizh',
    slug: 'tahfizhul-quran',
    code: '02',
    name: 'Tahfizhul Qur’an',
    shortDescription: 'Pembelajaran hafalan yang berorientasi pada kualitas dan kemutqinan.',
    editorialLead:
      'Menghafal Al-Qur’an di PQPS bukan perlombaan kecepatan semata, melainkan perjalanan menjaga firman Allah dengan kesungguhan, ketekunan muraja’ah, dan keutuhan adab terhadap Al-Qur’an.',
    focusPoints: [
      'Target bertahap pada jalur enam tahun: Juz 30 di tahun pertama, 5–10 juz di tahun kedua, 15–30 juz di tahun ketiga.',
      'Penekanan pada kemutqinan hafalan hingga target 30 juz Al-Qur’an secara mutqin di tahun keenam.',
      'Setiap santri dibekali satu mushaf Al-Qur’an sebagai pegangan utama pembelajaran.',
      'Seluruh target disajikan sebagai arah pembinaan pendidikan yang disesuaikan dengan proses dan kesungguhan masing-masing santri.',
    ],
    connectionToJourney:
      'Terintegrasi di sepanjang enam tahun perjalanan pendidikan berasrama, dari Juz 30 hingga target hafalan 30 juz mutqin.',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'prog-bahasa-arab',
    slug: 'bahasa-arab',
    code: '03',
    name: 'Bahasa Arab',
    shortDescription: 'Pengembangan kemampuan bahasa Arab dalam pembelajaran dan kehidupan sehari-hari.',
    editorialLead:
      'Bahasa Arab adalah kunci memahami Al-Qur’an, sunnah Rasulullah ﷺ, serta khazanah kitab para ulama. Pembiasaan aktif menjadikan bahasa Arab hidup dalam keseharian santri.',
    focusPoints: [
      'Pembiasaan percakapan bahasa Arab sehari-hari secara bertahap sejak tahap awal.',
      'Pengembangan keterampilan bercerita dan mengarang menggunakan bahasa Arab pada Tahun Ketiga.',
      'Menumbuhkan kemampuan mengajarkan bahasa Arab sehari-hari pada Tahun Keempat.',
      'Menjadi jembatan langsung bagi santri dalam memahami kitab kuning dan ilmu syar’i.',
    ],
    connectionToJourney:
      'Berkembang dari pembiasaan percakapan harian di Tahun Kedua hingga keterampilan mengarang dan mengajar bahasa Arab di Tahun Ketiga dan Keempat.',
    published: true,
    sortOrder: 3,
  },
  {
    id: 'prog-adab-akhlak',
    slug: 'adab-dan-akhlak',
    code: '04',
    name: 'Adab dan Akhlak',
    shortDescription: 'Pembentukan kepribadian melalui keteladanan dan pembiasaan.',
    editorialLead:
      'Filosofi PQPS menempatkan adab sebelum ilmu dan keteladanan sebelum pengajaran. Ilmu yang banyak hanya akan melahirkan keberkahan apabila bersemayam dalam jiwa yang berakhlak mulia.',
    focusPoints: [
      'Penanaman fondasi iman, Islam, dan ihsan serta kecintaan kepada Allah dan Rasul-Nya.',
      'Pembiasaan ibadah harian dan buku zikir pagi dan sore sebagai bagian dari keseharian santri.',
      'Pembinaan sopan santun terhadap guru, orang tua, teman sebaya, dan masyarakat.',
      'Pendampingan karakter sehari-hari melalui keteladanan langsung para pembimbing.',
    ],
    connectionToJourney:
      'Menjadi ruh dari seluruh program sejak hari pertama santri melangkahkan kaki di Pondok Qur’an Para Sahabat.',
    published: true,
    sortOrder: 4,
  },
  {
    id: 'prog-kitab-kuning',
    slug: 'kitab-kuning',
    code: '05',
    name: 'Kitab Kuning',
    shortDescription: 'Pembelajaran dasar keilmuan Islam.',
    editorialLead:
      'Memperkenalkan santri pada disiplin ilmu syar’i yang kokoh melalui kajian kitab dasar secara berjenjang agar pemahaman agama berakar pada sumber yang benar.',
    focusPoints: [
      'Fikih dasar: thaharah, shalat, puasa, serta zakat, haji, umrah, dan jenazah.',
      'Akidah dasar dan kemampuan membaca kitab kuning dasar mulai Tahun Kedua.',
      'Pendalaman keilmuan pada Tahun Kelima dengan target hafalan dua kitab hadis dan penguasaan satu kitab fikih.',
      'Dukungan penguasaan bahasa Arab agar santri memahami teks secara terarah.',
    ],
    connectionToJourney:
      'Dimulai dari fikih dan tajwid dasar di Tahun Pertama, membaca kitab kuning dasar di Tahun Kedua, hingga pendalaman hadis dan fikih di Tahun Kelima.',
    published: true,
    sortOrder: 5,
  },
  {
    id: 'prog-kemandirian',
    slug: 'kemandirian-life-skills',
    code: '06',
    name: 'Kemandirian dan Life Skills',
    shortDescription: 'Pembinaan keterampilan kehidupan dan kesiapan mengabdi.',
    editorialLead:
      'Santri dibimbing agar tumbuh menjadi pribadi yang tangguh, disiplin merawat diri, peduli terhadap lingkungan, serta memiliki bekal keterampilan nyata untuk melayani umat.',
    focusPoints: [
      'Mandiri dalam merawat diri, menjaga kerapian perlengkapan, dan peduli lingkungan.',
      'Pembinaan kebugaran melalui target kemampuan berenang.',
      'Kesiapan mengabdi: praktik mengajar, kesiapan menjadi musyrif atau musyrifah, serta pemahaman tata cara penyelenggaraan jenazah.',
      'Pengenalan keterampilan ruqyah serta pengenalan keterampilan bekam dengan pendampingan yang sesuai.',
    ],
    connectionToJourney:
      'Dibiasakan setiap hari di luar ruang kelas dan memuncak pada kesiapan praktik mengajar serta pengabdian di Tahun Keenam.',
    published: true,
    sortOrder: 6,
  },
];

export function getProgramBySlug(slug: string): SignatureProgram | undefined {
  return signaturePrograms.find((program) => program.slug === slug && program.published);
}
