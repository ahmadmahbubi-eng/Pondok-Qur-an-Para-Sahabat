import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, MessageCircle, ShieldCheck } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { childFriendlyPesantrenContent } from '../data/futureGeneration';
import { buildWhatsAppLink } from '../data/contact';
import { siteConfig } from '../config/siteConfig';
import { GeometricCornerOrnament } from '../components/GeometricCornerOrnament';

export function ChildFriendlyPesantrenPage() {
  usePageSeo({
    title: 'Pesantren Ramah Anak — Pendampingan, Anti-Bullying & Tumbuh Kembang Santri PQPS',
    description:
      'Komitmen Pesantren Ramah Anak Pondok Qur’an Para Sahabat (PQPS): sistem kemusyrifan 24 jam, pencegahan bullying, Grup WhatsApp wali santri aktif, pengembangan potensi, pembelajaran kreatif, dan Rihlah Santri.',
  });

  return (
    <>
      <PageBanner
        eyebrow={childFriendlyPesantrenContent.eyebrow}
        title={childFriendlyPesantrenContent.headline}
        subtitle="Membangun suasana belajar berasrama maupun harian yang mengedepankan kasih sayang, keteladanan adab, pencegahan perundungan, dan kemitraan erat bersama orang tua."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Tentang Kami', to: '/tentang' },
          { label: 'Pesantren Ramah Anak' },
        ]}
      />

      {/* Editorial Opening & Signature Quote */}
      <section className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
              Amanah Pendidikan & Perlindungan Santri
            </p>
            <blockquote className="py-6 border-y border-[#052E20]/14">
              <p className="font-quote text-3xl sm:text-[34px] italic text-[#052E20] leading-[1.22]">
                “{childFriendlyPesantrenContent.leadQuote}”
              </p>
            </blockquote>
            <div className="space-y-4 text-sm sm:text-base text-[#171717]/80 leading-[1.85]">
              {childFriendlyPesantrenContent.introParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 relative bg-[#08452E] text-[#F2F7F3] p-8 sm:p-10 border border-[#126448] flex flex-col justify-between overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-36 bg-pqps-arches opacity-85 pointer-events-none"
            />
            <div className="relative space-y-5">
              <div className="w-12 h-12 bg-[#052E20] border border-[#C5F65C]/35 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-[#C5F65C]" aria-hidden="true" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] leading-tight">
                Ketenangan Hati Orang Tua adalah Prioritas Kami.
              </h2>
              <p className="text-sm text-[#F2F7F3]/82 leading-relaxed">
                Pendidikan ramah anak di PQPS tidak hanya bermakna menjaga keamanan fisik dan
                emosional santri, tetapi juga menghadirkan pembinaan yang menghargai potensi anak,
                mendorong kreativitas, serta menjaga keseimbangan antara belajar, ibadah, istirahat,
                dan rekreasi mendidik.
              </p>
            </div>

            <div className="relative pt-6 mt-8 border-t border-[#F2F7F3]/15 space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
                Transparansi Komitmen Lembaga
              </p>
              <p className="text-xs text-[#F2F7F3]/75 leading-relaxed">
                {childFriendlyPesantrenContent.certificationNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7 Core Pillars of Child-Friendly Pesantren at PQPS */}
      <section className="bg-[#FFFFFF] py-16 sm:py-22 border-t border-[#052E20]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
              Cakupan Pendidikan Ramah Anak di PQPS
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20] leading-[1.12]">
              Tujuh Pilar Pendampingan dan Kebahagiaan Santri.
            </h2>
            <p className="text-sm sm:text-base text-[#171717]/75 leading-relaxed">
              Setiap pilar saling melengkapi agar santri bertumbuh dalam iman, ilmu, adab, rasa
              aman, dan kegembiraan masa belajar.
            </p>
          </div>

          <div className="divide-y divide-[#052E20]/12 border-y border-[#052E20]/12">
            {childFriendlyPesantrenContent.pillars.map((pillar) => (
              <div
                key={pillar.number}
                className="py-7 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
              >
                <div className="lg:col-span-2 flex items-center gap-3">
                  <span className="text-2xl font-extrabold text-[#126448] tabular-nums">
                    {pillar.number}
                  </span>
                  <span aria-hidden="true" className="h-[2px] w-6 bg-[#00B5B9]" />
                </div>

                <div className="lg:col-span-4 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
                    {pillar.tag}
                  </p>
                  <h3 className="text-xl font-extrabold text-[#052E20] leading-snug">
                    {pillar.title}
                  </h3>
                </div>

                <div className="lg:col-span-6 space-y-3">
                  <p className="text-sm sm:text-[15px] text-[#171717]/78 leading-[1.8]">
                    {pillar.description}
                  </p>
                  {pillar.linkTo && (
                    <Link
                      to={pillar.linkTo}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#08452E] hover:text-[#00B5B9] transition-colors"
                    >
                      <span>Pelajari program terkait</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Consultation & Admission CTA Band */}
      <section className="relative bg-[#052E20] text-[#F2F7F3] py-16 sm:py-20 border-t border-[#126448] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40 bg-pqps-arches opacity-85 pointer-events-none"
        />
        <GeometricCornerOrnament size="sm" className="opacity-80" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
              <HeartHandshake className="w-4 h-4" aria-hidden="true" />
              <span>Kemitraan Pondok & Orang Tua · {siteConfig.abbreviation}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] leading-tight">
              Ingin Berdiskusi Tentang Pendampingan Santri di PQPS?
            </h2>
            <p className="text-sm sm:text-base text-[#F2F7F3]/80 leading-relaxed">
              Admin pendaftaran PQPS siap menjawab pertanyaan Bapak/Ibu mengenai sistem kemusyrifan,
              komunikasi wali santri, hingga penyesuaian jenjang pendidikan Tahun Pelajaran{' '}
              {siteConfig.academicYear}.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              to="/ppdb"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors whitespace-nowrap"
            >
              <span>Informasi PPDB {siteConfig.academicYear}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={buildWhatsAppLink(
                0,
                'Assalamu’alaikum, saya ingin berkonsultasi mengenai sistem pendampingan santri dan komitmen Pesantren Ramah Anak di Pondok Qur’an Para Sahabat.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#F2F7F3]/30 hover:border-[#C5F65C] text-[#FFFFFF] hover:text-[#C5F65C] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
              <span>Konsultasi via WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
