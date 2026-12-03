import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import type { ProgramCategory } from '../data/programs';
import { useCms } from '../context/CmsContext';

type ProgramFilter = 'semua' | ProgramCategory;

export function ProgramsIndexPage() {
  const { cms } = useCms();
  const [selectedFilter, setSelectedFilter] = useState<ProgramFilter>('semua');

  const FILTER_TABS: { key: ProgramFilter; label: string }[] = [
    { key: 'semua', label: `Semua Program (${cms.programs.filter((p) => p.published).length})` },
    { key: 'quran-keilmuan', label: 'Al-Qur’an & Keilmuan' },
    { key: 'masa-depan-pengembangan', label: 'Masa Depan & Pengembangan Diri' },
  ];

  usePageSeo({
    title: 'Program Unggulan — Al-Qur’an, Robotik & STEAM, Pengembangan Diri, dan Rihlah Santri',
    description:
      'Sembilan program unggulan Pondok Qur’an Para Sahabat (PQPS): Tahsin, Tahfizhul Qur’an, Bahasa Arab, Adab dan Akhlak, Kitab Kuning, Kemandirian, Robotik dan STEAM, Pengembangan Diri Santri, serta Rihlah Santri.',
  });

  const activePrograms = cms.programs
    .filter((p) => p.published)
    .filter((p) => selectedFilter === 'semua' || p.category === selectedFilter)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <>
      <PageBanner
        eyebrow="Program Unggulan PQPS"
        title="Pembinaan Terpadu Al-Qur’an, Keilmuan, Teknologi, dan Pengembangan Potensi."
        subtitle="Sembilan program utama yang memadukan fondasi keimanan, tahsin dan tahfizhul Qur’an, bahasa Arab, adab, serta pembelajaran Robotik & STEAM, pengembangan diri, dan Rihlah Santri."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Program Unggulan' },
        ]}
      />

      <section className="relative bg-[#F2F7F3] py-16 sm:py-22 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40 bg-pqps-arches-light opacity-90 pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Interactive Category Filter Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#052E20]/12">
            <div
              role="tablist"
              aria-label="Filter kategori program unggulan"
              className="flex flex-wrap gap-2"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = selectedFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedFilter(tab.key)}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#052E20] text-[#C5F65C]'
                        : 'bg-[#FFFFFF] text-[#052E20] border border-[#052E20]/14 hover:border-[#126448]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#171717]/65">
              Cakupan tiap program pada jenjang SD, SMP, dan SMA dikonfirmasikan bersama admin PQPS.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activePrograms.map((program) => (
              <article
                key={program.id}
                className="bg-[#FFFFFF] border border-[#052E20]/12 hover:border-[#126448] transition-colors p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <p className="text-xl font-extrabold text-[#126448] tabular-nums">
                        {program.code}
                      </p>
                      <span aria-hidden="true" className="h-[2px] w-6 bg-[#00B5B9]" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#171717]/55">
                      {program.categoryLabel}
                    </span>
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#052E20]">{program.name}</h2>
                  <p className="text-sm text-[#171717]/78 leading-relaxed">
                    {program.shortDescription}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#052E20]/10">
                  <Link
                    to={`/program/${program.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#08452E] hover:text-[#00B5B9] transition-colors"
                  >
                    <span>Pelajari Detail Program</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
