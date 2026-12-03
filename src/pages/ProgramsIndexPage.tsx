import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { signaturePrograms } from '../data/programs';

export function ProgramsIndexPage() {
  usePageSeo({
    title: 'Program Unggulan — Tahsin, Tahfizh, Bahasa Arab, Adab & Kitab Kuning',
    description:
      'Enam program unggulan Pondok Qur’an Para Sahabat (PQPS): Tahsin Al-Qur’an, Tahfizhul Qur’an, Bahasa Arab, Adab dan Akhlak, Kitab Kuning, serta Kemandirian dan Life Skills.',
  });

  const activePrograms = signaturePrograms
    .filter((p) => p.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <>
      <PageBanner
        eyebrow="Program Unggulan PQPS"
        title="Pembinaan Terpadu Ilmu, Al-Qur’an, dan Karakter."
        subtitle="Enam program utama yang dirancang saling menguatkan dalam membina keimanan, bacaan dan hafalan Al-Qur’an, bahasa Arab, keilmuan Islam, serta kemandirian santri."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Program Unggulan' },
        ]}
      />

      <section className="relative bg-[#F2F7F3] py-16 sm:py-22 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40 bg-pqps-arches-light opacity-90 pointer-events-none"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activePrograms.map((program) => (
            <article
              key={program.id}
              className="bg-[#FFFFFF] border border-[#052E20]/12 hover:border-[#126448] transition-colors p-8 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <p className="text-xl font-extrabold text-[#126448] tabular-nums">
                    {program.code}
                  </p>
                  <span aria-hidden="true" className="h-[2px] w-6 bg-[#00B5B9]" />
                </div>
                <h2 className="text-2xl font-extrabold text-[#052E20]">{program.name}</h2>
                <p className="text-sm text-[#171717]/78 leading-relaxed">{program.editorialLead}</p>
              </div>
              <div className="pt-4 border-t border-[#052E20]/10">
                <Link
                  to={`/program/${program.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#08452E] hover:text-[#00B5B9]"
                >
                  <span>Pelajari Detail Program</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
