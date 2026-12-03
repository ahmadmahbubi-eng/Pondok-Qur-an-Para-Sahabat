import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { siteConfig } from '../config/siteConfig';
import { aboutContent, leadershipGreeting, pillarsContent } from '../data/institution';
import { contactInfo } from '../data/contact';

export function AboutPage() {
  usePageSeo({
    title: 'Tentang Pondok Qur’an Para Sahabat (PQPS)',
    description:
      'Mengenal profil, filosofi pendidikan, enam pilar pembinaan, serta sambutan Pimpinan Pondok Qur’an Para Sahabat (PQPS) di Muara Tembesi, Batang Hari, Jambi.',
  });

  return (
    <>
      <PageBanner
        eyebrow={`Tentang ${siteConfig.abbreviation}`}
        title="Mengenal Pondok Qur’an Para Sahabat"
        subtitle={`“${siteConfig.officialMotto}” — Pendidikan yang menempatkan adab sebelum ilmu dan keteladanan sebelum pengajaran.`}
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Tentang Kami' },
        ]}
      />

      {/* Profil Pondok */}
      <section id="profil" className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
              Profil Lembaga
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20] leading-[1.12]">
              {aboutContent.headlineLine1}
              <span className="block text-[#126448] mt-1">{aboutContent.headlineLine2}</span>
            </h2>
            <div className="space-y-5 text-[15px] sm:text-base text-[#171717]/80 leading-[1.85] max-w-2xl">
              {aboutContent.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#052E20]/12 p-8 space-y-6">
            <p className="text-xs uppercase tracking-[0.16em] text-[#00B5B9] font-bold">
              Identitas Resmi Lembaga
            </p>
            <dl className="divide-y divide-[#052E20]/10 text-sm">
              <div className="py-3.5">
                <dt className="text-xs text-[#171717]/55 uppercase tracking-wider">Nama Lembaga</dt>
                <dd className="mt-1 font-bold text-[#052E20]">{siteConfig.institutionTitleCase}</dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#171717]/55 uppercase tracking-wider">Singkatan Resmi</dt>
                <dd className="mt-1 font-bold text-[#052E20]">{siteConfig.abbreviation}</dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#171717]/55 uppercase tracking-wider">Motto Resmi</dt>
                <dd className="mt-1 font-quote text-xl italic text-[#08452E]">
                  “{siteConfig.officialMotto}”
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#171717]/55 uppercase tracking-wider">Pimpinan</dt>
                <dd className="mt-1 font-semibold text-[#171717]">
                  {leadershipGreeting.leaderName}
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#171717]/55 uppercase tracking-wider">Alamat</dt>
                <dd className="mt-1 text-[#171717]/80 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#00B5B9] mt-0.5 shrink-0" />
                  <span>{contactInfo.fullAddress}</span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Filosofi Pendidikan */}
      <section
        id="filosofi"
        className="relative bg-[#08452E] text-[#F2F7F3] py-20 border-y border-[#126448] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-36 bg-pqps-arches opacity-90 pointer-events-none"
        />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C5F65C]">
            Filosofi Pendidikan PQPS
          </p>
          <blockquote className="font-quote text-3xl sm:text-5xl italic font-medium leading-[1.18] text-[#FFFFFF]">
            “{siteConfig.educationalPhilosophy.line1}
            <br />
            {siteConfig.educationalPhilosophy.line2}”
          </blockquote>
          <p className="text-sm sm:text-base text-[#F2F7F3]/80 max-w-2xl mx-auto leading-relaxed">
            Setiap proses pendidikan di Pondok Qur’an Para Sahabat berangkat dari keyakinan bahwa
            keberkahan ilmu lahir dari keimanan yang kokoh, adab yang terjaga, dan keteladanan yang
            hidup setiap hari.
          </p>
        </div>
      </section>

      {/* Enam Pilar Pendidikan */}
      <section className="bg-[#FFFFFF] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
              Pilar Pembinaan
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20]">
              {pillarsContent.headline}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pillarsContent.items.map((pillar) => (
              <div
                key={pillar.number}
                className="bg-[#F2F7F3] border border-[#052E20]/10 p-7 space-y-3"
              >
                <p className="text-xl font-extrabold text-[#126448] tabular-nums">
                  {pillar.number}
                </p>
                <h3 className="text-xl font-bold text-[#052E20]">{pillar.title}</h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sambutan Pimpinan */}
      <section id="sambutan" className="bg-[#F2F7F3] py-16 sm:py-22 border-t border-[#052E20]/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
            {leadershipGreeting.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20] leading-tight">
            {leadershipGreeting.headlineLine1} {leadershipGreeting.headlineLine2}
          </h2>
          <div className="pt-4 border-t border-[#052E20]/14 space-y-5 text-base text-[#171717]/82 leading-[1.85]">
            <p className="font-quote text-2xl italic text-[#08452E]">
              {leadershipGreeting.opening}
            </p>
            {leadershipGreeting.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="pt-6 border-t border-[#052E20]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-lg font-extrabold text-[#052E20]">
                {leadershipGreeting.leaderName}
              </p>
              <p className="text-sm text-[#171717]/68">{leadershipGreeting.leaderRole}</p>
            </div>
            <Link
              to="/ppdb"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C5F65C] text-[#052E20] text-sm font-bold hover:bg-[#d5fa82] transition-colors"
            >
              <span>Informasi PPDB {siteConfig.academicYear}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {leadershipGreeting.publicationStatus === 'draft' && (
            <p className="text-xs text-[#171717]/55">
              Status Naskah: Draft · {leadershipGreeting.draftNotice}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
