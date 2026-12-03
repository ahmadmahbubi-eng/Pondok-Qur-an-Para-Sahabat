export interface FeeSchemeConfig {
  id: string;
  academicYear: string;
  sourceLabel: string;
  unitScopeConfirmed: boolean;
  unitScopeNotice: string;
  registrationFee: number;
  initialFee: number;
  earlyDiscountAmount: number;
  earlyDiscountCondition: string;
  initialFeeAfterDiscount: number;
  finalSettlementDeadline: string;
  countdownEnabled: boolean; // Must remain false until exact date & hour are officially confirmed
  monthlySpp: number;
  monthlyMeals: number;
  monthlyLaundryLabel: string;
  monthlyTotalWithoutLaundry: number;
  additionalBenefit: string;
  published: boolean;
}

export interface AdmissionRequirement {
  id: string;
  label: string;
  detail: string;
  category: 'utama' | 'kondisional';
  note?: string;
}

export const officialBrochureFees: FeeSchemeConfig = {
  id: 'brochure-2027-2028',
  academicYear: '2027/2028',
  sourceLabel: 'Berdasarkan Brosur Resmi TP 2027/2028',
  unitScopeConfirmed: false,
  unitScopeNotice:
    'Skema biaya di bawah ini bersumber dari brosur resmi PQPS Tahun Pelajaran 2027/2028 dan memerlukan konfirmasi cakupan jenjang/unit (khususnya antara program asrama dan nonasrama) kepada admin pendaftaran sebelum melakukan pembayaran.',
  registrationFee: 0,
  initialFee: 6500000,
  earlyDiscountAmount: 500000,
  earlyDiscountCondition: 'Potongan pelunasan sebelum bulan Februari',
  initialFeeAfterDiscount: 6000000,
  finalSettlementDeadline: 'Bulan Juni',
  countdownEnabled: false,
  monthlySpp: 345000,
  monthlyMeals: 650000,
  monthlyLaundryLabel: 'Opsional',
  monthlyTotalWithoutLaundry: 995000,
  additionalBenefit: 'Gratis air minum sampai tamat.',
  published: true,
};

export const admissionRequirements: AdmissionRequirement[] = [
  {
    id: 'formulir',
    label: 'Mengisi formulir pendaftaran',
    detail: 'Formulir resmi pendaftaran santri baru PQPS Tahun Pelajaran 2027/2028.',
    category: 'utama',
  },
  {
    id: 'kk',
    label: 'Fotokopi Kartu Keluarga (2 rangkap)',
    detail: 'Disiapkan dalam bentuk salinan cetak untuk diserahkan saat verifikasi resmi.',
    category: 'utama',
  },
  {
    id: 'ktp',
    label: 'Fotokopi KTP Orang Tua (2 rangkap)',
    detail: 'Salinan KTP ayah dan ibu atau wali resmi calon santri.',
    category: 'utama',
  },
  {
    id: 'akta',
    label: 'Fotokopi Akta Kelahiran (2 rangkap)',
    detail: 'Salinan akta kelahiran calon santri.',
    category: 'utama',
  },
  {
    id: 'ijazah',
    label: 'Fotokopi Ijazah Terakhir (2 rangkap)',
    detail: 'Menyesuaikan jenjang pendidikan yang dituju (apabila telah lulus jenjang sebelumnya).',
    category: 'utama',
  },
  {
    id: 'pasfoto',
    label: 'Pasfoto ukuran 3 × 4',
    detail: 'Pasfoto terbaru calon santri yang rapi dan sopan.',
    category: 'utama',
  },
  {
    id: 'surat-pindah',
    label: 'Surat pindah (khusus bagi santri pindahan)',
    detail: 'Hanya diperlukan apabila calon santri merupakan pindahan dari sekolah/pondok sebelumnya.',
    category: 'kondisional',
    note: 'Kondisional — khusus pindahan',
  },
  {
    id: 'kartu-bantuan',
    label: 'Fotokopi kartu KIP / KIS / PKH / PIP',
    detail: 'Disiapkan bagi calon santri yang memiliki kartu tersebut; konfirmasikan ketentuannya kepada admin.',
    category: 'kondisional',
    note: 'Bagi yang memiliki / konfirmasi admin',
  },
];

/**
 * Formats integer rupiah amounts strictly according to Indonesian currency format:
 * e.g., 6500000 -> "Rp6.500.000", 0 -> "Rp0"
 */
export function formatRupiah(amount: number): string {
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `Rp${formatted}`;
}
