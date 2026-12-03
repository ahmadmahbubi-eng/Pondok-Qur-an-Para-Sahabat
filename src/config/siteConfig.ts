export interface NavChildItem {
  label: string;
  to: string;
  description?: string;
  enabled: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  to?: string;
  enabled: boolean;
  children?: NavChildItem[];
}

export const siteConfig = {
  projectName: 'PQPS DIGITAL ECOSYSTEM',
  version: 'V1.4 FUTURE GENERATION & HOLISTIC EDUCATION',
  institutionName: 'PONDOK QUR’AN PARA SAHABAT',
  institutionTitleCase: 'Pondok Qur’an Para Sahabat',
  abbreviation: 'PQPS',
  officialMotto: 'Mencintai Allah dan Rasul Sekokoh Para Sahabat',
  officialMottoLines: {
    line1: 'Mencintai Allah dan Rasul',
    line2: 'Sekokoh Para Sahabat',
  },
  educationalPhilosophy: {
    line1: 'Adab Sebelum Ilmu,',
    line2: 'Keteladanan Sebelum Pengajaran.',
    full: 'Adab Sebelum Ilmu, Keteladanan Sebelum Pengajaran.',
  },
  academicYear: '2027/2028',
  announcementBar: {
    enabled: true,
    text: 'Penerimaan Santri Baru Tahun Pelajaran 2027/2028',
    ctaLabel: 'Lihat Informasi Pendaftaran',
    ctaTo: '/ppdb',
  },
  /**
   * Asset slots for official PQPS branding & verified campus media.
   * Drop verified official files into /public/assets/ and populate these paths.
   * Never replace with generic icons or unverified stock photography.
   */
  brandingAssets: {
    logoLightBgUrl: '/assets/aistudio/Pondok_Putih_18d1871d.jpeg' as string, // Official logo for white/ivory backgrounds
    logoDarkBgUrl: '/assets/aistudio/WhatsApp_Image_2021-03-10_at_07.02.09__3__654ce413.jpeg' as string, // Official logo for dark emerald backgrounds
    heroPhotoUrl: '' as string, // Official campus / halaqah photograph
    heroVideoUrl: '' as string, // Official muted profile video
    heroVideoPosterUrl: '' as string,
    profileVideoUrl: '' as string, // Shown only when verified video is available
    leadershipPortraitUrl: '' as string, // Official portrait of Ahmad Mahbubi AN, S.H., M.Pd.
    aboutCampusPhotoUrl: '' as string, // Official campus environment photograph
  },
  /**
   * Section visibility flags (PQPS Smart CMS ready).
   * Sections without verified public content remain hidden from visitors.
   */
  sectionVisibility: {
    testimonials: false, // Hidden until verified, parent-approved testimonials are added
    mediaCenterPublic: false, // Hidden until verified news/articles/photos are published
    virtualCampusTour: false, // Hidden until official campus tour photography is uploaded
    dailySchedulePublic: false, // Hidden until official daily schedule is confirmed
    historySection: false, // Hidden until verified institutional history is supplied
    visionMissionSection: false, // Hidden until verified official vision/mission text is supplied
    teachersSection: false, // Hidden until verified teacher directory is supplied
    leadershipGreetingSection: true, // Displays approved draft clearly marked as editable draft
    studentLifeGallery: false, // Hidden until parent-consented official photography is uploaded
  },
  /**
   * Navigation hierarchy. Items with enabled: false are omitted from public menus
   * so visitors never encounter empty or incomplete pages.
   */
  navigation: [
    {
      id: 'beranda',
      label: 'Beranda',
      to: '/',
      enabled: true,
    },
    {
      id: 'tentang',
      label: 'Tentang Kami',
      to: '/tentang',
      enabled: true,
      children: [
        {
          label: 'Profil Pondok',
          to: '/tentang#profil',
          description: 'Mengenal identitas dan karakter pendidikan PQPS',
          enabled: true,
        },
        {
          label: 'Pesantren Ramah Anak',
          to: '/pesantren-ramah-anak',
          description: 'Kemusyrifan 24 jam, anti-bullying, & komunikasi wali santri',
          enabled: true,
        },
        {
          label: 'Sejarah Pondok',
          to: '/tentang#sejarah',
          description: 'Perjalanan berdirinya Pondok Qur’an Para Sahabat',
          enabled: false,
        },
        {
          label: 'Visi dan Misi',
          to: '/tentang#visi-misi',
          description: 'Arah dan tujuan pendidikan lembaga',
          enabled: false,
        },
        {
          label: 'Filosofi Pendidikan',
          to: '/tentang#filosofi',
          description: 'Adab sebelum ilmu, keteladanan sebelum pengajaran',
          enabled: true,
        },
        {
          label: 'Sambutan Pimpinan',
          to: '/tentang#sambutan',
          description: 'Pesan dari Pimpinan Pondok Qur’an Para Sahabat',
          enabled: true,
        },
        {
          label: 'Tenaga Pendidik',
          to: '/tentang#pendidik',
          description: 'Asatidz dan pembimbing santri PQPS',
          enabled: false,
        },
      ],
    },
    {
      id: 'pendidikan',
      label: 'Pendidikan',
      to: '/pendidikan',
      enabled: true,
      children: [
        {
          label: 'SD Asrama',
          to: '/pendidikan/sd-asrama',
          description: 'Jenjang sekolah dasar dengan pembinaan berasrama',
          enabled: true,
        },
        {
          label: 'SD Nonasrama',
          to: '/pendidikan/sd-non-asrama',
          description: 'Jenjang sekolah dasar bagi santri pulang-pergi',
          enabled: true,
        },
        {
          label: 'SMP',
          to: '/pendidikan/smp',
          description: 'Jenjang menengah pertama terpadu berbasis Al-Qur’an',
          enabled: true,
        },
        {
          label: 'SMA Asrama',
          to: '/pendidikan/sma-asrama',
          description: 'Jenjang menengah atas berasrama & kesiapan mengabdi',
          enabled: true,
        },
      ],
    },
    {
      id: 'program',
      label: 'Program',
      to: '/program',
      enabled: true,
      children: [
        {
          label: 'Tahsin Al-Qur’an',
          to: '/program/tahsin-al-quran',
          description: 'Pembinaan kualitas bacaan Al-Qur’an secara bertahap',
          enabled: true,
        },
        {
          label: 'Tahfizhul Qur’an',
          to: '/program/tahfizhul-quran',
          description: 'Hafalan Al-Qur’an berorientasi kualitas dan kemutqinan',
          enabled: true,
        },
        {
          label: 'Bahasa Arab',
          to: '/program/bahasa-arab',
          description: 'Pembiasaan aktif bahasa Arab harian dan keilmuan',
          enabled: true,
        },
        {
          label: 'Adab dan Akhlak',
          to: '/program/adab-dan-akhlak',
          description: 'Pembentukan karakter melalui keteladanan sehari-hari',
          enabled: true,
        },
        {
          label: 'Kitab Kuning',
          to: '/program/kitab-kuning',
          description: 'Pembelajaran dasar fikih, akidah, tajwid, dan hadis',
          enabled: true,
        },
        {
          label: 'Kemandirian & Life Skills',
          to: '/program/kemandirian-life-skills',
          description: 'Pembinaan keterampilan hidup dan kesiapan mengabdi',
          enabled: true,
        },
        {
          label: 'Robotik dan STEAM',
          to: '/program/robotik-steam',
          description: 'Pengenalan teknologi, logika, kreativitas, dan inovasi',
          enabled: true,
        },
        {
          label: 'Pengembangan Diri Santri',
          to: '/program/pengembangan-diri',
          description: 'Arah pembinaan bakat, minat, kepemimpinan, & percaya diri',
          enabled: true,
        },
        {
          label: 'Rihlah Santri',
          to: '/program/rihlah-santri',
          description: 'Outdoor learning setiap 1–2 bulan sekali untuk penyegaran & ukhuwah',
          enabled: true,
        },
      ],
    },
    {
      id: 'ppdb',
      label: 'PPDB',
      to: '/ppdb',
      enabled: true,
      children: [
        {
          label: 'Informasi Pendaftaran',
          to: '/ppdb',
          description: 'Alur penerimaan santri baru TP 2027/2028',
          enabled: true,
        },
        {
          label: 'Biaya Pendidikan',
          to: '/ppdb#biaya',
          description: 'Rincian transparan biaya awal dan bulanan',
          enabled: true,
        },
        {
          label: 'Persyaratan',
          to: '/ppdb#persyaratan',
          description: 'Checklist interaktif dokumen pendaftaran',
          enabled: true,
        },
        {
          label: 'Brosur Digital',
          to: '/brosur',
          description: 'Lihat dan pelajari brosur resmi TP 2027/2028',
          enabled: true,
        },
        {
          label: 'Kehidupan Santri',
          to: '/kehidupan-santri',
          description: 'Pendidikan di luar kelas dan perlengkapan santri',
          enabled: true,
        },
      ],
    },
    {
      id: 'hubungi',
      label: 'Hubungi Kami',
      to: '/hubungi-kami',
      enabled: true,
    },
  ] as NavItem[],
} as const;
