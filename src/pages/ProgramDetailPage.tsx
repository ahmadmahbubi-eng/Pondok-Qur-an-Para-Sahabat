import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bot, Check, ExternalLink, MessageCircle } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import {
  futureGenerationContent,
  personalDevelopmentContent,
  rihlahSantriContent,
} from '../data/futureGeneration';
import { verifiedMediaAssets } from '../data/media';
import { buildWhatsAppLink, contactInfo } from '../data/contact';
import { useCms } from '../context/CmsContext';

export function ProgramDetailPage() {
  const { slug = '' } = useParams();
  const { cms } = useCms();
  const program = cms.programs.find((p) => p.slug === slug);
  const [activeSteamIndex, setActiveSteamIndex] = useState(0);

  usePageSeo({
    title: program ? `${program.name} — Program Unggulan PQPS` : 'Program Tidak Ditemukan',
    description:
      program?.shortDescription ??
      'Program unggulan Pondok Qur’an Para Sahabat (PQPS) Muara Tembesi, Batang Hari, Jambi.',
  });

  if (!program) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="text-4xl font-extrabold text-[#052E20]">Program Tidak Ditemukan</h1>
        <Link
          to="/program"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#C5F65C] text-[#052E20] text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Program</span>
        </Link>
      </section>
    );
  }

  const otherPrograms = cms.programs
    .filter((p) => p.published && p.slug !== program.slug)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  // CMS-ready verified media lookup for this program
  const programGallery = verifiedMediaAssets.filter(
    (asset) =>
      asset.type === 'photo' &&
      asset.category === program.galleryCategory &&
      asset.parentalConsentVerified &&
      asset.published
  );

  const activeSteam = futureGenerationContent.steam.elements[activeSteamIndex];

  return (
    <>
      <PageBanner
        eyebrow={`Program Unggulan · ${program.code} · ${program.categoryLabel}`}
        title={program.name}
        subtitle={program.shortDescription}
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Program', to: '/program' },
          { label: program.name },
        ]}
      />

      <section className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Primary Editorial Column */}
          <div className="lg:col-span-8 space-y-10">
            {/* Deskripsi Program */}
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                Deskripsi Program
              </p>
              <p className="font-quote text-2xl sm:text-3xl italic text-[#052E20] leading-snug">
                {program.editorialLead}
              </p>
            </div>

            {/* Specialized Enriched Module: /program/robotik-steam */}
            {program.slug === 'robotik-steam' && (
              <div className="space-y-8">
                {/* Robotics Card */}
                <div className="bg-[#052E20] text-[#F2F7F3] border border-[#126448] p-7 sm:p-8 space-y-6">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 bg-[#08452E] border border-[#00B5B9]/45 flex items-center justify-center shrink-0">
                      <Bot className="w-5 h-5 text-[#C5F65C]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                        {futureGenerationContent.robotics.eyebrow}
                      </p>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-[#FFFFFF]">
                        {futureGenerationContent.robotics.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#F2F7F3]/82 leading-relaxed">
                    {futureGenerationContent.robotics.narrative}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {futureGenerationContent.robotics.objectives.map((obj) => (
                      <div
                        key={obj}
                        className="bg-[#071F17]/80 border border-[#F2F7F3]/12 px-4 py-3 flex items-start gap-2.5 text-sm text-[#FFFFFF]"
                      >
                        <Check
                          className="w-4 h-4 text-[#C5F65C] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{obj}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive STEAM Showcase */}
                <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-7 sm:p-8 space-y-6">
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                      {futureGenerationContent.steam.eyebrow}
                    </p>
                    <h2 className="text-2xl font-extrabold text-[#052E20]">
                      {futureGenerationContent.steam.title}
                    </h2>
                    <p className="text-sm text-[#171717]/78 leading-relaxed">
                      {futureGenerationContent.steam.narrative}
                    </p>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Lima unsur STEAM"
                    className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
                  >
                    {futureGenerationContent.steam.elements.map((item, idx) => {
                      const active = activeSteamIndex === idx;
                      return (
                        <button
                          key={item.letter}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveSteamIndex(idx)}
                          onMouseEnter={() => setActiveSteamIndex(idx)}
                          className={`p-4 text-left border transition-colors ${
                            idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                          } ${active ? 'bg-[#052E20] text-[#FFFFFF]' : 'bg-[#F2F7F3] text-[#052E20]'}`}
                          style={{ borderColor: active ? item.accentColor : 'rgba(5,46,32,0.12)' }}
                        >
                          <span
                            className="block text-4xl font-extrabold leading-none"
                            style={{ color: item.accentColor }}
                          >
                            {item.letter}
                          </span>
                          <span
                            className={`block mt-2.5 text-[11px] font-extrabold uppercase tracking-[0.12em] ${
                              active ? 'text-[#FFFFFF]' : 'text-[#052E20]'
                            }`}
                          >
                            {item.english}
                          </span>
                          <span
                            className={`block text-xs mt-0.5 ${
                              active ? 'text-[#F2F7F3]/75' : 'text-[#171717]/70'
                            }`}
                          >
                            {item.indonesian}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="bg-[#F2F7F3] border border-[#052E20]/10 p-5 space-y-1">
                    <p
                      className="text-xs font-extrabold uppercase tracking-[0.14em]"
                      style={{ color: activeSteam.accentColor }}
                    >
                      {activeSteam.letter} — {activeSteam.english} ({activeSteam.indonesian})
                    </p>
                    <p className="text-sm text-[#171717]/82 leading-relaxed">
                      {activeSteam.focusSummary}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Specialized Enriched Module: /program/pengembangan-diri */}
            {program.slug === 'pengembangan-diri' && (
              <div className="space-y-6">
                <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-7 sm:p-8 space-y-6">
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                      {personalDevelopmentContent.directionLabel}
                    </p>
                    <h2 className="text-2xl font-extrabold text-[#052E20]">
                      Sembilan Fokus Pengembangan Potensi Santri
                    </h2>
                  </div>

                  <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {personalDevelopmentContent.focusAreas.map((area, idx) => (
                      <li
                        key={area}
                        className="bg-[#F2F7F3] border border-[#052E20]/10 p-4 space-y-1.5"
                      >
                        <span className="text-xs font-extrabold text-[#126448] tabular-nums">
                          0{idx + 1}
                        </span>
                        <p className="text-sm font-bold text-[#052E20]">{area.replace(/\.$/, '')}</p>
                      </li>
                    ))}
                  </ol>

                  <p className="text-xs text-[#171717]/68 leading-relaxed">
                    {personalDevelopmentContent.directionNote}
                  </p>
                </div>

                <blockquote className="bg-[#08452E] text-[#F2F7F3] p-7 sm:p-8 border border-[#126448]">
                  <p className="font-quote text-2xl sm:text-[26px] italic text-[#C5F65C] leading-snug">
                    “{personalDevelopmentContent.quote}”
                  </p>
                </blockquote>
              </div>
            )}

            {/* Specialized Enriched Module: /program/rihlah-santri */}
            {program.slug === 'rihlah-santri' && (
              <div className="space-y-6">
                <div className="bg-[#052E20] text-[#F2F7F3] border border-[#126448] p-7 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#F2F7F3]/14">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                        {rihlahSantriContent.eyebrow}
                      </p>
                      <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#C5F65C] tabular-nums">
                        {rihlahSantriContent.highlightFrequency}
                      </p>
                      <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFFFFF]">
                        {rihlahSantriContent.highlightLabel}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                      Tujuan Program Rihlah Santri
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {rihlahSantriContent.objectives.map((obj, idx) => (
                        <li
                          key={obj}
                          className="bg-[#071F17]/80 border border-[#F2F7F3]/12 px-4 py-3 flex items-baseline gap-2.5 text-sm text-[#FFFFFF]"
                        >
                          <span className="text-xs font-extrabold text-[#00B5B9] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <blockquote className="pt-5 border-t border-[#F2F7F3]/14">
                    <p className="font-quote text-2xl italic text-[#F2F7F3] leading-snug">
                      “{rihlahSantriContent.quote}”
                    </p>
                  </blockquote>
                </div>
              </div>
            )}

            {/* Tujuan Pendidikan */}
            <div className="pt-8 border-t border-[#052E20]/12 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#052E20]">
                Tujuan Pendidikan & Fokus Pembinaan
              </h2>
              <ul className="space-y-4">
                {program.focusPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm sm:text-base text-[#171717]/82 leading-relaxed"
                  >
                    <span className="mt-1 inline-flex items-center justify-center w-5 h-5 bg-[#08452E] text-[#C5F65C] shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Manfaat yang Diharapkan */}
            <div className="pt-8 border-t border-[#052E20]/12 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#052E20]">
                Manfaat yang Diharapkan
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {program.expectedBenefits.map((benefit, idx) => (
                  <div
                    key={benefit}
                    className="bg-[#FFFFFF] border border-[#052E20]/12 p-5 space-y-2.5"
                  >
                    <span className="text-xs font-extrabold text-[#00B5B9] tabular-nums">
                      0{idx + 1}
                    </span>
                    <p className="text-sm text-[#171717]/80 leading-relaxed">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Informasi Pelaksanaan yang Telah Dikonfirmasi & Keterkaitan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-2.5">
                <p className="text-xs uppercase tracking-[0.14em] text-[#00B5B9] font-bold">
                  Informasi Pelaksanaan Dikonfirmasi
                </p>
                <p className="text-sm text-[#171717]/80 leading-relaxed">
                  {program.confirmedExecutionInfo}
                </p>
              </div>
              <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-2.5">
                <p className="text-xs uppercase tracking-[0.14em] text-[#126448] font-bold">
                  Keterkaitan dengan Ekosistem Pendidikan
                </p>
                <p className="text-sm text-[#171717]/80 leading-relaxed">
                  {program.connectionToJourney}
                </p>
              </div>
            </div>

            {/* Galeri Dokumentasi Asli (CMS-Ready, Zero Fake Placeholders) */}
            <div className="pt-8 border-t border-[#052E20]/12 space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                    Galeri Dokumentasi Asli
                  </p>
                  <h2 className="text-2xl font-extrabold text-[#052E20]">
                    Dokumentasi Kegiatan {program.name}
                  </h2>
                </div>
                <a
                  href={contactInfo.socialMedia.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#08452E] hover:text-[#00B5B9] transition-colors"
                >
                  <span>Instagram Resmi PQPS</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              {programGallery.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {programGallery.map((photo) => (
                    <figure
                      key={photo.id}
                      className="bg-[#FFFFFF] border border-[#052E20]/12 overflow-hidden"
                    >
                      <img
                        src={photo.url}
                        alt={photo.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-56 object-cover"
                      />
                      <figcaption className="p-4 space-y-1">
                        <p className="text-sm font-bold text-[#052E20]">{photo.title}</p>
                        <p className="text-xs text-[#171717]/70">{photo.caption}</p>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1.5 max-w-xl">
                    <p className="text-sm font-bold text-[#052E20]">
                      Publikasi Foto Terverifikasi & Berizin Orang Tua
                    </p>
                    <p className="text-xs sm:text-sm text-[#171717]/75 leading-relaxed">
                      Website PQPS hanya menampilkan dokumentasi asli pondok yang telah melalui
                      kurasi dan persetujuan privasi santri. Bapak/Ibu dapat mengikuti dokumentasi
                      kegiatan resmi melalui kanal Facebook, Instagram, dan YouTube{' '}
                      <span className="font-semibold text-[#08452E]">parasahabat tv</span>.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    <a
                      href={contactInfo.socialMedia.youtube.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#052E20] hover:bg-[#08452E] text-[#F2F7F3] text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <span>YouTube PQPS</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#C5F65C]" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Consultation & Navigation Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            <div className="bg-[#052E20] text-[#F2F7F3] p-7 border border-[#126448] space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
                Penerimaan Santri Baru 2027/2028
              </p>
              <h3 className="text-2xl font-extrabold text-[#FFFFFF]">
                Konsultasikan Program {program.name}
              </h3>
              <p className="text-sm text-[#F2F7F3]/75 leading-relaxed">
                Hubungi admin pendaftaran PQPS untuk menanyakan detail pelaksanaan program pada
                jenjang pendidikan yang sesuai bagi putra-putri Anda.
              </p>
              <div className="space-y-3 pt-1">
                <Link
                  to="/ppdb"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#C5F65C] text-[#052E20] text-sm font-bold hover:bg-[#d5fa82] transition-colors"
                >
                  <span>Daftar Santri Baru</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href={buildWhatsAppLink(
                    0,
                    `Assalamu’alaikum, saya ingin bertanya mengenai program ${program.name} di Pondok Qur’an Para Sahabat Tahun Pelajaran 2027/2028.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#F2F7F3]/30 text-[#F2F7F3] text-sm font-semibold hover:border-[#C5F65C] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
                  <span>Konsultasi via WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-3">
              <p className="text-xs uppercase tracking-[0.14em] text-[#126448] font-bold">
                Program Lainnya
              </p>
              <ul className="divide-y divide-[#052E20]/10">
                {otherPrograms.map((other) => (
                  <li key={other.id}>
                    <Link
                      to={`/program/${other.slug}`}
                      className="py-3 flex items-center justify-between gap-2 text-sm font-semibold text-[#052E20] hover:text-[#126448] transition-colors"
                    >
                      <span>{other.name}</span>
                      <ArrowRight className="w-4 h-4 text-[#00B5B9] shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
