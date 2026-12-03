import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, MessageCircle } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { getProgramBySlug, signaturePrograms } from '../data/programs';
import { buildWhatsAppLink } from '../data/contact';

export function ProgramDetailPage() {
  const { slug = '' } = useParams();
  const program = getProgramBySlug(slug);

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

  const otherPrograms = signaturePrograms.filter((p) => p.published && p.slug !== program.slug);

  return (
    <>
      <PageBanner
        eyebrow={`Program Unggulan · ${program.code}`}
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
          <div className="lg:col-span-8 space-y-10">
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                Gambaran Program
              </p>
              <p className="font-quote text-2xl sm:text-3xl italic text-[#052E20] leading-snug">
                {program.editorialLead}
              </p>
            </div>

            <div className="pt-8 border-t border-[#052E20]/12 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#052E20]">
                Fokus Pembinaan Utama
              </h2>
              <ul className="space-y-4">
                {program.focusPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm sm:text-base text-[#171717]/82 leading-relaxed"
                  >
                    <span className="mt-1 inline-flex items-center justify-center w-5 h-5 bg-[#08452E] text-[#C5F65C] shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-7 space-y-3">
              <p className="text-xs uppercase tracking-[0.14em] text-[#00B5B9] font-bold">
                Keterkaitan dengan Perjalanan Pendidikan
              </p>
              <p className="text-sm sm:text-[15px] text-[#171717]/80 leading-relaxed">
                {program.connectionToJourney}
              </p>
            </div>
          </div>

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
                  <ArrowRight className="w-4 h-4" />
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
                  <MessageCircle className="w-4 h-4 text-[#C5F65C]" />
                  <span>WhatsApp Admin</span>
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
                      className="py-3 flex items-center justify-between text-sm font-semibold text-[#052E20] hover:text-[#126448]"
                    >
                      <span>{other.name}</span>
                      <ArrowRight className="w-4 h-4 text-[#00B5B9]" />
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
