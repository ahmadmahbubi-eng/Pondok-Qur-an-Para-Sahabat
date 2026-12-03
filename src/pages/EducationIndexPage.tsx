import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { SixYearJourneySection } from '../components/sections/SixYearJourneySection';
import { useCms } from '../context/CmsContext';

export function EducationIndexPage() {
  const { cms } = useCms();

  usePageSeo({
    title: 'Unit Pendidikan — SD Asrama, SD Nonasrama, SMP & SMA Asrama',
    description:
      'Informasi lengkap jenjang pendidikan Pondok Qur’an Para Sahabat (PQPS): SD Asrama, SD Nonasrama, SMP, dan SMA Asrama di Muara Tembesi, Batang Hari, Jambi.',
  });

  const publishedUnits = cms.educationUnits
    .filter((u) => u.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <>
      <PageBanner
        eyebrow="Unit Pendidikan PQPS"
        title="Setiap Anak Memiliki Perjalanan Pendidikan yang Berharga."
        subtitle="Empat jenjang pendidikan resmi berdasarkan brosur Tahun Pelajaran 2027/2028 dengan karakter pembinaan masing-masing."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Pendidikan' },
        ]}
      />

      <section className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {publishedUnits.map((unit) => (
              <article
                key={unit.id}
                className="bg-[#FFFFFF] border border-[#052E20]/12 hover:border-[#126448] transition-colors p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#171717]/65 pb-3 border-b border-[#052E20]/10">
                    <span>
                      <strong className="text-[#126448]">{unit.code}</strong> · Jenjang {unit.level}{' '}
                      · {unit.mode}
                    </span>
                    <span className="text-[#00B5B9] font-bold">Pendaftaran Dibuka</span>
                  </div>
                  <h2 className="text-3xl font-extrabold text-[#052E20]">{unit.name}</h2>
                  <p className="text-sm text-[#171717]/78 leading-relaxed">{unit.profile}</p>
                  <div className="pt-2">
                    <p className="text-xs uppercase tracking-[0.12em] text-[#126448] font-bold mb-1.5">
                      Program Utama
                    </p>
                    <p className="text-sm text-[#08452E] font-medium">
                      {unit.featuredPrograms.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#052E20]/10 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to={`/pendidikan/${unit.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#052E20] text-[#F2F7F3] text-sm font-bold hover:bg-[#08452E] transition-colors"
                  >
                    <span>Detail {unit.name}</span>
                    <ArrowRight className="w-4 h-4 text-[#C5F65C]" />
                  </Link>
                  <Link
                    to={`/ppdb?unit=${unit.slug}`}
                    className="text-sm font-bold text-[#08452E] hover:text-[#00B5B9] underline underline-offset-4 decoration-[#126448]/60"
                  >
                    Daftar Unit Ini
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SixYearJourneySection />
    </>
  );
}
