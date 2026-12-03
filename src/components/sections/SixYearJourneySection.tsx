import { useState } from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { sixYearJourneyContent } from '../../data/curriculum';

interface YearAccentTheme {
  accentHex: string;
  softBorder: string;
  label: string;
}

/**
 * Brochure-inspired per-year restrained accent mapping (Section 08):
 * Tahun 1: Turquoise, Tahun 2: Magenta, Tahun 3: Amber/Orange,
 * Tahun 4: Blue, Tahun 5: Magenta, Tahun 6: Amber/Gold.
 */
const YEAR_ACCENTS: Record<number, YearAccentTheme> = {
  1: { accentHex: '#00B5B9', softBorder: 'rgba(0,181,185,0.45)', label: 'Turquoise' },
  2: { accentHex: '#EC4899', softBorder: 'rgba(236,72,153,0.45)', label: 'Magenta' },
  3: { accentHex: '#FB923C', softBorder: 'rgba(251,146,60,0.45)', label: 'Amber Orange' },
  4: { accentHex: '#38BDF8', softBorder: 'rgba(56,189,248,0.45)', label: 'Blue' },
  5: { accentHex: '#EC4899', softBorder: 'rgba(236,72,153,0.45)', label: 'Magenta' },
  6: { accentHex: '#FFB547', softBorder: 'rgba(255,181,71,0.50)', label: 'Amber' },
};

