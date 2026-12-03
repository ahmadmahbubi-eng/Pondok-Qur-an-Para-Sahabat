import { Link } from 'react-router-dom';
import { ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { educationUnits } from '../data/educationUnits';
import { signaturePrograms } from '../data/programs';
import { buildWhatsAppLink, contactInfo } from '../data/contact';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const activeUnits = educationUnits.filter((u) => u.published);
  const activePrograms = signaturePrograms.filter((p) => p.published);

  return (
    <footer className="relative bg-[#071F17] text-[#F2F7F3] border-t border-[#126448]/60 overflow-hidden no-print">
      {/* Signature Repeated Arches Band at Bottom of Footer */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-56 bg-pqps-arches opacity-90 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,#071F17_0%,rgba(7,31,23,0.92)_60%,rgba(5,46,32,0.88)_100%)] pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-[#F2F7F3]/12">
          {/* Column 1: Institutional Identity */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" aria-label={siteConfig.institutionTitleCase}>
              <BrandLogo surface="dark" />
            </Link>
            <p className="font-quote text-xl italic text-[#C5F65C] leading-snug">
              “{siteConfig.officialMotto}”
            </p>
            <p className="text-sm text-[#F2F7F3]/75 leading-relaxed max-w-sm">
              Lembaga pendidikan Islam yang berfokus pada pembinaan iman, ilmu, adab, akhlak,
              tahsin, tahfizhul Qur’an, bahasa Arab, serta kemandirian santri.
            </p>
            <div className="pt-2 space-y-2 text-sm text-[#F2F7F3]/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#00B5B9] mt-1 shrink-0" aria-hidden="true" />
                <span>{contactInfo.fullAddress}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Navigasi Utama & PPDB */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F2F7F3]/80">
              <li>
                <Link to="/" className="hover:text-[#C5F65C] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/tentang" className="hover:text-[#C5F65C] transition-colors">
                  Tentang PQPS
                </Link>
              </li>
              <li>
                <Link to="/pesantren-ramah-anak" className="hover:text-[#C5F65C] transition-colors">
                  Pesantren Ramah Anak
                </Link>
              </li>
              <li>
                <Link to="/kehidupan-santri" className="hover:text-[#C5F65C] transition-colors">
                  Kehidupan Santri
                </Link>
              </li>
              <li>
                <Link to="/ppdb" className="hover:text-[#C5F65C] transition-colors">
                  PPDB {siteConfig.academicYear}
                </Link>
              </li>
              <li>
                <Link to="/brosur" className="hover:text-[#C5F65C] transition-colors">
                  Brosur Digital
                </Link>
              </li>
              <li>
                <Link to="/hubungi-kami" className="hover:text-[#C5F65C] transition-colors">
                  Hubungi Kami
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Unit Pendidikan */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
              Unit Pendidikan
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F2F7F3]/80">
              {activeUnits.map((unit) => (
                <li key={unit.id}>
                  <Link
                    to={`/pendidikan/${unit.slug}`}
                    className="hover:text-[#C5F65C] transition-colors"
                  >
                    {unit.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/pendidikan"
                  className="text-[#00B5B9] hover:text-[#C5F65C] font-medium transition-colors"
                >
                  Semua Jenjang →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Program Unggulan */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
              Program
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F2F7F3]/80">
              {activePrograms.map((program) => (
                <li key={program.id}>
                  <Link
                    to={`/program/${program.slug}`}
                    className="hover:text-[#C5F65C] transition-colors"
                  >
                    {program.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: WhatsApp & Media Sosial Resmi */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
              Kontak Resmi
            </h3>
            <div className="space-y-2.5 text-sm">
              {contactInfo.whatsappAdmins.map((admin, index) => (
                <a
                  key={admin.id}
                  href={buildWhatsAppLink(index === 0 ? 0 : 1)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-[#F2F7F3]/85 hover:text-[#C5F65C] transition-colors tabular-nums"
                >
                  <MessageCircle className="w-4 h-4 text-[#C5F65C] shrink-0" aria-hidden="true" />
                  <span>{admin.displayPhone}</span>
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-[#F2F7F3]/12 space-y-2 text-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00B5B9]">
                Media Sosial
              </p>
              <a
                href={contactInfo.socialMedia.facebook.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#F2F7F3]/80 hover:text-[#C5F65C] transition-colors"
              >
                <span>Facebook</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
              <a
                href={contactInfo.socialMedia.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#F2F7F3]/80 hover:text-[#C5F65C] transition-colors"
              >
                <span>Instagram</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
              <a
                href={contactInfo.socialMedia.youtube.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#F2F7F3]/80 hover:text-[#C5F65C] transition-colors"
              >
                <span>YouTube · parasahabat tv</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Privacy Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F2F7F3]/60">
          <p>
            © {currentYear} {siteConfig.institutionTitleCase} ({siteConfig.abbreviation}). Seluruh
            hak cipta dilindungi.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/kebijakan-privasi" className="hover:text-[#C5F65C] transition-colors">
              Kebijakan Privasi & Perlindungan Data Santri
            </Link>
            <span aria-hidden="true" className="text-[#00B5B9]/60">
              ·
            </span>
            <Link to="/ppdb" className="hover:text-[#C5F65C] transition-colors">
              PPDB {siteConfig.academicYear}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
