import { Link } from 'react-router-dom';
import { ArrowRight, Compass, ExternalLink, HeartHandshake, Trees, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { personalDevelopmentContent, rihlahSantriContent } from '../../data/futureGeneration';
import { verifiedMediaAssets } from '../../data/media';
import { contactInfo } from '../../data/contact';
import { GeometricCornerOrnament } from '../GeometricCornerOrnament';

const RIHLAH_BENTO_HIGHLIGHTS = [
  {
    icon: Trees,
    eyebrow: 'Tadabbur Alam',
    title: 'Menyegarkan Pikiran di Luar Kelas',
    description:
      'Memberikan jeda yang sehat di sela rutinitas belajar dan hafalan agar santri kembali bersemangat.',
    accent: '#C5F65C',
    span: 'md:col-span-7',
  },
  {
    icon: Users,
    eyebrow: 'Ukhuwah & Kerja Sama',
    title: 'Mempererat Kebersamaan Santri',
    description:
      'Membangun kekompakan, empati, dan persaudaraan antar santri dalam suasana penuh kegembiraan.',
    accent: '#00B5B9',
    span: 'md:col-span-5',
  },
  {
    icon: Compass,
    eyebrow: 'Pengalaman Baru',
    title: 'Melatih Kemandirian & Peduli Lingkungan',
    description:
      'Mengajak santri belajar langsung dari lingkungan sekitar sekaligus menjaga adab dan tanggung jawab.',
    accent: '#FFB547',
    span: 'md:col-span-5',
  },
  {
    icon: HeartHandshake,
    eyebrow: 'Kebahagiaan Santri',
    title: 'Masa Pertumbuhan yang Terjaga',
    description:
      'Seluruh kegiatan berlangsung dalam bimbingan pembina, adab, serta nilai-nilai Islam.',
    accent: '#C5F65C',
    span: 'md:col-span-7',
  },
];

export function HolisticGrowthSection() {
  // Authentic CMS-ready media check: renders real Rihlah Santri photos ONLY when verified & parent-consented
  const rihlahPhotos = verifiedMediaAssets.filter(
    (asset) =>
      asset.type === 'photo' &&
      asset.category === 'rihlah' &&
      asset.parentalConsentVerified &&
      asset.published
  );

  return (
    <>
      {/* 04. PQPS PERSONAL DEVELOPMENT — Soft White Varied Editorial Layout */}
      <section
        id="pengembangan-diri"
        className="bg-[#F2F7F3] py-16 sm:py-20 lg:py-24 border-t border-[#052E20]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Editorial Narrative & Pull Quote */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                  {personalDevelopmentContent.eyebrow}
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#052E20] leading-[1.12]">
                  {personalDevelopmentContent.headline}
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-[15px] text-[#171717]/80 leading-[1.8]">
                {personalDevelopmentContent.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {/* Editorial Pull Quote — Hairline Framed, No Thick Left Bar */}
              <blockquote className="pt-6 pb-6 border-y border-[#052E20]/15 space-y-2">
                <p className="font-quote text-2xl sm:text-[26px] italic text-[#08452E] leading-snug">
                  “{personalDevelopmentContent.quote}”
                </p>
                <footer className="text-xs font-bold uppercase tracking-[0.14em] text-[#126448]">
                  Arah Pembinaan · Pondok Qur’an Para Sahabat
                </footer>
              </blockquote>

              <div>
                <Link
                  to="/program/pengembangan-diri"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#052E20] hover:bg-[#08452E] text-[#F2F7F3] text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <span>Pelajari Pengembangan Diri Santri</span>
                  <ArrowRight className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>

            {/* Right Column: 9 Focus Areas Framed as Directions of Development */}
            <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#052E20]/12 p-7 sm:p-10 space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#052E20]/10">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                    {personalDevelopmentContent.directionLabel}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#052E20]">
                    Sembilan Arah Pembinaan Potensi Santri
                  </h3>
                </div>
                <span className="text-xs font-bold text-[#126448] tabular-nums shrink-0">
                  01 — 09
                </span>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-5">
                {personalDevelopmentContent.focusAreas.map((area, idx) => (
                  <li
                    key={area}
                    className="pt-4 border-t border-[#052E20]/10 flex flex-col justify-between gap-2"
                  >
                    <span className="text-xs font-extrabold text-[#00B5B9] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="text-base font-bold text-[#052E20] leading-snug">
                      {area.replace(/\.$/, '')}
                    </span>
                  </li>
                ))}
              </ol>

              <p className="pt-5 border-t border-[#052E20]/10 text-xs text-[#171717]/68 leading-relaxed">
                {personalDevelopmentContent.directionNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 05. PQPS RIHLAH SANTRI — Deep Emerald Outdoor Learning Showcase */}
      <section
        id="rihlah-santri"
        className="relative bg-[#08452E] text-[#F2F7F3] py-16 sm:py-20 lg:py-24 border-t border-[#126448] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(197,246,92,0.12),transparent_52%),linear-gradient(155deg,#08452E_0%,#052E20_68%,#071F17_100%)] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44 bg-pqps-arches opacity-85 pointer-events-none"
        />
        <GeometricCornerOrnament size="sm" className="opacity-80" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Top Split: Frequency Monolith + Narrative */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 bg-[#052E20] border border-[#C5F65C]/35 p-8 sm:p-10 flex flex-col justify-between space-y-8">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#00B5B9]">
                  {rihlahSantriContent.eyebrow}
                </p>
                <p className="text-4xl sm:text-5xl font-extrabold text-[#C5F65C] leading-none tracking-tight tabular-nums">
                  {rihlahSantriContent.highlightFrequency}
                </p>
                <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#FFFFFF]">
                  {rihlahSantriContent.highlightLabel}
                </p>
              </div>

              <blockquote className="pt-6 border-t border-[#F2F7F3]/14 space-y-2">
                <p className="font-quote text-2xl italic text-[#F2F7F3] leading-snug">
                  “{rihlahSantriContent.quote}”
                </p>
              </blockquote>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-7">
              <div className="space-y-4">
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#FFFFFF] leading-[1.12]">
                  {rihlahSantriContent.headline}
                </h2>
                <div className="space-y-4 text-sm sm:text-[15px] text-[#F2F7F3]/82 leading-[1.8]">
                  {rihlahSantriContent.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* 8 Objectives Clean 2-Column Typographic List */}
              <div className="space-y-3 pt-2">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                  Tujuan Program Rihlah Santri
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#F2F7F3]/88">
                  {rihlahSantriContent.objectives.map((item, idx) => (
                    <li key={item} className="flex items-baseline gap-2.5">
                      <span className="text-xs font-extrabold text-[#00B5B9] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/program/rihlah-santri"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <span>Selengkapnya Program Rihlah</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href={contactInfo.socialMedia.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#F2F7F3]/85 hover:text-[#C5F65C] transition-colors whitespace-nowrap"
                >
                  <span>Dokumentasi Resmi di Instagram</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Cinematic Bento Grid: Official Photos if Verified, Otherwise Refined Typographic Bento */}
          {rihlahPhotos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {rihlahPhotos.slice(0, 4).map((photo, idx) => {
                const spanClass =
                  idx === 0 || idx === 3 ? 'md:col-span-7' : 'md:col-span-5';
                return (
                  <figure
                    key={photo.id}
                    className={`${spanClass} relative overflow-hidden border border-[#F2F7F3]/15 bg-[#071F17] min-h-[240px]`}
                  >
                    <img
                      src={photo.url}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071F17]/90 via-[#071F17]/55 to-transparent p-5 text-xs text-[#F2F7F3]">
                      <span className="font-bold block text-sm">{photo.title}</span>
                      <span className="text-[#F2F7F3]/80">{photo.caption}</span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {RIHLAH_BENTO_HIGHLIGHTS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className={`${card.span} bg-[#071F17]/75 border border-[#F2F7F3]/14 p-6 sm:p-7 flex flex-col justify-between gap-4`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="text-xs font-bold uppercase tracking-[0.14em]"
                        style={{ color: card.accent }}
                      >
                        {card.eyebrow}
                      </span>
                      <Icon className="w-5 h-5" style={{ color: card.accent }} aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#FFFFFF]">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[#F2F7F3]/76 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
