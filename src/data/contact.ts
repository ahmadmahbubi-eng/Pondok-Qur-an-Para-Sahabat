export interface WhatsAppAdminContact {
  id: string;
  label: string;
  displayPhone: string;
  internationalNumber: string;
  baseUrl: string;
}

export const DEFAULT_WHATSAPP_MESSAGE =
  'Assalamu’alaikum, saya ingin mendapatkan informasi penerimaan santri baru Pondok Qur’an Para Sahabat Tahun Pelajaran 2027/2028.';

export const contactInfo = {
  institutionName: 'Pondok Qur’an Para Sahabat',
  addressLines: [
    'RT 001 Desa Pelayangan,',
    'Kecamatan Muara Tembesi,',
    'Kabupaten Batang Hari,',
    'Provinsi Jambi, Indonesia.',
  ],
  fullAddress:
    'RT 001 Desa Pelayangan, Kecamatan Muara Tembesi, Kabupaten Batang Hari, Provinsi Jambi, Indonesia.',
  /**
   * Configurable Google Maps embed URL slot.
   * Keep empty until exact verified embed URL from official PQPS Maps/QR is supplied.
   * Never fabricate latitude/longitude coordinates.
   */
  googleMapsEmbedUrl: '' as string,
  googleMapsSearchUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    'Pondok Quran Para Sahabat Desa Pelayangan Muara Tembesi Batang Hari Jambi'
  )}`,
  whatsappAdmins: [
    {
      id: 'wa-1',
      label: 'WhatsApp Pendaftaran 1',
      displayPhone: '0853-6407-1134',
      internationalNumber: '6285364071134',
      baseUrl: 'https://wa.me/6285364071134',
    },
    {
      id: 'wa-2',
      label: 'WhatsApp Pendaftaran 2',
      displayPhone: '0822-9916-5290',
      internationalNumber: '6282299165290',
      baseUrl: 'https://wa.me/6282299165290',
    },
  ] as WhatsAppAdminContact[],
  socialMedia: {
    facebook: {
      name: 'Facebook',
      handle: 'Pondok Qur’an Para Sahabat',
      url: 'https://www.facebook.com/pondokquranparasahabat/',
    },
    instagram: {
      name: 'Instagram',
      handle: '@pondokquranparasahabat',
      url: 'https://www.instagram.com/pondokquranparasahabat/',
    },
    youtube: {
      name: 'YouTube',
      handle: 'parasahabat tv',
      url: 'https://www.youtube.com/results?search_query=parasahabat+tv+pondok+quran+para+sahabat',
    },
  },
};

export function buildWhatsAppLink(
  adminIndex: 0 | 1 = 0,
  customMessage: string = DEFAULT_WHATSAPP_MESSAGE
): string {
  const admin = contactInfo.whatsappAdmins[adminIndex] ?? contactInfo.whatsappAdmins[0];
  return `${admin.baseUrl}?text=${encodeURIComponent(customMessage)}`;
}
