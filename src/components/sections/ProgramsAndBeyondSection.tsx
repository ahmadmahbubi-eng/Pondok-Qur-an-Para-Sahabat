import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { beyondClassroomContent } from '../../data/institution';
import { useCms } from '../../context/CmsContext';

export function ProgramsAndBeyondSection() {
  const { cms } = useCms();
  const activePrograms = cms.programs
    .filter((p) => p.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <>
      {/* PROGRAM UNGGULAN — Compact 3-Column Editorial Index (All 9 Signature Programs) */}
      <section
        id="program-unggulan"
        className="relative bg-[#F2F7F3] py-16 sm:py-20 lg:py-24 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44 bg-pqps-arches-light opacity-95 pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#052E20]/14 items-end">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                Program Unggulan PQPS
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#052E20] leading-[1.12]">
                Sembilan Program Utama Pembinaan Santri.
              </h2>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link
                to="/program"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#08452E] hover:text-[#00B5B9] underline underline-offset-4 decoration-[#126448]/60"
              >
                <span>Jelajahi seluruh program</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Compact 3-Column Editorial Grid keeps homepage tight while surfacing all 9 programs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-b border-[#052E20]/12">
            {activePrograms.map((program, idx) => (
              <Link
                key={program.id}
                to={`/program/${program.slug}`}
                className={`group py-7 flex flex-col justify-between gap-4 hover:bg-[#FFFFFF]/80 transition-colors border-b border-[#052E20]/10 ${
                  idx % 3 !== 0 ? 'lg:pl-8' : ''
                } ${idx % 3 !== 2 ? 'lg:pr-8 lg:border-r lg:border-[#052E20]/10' : ''} ${
                  idx % 2 === 0 ? 'md:pr-6 lg:pr-8' : 'md:pl-6 lg:pl-8'
                } ${idx >= activePrograms.length - 3 ? 'lg:border-b-0' : ''}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg font-extrabold text-[#126448] group-hover:text-[#00B5B9] tabular-nums transition-colors">
                        {program.code}
                      </span>
                      <span aria-hidden="true" className="h-[2px] w-5 bg-[#00B5B9]" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#171717]/50">
                      {program.categoryLabel}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#052E20] group-hover:text-[#08452E] transition-colors">
                    {program.name}
                  </h3>
                  <p className="text-sm text-[#171717]/75 leading-relaxed">
                    {program.shortDescription}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#08452E] group-hover:text-[#00B5B9] transition-colors">
                  <span>Detail Program</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-[#00B5B9] transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BEYOND THE CLASSROOM — Crisp White Surface bridging cleanly into Deep Emerald Future Generation */}
      <section
        id="di-luar-kelas"
        className="bg-[#FFFFFF] py-16 sm:py-20 border-t border-[#052E20]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                {beyondClassroomContent.eyebrow}
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#052E20] leading-[1.12]">
                {beyondClassroomContent.headline}
              </h2>
            </div>
            <div className="lg:col-span-5 space-y-3">
              <p className="text-[15px] text-[#171717]/75 leading-relaxed">
                {beyondClassroomContent.narrative}
              </p>
              <Link
                to="/kehidupan-santri"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#08452E] hover:text-[#00B5B9] transition-colors"
              >
                <span>Lihat selengkapnya kehidupan santri</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {beyondClassroomContent.items.map((item, idx) => {
              const isLead = idx === 0;
              return (
                <div
                  key={item.id}
                  className={`border p-6 flex flex-col justify-between gap-4 transition-colors ${
                    isLead
                      ? 'bg-[#08452E] text-[#F2F7F3] border-[#126448]'
                      : 'bg-[#F2F7F3] text-[#052E20] border-[#052E20]/10 hover:border-[#126448]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`uppercase tracking-[0.12em] font-bold ${
                        isLead ? 'text-[#C5F65C]' : 'text-[#00B5B9]'
                      }`}
                    >
                      {item.category}
                    </span>
                    <span
                      className={`tabular-nums font-bold ${
                        isLead ? 'text-[#F2F7F3]/55' : 'text-[#126448]/55'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                  </div>

                  <div>
                    <h3
                      className={`text-lg font-extrabold leading-snug ${
                        isLead ? 'text-[#FFFFFF]' : 'text-[#052E20]'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`mt-1.5 text-sm leading-relaxed ${
                        isLead ? 'text-[#F2F7F3]/80' : 'text-[#171717]/75'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
