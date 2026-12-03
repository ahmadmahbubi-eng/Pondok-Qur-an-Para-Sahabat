import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  MessageCircle,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { FeesAndRequirementsSection } from '../components/sections/FeesAndRequirementsSection';
import { educationUnits } from '../data/educationUnits';
import { buildWhatsAppLink, contactInfo } from '../data/contact';
import { siteConfig } from '../config/siteConfig';

interface PpdbFormState {
  unitSlug: string;
  studentName: string;
  gender: 'Putra' | 'Putri' | '';
  birthYear: string;
  transferStatus: 'Santri Baru' | 'Pindahan';
  parentName: string;
  parentRelation: 'Ayah' | 'Ibu' | 'Wali';
  parentPhone: string;
  cityDomicile: string;
  previousSchool: string;
  lastGrade: string;
  quranNote: string;
  consentAgreed: boolean;
}

const STEPS = [
  { number: 1, title: 'Pilih Unit' },
  { number: 2, title: 'Calon Santri' },
  { number: 3, title: 'Orang Tua / Wali' },
  { number: 4, title: 'Pendidikan Asal' },
  { number: 5, title: 'Review' },
  { number: 6, title: 'Konfirmasi' },
];

export function PpdbPage() {
  usePageSeo({
    title: 'PPDB 2027/2028 — Penerimaan Santri Baru PQPS',
    description:
      'Penerimaan Santri Baru Pondok Qur’an Para Sahabat (PQPS) Tahun Pelajaran 2027/2028. Biaya pendaftaran Rp0, rincian biaya transparan, checklist persyaratan, dan alur pendaftaran.',
  });

  const [searchParams] = useSearchParams();
  const initialUnit = searchParams.get('unit') || '';
  const validInitialUnit = educationUnits.some((u) => u.slug === initialUnit) ? initialUnit : '';

  const [step, setStep] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [form, setForm] = useState<PpdbFormState>({
    unitSlug: validInitialUnit,
    studentName: '',
    gender: '',
    birthYear: '',
    transferStatus: 'Santri Baru',
    parentName: '',
    parentRelation: 'Ayah',
    parentPhone: '',
    cityDomicile: '',
    previousSchool: '',
    lastGrade: '',
    quranNote: '',
    consentAgreed: false,
  });

  const selectedUnit = educationUnits.find((u) => u.slug === form.unitSlug);

  const updateField = <K extends keyof PpdbFormState>(key: K, value: PpdbFormState[K]) => {
    setErrorMsg('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validateCurrentStep = (): boolean => {
    if (step === 1 && !form.unitSlug) {
      setErrorMsg('Silakan pilih salah satu unit pendidikan terlebih dahulu.');
      return false;
    }
    if (step === 2) {
      if (!form.studentName.trim()) {
        setErrorMsg('Mohon isi nama calon santri.');
        return false;
      }
      if (!form.gender) {
        setErrorMsg('Mohon pilih jenis kelamin calon santri.');
        return false;
      }
    }
    if (step === 3) {
      if (!form.parentName.trim()) {
        setErrorMsg('Mohon isi nama orang tua atau wali.');
        return false;
      }
      if (!form.parentPhone.trim()) {
        setErrorMsg('Mohon isi nomor WhatsApp aktif orang tua atau wali.');
        return false;
      }
    }
    if (step === 4 && !form.previousSchool.trim()) {
      setErrorMsg('Mohon isi asal sekolah atau keterangan pendidikan sebelumnya.');
      return false;
    }
    if (step === 5 && !form.consentAgreed) {
      setErrorMsg(
        'Mohon centang persetujuan orang tua/wali untuk meneruskan ringkasan pendaftaran melalui WhatsApp resmi PQPS.'
      );
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(6, s + 1));
  };

  const handleBack = () => {
    setErrorMsg('');
    setStep((s) => Math.max(1, s - 1));
  };

  const buildSummaryWhatsAppMessage = () => {
    return [
      `Assalamu’alaikum, saya ingin mendaftarkan calon santri baru Pondok Qur’an Para Sahabat Tahun Pelajaran ${siteConfig.academicYear}.`,
      '',
      `Unit Pilihan: ${selectedUnit?.name ?? '-'}`,
      `Nama Calon Santri: ${form.studentName || '-'}`,
      `Jenis Kelamin: ${form.gender || '-'}`,
      `Tahun Lahir: ${form.birthYear || '-'}`,
      `Status: ${form.transferStatus}`,
      `Orang Tua / Wali: ${form.parentName || '-'} (${form.parentRelation})`,
      `No. WhatsApp: ${form.parentPhone || '-'}`,
      `Domisili: ${form.cityDomicile || '-'}`,
      `Asal Sekolah: ${form.previousSchool || '-'}`,
      form.lastGrade ? `Kelas Terakhir: ${form.lastGrade}` : null,
      form.quranNote ? `Catatan Kemampuan Al-Qur’an: ${form.quranNote}` : null,
      '',
      'Mohon informasi langkah verifikasi pendaftaran resmi selanjutnya. Terima kasih.',
    ]
      .filter((line): line is string => line !== null)
      .join('\n');
  };

  const resetForm = () => {
    setForm({
      unitSlug: '',
      studentName: '',
      gender: '',
      birthYear: '',
      transferStatus: 'Santri Baru',
      parentName: '',
      parentRelation: 'Ayah',
      parentPhone: '',
      cityDomicile: '',
      previousSchool: '',
      lastGrade: '',
      quranNote: '',
      consentAgreed: false,
    });
    setErrorMsg('');
    setStep(1);
  };

  return (
    <>
      <PageBanner
        eyebrow={`Penerimaan Santri Baru · Tahun Pelajaran ${siteConfig.academicYear}`}
        title="Awali Perjalanan Qur’ani Putra-Putri Anda Bersama Kami."
        subtitle="Susun ringkasan pendaftaran secara bertahap dan lanjutkan proses verifikasi resmi bersama panitia PPDB Pondok Qur’an Para Sahabat."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: `PPDB ${siteConfig.academicYear}` },
        ]}
      />

      {/* SMART PPDB 6-STEP FLOW with Signature Repeated Arches */}
      <section className="relative bg-[#F2F7F3] py-16 sm:py-22 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44 bg-pqps-arches-light opacity-95 pointer-events-none"
        />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Transparent Demo Mode & Privacy Notice */}
          <div className="bg-[#FFFFFF] border border-[#052E20]/14 p-5 sm:p-6 flex items-start gap-4">
            <Info className="w-5 h-5 text-[#00B5B9] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-xs sm:text-sm text-[#171717]/78 leading-relaxed space-y-1">
              <p className="font-bold text-[#052E20]">
                Mode Formulir Pratinjau (Demo UI) — Verifikasi Resmi melalui WhatsApp Admin PQPS
              </p>
              <p>
                Sistem backend basis data PPDB daring belum dihubungkan pada versi pertama ini.
                Data yang Bapak/Ibu isikan hanya berada sementara di halaman ini, tidak disimpan di{' '}
                <code className="text-xs">localStorage</code>, dan tidak meminta unggahan dokumen
                sensitif (KK/KTP/Akta). Pada langkah akhir, ringkasan diteruskan langsung ke
                WhatsApp resmi pendaftaran PQPS.
              </p>
            </div>
          </div>

          {/* Stepper Indicator */}
          <nav aria-label="Tahapan Pendaftaran" className="overflow-x-auto pb-2 no-print">
            <ol className="grid grid-cols-6 min-w-[600px] gap-2">
              {STEPS.map((item) => {
                const isCurrent = item.number === step;
                const isDone = item.number < step;
                return (
                  <li
                    key={item.number}
                    className={`border-t-2 pt-3 transition-colors ${
                      isCurrent
                        ? 'border-[#00B5B9]'
                        : isDone
                        ? 'border-[#08452E]'
                        : 'border-[#052E20]/15'
                    }`}
                  >
                    <p
                      className={`text-[11px] uppercase tracking-[0.12em] tabular-nums ${
                        isCurrent
                          ? 'text-[#00B5B9] font-bold'
                          : isDone
                          ? 'text-[#08452E] font-bold'
                          : 'text-[#171717]/45'
                      }`}
                    >
                      Step 0{item.number}
                    </p>
                    <p
                      className={`text-xs sm:text-sm font-bold mt-0.5 ${
                        isCurrent || isDone ? 'text-[#052E20]' : 'text-[#171717]/50'
                      }`}
                    >
                      {item.title}
                    </p>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Form Container */}
          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 sm:p-10 space-y-8">
            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#00B5B9] font-bold">
                    Step 1 · Pilih Unit Pendidikan
                  </p>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#052E20]">
                    Pilih Jenjang yang Dituju
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {educationUnits
                    .filter((u) => u.published)
                    .map((unit) => {
                      const active = form.unitSlug === unit.slug;
                      return (
                        <button
                          key={unit.id}
                          type="button"
                          onClick={() => updateField('unitSlug', unit.slug)}
                          className={`text-left p-6 border transition-colors ${
                            active
                              ? 'border-[#08452E] bg-[#F2F7F3] ring-1 ring-[#08452E]'
                              : 'border-[#052E20]/15 hover:border-[#126448] bg-[#FFFFFF]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs uppercase tracking-[0.12em] text-[#126448] font-bold">
                              Jenjang {unit.level} · {unit.mode}
                            </span>
                            {active && <Check className="w-4 h-4 text-[#009640]" />}
                          </div>
                          <p className="mt-2 text-2xl font-extrabold text-[#052E20]">{unit.name}</p>
                          <p className="mt-1.5 text-xs text-[#171717]/70 leading-relaxed">
                            {unit.summary}
                          </p>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#00B5B9] font-bold">
                    Step 2 · Data Calon Santri
                  </p>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#052E20]">
                    Informasi Dasar Calon Santri
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="studentName"
                      className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2"
                    >
                      Nama Lengkap Calon Santri *
                    </label>
                    <input
                      id="studentName"
                      type="text"
                      value={form.studentName}
                      onChange={(e) => updateField('studentName', e.target.value)}
                      placeholder="Contoh: Muhammad Rayyan"
                      className="w-full h-12 px-4 bg-[#F2F7F3] border border-[#052E20]/20 focus:border-[#08452E] text-sm text-[#171717]"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2">
                      Jenis Kelamin *
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      {(['Putra', 'Putri'] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => updateField('gender', g)}
                          className={`h-12 text-sm font-bold border transition-colors ${
                            form.gender === g
                              ? 'bg-[#052E20] text-[#C5F65C] border-[#052E20]'
                              : 'bg-[#F2F7F3] text-[#052E20] border-[#052E20]/20 hover:border-[#08452E]'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="birthYear"
                      className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2"
                    >
                      Tahun Lahir (Opsional)
                    </label>
                    <input
                      id="birthYear"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={form.birthYear}
                      onChange={(e) =>
                        updateField('birthYear', e.target.value.replace(/[^0-9]/g, ''))
                      }
                      placeholder="Contoh: 2015"
                      className="w-full h-12 px-4 bg-[#F2F7F3] border border-[#052E20]/20 focus:border-[#08452E] text-sm text-[#171717] tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2">
                      Status Pendaftaran
                    </span>
                    <div className="grid grid-cols-2 gap-3 max-w-md">
                      {(['Santri Baru', 'Pindahan'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateField('transferStatus', st)}
                          className={`h-11 text-sm font-bold border transition-colors ${
                            form.transferStatus === st
                              ? 'bg-[#052E20] text-[#C5F65C] border-[#052E20]'
                              : 'bg-[#F2F7F3] text-[#052E20] border-[#052E20]/20 hover:border-[#08452E]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#00B5B9] font-bold">
                    Step 3 · Data Orang Tua atau Wali
                  </p>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#052E20]">
                    Kontak Orang Tua / Wali Santri
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="parentName"
                      className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2"
                    >
                      Nama Orang Tua / Wali *
                    </label>
                    <input
                      id="parentName"
                      type="text"
                      value={form.parentName}
                      onChange={(e) => updateField('parentName', e.target.value)}
                      placeholder="Nama lengkap orang tua atau wali"
                      className="w-full h-12 px-4 bg-[#F2F7F3] border border-[#052E20]/20 focus:border-[#08452E] text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="parentRelation"
                      className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2"
                    >
                      Hubungan dengan Calon Santri
                    </label>
                    <select
                      id="parentRelation"
                      value={form.parentRelation}
                      onChange={(e) =>
                        updateField(
                          'parentRelation',
                          e.target.value as PpdbFormState['parentRelation']
                        )
                      }
                      className="w-full h-12 px-4 bg-[#F2F7F3] border border-[#052E20]/20 focus:border-[#08452E] text-sm"
                    >
                      <option value="Ayah">Ayah</option>
                      <option value="Ibu">Ibu</option>
                      <option value="Wali">Wali</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="parentPhone"
                      className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2"
                    >
                      Nomor WhatsApp Aktif *
                    </label>
                    <input
                      id="parentPhone"
                      type="tel"
                      value={form.parentPhone}
                      onChange={(e) => updateField('parentPhone', e.target.value)}
                      placeholder="Contoh: 0812-xxxx-xxxx"
                      className="w-full h-12 px-4 bg-[#F2F7F3] border border-[#052E20]/20 focus:border-[#08452E] text-sm tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cityDomicile"
                      className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2"
                    >
                      Kecamatan / Kabupaten Domisili
                    </label>
                    <input
                      id="cityDomicile"
                      type="text"
                      value={form.cityDomicile}
                      onChange={(e) => updateField('cityDomicile', e.target.value)}
                      placeholder="Contoh: Muara Tembesi, Batang Hari"
                      className="w-full h-12 px-4 bg-[#F2F7F3] border border-[#052E20]/20 focus:border-[#08452E] text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#00B5B9] font-bold">
                    Step 4 · Pendidikan Sebelumnya
                  </p>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#052E20]">
                    Riwayat Pendidikan Calon Santri
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="previousSchool"
                      className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2"
                    >
                      Asal Sekolah / TK / Madrasah *
                    </label>
                    <input
                      id="previousSchool"
                      type="text"
                      value={form.previousSchool}
                      onChange={(e) => updateField('previousSchool', e.target.value)}
                      placeholder="Nama sekolah sebelumnya atau 'Belum sekolah'"
                      className="w-full h-12 px-4 bg-[#F2F7F3] border border-[#052E20]/20 focus:border-[#08452E] text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lastGrade"
                      className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2"
                    >
                      Kelas / Tingkat Terakhir (Opsional)
                    </label>
                    <input
                      id="lastGrade"
                      type="text"
                      value={form.lastGrade}
                      onChange={(e) => updateField('lastGrade', e.target.value)}
                      placeholder="Contoh: Kelas 6 SD / TK B"
                      className="w-full h-12 px-4 bg-[#F2F7F3] border border-[#052E20]/20 focus:border-[#08452E] text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="quranNote"
                      className="block text-xs font-bold uppercase tracking-wider text-[#052E20] mb-2"
                    >
                      Catatan Kemampuan Membaca / Hafalan Al-Qur’an (Opsional)
                    </label>
                    <textarea
                      id="quranNote"
                      rows={3}
                      value={form.quranNote}
                      onChange={(e) => updateField('quranNote', e.target.value)}
                      placeholder="Contoh: Sudah lancar membaca Al-Qur’an / masih tahap dasar iqra"
                      className="w-full p-4 bg-[#F2F7F3] border border-[#052E20]/20 focus:border-[#08452E] text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5 */}
            {step === 5 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#00B5B9] font-bold">
                    Step 5 · Review dan Konfirmasi
                  </p>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#052E20]">
                    Periksa Kembali Ringkasan Pendaftaran
                  </h2>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 bg-[#F2F7F3] border border-[#052E20]/12 p-6 text-sm">
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                      Unit Pendidikan
                    </dt>
                    <dd className="mt-1 font-bold text-[#052E20]">{selectedUnit?.name ?? '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                      Status Pendaftaran
                    </dt>
                    <dd className="mt-1 font-medium text-[#171717]">{form.transferStatus}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                      Nama Calon Santri
                    </dt>
                    <dd className="mt-1 font-bold text-[#052E20]">{form.studentName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                      Jenis Kelamin / Tahun Lahir
                    </dt>
                    <dd className="mt-1 text-[#171717]">
                      {form.gender}
                      {form.birthYear ? ` · ${form.birthYear}` : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                      Orang Tua / Wali
                    </dt>
                    <dd className="mt-1 text-[#171717]">
                      {form.parentName} ({form.parentRelation})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                      Nomor WhatsApp
                    </dt>
                    <dd className="mt-1 text-[#171717] tabular-nums">{form.parentPhone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#171717]/55">Domisili</dt>
                    <dd className="mt-1 text-[#171717]">{form.cityDomicile || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                      Asal Sekolah
                    </dt>
                    <dd className="mt-1 text-[#171717]">
                      {form.previousSchool}
                      {form.lastGrade ? ` (${form.lastGrade})` : ''}
                    </dd>
                  </div>
                </dl>

                <label className="flex items-start gap-3 p-4 border border-[#052E20]/15 cursor-pointer bg-[#FFFFFF]">
                  <input
                    type="checkbox"
                    checked={form.consentAgreed}
                    onChange={(e) => updateField('consentAgreed', e.target.checked)}
                    className="mt-1 accent-[#08452E] w-4 h-4 shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-[#171717]/80 leading-relaxed">
                    Saya sebagai orang tua/wali menyatakan data di atas benar dan menyetujui
                    pengiriman ringkasan ini secara langsung ke WhatsApp resmi Admin Pendaftaran
                    PQPS sesuai{' '}
                    <Link
                      to="/kebijakan-privasi"
                      className="text-[#08452E] font-semibold underline underline-offset-2"
                    >
                      Kebijakan Privasi PQPS
                    </Link>
                    .
                  </span>
                </label>
              </div>
            )}

            {/* STEP 6 */}
            {step === 6 && (
              <div className="space-y-6">
                <div className="flex items-start gap-3 pb-4 border-b border-[#052E20]/12">
                  <ShieldCheck className="w-6 h-6 text-[#08452E] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#00B5B9] font-bold">
                      Step 6 · Siap Dikirim ke Admin Resmi (Mode Demo)
                    </p>
                    <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#052E20]">
                      Lanjutkan Pendaftaran Aktual melalui WhatsApp Resmi PQPS
                    </h2>
                  </div>
                </div>

                <p className="text-sm sm:text-[15px] text-[#171717]/80 leading-relaxed">
                  Ringkasan data calon santri telah tersusun. Karena formulir website ini masih
                  berjalan dalam <strong>mode pratinjau (belum terhubung ke database daring)</strong>
                  , data Bapak/Ibu <strong>belum tercatat di sistem pondok</strong> sampai Bapak/Ibu
                  mengirimkannya langsung kepada Admin Pendaftaran resmi PQPS melalui salah satu
                  tombol WhatsApp berikut.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 no-print">
                  {contactInfo.whatsappAdmins.map((admin, idx) => (
                    <a
                      key={admin.id}
                      href={buildWhatsAppLink(idx === 0 ? 0 : 1, buildSummaryWhatsAppMessage())}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-5 bg-[#052E20] hover:bg-[#08452E] text-[#F2F7F3] transition-colors"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#C5F65C] uppercase tracking-wider">
                          Kirim ke {admin.label}
                        </p>
                        <p className="mt-1 text-base font-bold tabular-nums">
                          {admin.displayPhone}
                        </p>
                      </div>
                      <MessageCircle className="w-5 h-5 text-[#C5F65C] shrink-0" />
                    </a>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-[#052E20]/12 no-print">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#052E20]/25 text-[#052E20] hover:bg-[#F2F7F3] text-xs font-bold"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Cetak Ringkasan</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-semibold text-[#171717]/65 hover:text-[#052E20] underline underline-offset-4"
                  >
                    Isi Ringkasan Baru
                  </button>
                </div>
              </div>
            )}

            {/* Validation Error */}
            {errorMsg && (
              <p
                role="alert"
                className="text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3"
              >
                {errorMsg}
              </p>
            )}

            {/* Step Controls */}
            {step < 6 && (
              <div className="pt-6 border-t border-[#052E20]/12 flex items-center justify-between gap-4 no-print">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={step === 1}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#052E20]/25 text-[#052E20] hover:bg-[#F2F7F3] disabled:opacity-35 text-sm font-semibold transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Sebelumnya</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors"
                >
                  <span>{step === 5 ? 'Lanjut ke Konfirmasi' : 'Langkah Berikutnya'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Embedded Transparent Fees & Interactive Requirements */}
      <FeesAndRequirementsSection compactCta />
    </>
  );
}
