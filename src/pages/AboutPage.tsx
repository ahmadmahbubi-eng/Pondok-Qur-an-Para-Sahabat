import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { useCms } from '../context/CmsContext';
import { pillarsContent } from '../data/institution';

export function AboutPage() {
  const { cms } = useCms();
  const { site, profile, leadership, contacts } = cms;

  usePageSeo({
    title: `Tentang ${site.institutionTitleCase} (${site.abbreviation})`,
    description: `Mengenal profil, filosofi pendidikan, serta sambutan Pimpinan ${site.institutionTitleCase} (${site.abbreviation}) di ${contacts.fullAddress}.`,
  });

  return (
    <>
      <PageBanner
        eyebrow={`Tentang ${site.abbreviation}`}
        title={`Mengenal ${site.institutionTitleCase}`}
        subtitle={`“${site.officialMotto}” — Pendidikan yang menempatkan adab sebelum ilmu dan keteladanan sebelum pengajaran.`}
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
              {profile.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20] leading-[1.12]">
              {profile.headlineLine1}
              <span className="block text-[#126448] mt-1">{profile.headlineLine2}</span>
            </h2>
            <div className="space-y-5 text-[15px] sm:text-base text-[#171717]/80 leading-[1.85] max-w-2xl">
              {profile.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {profile.historyEnabled && profile.historyText && (
              <div id="sejarah" className="pt-6 border-t border-[#052E20]/12 space-y-3">
                <h3 className="text-xl font-extrabold text-[#052E20]">Sejarah Singkat</h3>
                <p className="text-sm sm:text-base text-[#171717]/80 leading-[1.85] whitespace-pre-line">
                  {profile.historyText}
                </p>
              </div>
            )}

            {profile.visionEnabled && (profile.visionText || profile.missionItems.length > 0) && (
              <div id="visi-misi" className="pt-6 border-t border-[#052E20]/12 space-y-4">
                <h3 className="text-xl font-extrabold text-[#052E20]">Visi dan Misi</h3>
                {profile.visionText && (
                  <p className="text-sm sm:text-base text-[#052E20] font-semibold leading-relaxed">
                    {profile.visionText}
                  </p>
                )}
                {profile.missionItems.length > 0 && (
                  <ul className="space-y-2 text-sm text-[#171717]/80 list-disc pl-5">
                    {profile.missionItems.map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#052E20]/12 p-8 space-y-6">
            <p className="text-xs uppercase tracking-[0.16em] text-[#00B5B9] font-bold">
              Identitas Resmi Lembaga
            </p>
            <dl className="divide-y divide-[#052E20]/10 text-sm">
              <div className="py-3.5">
                <dt className="text-xs text-[#171717]/55 uppercase tracking-wider">Nama Lembaga</dt>
                <dd className="mt-1 font-bold text-[#052E20]">{site.institutionTitleCase}</dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#171717]/55 uppercase tracking-wider">Singkatan Resmi</dt>
                <dd className="mt-1 font-bold text-[#052E20]">{site.abbreviation}</dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#171717]/55 uppercase tracking-wider">Motto Resmi</dt>
                <dd className="mt-1 font-quote text-xl italic text-[#08452E]">
                  “{site.officialMotto}”
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#171717]/55 uppercase tracking-wider">Alamat</dt>
                <dd className="mt-1 text-[#171717]/80 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#00B5B9] mt-0.5 shrink-0" />
                  <span>{contacts.fullAddress}</span>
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
            Filosofi Pendidikan {site.abbreviation}
          </p>
          <blockquote className="font-quote text-3xl sm:text-5xl italic font-medium leading-[1.18] text-[#FFFFFF]">
            “{site.philosophyLine1}
            <br />
            {site.philosophyLine2}”
          </blockquote>
          <p className="text-sm sm:text-base text-[#F2F7F3]/80 max-w-2xl mx-auto leading-relaxed">
            Setiap proses pendidikan di {site.institutionTitleCase} berangkat dari keyakinan bahwa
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

      {/* Sambutan Pimpinan — Editorial Layout Without Photo Box, Single Signature */}
      {leadership.visible && (
        <section id="sambutan" className="bg-[#F2F7F3] py-16 sm:py-22 border-t border-[#052E20]/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
              {leadership.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20] leading-tight">
              {leadership.headlineLine1}
              <span className="block text-[#126448] mt-1">{leadership.headlineLine2}</span>
            </h2>
            <div className="pt-5 border-t border-[#052E20]/14 space-y-5 text-base text-[#171717]/82 leading-[1.85]">
              <p className="font-quote text-2xl italic text-[#08452E]">{leadership.opening}</p>
              {leadership.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="pt-6 border-t border-[#052E20]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-lg font-extrabold text-[#052E20]">{leadership.leaderName}</p>
                <p className="text-sm text-[#126448]">{leadership.leaderRole}</p>
              </div>
              <Link
                to="/ppdb"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C5F65C] text-[#052E20] text-sm font-bold hover:bg-[#d5fa82] transition-colors whitespace-nowrap"
              >
                <span>Informasi PPDB {site.academicYear}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
