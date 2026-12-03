import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { signaturePrograms } from '../../data/programs';
import { beyondClassroomContent } from '../../data/institution';
import { GeometricCornerOrnament } from '../GeometricCornerOrnament';

const BEYOND_ACCENTS = ['#C5F65C', '#00B5B9', '#FFB547'];

export function ProgramsAndBeyondSection() {
  const activePrograms = signaturePrograms
    .filter((p) => p.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <>
      {/* PROGRAM UNGGULAN — Soft White with Jade Accents & Subtle Arches */}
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
                Enam Program Utama Pembinaan Santri.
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

          {/* Editorial Row-Based Showcase */}
          <div className="divide-y divide-[#052E20]/12">
            {activePrograms.map((program) => (
              <Link
                key={program.id}
                to={`/program/${program.slug}`}
                className="group py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-center hover:bg-[#FFFFFF]/80 transition-colors -mx-4 px-4 sm:-mx-6 sm:px-6"
              >
                <div className="lg:col-span-1">
                  <span className="text-xl font-extrabold text-[#126448] group-hover:text-[#00B5B9] tabular-nums transition-colors">
                    {program.code}
                  </span>
                </div>
                <div className="lg:col-span-4">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#052E20] group-hover:text-[#08452E] transition-colors">
                    {program.name}
                  </h3>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm sm:text-[15px] text-[#171717]/75 leading-relaxed">
                    {program.shortDescription}
                  </p>
                </div>
                <div className="lg:col-span-2 lg:text-right">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#08452E] group-hover:text-[#126448]">
                    <span>Detail Program</span>
                    <ArrowRight className="w-4 h-4 text-[#00B5B9] transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BEYOND THE CLASSROOM / KEHIDUPAN SANTRI — Cinematic Deep Emerald Showcase */}
      <section
        id="di-luar-kelas"
        className="relative bg-[#052E20] text-[#F2F7F3] py-16 sm:py-20 lg:py-24 border-t border-[#126448] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(0,181,185,0.14),transparent_55%),linear-gradient(155deg,#08452E_0%,#052E20_65%,#071F17_100%)] pointer-events-none"
        />
        <GeometricCornerOrnament size="sm" className="opacity-80" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                {beyondClassroomContent.eyebrow}
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#FFFFFF] leading-[1.12]">
                {beyondClassroomContent.headline}
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] sm:text-base text-[#F2F7F3]/80 leading-relaxed">
                {beyondClassroomContent.narrative}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
            {beyondClassroomContent.items.map((item, idx) => {
              const spanClasses =
                item.span === 'large'
                  ? 'md:col-span-6 lg:col-span-6 bg-[#126448]/55 border-[#C5F65C]/40'
                  : item.span === 'wide'
                  ? 'md:col-span-6 lg:col-span-6 bg-[#071F17]/75 border-[#F2F7F3]/14'
                  : 'md:col-span-3 lg:col-span-3 bg-[#071F17]/75 border-[#F2F7F3]/14';

              const accentColor = BEYOND_ACCENTS[idx % BEYOND_ACCENTS.length];

              return (
                <div
                  key={item.id}
                  className={`border p-6 sm:p-7 flex flex-col justify-between min-h-[180px] hover:border-[#C5F65C]/55 transition-colors ${spanClasses}`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className="uppercase tracking-[0.12em] font-bold"
                      style={{ color: accentColor }}
                    >
                      {item.category}
                    </span>
                    <span className="tabular-nums text-[#F2F7F3]/45 font-semibold">
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h3 className="text-xl font-extrabold text-[#FFFFFF] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#F2F7F3]/78 leading-relaxed">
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
