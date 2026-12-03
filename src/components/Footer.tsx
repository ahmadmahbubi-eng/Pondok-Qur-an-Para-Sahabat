import { Link } from 'react-router-dom';
import { ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { cms } = useCms();
  const activeUnits = cms.educationUnits.filter((u) => u.published);
  const activePrograms = cms.programs.filter((p) => p.published);
  const activeFooterNav = cms.footerNavigation.filter((n) => n.enabled);

  return (
    <footer
      style={{ backgroundColor: 'var(--pqps-footer-bg, #071F17)' }}
      className="relative text-[#F2F7F3] border-t border-[#126448]/60 overflow-hidden no-print"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-56 bg-pqps-arches opacity-90 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,31,23,0.92)_0%,rgba(7,31,23,0.88)_60%,rgba(5,46,32,0.86)_100%)] pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-[#F2F7F3]/12">
          {/* Column 1: Institutional Identity */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" aria-label={cms.site.institutionTitleCase}>
              <BrandLogo surface="dark" />
            </Link>
            <p className="font-quote text-xl italic text-[#C5F65C] leading-snug">
              “{cms.site.officialMotto}”
            </p>
            <p className="text-sm text-[#F2F7F3]/75 leading-relaxed max-w-sm">
              {cms.site.footerSummary}
            </p>
            <div className="pt-2 space-y-2 text-sm text-[#F2F7F3]/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#00B5B9] mt-1 shrink-0" aria-hidden="true" />
                <span>{cms.contacts.fullAddress}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Navigasi */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F2F7F3]/80">
              {activeFooterNav.map((item) => (
                <li key={item.to + item.label}>
                  <Link to={item.to} className="hover:text-[#C5F65C] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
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
              {cms.contacts.whatsappAdmins.map((admin) => (
                <a
                  key={admin.id}
                  href={`https://wa.me/${admin.waNumber}`}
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
                href={cms.contacts.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#F2F7F3]/80 hover:text-[#C5F65C] transition-colors"
              >
                <span>Facebook</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
              <a
                href={cms.contacts.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#F2F7F3]/80 hover:text-[#C5F65C] transition-colors"
              >
                <span>Instagram</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
              <a
                href={cms.contacts.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#F2F7F3]/80 hover:text-[#C5F65C] transition-colors"
              >
                <span>YouTube · {cms.contacts.youtubeHandle}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Privacy Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F2F7F3]/60">
          <p>
            © {currentYear} {cms.site.institutionTitleCase} ({cms.site.abbreviation}). Seluruh hak
            cipta dilindungi.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/kebijakan-privasi" className="hover:text-[#C5F65C] transition-colors">
              Kebijakan Privasi & Perlindungan Data Santri
            </Link>
            <span aria-hidden="true" className="text-[#00B5B9]/60">
              ·
            </span>
            <Link to="/ppdb" className="hover:text-[#C5F65C] transition-colors">
              PPDB {cms.site.academicYear}
            </Link>
            <span aria-hidden="true" className="text-[#00B5B9]/60">
              ·
            </span>
            <Link to="/admin/login" className="hover:text-[#C5F65C] transition-colors">
              Admin CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
