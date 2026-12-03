import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useCms } from '../../context/CmsContext';
import { quickHighlights } from '../../data/curriculum';
import { GeometricCornerOrnament } from '../GeometricCornerOrnament';

export function HeroSection() {
  const { cms } = useCms();
  const { hero, site } = cms;
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  if (!hero.visible) return null;

  const hasPhoto = Boolean(hero.backgroundPhotoUrl) && !heroImgFailed;
  const hasVideo = Boolean(hero.backgroundVideoUrl);
  const posClass =
    hero.photoPosition === 'top'
      ? 'object-top'
      : hero.photoPosition === 'bottom'
      ? 'object-bottom'
      : 'object-center';

  return (
    <section aria-label={`Beranda ${site.institutionTitleCase}`}>
      {/* EMERALD CINEMATIC HERO — Driven by PQPS Smart CMS */}
      <div
        className="relative text-[#F2F7F3] overflow-hidden"
        style={{ backgroundColor: 'var(--pqps-deep-forest, #052E20)' }}
      >
        {hasVideo ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            className={`absolute inset-0 w-full h-full object-cover ${posClass} opacity-35`}
          >
            <source src={hero.backgroundVideoUrl} type="video/mp4" />
          </video>
        ) : hasPhoto ? (
          <motion.img
            src={hero.backgroundPhotoUrl}
            alt={`Lingkungan ${site.institutionTitleCase}`}
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute inset-0 w-full h-full object-cover ${posClass} opacity-40`}
          />
        ) : null}

        {/* Configurable Overlay */}
        {hero.overlayEnabled && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundColor: hero.overlayColor || '#052E20',
              opacity: Math.max(0, Math.min(1, hero.overlayOpacity / 100)),
            }}
          />
        )}

        {/* Cinematic Emerald Lighting */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_78%_18%,rgba(18,100,72,0.58),transparent_65%),radial-gradient(circle_at_15%_85%,rgba(0,181,185,0.16),transparent_50%)] pointer-events-none"
        />

        {/* Signature Repeated Geometric Arches along Lower Band */}
        {cms.theme.backgroundPattern !== 'none' && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-52 sm:h-64 bg-pqps-arches pointer-events-none [mask-image:linear-gradient(to_top,black_45%,transparent_100%)]"
            style={{ opacity: cms.theme.ornamentIntensity / 100 }}
          />
        )}

        {cms.theme.ornamentIntensity > 0 && (
          <GeometricCornerOrnament
            size="lg"
            className="transition-opacity"
          />
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-24 lg:pt-28 lg:pb-28">
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-end ${
              hero.textAlign === 'center' ? 'text-center' : ''
            }`}
          >
            <div
              className={
                hero.textAlign === 'center'
                  ? 'lg:col-span-10 lg:col-start-2 space-y-7 flex flex-col items-center'
                  : 'lg:col-span-8 space-y-7'
              }
            >
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase"
              >
                <span style={{ color: 'var(--pqps-lime, #C5F65C)' }}>{hero.eyebrowText}</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="text-[clamp(2.4rem,5vw,4.35rem)] font-extrabold leading-[1.06] tracking-[-0.03em]"
              >
                <span className="block text-[#FFFFFF]">{hero.titleLine1}</span>
                <span
                  className="block mt-1"
                  style={{ color: 'var(--pqps-lime, #C5F65C)' }}
                >
                  {hero.titleLine2}
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg text-[#F2F7F3]/85 leading-[1.75] max-w-2xl"
              >
                {hero.description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="pt-2 flex flex-wrap items-center gap-4"
              >
                <Link
                  to={hero.primaryCtaLink || '/ppdb'}
                  style={{
                    backgroundColor: 'var(--pqps-btn-bg, #C5F65C)',
                    color: 'var(--pqps-btn-text, #052E20)',
                    borderRadius: 'var(--pqps-radius, 0px)',
                  }}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 hover:opacity-90 text-sm font-bold transition-opacity whitespace-nowrap"
                >
                  <span>{hero.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                {hero.secondaryCtaLink.startsWith('#') ? (
                  <a
                    href={hero.secondaryCtaLink}
                    style={{ borderRadius: 'var(--pqps-radius, 0px)' }}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-transparent border border-[#F2F7F3]/35 hover:border-[#C5F65C] text-[#F2F7F3] hover:text-[#C5F65C] text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>{hero.secondaryCtaLabel}</span>
                  </a>
                ) : (
                  <Link
                    to={hero.secondaryCtaLink || '/tentang'}
                    style={{ borderRadius: 'var(--pqps-radius, 0px)' }}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-transparent border border-[#F2F7F3]/35 hover:border-[#C5F65C] text-[#F2F7F3] hover:text-[#C5F65C] text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>{hero.secondaryCtaLabel}</span>
                  </Link>
                )}
              </motion.div>
            </div>

            {hero.textAlign !== 'center' && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#F2F7F3]/15 pt-8 lg:pt-0 lg:pl-8 space-y-6"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9] mb-2.5">
                    Filosofi Pendidikan · {site.abbreviation}
                  </p>
                  <p className="font-quote text-2xl sm:text-[28px] italic text-[#FFFFFF] leading-snug">
                    “{site.philosophyLine1}
                    <br />
                    {site.philosophyLine2}”
                  </p>
                </div>

                <div className="pt-5 border-t border-[#F2F7F3]/12 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="uppercase tracking-[0.14em] text-[#F2F7F3]/55">Jenjang</p>
                    <p className="mt-1 text-sm text-[#FFFFFF] font-semibold">SD · SMP · SMA</p>
                  </div>
                  <div>
                    <p className="uppercase tracking-[0.14em] text-[#F2F7F3]/55">Lokasi</p>
                    <p className="mt-1 text-sm text-[#FFFFFF] font-semibold">
                      Muara Tembesi, Jambi
                    </p>
                  </div>
                </div>

                <div className="pt-1 hidden lg:flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#C5F65C]/90">
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Gulir untuk mengenal {site.abbreviation}</span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* QUICK EDUCATION HIGHLIGHTS — Dark Forest Strip */}
      <div className="bg-[#071F17] text-[#F2F7F3] border-y border-[#126448]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-[#F2F7F3]/10">
            {quickHighlights.map((item, idx) => (
              <div
                key={item.label}
                className={`py-6 sm:py-7 ${
                  idx === 0
                    ? 'lg:pr-6'
                    : idx === quickHighlights.length - 1
                    ? 'lg:pl-6'
                    : 'lg:px-6'
                } ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
              >
                <p
                  className="text-2xl sm:text-[26px] font-extrabold tabular-nums leading-none tracking-tight"
                  style={{ color: 'var(--pqps-lime, #C5F65C)' }}
                >
                  {item.value}
                </p>
                <p className="mt-2 text-sm font-bold text-[#FFFFFF]">{item.label}</p>
                <p className="mt-1 text-xs text-[#F2F7F3]/65 leading-relaxed">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
