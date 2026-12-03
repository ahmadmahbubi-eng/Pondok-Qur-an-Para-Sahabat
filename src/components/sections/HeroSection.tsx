import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { siteConfig } from '../../config/siteConfig';
import { heroContent } from '../../data/institution';
import { quickHighlights } from '../../data/curriculum';
import { GeometricCornerOrnament } from '../GeometricCornerOrnament';

export function HeroSection() {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const hasPhoto = Boolean(siteConfig.brandingAssets.heroPhotoUrl) && !heroImgFailed;
  const hasVideo = Boolean(siteConfig.brandingAssets.heroVideoUrl);
  const hasProfileVideo = Boolean(siteConfig.brandingAssets.profileVideoUrl);

  return (
    <section aria-label="Beranda Pondok Qur’an Para Sahabat">
      {/* EMERALD CINEMATIC HERO */}
      <div className="relative bg-[#052E20] text-[#F2F7F3] overflow-hidden">
        {/* Verified Standalone Campus Media Slot (blends seamlessly into emerald overlay when supplied) */}
        {hasVideo ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            poster={siteConfig.brandingAssets.heroVideoPosterUrl || undefined}
            className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity"
          >
            <source src={siteConfig.brandingAssets.heroVideoUrl} type="video/mp4" />
          </video>
        ) : hasPhoto ? (
          <motion.img
            src={siteConfig.brandingAssets.heroPhotoUrl}
            alt="Lingkungan Pondok Qur’an Para Sahabat"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity"
          />
        ) : null}

        {/* Cinematic Emerald Lighting, Soft Green Gradient & Dark Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_78%_18%,rgba(18,100,72,0.72),transparent_65%),radial-gradient(circle_at_15%_85%,rgba(0,181,185,0.16),transparent_50%),linear-gradient(160deg,#08452E_0%,#052E20_58%,#071F17_100%)] pointer-events-none"
        />

        {/* Signature Repeated Geometric Arches along Lower Band */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-52 sm:h-64 bg-pqps-arches opacity-95 pointer-events-none [mask-image:linear-gradient(to_top,black_45%,transparent_100%)]"
        />

        {/* Modern Geometric Brand Ornament at Top-Right Corner */}
        <GeometricCornerOrnament size="lg" className="opacity-90" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-24 lg:pt-28 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-end">
            {/* Primary Commanding Headline Column */}
            <div className="lg:col-span-8 space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase"
              >
                <span className="text-[#C5F65C]">Penerimaan Santri Baru</span>
                <span aria-hidden="true" className="text-[#00B5B9]">
                  ·
                </span>
                <span className="text-[#F2F7F3]/90">
                  Tahun Pelajaran {siteConfig.academicYear}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="text-[clamp(2.4rem,5vw,4.35rem)] font-extrabold leading-[1.06] tracking-[-0.03em]"
              >
                <span className="block text-[#FFFFFF]">{heroContent.headlineLine1}</span>
                <span className="block text-[#C5F65C] mt-1">{heroContent.headlineLine2}</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg text-[#F2F7F3]/85 leading-[1.75] max-w-2xl"
              >
                Membimbing generasi yang mencintai Allah dan Rasul-Nya, menjadikan Al-Qur’an sebagai
                pedoman hidup, serta meneladani keimanan, ilmu, adab, dan akhlak para sahabat
                Rasulullah <span className="font-arabic text-xl align-middle">ﷺ</span>.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="pt-2 flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/ppdb"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <span>{heroContent.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <a
                  href="#mengenal-pqps"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-transparent border border-[#F2F7F3]/35 hover:border-[#C5F65C] text-[#F2F7F3] hover:text-[#C5F65C] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>{heroContent.secondaryCta}</span>
                </a>

                {hasProfileVideo && (
                  <a
                    href={siteConfig.brandingAssets.profileVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3.5 text-sm font-semibold text-[#F2F7F3]/88 hover:text-[#C5F65C] transition-colors whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
                    <span>{heroContent.videoCta}</span>
                  </a>
                )}
              </motion.div>
            </div>

            {/* Right Architectural Editorial Quote Panel */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#F2F7F3]/15 pt-8 lg:pt-0 lg:pl-8 space-y-6"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9] mb-2.5">
                  Filosofi Pendidikan · {siteConfig.abbreviation}
                </p>
                <p className="font-quote text-2xl sm:text-[28px] italic text-[#FFFFFF] leading-snug">
                  “{siteConfig.educationalPhilosophy.line1}
                  <br />
                  {siteConfig.educationalPhilosophy.line2}”
                </p>
              </div>

              <div className="pt-5 border-t border-[#F2F7F3]/12 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="uppercase tracking-[0.14em] text-[#F2F7F3]/55">Jenjang</p>
                  <p className="mt-1 text-sm text-[#FFFFFF] font-semibold">SD · SMP · SMA</p>
                </div>
                <div>
                  <p className="uppercase tracking-[0.14em] text-[#F2F7F3]/55">Lokasi</p>
                  <p className="mt-1 text-sm text-[#FFFFFF] font-semibold">Muara Tembesi, Jambi</p>
                </div>
              </div>

              <div className="pt-1 hidden lg:flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#C5F65C]/90">
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Gulir untuk mengenal PQPS</span>
              </div>
            </motion.div>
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
                <p className="text-2xl sm:text-[26px] font-extrabold text-[#C5F65C] tabular-nums leading-none tracking-tight">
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
