import { ExternalLink } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { beyondClassroomContent, studentSuppliesContent } from '../data/institution';
import { contactInfo } from '../data/contact';

export function StudentLifePage() {
  usePageSeo({
    title: 'Kehidupan Santri — Pembinaan di Luar Kelas & Perlengkapan Santri',
    description:
      'Kehidupan santri Pondok Qur’an Para Sahabat (PQPS): target pembinaan di luar kelas, perlengkapan santri berdasarkan brosur resmi, serta kanal dokumentasi resmi lembaga.',
  });

  return (
    <>
      <PageBanner
        eyebrow="Kehidupan Santri PQPS"
        title="Belajar, Bertumbuh, dan Menjalani Kehidupan Bersama Al-Qur’an."
        subtitle="Pembinaan keseharian santri yang menyeimbangkan keilmuan, kemandirian, keterampilan hidup, dan kepedulian sosial."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Kehidupan Santri' },
        ]}
      />

      {/* Beyond the Classroom */}
      <section className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
              Target Pencapaian di Luar Kelas
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20]">
              {beyondClassroomContent.headline}
            </h2>
            <p className="text-sm sm:text-base text-[#171717]/78 leading-relaxed">
              {beyondClassroomContent.narrative}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {beyondClassroomContent.items.map((item, idx) => (
              <div
                key={item.id}
                className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.12em] text-[#00B5B9] font-bold">
                    {item.category}
                  </span>
                  <span className="text-[#126448]/60 font-bold tabular-nums">0{idx + 1}</span>
                </div>
                <h3 className="text-xl font-extrabold text-[#052E20]">{item.title}</h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Perlengkapan Santri */}
      <section className="bg-[#FFFFFF] py-16 sm:py-22 border-y border-[#052E20]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
              Perlengkapan Santri
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20]">
              {studentSuppliesContent.headline}
            </h2>
            <p className="text-sm text-[#171717]/75 leading-relaxed">
              {studentSuppliesContent.distinctionNote}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {studentSuppliesContent.items.map((item, idx) => (
              <div
                key={item.id}
                className="bg-[#F2F7F3] border border-[#052E20]/10 p-6 space-y-2"
              >
                <p className="text-xs text-[#126448] font-extrabold tabular-nums">0{idx + 1}</p>
                <h3 className="text-xl font-bold text-[#052E20]">{item.name}</h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Official Documentation Channels */}
      <section className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-[#052E20] text-[#F2F7F3] border border-[#126448] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-32 bg-pqps-arches opacity-80 pointer-events-none"
            />
            <div className="relative lg:col-span-7 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                Dokumentasi Resmi & Privasi Santri
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] leading-tight">
                Ikuti Dokumentasi Kegiatan Asli di Kanal Resmi PQPS.
              </h2>
              <p className="text-sm text-[#F2F7F3]/78 leading-relaxed">
                Galeri foto dan video pada website ini hanya menampilkan dokumentasi asli Pondok
                Qur’an Para Sahabat yang telah memperoleh izin orang tua serta menjaga privasi anak.
                Jadwal kegiatan harian resmi akan ditampilkan setelah dikonfirmasi melalui sistem
                pengelolaan konten lembaga.
              </p>
            </div>

            <div className="relative lg:col-span-5 space-y-3">
              <a
                href={contactInfo.socialMedia.facebook.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 bg-[#08452E] hover:bg-[#126448] border border-[#C5F65C]/30 text-sm font-semibold transition-colors"
              >
                <span>Facebook · {contactInfo.socialMedia.facebook.handle}</span>
                <ExternalLink className="w-4 h-4 text-[#C5F65C]" />
              </a>
              <a
                href={contactInfo.socialMedia.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 bg-[#08452E] hover:bg-[#126448] border border-[#C5F65C]/30 text-sm font-semibold transition-colors"
              >
                <span>Instagram · {contactInfo.socialMedia.instagram.handle}</span>
                <ExternalLink className="w-4 h-4 text-[#C5F65C]" />
              </a>
              <a
                href={contactInfo.socialMedia.youtube.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 bg-[#08452E] hover:bg-[#126448] border border-[#C5F65C]/30 text-sm font-semibold transition-colors"
              >
                <span>YouTube · {contactInfo.socialMedia.youtube.handle}</span>
                <ExternalLink className="w-4 h-4 text-[#C5F65C]" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
