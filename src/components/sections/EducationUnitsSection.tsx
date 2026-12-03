import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCms } from '../../context/CmsContext';

export function EducationUnitsSection() {
  const { cms } = useCms();
  const publishedUnits = cms.educationUnits
    .filter((unit) => unit.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section
      id="unit-pendidikan"
      className="relative bg-[#08452E] text-[#F2F7F3] py-16 sm:py-20 lg:py-24 overflow-hidden border-t border-[#126448]"
    >
      {/* Atmospheric Emerald Depth + Subtle Arches */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(18,100,72,0.7),transparent_55%),linear-gradient(180deg,#08452E_0%,#052E20_100%)] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-40 bg-pqps-arches-subtle opacity-90 pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 items-end">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
              Unit Pendidikan PQPS
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#FFFFFF] leading-[1.12]">
              Setiap Anak Memiliki Perjalanan Pendidikan yang Berharga.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link
              to="/pendidikan"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C5F65C] hover:text-[#FFFFFF] underline underline-offset-4 decoration-[#C5F65C]/60"
            >
              <span>Lihat seluruh jenjang pendidikan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {publishedUnits.map((unit) => (
            <article
              key={unit.id}
              className="group bg-[#052E20]/85 border border-[#F2F7F3]/14 hover:border-[#C5F65C]/60 transition-colors p-7 sm:p-8 flex flex-col justify-between"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F2F7F3]/12">
                  <div className="flex items-center gap-2.5 text-xs text-[#F2F7F3]/75">
                    <span className="font-bold text-[#C5F65C] tabular-nums">{unit.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>Jenjang {unit.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{unit.mode}</span>
                  </div>
                  <span className="text-xs font-semibold text-[#00B5B9]">
                    PPDB {unit.admissionPeriod.replace('Tahun Pelajaran ', '')}
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                    {unit.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#C5F65C]/90">
                    {unit.shortTitle}
                  </p>
                </div>

                <p className="text-sm sm:text-[15px] text-[#F2F7F3]/80 leading-relaxed">
                  {unit.summary}
                </p>

                <div className="pt-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#00B5B9] mb-1.5">
                    Fokus Pembinaan
                  </p>
                  <p className="text-sm text-[#F2F7F3]/90 leading-relaxed">
                    {unit.featuredPrograms.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-[#F2F7F3]/12 flex items-center justify-between gap-4">
                <Link
                  to={`/pendidikan/${unit.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#C5F65C] group-hover:text-[#FFFFFF] transition-colors"
                >
                  <span>Pelajari Detail {unit.name}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to={`/ppdb?unit=${unit.slug}`}
                  className="text-xs font-semibold text-[#F2F7F3]/75 hover:text-[#C5F65C] transition-colors whitespace-nowrap"
                >
                  Daftar Unit Ini
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
