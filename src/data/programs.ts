import type { MediaAssetItem } from './media.js';

export type ProgramCategory = 'quran-keilmuan' | 'masa-depan-pengembangan';

export interface SignatureProgram {
  id: string;
  slug: string;
  code: string;
  name: string;
  category: ProgramCategory;
  categoryLabel: string;
  shortDescription: string;
  editorialLead: string;
  focusPoints: string[];
  expectedBenefits: string[];
  connectionToJourney: string;
  confirmedExecutionInfo: string;
  galleryCategory: MediaAssetItem['category'];
  published: boolean;
  sortOrder: number;
}

export const signaturePrograms: SignatureProgram[] = [
  {
    id: 'prog-tahsin',
    slug: 'tahsin-al-quran',
    code: '01',
    name: 'Tahsin Al-Qur’an',
    category: 'quran-keilmuan',
    categoryLabel: 'Al-Qur’an & Keilmuan',
    shortDescription: 'Pembinaan kualitas bacaan Al-Qur’an secara bertahap.',
    editorialLead:
      'Sebelum melangkah jauh dalam hafalan, setiap santri dibina untuk mencintai ketepatan huruf, makhraj, sifat huruf, dan kaidah tajwid agar bacaan Al-Qur’annya benar dan indah.',
    focusPoints: [
      'Perbaikan bacaan Al-Qur’an secara bertahap dan terarah sejak tahun pertama.',
      'Pemahaman kitab tajwid dasar serta pembelajaran menggunakan buku Metode El Mahbub.',
      'Target pendalaman matan tajwid (Matan Jazariyah dan Tuhfatul Athfal) pada tahap lanjutan program enam tahun.',
      'Menumbuhkan kemampuan mengajarkan bacaan Al-Qur’an dengan baik kepada orang lain.',
    ],
    expectedBenefits: [
      'Santri mampu membaca Al-Qur’an dengan tartil sesuai kaidah tajwid.',
      'Membangun fondasi bacaan yang kuat sebelum memasuki tahap hafalan lanjutan.',
      'Menumbuhkan kepercayaan diri santri untuk turut mengajarkan Al-Qur’an dengan baik.',
    ],
    connectionToJourney:
      'Menjadi fondasi utama pada Tahun Pertama dan terus dijaga hingga santri mampu mengajarkan Al-Qur’an dengan baik pada Tahun Keempat.',
    confirmedExecutionInfo:
      'Didukung perlengkapan Kitab Tajwid dan Buku Metode El Mahbub sebagaimana tercantum dalam brosur resmi TP 2027/2028. Penyesuaian pembinaan per jenjang dikonfirmasikan bersama admin pendaftaran.',
    galleryCategory: 'tahsin',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'prog-tahfizh',
    slug: 'tahfizhul-quran',
    code: '02',
    name: 'Tahfizhul Qur’an',
    category: 'quran-keilmuan',
    categoryLabel: 'Al-Qur’an & Keilmuan',
    shortDescription: 'Pembelajaran hafalan yang berorientasi pada kualitas dan kemutqinan.',
    editorialLead:
      'Menghafal Al-Qur’an di PQPS bukan perlombaan kecepatan semata, melainkan perjalanan menjaga firman Allah dengan kesungguhan, ketekunan muraja’ah, dan keutuhan adab terhadap Al-Qur’an.',
    focusPoints: [
      'Target bertahap pada jalur enam tahun: Juz 30 di tahun pertama, 5–10 juz di tahun kedua, 15–30 juz di tahun ketiga.',
      'Penekanan pada kemutqinan hafalan hingga target 30 juz Al-Qur’an secara mutqin di tahun keenam.',
      'Setiap santri dibekali satu mushaf Al-Qur’an sebagai pegangan utama pembelajaran.',
      'Seluruh target disajikan sebagai arah pembinaan pendidikan yang disesuaikan dengan proses dan kesungguhan masing-masing santri.',
    ],
    expectedBenefits: [
      'Menumbuhkan kedekatan emosional dan spiritual santri bersama Al-Qur’an.',
      'Melatih disiplin, ketekunan muraja’ah, dan ketenangan jiwa dalam keseharian.',
      'Mempersiapkan bekal hafalan Al-Qur’an yang terjaga hingga akhir masa pendidikan.',
    ],
    connectionToJourney:
      'Terintegrasi di sepanjang enam tahun perjalanan pendidikan berasrama, dari Juz 30 hingga target hafalan 30 juz mutqin.',
    confirmedExecutionInfo:
      'Target enam tahun berlaku sebagai arah pendidikan pada program berasrama sebagaimana tertera di brosur resmi TP 2027/2028. Cakupan target pada masing-masing unit (termasuk nonasrama) dikonfirmasikan langsung dengan admin PQPS.',
    galleryCategory: 'tahfizh',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'prog-bahasa-arab',
    slug: 'bahasa-arab',
    code: '03',
    name: 'Bahasa Arab',
    category: 'quran-keilmuan',
    categoryLabel: 'Al-Qur’an & Keilmuan',
    shortDescription: 'Pengembangan kemampuan bahasa Arab dalam pembelajaran dan kehidupan sehari-hari.',
    editorialLead:
      'Bahasa Arab adalah kunci memahami Al-Qur’an, sunnah Rasulullah ﷺ, serta khazanah kitab para ulama. Pembiasaan aktif menjadikan bahasa Arab hidup dalam keseharian santri.',
    focusPoints: [
      'Pembiasaan percakapan bahasa Arab sehari-hari secara bertahap sejak tahap awal.',
      'Pengembangan keterampilan bercerita dan mengarang menggunakan bahasa Arab pada Tahun Ketiga.',
      'Menumbuhkan kemampuan mengajarkan bahasa Arab sehari-hari pada Tahun Keempat.',
      'Menjadi jembatan langsung bagi santri dalam memahami kitab kuning dan ilmu syar’i.',
    ],
    expectedBenefits: [
      'Membantu santri memahami ayat-ayat Al-Qur’an, hadis, dan literatur keislaman.',
      'Melatih keberanian berkomunikasi secara aktif dalam bahasa Arab.',
      'Memperluas wawasan keilmuan santri sejak usia sekolah.',
    ],
    connectionToJourney:
      'Berkembang dari pembiasaan percakapan harian di Tahun Kedua hingga keterampilan mengarang dan mengajar bahasa Arab di Tahun Ketiga dan Keempat.',
    confirmedExecutionInfo:
      'Dilaksanakan secara bertahap sesuai jenjang dan kesiapan santri. Detail tahapan tiap jenjang pendidikan dapat ditanyakan langsung kepada admin pendaftaran PQPS.',
    galleryCategory: 'bahasa-arab',
    published: true,
    sortOrder: 3,
  },
  {
    id: 'prog-adab-akhlak',
    slug: 'adab-dan-akhlak',
    code: '04',
    name: 'Adab dan Akhlak',
    category: 'quran-keilmuan',
    categoryLabel: 'Al-Qur’an & Keilmuan',
    shortDescription: 'Pembentukan kepribadian melalui keteladanan dan pembiasaan.',
    editorialLead:
      'Filosofi PQPS menempatkan adab sebelum ilmu dan keteladanan sebelum pengajaran. Ilmu yang banyak hanya akan melahirkan keberkahan apabila bersemayam dalam jiwa yang berakhlak mulia.',
    focusPoints: [
      'Penanaman fondasi iman, Islam, dan ihsan serta kecintaan kepada Allah dan Rasul-Nya.',
      'Pembiasaan ibadah harian dan buku zikir pagi dan sore sebagai bagian dari keseharian santri.',
      'Pembinaan sopan santun terhadap guru, orang tua, teman sebaya, dan masyarakat.',
      'Pendampingan karakter sehari-hari melalui keteladanan langsung para pembimbing dan sistem kemusyrifan.',
    ],
    expectedBenefits: [
      'Membentuk pribadi santri yang lembut tutur katanya, hormat kepada orang tua dan guru.',
      'Menumbuhkan budaya saling menghormati serta mencegah perilaku bullying di lingkungan pondok.',
      'Menjadikan nilai Al-Qur’an tampak nyata dalam sikap dan keseharian santri.',
    ],
    connectionToJourney:
      'Menjadi ruh dari seluruh program sejak hari pertama santri melangkahkan kaki di Pondok Qur’an Para Sahabat.',
    confirmedExecutionInfo:
      'Diterapkan dalam seluruh interaksi pendidikan PQPS, didukung buku zikir pagi sore serta pendampingan pembina dan sistem kemusyrifan 24 jam bagi santri asrama.',
    galleryCategory: 'adab',
    published: true,
    sortOrder: 4,
  },
  {
    id: 'prog-kitab-kuning',
    slug: 'kitab-kuning',
    code: '05',
    name: 'Kitab Kuning',
    category: 'quran-keilmuan',
    categoryLabel: 'Al-Qur’an & Keilmuan',
    shortDescription: 'Pembelajaran dasar keilmuan Islam.',
    editorialLead:
      'Memperkenalkan santri pada disiplin ilmu syar’i yang kokoh melalui kajian kitab dasar secara berjenjang agar pemahaman agama berakar pada sumber yang benar.',
    focusPoints: [
      'Fikih dasar: thaharah, shalat, puasa, serta zakat, haji, umrah, dan jenazah.',
      'Akidah dasar dan kemampuan membaca kitab kuning dasar mulai Tahun Kedua.',
      'Pendalaman keilmuan pada Tahun Kelima dengan target hafalan dua kitab hadis dan penguasaan satu kitab fikih.',
      'Dukungan penguasaan bahasa Arab agar santri memahami teks secara terarah.',
    ],
    expectedBenefits: [
      'Memberikan pemahaman ibadah dan akidah yang kokoh sesuai tuntunan syariat.',
      'Melatih kemampuan membaca dan memahami teks keilmuan Islam dasar secara bertahap.',
      'Menyiapkan bekal ilmu syar’i yang dapat diamalkan dan diajarkan di masyarakat.',
    ],
    connectionToJourney:
      'Dimulai dari fikih dan tajwid dasar di Tahun Pertama, membaca kitab kuning dasar di Tahun Kedua, hingga pendalaman hadis dan fikih di Tahun Kelima.',
    confirmedExecutionInfo:
      'Disampaikan secara berjenjang mengikuti perkembangan usia dan kesiapan jenjang pendidikan santri.',
    galleryCategory: 'halaqah',
    published: true,
    sortOrder: 5,
  },
  {
    id: 'prog-kemandirian',
    slug: 'kemandirian-life-skills',
    code: '06',
    name: 'Kemandirian dan Life Skills',
    category: 'masa-depan-pengembangan',
    categoryLabel: 'Masa Depan & Pengembangan Diri',
    shortDescription: 'Pembinaan keterampilan kehidupan dan kesiapan mengabdi.',
    editorialLead:
      'Santri dibimbing agar tumbuh menjadi pribadi yang tangguh, disiplin merawat diri, peduli terhadap lingkungan, serta memiliki bekal keterampilan nyata untuk melayani umat.',
    focusPoints: [
      'Mandiri dalam merawat diri, menjaga kerapian perlengkapan, dan peduli lingkungan.',
      'Pembinaan kebugaran melalui target kemampuan berenang.',
      'Kesiapan mengabdi: praktik mengajar, kesiapan menjadi musyrif atau musyrifah, serta pemahaman tata cara penyelenggaraan jenazah.',
      'Pengenalan keterampilan ruqyah serta pengenalan keterampilan bekam dengan pendampingan yang sesuai.',
    ],
    expectedBenefits: [
      'Santri terbiasa bertanggung jawab atas diri sendiri dan lingkungannya.',
      'Memiliki keterampilan sosial dan pengabdian yang langsung bermanfaat bagi masyarakat.',
      'Tumbuh menjadi pribadi yang tangguh, siap memimpin, dan siap membantu sesama.',
    ],
    connectionToJourney:
      'Dibiasakan setiap hari di luar ruang kelas dan memuncak pada kesiapan praktik mengajar serta pengabdian di Tahun Keenam.',
    confirmedExecutionInfo:
      'Pembinaan disesuaikan dengan usia dan jenjang santri, khususnya keterampilan khusus yang dilaksanakan dengan pendampingan pembimbing yang sesuai.',
    galleryCategory: 'pengabdian',
    published: true,
    sortOrder: 6,
  },
  {
    id: 'prog-robotik-steam',
    slug: 'robotik-steam',
    code: '07',
    name: 'Robotik dan STEAM',
    category: 'masa-depan-pengembangan',
    categoryLabel: 'Masa Depan & Pengembangan Diri',
    shortDescription:
      'Pembelajaran teknologi, logika, kreativitas, dan pemecahan masalah berdampingan dengan pendidikan Al-Qur’an.',
    editorialLead:
      'Pondok Qur’an Para Sahabat meyakini bahwa pendidikan Islam dan perkembangan ilmu pengetahuan serta teknologi dapat berjalan beriringan. Melalui Robotik dan STEAM, santri diajak berpikir logis, berkarya, dan berinovasi.',
    focusPoints: [
      'Mengembangkan kemampuan berpikir logis dan sistematis melalui pengenalan teknologi Robotik.',
      'Menghubungkan lima unsur STEAM: Science (Sains), Technology (Teknologi), Engineering (Teknik dan rekayasa), Arts (Seni dan kreativitas), dan Mathematics (Matematika).',
      'Menumbuhkan rasa ingin tahu, kreativitas, dan kemampuan berpikir kritis dalam menyelesaikan berbagai persoalan.',
      'Melatih kerja sama tim dan kemampuan mengembangkan gagasan yang bermanfaat bagi kehidupan.',
    ],
    expectedBenefits: [
      'Santri tumbuh menjadi generasi yang berakar kuat pada Al-Qur’an sekaligus siap menghadapi perkembangan teknologi masa depan.',
      'Meningkatkan keberanian bernalar, merancang gagasan, dan mencari solusi secara kreatif.',
      'Membentuk budaya kolaborasi yang sehat dan produktif antar santri.',
    ],
    connectionToJourney:
      'Menjadi pelengkap visioner bagi pendidikan tahsin, tahfizh, bahasa Arab, dan adab agar santri memiliki wawasan luas dan kemampuan berkarya.',
    confirmedExecutionInfo:
      'Pembelajaran Robotik dan STEAM diselenggarakan sebagai bagian dari pengembangan kreativitas, kemampuan berpikir, dan pengenalan teknologi di PQPS. Rincian cakupan jenjang, jadwal, serta teknis pelaksanaan dikonfirmasikan langsung melalui admin resmi PQPS.',
    galleryCategory: 'robotik-steam',
    published: true,
    sortOrder: 7,
  },
  {
    id: 'prog-pengembangan-diri',
    slug: 'pengembangan-diri',
    code: '08',
    name: 'Pengembangan Diri Santri',
    category: 'masa-depan-pengembangan',
    categoryLabel: 'Masa Depan & Pengembangan Diri',
    shortDescription:
      'Arah pembinaan potensi, bakat, minat, kepemimpinan, kepercayaan diri, dan keterampilan hidup santri.',
    editorialLead:
      'Setiap anak memiliki bakat, minat, kemampuan, dan keistimewaan yang berbeda. Pendidikan bukan tentang menjadikan semua anak sama, melainkan membantu setiap anak menemukan dan mengembangkan potensi terbaiknya.',
    focusPoints: [
      'Mengenali dan mengarahkan bakat serta minat setiap santri secara positif.',
      'Menumbuhkan jiwa kepemimpinan, kepercayaan diri, serta kemampuan berkomunikasi yang baik.',
      'Mendorong kreativitas, inovasi, kemandirian, dan keterampilan hidup sehari-hari.',
      'Memperkuat kerja sama dan kepedulian sosial agar santri mampu memberi manfaat bagi masyarakat.',
    ],
    expectedBenefits: [
      'Santri lebih mengenal kekuatan dirinya dan tumbuh dengan rasa percaya diri yang sehat.',
      'Tidak hanya mengetahui banyak hal, tetapi juga mampu melakukan banyak hal yang bermanfaat.',
      'Menjadi pribadi yang mandiri, kreatif, bertanggung jawab, dan peduli terhadap sesama.',
    ],
    connectionToJourney:
      'Berjalan beriringan dengan komitmen Pesantren Ramah Anak dan pendidikan adab untuk mengawal keunikan tumbuh kembang setiap santri.',
    confirmedExecutionInfo:
      'Sembilan fokus pembinaan merupakan arah pengembangan diri santri di PQPS (bukan daftar ekstrakurikuler terjadwal). Informasi bentuk pembinaan pada tiap jenjang dapat dikonfirmasikan kepada admin PQPS.',
    galleryCategory: 'pengembangan-diri',
    published: true,
    sortOrder: 8,
  },
  {
    id: 'prog-rihlah-santri',
    slug: 'rihlah-santri',
    code: '09',
    name: 'Rihlah Santri',
    category: 'masa-depan-pengembangan',
    categoryLabel: 'Masa Depan & Pengembangan Diri',
    shortDescription:
      'Program pembelajaran luar kelas setiap 1–2 bulan sekali untuk penyegaran pikiran, tadabbur alam, dan ukhuwah.',
    editorialLead:
      'Pondok Qur’an Para Sahabat memahami bahwa santri membutuhkan keseimbangan antara belajar, menghafal Al-Qur’an, beribadah, beristirahat, dan menikmati masa pertumbuhannya dengan bahagia.',
    focusPoints: [
      'Dilaksanakan setiap satu hingga dua bulan sekali sebagai pengalaman belajar di luar ruang kelas.',
      'Menjadi sarana penyegaran pikiran, tadabbur alam, dan pengenalan pengalaman baru yang mendidik.',
      'Mempererat ukhuwah antar santri, melatih kemandirian, kerja sama, dan kepedulian terhadap lingkungan.',
      'Tetap dilaksanakan dalam bimbingan pembina, adab, serta nilai-nilai Islam.',
    ],
    expectedBenefits: [
      'Menjaga semangat belajar dan menghafal Al-Qur’an melalui keseimbangan belajar dan istirahat.',
      'Mendukung kebahagiaan masa pertumbuhan santri dalam lingkungan yang terjaga.',
      'Menumbuhkan rasa syukur, kebersamaan, dan kepedulian terhadap alam sekitar.',
    ],
    connectionToJourney:
      'Menjadi bagian penting dari komitmen Pesantren Ramah Anak PQPS agar santri bertumbuh dengan gembira, sehat secara emosional, dan erat dalam ukhuwah.',
    confirmedExecutionInfo:
      'Program Rihlah Santri dilaksanakan secara berkala setiap 1–2 bulan sekali. Agenda, waktu pelaksanaan, serta cakupan jenjang diinformasikan secara resmi kepada wali santri melalui kanal komunikasi pondok.',
    galleryCategory: 'rihlah',
    published: true,
    sortOrder: 9,
  },
];

export function getProgramBySlug(slug: string): SignatureProgram | undefined {
  return signaturePrograms.find((program) => program.slug === slug && program.published);
}
