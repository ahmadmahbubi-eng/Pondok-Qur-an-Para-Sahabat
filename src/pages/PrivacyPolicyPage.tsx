import { Link } from 'react-router-dom';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { siteConfig } from '../config/siteConfig';
import { buildWhatsAppLink } from '../data/contact';

export function PrivacyPolicyPage() {
  usePageSeo({
    title: 'Kebijakan Privasi & Perlindungan Data Santri — PQPS',
    description:
      'Kebijakan privasi resmi Pondok Qur’an Para Sahabat (PQPS) terkait perlindungan data calon santri, izin orang tua/wali dalam publikasi dokumentasi, dan penghapusan data.',
  });

  return (
    <>
      <PageBanner
        eyebrow="Privasi & Keamanan"
        title="Kebijakan Privasi & Perlindungan Data Santri"
        subtitle={`Komitmen ${siteConfig.institutionTitleCase} (${siteConfig.abbreviation}) dalam menjaga keamanan informasi keluarga dan privasi anak.`}
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Kebijakan Privasi' },
        ]}
      />

      <section className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-[15px] text-[#171717]/82 leading-[1.85]">
          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#052E20]">
              1. Prinsip Perlindungan Data Anak dan Keluarga
            </h2>
            <p>
              Pondok Qur’an Para Sahabat (PQPS) menghormati privasi setiap calon santri, santri, dan
              orang tua/wali. Website publik PQPS tidak mengumpulkan dokumen kependudukan sensitif
              (seperti salinan KK, KTP, atau Akta Kelahiran) melalui formulir publik sebelum sistem
              backend terautentikasi, terenkripsi, dan teruji tersedia secara resmi.
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-[#052E20]/12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#052E20]">
              2. Pengelolaan Data Formulir PPDB Versi Pertama
            </h2>
            <p>
              Pada versi pertama website ini, formulir PPDB berjalan dalam mode pratinjau untuk
              membantu orang tua menyusun ringkasan pendaftaran. Data yang diketikkan tidak disimpan
              di penyimpanan lokal peramban (<code className="text-xs">localStorage</code>) dan
              tidak ditampilkan kepada publik. Pengiriman data pendaftaran aktual dilakukan atas
              persetujuan langsung orang tua/wali menuju nomor WhatsApp resmi Admin Pendaftaran PQPS.
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-[#052E20]/12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#052E20]">
              3. Izin Orang Tua dalam Publikasi Dokumentasi
            </h2>
            <p>
              Setiap publikasi foto, video, maupun testimoni yang melibatkan santri dan keluarga
              PQPS pada website maupun kanal media resmi dilakukan dengan memperhatikan izin orang
              tua/wali serta prinsip perlindungan privasi anak.
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-[#052E20]/12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#052E20]">
              4. Permintaan Perubahan atau Penghapusan Data
            </h2>
            <p>
              Orang tua atau wali santri berhak meminta pembaruan maupun penghapusan data pribadi
              atau dokumentasi anak dari kanal resmi PQPS kapan saja dengan menghubungi Admin Resmi
              PQPS.
            </p>
            <div className="pt-3 flex flex-wrap items-center gap-4">
              <a
                href={buildWhatsAppLink(
                  0,
                  'Assalamu’alaikum, saya ingin mengajukan pertanyaan terkait privasi atau penghapusan data di Pondok Qur’an Para Sahabat.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors"
              >
                Hubungi Admin Resmi PQPS
              </a>
              <Link
                to="/hubungi-kami"
                className="text-sm font-bold text-[#08452E] hover:text-[#00B5B9] underline"
              >
                Lihat Halaman Kontak
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
