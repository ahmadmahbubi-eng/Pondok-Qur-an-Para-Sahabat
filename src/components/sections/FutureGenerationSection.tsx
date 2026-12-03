import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { futureGenerationContent } from '../../data/futureGeneration';
import { verifiedMediaAssets } from '../../data/media';
import { GeometricCornerOrnament } from '../GeometricCornerOrnament';

export function FutureGenerationSection() {
  const [activeSteamIndex, setActiveSteamIndex] = useState(0);
  const activeSteam = futureGenerationContent.steam.elements[activeSteamIndex];

  // Authentic CMS-ready media check: renders official PQPS Robotics/STEAM photo ONLY when verified & consented
  const roboticsPhotos = verifiedMediaAssets.filter(
    (asset) =>
      asset.type === 'photo' &&
      asset.category === 'robotik-steam' &&
      asset.parentalConsentVerified &&
      asset.published
  );

  return (
    <section
      id="future-generation"
      className="relative bg-[#052E20] text-[#F2F7F3] py-16 sm:py-20 lg:py-24 border-t border-[#126448] overflow-hidden"
    >
      {/* Emerald Cinematic Lighting & Brochure-Inspired Arches */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_82%_16%,rgba(0,181,185,0.16),transparent_60%),radial-gradient(circle_at_12%_88%,rgba(197,246,92,0.10),transparent_48%),linear-gradient(160deg,#08452E_0%,#052E20_62%,#071F17_100%)] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-52 bg-pqps-arches opacity-90 pointer-events-none [mask-image:linear-gradient(to_top,black_40%,transparent_100%)]"
      />
      <GeometricCornerOrnament size="md" className="opacity-85" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* 01. PQPS FUTURE GENERATION — Editorial Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start pb-12 border-b border-[#F2F7F3]/14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-4"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#00B5B9]">
              {futureGenerationContent.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.1] tracking-[-0.025em]">
              <span className="block text-[#FFFFFF]">{futureGenerationContent.headlineLine1}</span>
              <span className="block text-[#C5F65C] mt-1">
                {futureGenerationContent.headlineLine2}
              </span>
            </h2>
            <p className="text-base sm:text-lg text-[#F2F7F3]/90 leading-relaxed max-w-xl pt-1">
              {futureGenerationContent.subheadline}
            </p>
          </motion.div>

          <div className="lg:col-span-6 space-y-4 text-sm sm:text-[15px] text-[#F2F7F3]/80 leading-[1.8]">
            {futureGenerationContent.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            <div className="pt-3 flex flex-wrap items-center gap-5">
              <Link
                to="/program/robotik-steam"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors whitespace-nowrap"
              >
                <span>Selengkapnya Robotik & STEAM</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <span className="text-xs text-[#F2F7F3]/60 leading-relaxed max-w-xs">
                Cakupan jenjang & pelaksanaan dikonfirmasikan bersama admin PQPS.
              </span>
            </div>
          </div>
        </div>

        {/* Optional Authentic Official Robotics/STEAM Photography (Shown ONLY when verified) */}
        {roboticsPhotos.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roboticsPhotos.slice(0, 3).map((photo) => (
              <figure key={photo.id} className="border border-[#F2F7F3]/14 bg-[#071F17] overflow-hidden">
                <img
                  src={photo.url}
                  alt={photo.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-56 object-cover"
                />
                <figcaption className="px-4 py-3 text-xs text-[#F2F7F3]/75">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        {/* 02. ROBOTICS EDUCATION — Asymmetric Editorial Feature */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch bg-[#071F17]/80 border border-[#126448] p-7 sm:p-10">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6 lg:pr-8 lg:border-r lg:border-[#F2F7F3]/12">
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 bg-[#08452E] border border-[#00B5B9]/45 flex items-center justify-center shrink-0">
                  <Bot className="w-6 h-6 text-[#C5F65C]" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                  {futureGenerationContent.robotics.eyebrow}
                </p>
              </div>
              <h3 className="text-2xl sm:text-[28px] font-extrabold text-[#FFFFFF] leading-tight">
                {futureGenerationContent.robotics.title}
              </h3>
              <p className="text-sm sm:text-[15px] text-[#F2F7F3]/80 leading-[1.75]">
                {futureGenerationContent.robotics.narrative}
              </p>
            </div>

            <p className="text-xs text-[#F2F7F3]/60 pt-4 border-t border-[#F2F7F3]/10 leading-relaxed">
              {futureGenerationContent.scopeDisclaimer}
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
              Tujuan Pembelajaran Robotik
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {futureGenerationContent.robotics.objectives.map((objective, idx) => (
                <div
                  key={objective}
                  className="bg-[#052E20]/90 border border-[#F2F7F3]/12 p-4 flex items-start gap-3"
                >
                  <span className="mt-0.5 w-5 h-5 bg-[#08452E] border border-[#C5F65C]/40 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-[#C5F65C]" aria-hidden="true" />
                  </span>
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold text-[#00B5B9] tabular-nums">
                      0{idx + 1}
                    </span>
                    <p className="text-sm font-semibold text-[#FFFFFF] leading-snug">{objective}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 03. STEAM EDUCATION — Interactive 5-Letter Showcase */}
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                {futureGenerationContent.steam.eyebrow}
              </p>
              <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#FFFFFF] leading-tight">
                {futureGenerationContent.steam.title}
              </h3>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-[15px] text-[#F2F7F3]/80 leading-relaxed">
                {futureGenerationContent.steam.narrative}
              </p>
            </div>
          </div>

          {/* Interactive 5 Letters Grid — Brochure Palette Accents */}
          <div
            role="tablist"
            aria-label="Lima unsur pendidikan STEAM PQPS"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
          >
            {futureGenerationContent.steam.elements.map((item, idx) => {
              const isSelected = activeSteamIndex === idx;
              return (
                <button
                  key={item.letter}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveSteamIndex(idx)}
                  onFocus={() => setActiveSteamIndex(idx)}
                  onClick={() => setActiveSteamIndex(idx)}
                  className={`group text-left p-5 sm:p-6 border transition-all duration-200 flex flex-col justify-between min-h-[168px] sm:min-h-[192px] ${
                    idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                  } ${
                    isSelected
                      ? 'bg-[#071F17] -translate-y-0.5'
                      : 'bg-[#08452E]/55 border-[#F2F7F3]/14 hover:bg-[#071F17]/85'
                  }`}
                  style={{
                    borderColor: isSelected ? item.accentColor : undefined,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="text-5xl sm:text-6xl font-extrabold leading-none tracking-tight transition-transform duration-200 group-hover:scale-105"
                      style={{ color: item.accentColor }}
                    >
                      {item.letter}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-[3px] w-6 mt-2 transition-all duration-200"
                      style={{
                        backgroundColor: item.accentColor,
                        opacity: isSelected ? 1 : 0.45,
                      }}
                    />
                  </div>

                  <div className="pt-5 space-y-1">
                    <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FFFFFF]">
                      {item.english}
                    </p>
                    <p className="text-sm text-[#F2F7F3]/78">{item.indonesian}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active STEAM Element Focused Editorial Bar */}
          <div
            className="bg-[#071F17]/90 border p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 transition-colors duration-200"
            style={{ borderColor: `${activeSteam.accentColor}66` }}
          >
            <div className="flex items-start sm:items-center gap-4">
              <span
                className="text-3xl sm:text-4xl font-extrabold leading-none shrink-0 w-10 text-center"
                style={{ color: activeSteam.accentColor }}
              >
                {activeSteam.letter}
              </span>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F2F7F3]/65">
                  {activeSteam.english} · {activeSteam.indonesian}
                </p>
                <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed max-w-3xl">
                  {activeSteam.focusSummary}
                </p>
              </div>
            </div>

            <Link
              to="/program/robotik-steam"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#C5F65C] hover:text-[#FFFFFF] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Detail Program</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