export function SixYearJourneySection() {
  const [activeYear, setActiveYear] = useState<number>(1);
  const { years } = sixYearJourneyContent;
  const activeItem = years.find((y) => y.yearNumber === activeYear) ?? years[0];
  const activeAccent = YEAR_ACCENTS[activeItem.yearNumber] ?? YEAR_ACCENTS[1];
  const progressFraction = activeYear / years.length;

  return (
    <section
      id="perjalanan-enam-tahun"
      className="relative bg-[#052E20] text-[#F2F7F3] py-16 sm:py-20 lg:py-24 border-y border-[#126448]/60 overflow-hidden"
    >
      {/* Signature Repeated Arches Pattern */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-pqps-arches opacity-75 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,rgba(18,100,72,0.42),transparent_60%),linear-gradient(180deg,rgba(5,46,32,0.88)_0%,rgba(7,31,23,0.92)_100%)] pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#F2F7F3]/12 items-end">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
              {sixYearJourneyContent.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.1] text-[#FFFFFF]">
              {sixYearJourneyContent.headlineLine1}
              <span className="block text-[#C5F65C] mt-1">
                {sixYearJourneyContent.headlineLine2}
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="text-sm text-[#F2F7F3]/75 leading-relaxed">
              Pilih setiap tahapan tahun untuk menelusuri target pembinaan ilmu, hafalan Al-Qur’an,
              bahasa Arab, dan kesiapan mengabdi.
            </p>
          </div>
        </div>

        {/* Desktop Interactive Horizontal Timeline Rail + Spotlight */}
        <div className="hidden lg:block pt-10">
          {/* Interactive Progress Track */}
          <div className="relative mb-9">
            <div className="h-[2px] bg-[#F2F7F3]/14 w-full" />
            <motion.div
              className="h-[2px] origin-left -mt-[2px]"
              animate={{
                scaleX: progressFraction,
                backgroundColor: activeAccent.accentHex,
              }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />

            <div className="grid grid-cols-6 gap-4 mt-5">
              {years.map((item) => {
                const isSelected = item.yearNumber === activeYear;
                const accent = YEAR_ACCENTS[item.yearNumber];
                return (
                  <button
                    key={item.yearNumber}
                    type="button"
                    onClick={() => setActiveYear(item.yearNumber)}
                    className={`text-left pt-2 pb-3 transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="text-2xl font-extrabold tabular-nums"
                        style={{ color: accent.accentHex }}
                      >
                        0{item.yearNumber}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-[2px] flex-1 max-w-[28px] transition-opacity"
                        style={{
                          backgroundColor: accent.accentHex,
                          opacity: isSelected ? 1 : 0.3,
                        }}
                      />
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F2F7F3]/65 mt-1.5">
                      {item.yearLabel}
                    </p>
                    <p
                      className={`mt-1 text-sm font-bold leading-snug ${
                        isSelected ? 'text-[#FFFFFF]' : 'text-[#F2F7F3]/80'
                      }`}
                    >
                      {item.phaseTitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spotlight Detail Panel */}
          <motion.div
            key={activeItem.yearNumber}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-12 gap-10 bg-[#08452E]/92 border p-10"
            style={{ borderColor: activeAccent.softBorder }}
          >
            <div className="col-span-5 flex flex-col justify-between pr-8 border-r border-[#F2F7F3]/12">
              <div className="space-y-3">
                <p
                  className="text-xs font-bold uppercase tracking-[0.16em]"
                  style={{ color: activeAccent.accentHex }}
                >
                  Tahap 0{activeItem.yearNumber} · {activeItem.yearLabel}
                </p>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] leading-tight">
                  {activeItem.phaseTitle}
                </h3>
                <div
                  aria-hidden="true"
                  className="h-[3px] w-14 mt-4"
                  style={{ backgroundColor: activeAccent.accentHex }}
                />
              </div>

              <div className="pt-8 flex items-center gap-3">
                <button
                  type="button"
                  disabled={activeYear === 1}
                  onClick={() => setActiveYear((y) => Math.max(1, y - 1))}
                  className="px-4 py-2.5 text-xs font-semibold border border-[#F2F7F3]/25 text-[#F2F7F3] hover:border-[#C5F65C] disabled:opacity-35 transition-colors"
                >
                  Tahun Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={activeYear === years.length}
                  onClick={() => setActiveYear((y) => Math.min(years.length, y + 1))}
                  className="px-4 py-2.5 text-xs font-bold bg-[#C5F65C] text-[#052E20] hover:bg-[#d5fa82] disabled:opacity-35 transition-colors"
                >
                  Tahun Berikutnya
                </button>
              </div>
            </div>

            <div className="col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F2F7F3]/60 mb-5">
                Target Pendidikan {activeItem.yearLabel}
              </p>
              <ul className="space-y-4">
                {activeItem.targets.map((target) => (
                  <li key={target} className="flex items-start gap-3.5 text-base text-[#F2F7F3]/95">
                    <span
                      className="mt-1 inline-flex items-center justify-center w-5 h-5 border shrink-0"
                      style={{
                        borderColor: activeAccent.accentHex,
                        color: activeAccent.accentHex,
                      }}
                    >
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{target}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Compact Complete 6-Year Reference Grid */}
          <div className="mt-8 grid grid-cols-3 gap-5">
            {years.map((item) => {
              const accent = YEAR_ACCENTS[item.yearNumber];
              const isSelected = item.yearNumber === activeYear;
              return (
                <button
                  key={item.yearNumber}
                  type="button"
                  onClick={() => setActiveYear(item.yearNumber)}
                  className="text-left p-5 bg-[#071F17]/75 hover:bg-[#08452E]/65 border transition-colors"
                  style={{
                    borderColor: isSelected ? accent.accentHex : 'rgba(242,247,243,0.12)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-bold uppercase tracking-[0.14em] tabular-nums"
                      style={{ color: accent.accentHex }}
                    >
                      0{item.yearNumber} · {item.yearLabel}
                    </span>
                    <span className="text-[11px] text-[#F2F7F3]/55">
                      {item.targets.length} target
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-lg font-bold text-[#FFFFFF]">{item.phaseTitle}</h4>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile & Tablet Vertical Timeline */}
        <div className="lg:hidden pt-9 relative">
          <div
            aria-hidden="true"
            className="absolute left-4 top-9 bottom-6 w-[2px] bg-[#126448]"
          />
          <div className="space-y-6">
            {years.map((item) => {
              const accent = YEAR_ACCENTS[item.yearNumber];
              return (
                <div key={item.yearNumber} className="relative pl-12">
                  <div
                    className="absolute left-0 top-0.5 w-8 h-8 bg-[#071F17] border-2 flex items-center justify-center text-xs font-extrabold tabular-nums"
                    style={{
                      borderColor: accent.accentHex,
                      color: accent.accentHex,
                    }}
                  >
                    0{item.yearNumber}
                  </div>
                  <div
                    className="bg-[#08452E]/85 border p-5 sm:p-6 space-y-3"
                    style={{ borderColor: accent.softBorder }}
                  >
                    <div>
                      <p
                        className="text-xs font-bold uppercase tracking-[0.14em]"
                        style={{ color: accent.accentHex }}
                      >
                        {item.yearLabel}
                      </p>
                      <h3 className="text-xl font-extrabold text-[#FFFFFF] mt-0.5">
                        {item.phaseTitle}
                      </h3>
                    </div>
                    <ul className="space-y-2.5 pt-1">
                      {item.targets.map((target) => (
                        <li
                          key={target}
                          className="flex items-start gap-2.5 text-sm text-[#F2F7F3]/90 leading-relaxed"
                        >
                          <Check
                            className="w-4 h-4 mt-0.5 shrink-0"
                            style={{ color: accent.accentHex }}
                            aria-hidden="true"
                          />
                          <span>{target}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mandatory Editorial Disclaimer */}
        <p className="mt-9 pt-6 border-t border-[#F2F7F3]/12 text-xs sm:text-sm text-[#F2F7F3]/68 leading-relaxed max-w-4xl">
          Catatan Pendidikan: {sixYearJourneyContent.disclaimer}
        </p>
      </div>
    </section>
  );
}
