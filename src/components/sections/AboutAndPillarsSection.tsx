import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { siteConfig } from '../../config/siteConfig';
import { useCms } from '../../context/CmsContext';
import { aboutContent } from '../../data/institution';
import { categorizedAdvantages } from '../../data/futureGeneration';

export function AboutAndPillarsSection() {
  const { cms } = useCms();
  const [aboutImgFailed, setAboutImgFailed] = useState(false);
  const hasCampusPhoto =
    Boolean(siteConfig.brandingAssets.aboutCampusPhotoUrl) && !aboutImgFailed;

  return (
    <>
      {/* PROFIL PONDOK — Soft White Canvas with Emerald Monolith */}
      <section id="mengenal-pqps" className="bg-[#F2F7F3] py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Editorial Narrative Column */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex flex-col justify-between space-y-8"
            >
              <div className="space-y-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                  {cms.profile.eyebrow}
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#052E20] leading-[1.12]">
                  {cms.profile.headlineLine1}
                  <span className="block text-[#126448] mt-1">{cms.profile.headlineLine2}</span>
                </h2>

                <div className="space-y-4 text-[15px] sm:text-base text-[#171717]/80 leading-[1.8] max-w-2xl pt-2">
                  {cms.profile.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-5">
                <Link
                  to="/tentang"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#052E20] hover:bg-[#08452E] text-[#F2F7F3] text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <span>Mengenal PQPS Lebih Dekat</span>
                  <ArrowRight className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
                </Link>
                <Link
                  to="/pesantren-ramah-anak"
                  className="text-sm font-semibold text-[#08452E] hover:text-[#00B5B9] underline underline-offset-4 decoration-[#126448]/50 transition-colors whitespace-nowrap"
                >
                  Komitmen Pesantren Ramah Anak
                </Link>
              </div>
            </motion.div>

            {/* Right Column: Official Campus Photo OR Deep Emerald Philosophy Monolith */}
            <div className="lg:col-span-5 flex flex-col">
              {hasCampusPhoto ? (
                <div className="flex-1 flex flex-col border border-[#052E20]/12 bg-[#FFFFFF]">
                  <div className="flex-1 overflow-hidden">
                    <img
                      src={siteConfig.brandingAssets.aboutCampusPhotoUrl}
                      alt="Dokumentasi lingkungan Pondok Qur’an Para Sahabat"
                      referrerPolicy="no-referrer"
                      onError={() => setAboutImgFailed(true)}
                      className="w-full h-full object-cover min-h-[280px]"
                    />
                  </div>
                  <div className="p-7 bg-[#08452E] text-[#F2F7F3] space-y-3">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                      {aboutContent.philosophy.label}
                    </p>
                    <p className="font-quote text-2xl italic leading-snug">
                      “{aboutContent.philosophy.line1} {aboutContent.philosophy.line2}”
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative flex-1 bg-[#08452E] text-[#F2F7F3] p-8 sm:p-10 flex flex-col justify-between border border-[#126448] overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-36 bg-pqps-arches opacity-90 pointer-events-none"
                  />
                  <div className="relative space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                      {aboutContent.philosophy.label}
                    </p>
                    <div className="h-[2px] w-12 bg-[#00B5B9]" />
                  </div>

                  <div className="relative my-9 space-y-5">
                    <p className="font-quote text-3xl sm:text-[34px] italic font-medium leading-[1.2] text-[#FFFFFF]">
                      “{aboutContent.philosophy.line1}
                      <br />
                      {aboutContent.philosophy.line2}”
                    </p>
                    <p className="text-sm text-[#F2F7F3]/80 leading-relaxed">
                      Pendidikan di Pondok Qur’an Para Sahabat bertumpu pada pembinaan hati,
                      keteladanan harian, dan kecintaan mendalam terhadap Al-Qur’an.
                    </p>
                  </div>

                  <div className="relative pt-6 border-t border-[#F2F7F3]/15 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                      Motto Resmi Lembaga
                    </p>
                    <p className="font-quote text-xl italic text-[#C5F65C]">
                      “{siteConfig.officialMotto}”
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* KEUNGGULAN UTAMA PQPS — 11 Core Strengths Grouped into 4 Curated Editorial Categories */}
      <section
        id="keunggulan-pqps"
        className="bg-[#FFFFFF] py-16 sm:py-20 lg:py-24 border-t border-[#052E20]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-[#052E20]/12 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                {categorizedAdvantages.eyebrow}
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#052E20] leading-[1.12]">
                {categorizedAdvantages.headline}
              </h2>
            </div>
            <div className="lg:col-span-5 space-y-3">
              <p className="text-base text-[#171717]/75 leading-relaxed">
                {categorizedAdvantages.subheadline}
              </p>
              <Link
                to="/pesantren-ramah-anak"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#08452E] hover:text-[#00B5B9] transition-colors"
              >
                <span>Baca komitmen Pesantren Ramah Anak PQPS</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 4 Curated Editorial Categories (2x2 Architectural Grid) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 border-b border-[#052E20]/12">
            {categorizedAdvantages.categories.map((category, catIndex) => {
              const isLeftCol = catIndex % 2 === 0;
              const isTopRow = catIndex < 2;

              return (
                <div
                  key={category.code}
                  className={`py-9 sm:py-11 flex flex-col justify-between ${
                    isLeftCol ? 'lg:pr-10 lg:border-r lg:border-[#052E20]/12' : 'lg:pl-10'
                  } ${
                    isTopRow ? 'border-b border-[#052E20]/12' : ''
                  } ${catIndex === 2 ? 'border-b lg:border-b-0 border-[#052E20]/12' : ''}`}
                >
                  <div className="space-y-6">
                    {/* Category Header */}
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3">
                        <span
                          className="text-xs font-extrabold uppercase tracking-[0.16em]"
                          style={{ color: category.accentColor }}
                        >
                          Kategori {category.code}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-[2px] w-7"
                          style={{ backgroundColor: category.accentColor }}
                        />
                      </div>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-[#052E20] tracking-tight">
                        {category.title}
                      </h3>
                      <p className="text-sm text-[#171717]/70 leading-relaxed max-w-xl">
                        {category.summary}
                      </p>
                    </div>

                    {/* Concise Numbered Advantages inside Category */}
                    <ul className="divide-y divide-[#052E20]/10 border-t border-[#052E20]/10">
                      {category.items.map((item) => (
                        <li key={item.number} className="py-4 first:pt-4 last:pb-0">
                          <div className="flex items-start gap-4">
                            <span
                              className="text-sm font-extrabold tabular-nums pt-0.5 shrink-0"
                              style={{ color: category.accentColor }}
                            >
                              {item.number}
                            </span>
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h4 className="text-base font-bold text-[#052E20]">
                                  {item.title}
                                </h4>
                                {item.linkTo && item.linkLabel && (
                                  <Link
                                    to={item.linkTo}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-[#08452E] hover:text-[#00B5B9] transition-colors whitespace-nowrap"
                                  >
                                    <span>{item.linkLabel}</span>
                                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  </Link>
                                )}
                              </div>
                              <p className="text-sm text-[#171717]/74 leading-relaxed">
                                {item.detail}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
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
