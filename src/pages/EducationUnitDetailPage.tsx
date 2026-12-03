import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, MapPin, MessageCircle } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { formatRupiah, officialBrochureFees } from '../data/fees';
import { buildWhatsAppLink, contactInfo } from '../data/contact';
import { SixYearJourneySection } from '../components/sections/SixYearJourneySection';
import { useCms } from '../context/CmsContext';

export function EducationUnitDetailPage() {
  const { slug = '' } = useParams();
  const { cms } = useCms();
  const unit = cms.educationUnits.find((u) => u.slug === slug);

  usePageSeo({
    title: unit ? `${unit.name} — Unit Pendidikan PQPS` : 'Unit Pendidikan Tidak Ditemukan',
    description:
      unit?.summary ??
      'Informasi jenjang pendidikan Pondok Qur’an Para Sahabat (PQPS) Muara Tembesi, Batang Hari, Jambi.',
  });

  if (!unit) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
          Unit Pendidikan
        </p>
        <h1 className="text-4xl font-extrabold text-[#052E20]">Unit Pendidikan Tidak Ditemukan</h1>
        <p className="text-sm text-[#171717]/75">
          Halaman unit pendidikan yang Anda tuju tidak tersedia. Silakan pilih salah satu jenjang
          resmi PQPS berikut.
        </p>
        <div className="pt-4">
          <Link
            to="/pendidikan"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#C5F65C] text-[#052E20] text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Unit Pendidikan</span>
          </Link>
        </div>
      </section>
    );
  }

  const assignedAdmin = contactInfo.whatsappAdmins[unit.adminContactIndex] || contactInfo.whatsappAdmins[0];
  const unitWaLink = buildWhatsAppLink(
    unit.adminContactIndex,
    `Assalamu’alaikum, saya ingin mendapatkan informasi lengkap pendaftaran unit ${unit.name} Pondok Qur’an Para Sahabat Tahun Pelajaran ${cms.site.academicYear}.`
  );

  const otherUnits = cms.educationUnits.filter((u) => u.published && u.slug !== unit.slug);

  return (
    <>
      <PageBanner
        eyebrow={`Unit Pendidikan · Jenjang ${unit.level} · ${unit.mode}`}
        title={unit.name}
        subtitle={unit.summary}
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Pendidikan', to: '/pendidikan' },
          { label: unit.name },
        ]}
      />

      <section className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Main Editorial Detail Column */}
          <div className="lg:col-span-8 space-y-12">
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                Profil Unit
              </p>
              <h2 className="text-3xl font-extrabold text-[#052E20]">{unit.shortTitle}</h2>
              <p className="text-[15px] sm:text-base text-[#171717]/82 leading-[1.85]">
                {unit.profile}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[#052E20]/12">
              <div className="space-y-4">
                <h3 className="text-xl font-extrabold text-[#052E20]">Program Unggulan Unit</h3>
                <ul className="space-y-3">
                  {unit.featuredPrograms.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#171717]/80 leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[#00B5B9] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-extrabold text-[#052E20]">Arah Kurikulum</h3>
                <ul className="space-y-3">
                  {unit.curriculumNotes.map((note) => (
                    <li
                      key={note}
                      className="flex items-start gap-2.5 text-sm text-[#171717]/80 leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[#126448] mt-0.5 shrink-0" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-8 border-t border-[#052E20]/12 space-y-4">
              <h3 className="text-xl font-extrabold text-[#052E20]">
                Target Pencapaian Pendidikan
              </h3>
              <ul className="space-y-3">
                {unit.achievementTargets.map((target) => (
                  <li
                    key={target}
                    className="flex items-start gap-3 text-sm sm:text-[15px] text-[#171717]/82 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-[#08452E] mt-1 shrink-0" />
                    <span>{target}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8 border-t border-[#052E20]/12 space-y-6">
              <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-7 space-y-3">
                <h3 className="text-xl font-extrabold text-[#052E20]">Perlengkapan & Fasilitas</h3>
                <p className="text-sm text-[#171717]/78 leading-relaxed">
                  {unit.suppliesAndFacilitiesNote}
                </p>
              </div>

              <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-7 space-y-4">
                <h3 className="text-xl font-extrabold text-[#052E20]">
                  Informasi Biaya Pendidikan Unit
                </h3>
                <p className="text-sm text-[#171717]/78 leading-relaxed">{unit.feeReferenceNote}</p>

                {unit.usesBrochureBoardingFeeReference && (
                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#052E20]/10 text-sm">
                    <div>
                      <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                        Referensi Biaya Awal
                      </dt>
                      <dd className="mt-1 text-2xl font-extrabold text-[#052E20] tabular-nums">
                        {formatRupiah(officialBrochureFees.initialFee)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                        Biaya Pendaftaran
                      </dt>
                      <dd className="mt-1 text-2xl font-extrabold text-[#009640] tabular-nums">
                        {formatRupiah(officialBrochureFees.registrationFee)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wider text-[#171717]/55">
                        Referensi Bulanan
                      </dt>
                      <dd className="mt-1 text-2xl font-extrabold text-[#052E20] tabular-nums">
                        {formatRupiah(officialBrochureFees.monthlyTotalWithoutLaundry)}
                      </dd>
                    </div>
                  </dl>
                )}
              </div>

              <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-7 space-y-4">
                <h3 className="text-xl font-extrabold text-[#052E20]">
                  Ringkasan Persyaratan Pendaftaran
                </h3>
                <ul className="space-y-2.5 text-sm text-[#171717]/80">
                  {unit.requirementsSummary.map((req) => (
                    <li key={req} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#08452E] mt-0.5 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Institutional Utility Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            <div className="relative bg-[#052E20] text-[#F2F7F3] border border-[#126448] p-7 space-y-6 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-24 bg-pqps-arches opacity-75 pointer-events-none"
              />
              <div className="relative space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
                  Informasi Pendaftaran Unit
                </p>
                <h3 className="text-2xl font-extrabold text-[#FFFFFF]">{unit.name}</h3>
              </div>

              <dl className="relative divide-y divide-[#F2F7F3]/12 text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#F2F7F3]/65">Jenjang</dt>
                  <dd className="font-semibold">{unit.level}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#F2F7F3]/65">Jenis Pendidikan</dt>
                  <dd className="font-semibold">{unit.mode}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#F2F7F3]/65">Periode</dt>
                  <dd className="font-semibold">{unit.admissionPeriod}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#F2F7F3]/65">Status</dt>
                  <dd className="text-[#C5F65C] font-bold">Pendaftaran Dibuka</dd>
                </div>
                <div className="py-3">
                  <dt className="text-[#F2F7F3]/65 mb-1">Lokasi Kampus</dt>
                  <dd className="text-xs text-[#F2F7F3]/85 flex items-start gap-2 leading-relaxed">
                    <MapPin className="w-3.5 h-3.5 text-[#00B5B9] mt-0.5 shrink-0" />
                    <span>{unit.location}</span>
                  </dd>
                </div>
              </dl>

              <div className="relative space-y-3 pt-2">
                <Link
                  to={`/ppdb?unit=${unit.slug}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors"
                >
                  <span>Daftar {unit.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={unitWaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#F2F7F3]/30 hover:border-[#C5F65C] text-[#F2F7F3] text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#C5F65C]" />
                  <span>Hubungi Admin ({assignedAdmin.displayPhone})</span>
                </a>
              </div>
            </div>

            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <p className="text-xs uppercase tracking-[0.14em] text-[#126448] font-bold">
                Jenjang Pendidikan Lainnya
              </p>
              <ul className="divide-y divide-[#052E20]/10">
                {otherUnits.map((other) => (
                  <li key={other.id}>
                    <Link
                      to={`/pendidikan/${other.slug}`}
                      className="py-3 flex items-center justify-between text-sm font-semibold text-[#052E20] hover:text-[#126448]"
                    >
                      <span>{other.name}</span>
                      <ArrowRight className="w-4 h-4 text-[#00B5B9]" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {unit.appliesSixYearBoardingJourney && <SixYearJourneySection />}
    </>
  );
}
