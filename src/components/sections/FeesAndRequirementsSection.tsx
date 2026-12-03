import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, MessageCircle, Printer, RotateCcw } from 'lucide-react';
import { admissionRequirements, formatRupiah } from '../../data/fees';
import { buildWhatsAppLink } from '../../data/contact';
import { useCms } from '../../context/CmsContext';

interface FeesAndRequirementsSectionProps {
  compactCta?: boolean;
}

export function FeesAndRequirementsSection({
  compactCta = false,
}: FeesAndRequirementsSectionProps) {
  const { cms } = useCms();
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const initialFeeAfterDiscount = Math.max(
    0,
    cms.admission.initialFeeNormal - cms.admission.earlyBirdDiscount
  );

  const toggleRequirement = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetChecklist = () => setCheckedIds([]);
  const handlePrint = () => window.print();

  const completedCount = checkedIds.length;
  const totalCount = admissionRequirements.length;
  const progressRatio = totalCount > 0 ? completedCount / totalCount : 0;

  return (
    <>
      {/* TRANSPARANSI BIAYA PENDIDIKAN — Deep Emerald with High-Contrast Pricing Cards */}
      <section
        id="biaya"
        className="relative bg-[#08452E] text-[#F2F7F3] py-16 sm:py-20 lg:py-24 border-t border-[#126448] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,181,185,0.14),transparent_55%),linear-gradient(180deg,#08452E_0%,#052E20_100%)] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44 bg-pqps-arches opacity-90 pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#F2F7F3]/14 items-end">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                Transparansi Biaya · Brosur Resmi TP {cms.admission.academicYear}
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#FFFFFF] leading-[1.12]">
                Informasi Biaya Pendidikan yang Jelas dan Transparan.
              </h2>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F2F7F3]/65">
                Biaya Pendaftaran
              </p>
              <p className="text-4xl font-extrabold text-[#C5F65C] tabular-nums mt-1">
                {formatRupiah(cms.admission.registrationFee)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 pt-10">
            {/* Left Pricing Card: Biaya Awal (Dark Forest High-Impact Card) */}
            <div className="lg:col-span-7 bg-[#071F17]/90 text-[#F2F7F3] p-8 sm:p-9 border border-[#126448] flex flex-col justify-between space-y-7">
              <div className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#F2F7F3]/12">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                      Biaya Awal Santri Baru
                    </p>
                    <p className="mt-2 text-4xl sm:text-5xl font-extrabold text-[#FFFFFF] tabular-nums tracking-tight">
                      {formatRupiah(cms.admission.initialFeeNormal)}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#F2F7F3]/65">Biaya Pendaftaran</p>
                    <p className="text-2xl font-extrabold text-[#C5F65C] tabular-nums">
                      {formatRupiah(cms.admission.registrationFee)}
                    </p>
                  </div>
                </div>

                {/* Early Settlement Discount Block */}
                <div className="bg-[#08452E] border border-[#C5F65C]/40 p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#FFFFFF]">
                      {cms.admission.earlyBirdRule}
                    </p>
                    <p className="text-sm font-extrabold text-[#FFB547] tabular-nums">
                      − {formatRupiah(cms.admission.earlyBirdDiscount)}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#F2F7F3]/14 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#F2F7F3]/75">
                      Biaya Awal Setelah Potongan
                    </span>
                    <span className="text-3xl sm:text-4xl font-extrabold text-[#C5F65C] tabular-nums">
                      {formatRupiah(initialFeeAfterDiscount)}
                    </span>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-sm">
                  <div className="border-t border-[#F2F7F3]/12 pt-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#00B5B9]">
                      Batas Akhir Pelunasan
                    </dt>
                    <dd className="mt-1 font-bold text-[#FFFFFF]">
                      {cms.admission.paymentDeadline}
                    </dd>
                  </div>
                  <div className="border-t border-[#F2F7F3]/12 pt-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#00B5B9]">
                      Keunggulan Tambahan
                    </dt>
                    <dd className="mt-1 font-bold text-[#C5F65C]">
                      {cms.admission.drinkingWaterBenefit}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="pt-4 border-t border-[#F2F7F3]/12 text-xs text-[#F2F7F3]/68 leading-relaxed">
                Informasi metode administrasi dan pembayaran resmi hanya dikonfirmasikan langsung
                melalui panitia / admin resmi Pondok Qur’an Para Sahabat.
              </div>
            </div>

            {/* Right Pricing Card: Biaya Bulanan (Crisp White High-Readability Card) */}
            <div className="lg:col-span-5 bg-[#FFFFFF] text-[#171717] border border-[#FFFFFF] p-8 sm:p-9 flex flex-col justify-between space-y-7">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                    Rincian Biaya Bulanan
                  </p>
                  <p className="mt-2 text-4xl font-extrabold text-[#052E20] tabular-nums tracking-tight">
                    {formatRupiah(cms.admission.monthlyTotal)}
                    <span className="text-sm font-medium text-[#171717]/60"> / bulan</span>
                  </p>
                </div>

                <dl className="divide-y divide-[#052E20]/10 border-y border-[#052E20]/12 text-sm">
                  <div className="py-4 flex items-center justify-between gap-4">
                    <dt className="text-[#171717]/75 font-medium">SPP Bulanan</dt>
                    <dd className="font-bold text-[#052E20] tabular-nums">
                      {formatRupiah(cms.admission.monthlySpp)}
                    </dd>
                  </div>
                  <div className="py-4 flex items-center justify-between gap-4">
                    <dt className="text-[#171717]/75 font-medium">Biaya Makan</dt>
                    <dd className="font-bold text-[#052E20] tabular-nums">
                      {formatRupiah(cms.admission.monthlyMeal)}
                    </dd>
                  </div>
                  <div className="py-4 flex items-center justify-between gap-4">
                    <dt className="text-[#171717]/75 font-medium">Laundry</dt>
                    <dd className="font-semibold text-[#126448]">
                      {cms.admission.laundryLabel}
                    </dd>
                  </div>
                  <div className="py-4 flex items-center justify-between gap-4">
                    <dt className="font-bold text-[#052E20]">Total Biaya Bulanan</dt>
                    <dd className="text-2xl font-extrabold text-[#08452E] tabular-nums">
                      {formatRupiah(cms.admission.monthlyTotal)}
                    </dd>
                  </div>
                </dl>

                <p className="text-sm text-[#08452E] font-bold">
                  {cms.admission.drinkingWaterBenefit}
                </p>
              </div>

              {!compactCta && (
                <div className="space-y-3 pt-1">
                  <Link
                    to="/ppdb"
                    className="w-full inline-flex items-center justify-center px-6 py-3.5 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors"
                  >
                    Lanjut ke Halaman PPDB
                  </Link>
                  <a
                    href={buildWhatsAppLink(
                      0,
                      `Assalamu’alaikum, saya ingin mengonfirmasi rincian biaya pendidikan Pondok Qur’an Para Sahabat Tahun Pelajaran ${cms.admission.academicYear} sesuai jenjang pendidikan yang dituju.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 border border-[#052E20]/25 hover:border-[#052E20] text-[#052E20] text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#009640]" aria-hidden="true" />
                    <span>Konfirmasi Cakupan Biaya per Unit</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Mandatory Unit Scope Transparency Notice */}
          <div className="mt-7 p-5 sm:p-6 bg-[#071F17]/75 border border-[#F2F7F3]/14 text-xs sm:text-sm text-[#F2F7F3]/80 leading-relaxed">
            <span className="font-bold text-[#C5F65C]">Catatan Cakupan Unit: </span>
            {cms.admission.unitScopeNote}
          </div>
        </div>
      </section>

      {/* INTERACTIVE ADMISSION REQUIREMENTS CHECKLIST — Soft White Canvas */}
      <section
        id="persyaratan"
        className="bg-[#F2F7F3] py-16 sm:py-20 lg:py-24 border-t border-[#052E20]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Intro & Live Progress Summary */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                  Persyaratan Pendaftaran
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20] leading-[1.12]">
                  Persiapkan Langkah Pertama Putra-Putri Anda.
                </h2>
                <p className="text-sm sm:text-[15px] text-[#171717]/75 leading-relaxed">
                  Tandai setiap dokumen yang telah Bapak/Ibu siapkan sebagai panduan mandiri sebelum
                  melakukan verifikasi pendaftaran ke panitia PQPS.
                </p>
              </div>

              {/* Progress Box */}
              <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#171717]/60">
                    Kesiapan Dokumen
                  </span>
                  <span className="text-2xl font-extrabold text-[#052E20] tabular-nums">
                    {completedCount} / {totalCount}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-valuenow={completedCount}
                  aria-valuemin={0}
                  aria-valuemax={totalCount}
                  aria-label="Progres kesiapan dokumen pendaftaran"
                  className="h-2 w-full bg-[#052E20]/10 overflow-hidden"
                >
                  <div
                    className="h-full bg-[#00B5B9] transition-transform duration-300 origin-left"
                    style={{ transform: `scaleX(${progressRatio})` }}
                  />
                </div>

                <p className="text-xs text-[#171717]/68">
                  {completedCount === totalCount
                    ? 'Seluruh daftar persyaratan telah ditandai siap.'
                    : `${completedCount} dari ${totalCount} persyaratan telah disiapkan.`}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3 no-print">
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#052E20] hover:bg-[#08452E] text-[#F2F7F3] text-xs font-bold transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#C5F65C]" aria-hidden="true" />
                    <span>Cetak Persyaratan</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetChecklist}
                    disabled={completedCount === 0}
                    className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#052E20]/25 text-[#052E20] hover:bg-[#F2F7F3] disabled:opacity-40 text-xs font-semibold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Checklist</span>
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#171717]/60 leading-relaxed">
                Demi keamanan privasi keluarga, berkas fisik/salinan dokumen sensitif diserahkan
                langsung saat verifikasi resmi dengan panitia PQPS — tidak melalui unggahan formulir
                publik.
              </p>
            </div>

            {/* Right Interactive Checklist */}
            <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#052E20]/12 divide-y divide-[#052E20]/10">
              {admissionRequirements.map((req, index) => {
                const isChecked = checkedIds.includes(req.id);
                return (
                  <label
                    key={req.id}
                    className={`flex items-start gap-4 p-5 sm:p-6 cursor-pointer transition-colors ${
                      isChecked ? 'bg-[#F2F7F3]' : 'hover:bg-[#F2F7F3]/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleRequirement(req.id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-5 h-5 border flex items-center justify-center shrink-0 transition-colors ${
                        isChecked
                          ? 'bg-[#08452E] border-[#08452E] text-[#C5F65C]'
                          : 'bg-[#FFFFFF] border-[#052E20]/35 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className={`text-sm sm:text-base font-bold transition-colors ${
                            isChecked ? 'text-[#052E20]/55 line-through' : 'text-[#052E20]'
                          }`}
                        >
                          {index + 1}. {req.label}
                        </span>
                        {req.note && (
                          <span className="text-xs text-[#126448] font-semibold">{req.note}</span>
                        )}
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-[#171717]/68 leading-relaxed">
                        {req.detail}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Official Brochure Preview Strip */}
          {!compactCta && (
            <div className="mt-14 bg-[#FFFFFF] border border-[#052E20]/12 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center no-print">
              <div className="lg:col-span-5 grid grid-cols-3 gap-3">
                {[
                  { src: '/assets/aistudio/1_386ea2e4.png', alt: 'Brosur Resmi PQPS Halaman 1' },
                  { src: '/assets/aistudio/2_1b9cc940.png', alt: 'Brosur Resmi PQPS Halaman 2' },
                  { src: '/assets/aistudio/5_eba12ac2.png', alt: 'Brosur Resmi PQPS Halaman 5' },
                ].map((thumb) => (
                  <Link
                    key={thumb.src}
                    to="/brosur"
                    className="block border border-[#052E20]/15 overflow-hidden hover:opacity-90 transition-opacity bg-[#052E20]"
                  >
                    <img
                      src={thumb.src}
                      alt={thumb.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full aspect-[4/5] object-cover"
                    />
                  </Link>
                ))}
              </div>

              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                  Dokumentasi Resmi · 7 Lembar Brosur TP 2027/2028
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#052E20] leading-tight">
                  Pelajari & Unduh Brosur Resmi Pondok Qur’an Para Sahabat.
                </h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">
                  Tersedia seluruh tujuh lembar brosur asli Tahun Pelajaran 2027/2028 dalam
                  tampilan digital interaktif lengkap dengan fitur zoom, layar penuh, dan unduhan
                  untuk dibagikan kepada keluarga.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <Link
                    to="/brosur"
                    className="inline-flex items-center justify-center px-6 py-3 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors"
                  >
                    Buka Brosur Digital (7 Halaman)
                  </Link>
                  <Link
                    to="/ppdb"
                    className="text-sm font-bold text-[#08452E] hover:text-[#00B5B9] underline underline-offset-4 decoration-[#126448]/60"
                  >
                    Mulai Alur Pendaftaran PPDB
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
