import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type NavItem } from '../config/siteConfig';
import { useCms } from '../context/CmsContext';
import { BrandLogo } from './BrandLogo';
import { buildWhatsAppLink } from '../data/contact';

export function Header() {
  const location = useLocation();
  const { cms } = useCms();
  const [dismissedAnnouncement, setDismissedAnnouncement] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  const showAnnouncement = cms.site.announcementBarEnabled && !dismissedAnnouncement;
  const visibleNavItems: NavItem[] = cms.navigation.filter((item) => item.enabled);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenMenuId(null);
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const activeMegaItem = visibleNavItems.find(
    (item) => item.id === openMenuId && item.children && item.children.some((c) => c.enabled)
  );

  return (
    <div ref={headerRef} className="sticky top-0 z-40 no-print">
      {/* Announcement Bar — Deep Forest with Electric Lime CTA */}
      {showAnnouncement && (
        <div
          className="text-[#F2F7F3] border-b border-[#126448]/60"
          style={{ backgroundColor: 'var(--pqps-deep-forest, #052E20)' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
              <span className="font-medium tracking-wide text-[#F2F7F3]">
                {cms.site.announcementBarText}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#00B5B9]">
                ·
              </span>
              <Link
                to={cms.site.announcementBarCtaTo}
                className="inline-flex items-center gap-1 font-semibold text-[#C5F65C] hover:text-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 underline underline-offset-4 decoration-[#C5F65C]/60"
              >
                <span>{cms.site.announcementBarCtaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setDismissedAnnouncement(true)}
              aria-label="Tutup pengumuman"
              className="p-1 text-[#F2F7F3]/70 hover:text-[#C5F65C] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Sticky Header — Clean 3-Zone Top Bar Contract */}
      <header
        style={{ backgroundColor: 'var(--pqps-header-bg, #FFFFFF)' }}
        className={`transition-all duration-200 border-b ${
          scrolled
            ? 'backdrop-blur-md border-[#052E20]/12 shadow-[0_4px_20px_rgba(5,46,32,0.08)]'
            : 'border-[#052E20]/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[74px] flex items-center justify-between gap-8">
          {/* Zone 1: Official PQPS Brand Logo */}
          <Link
            to="/"
            className="focus-visible:outline-[#00B5B9] shrink-0"
            aria-label={`${cms.site.institutionTitleCase} — Beranda`}
          >
            <BrandLogo surface="light" compact />
          </Link>

          {/* Zone 2: Desktop Single-Line Navigation */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-6 xl:gap-7"
          >
            {visibleNavItems.map((item) => {
              const enabledChildren = item.children?.filter((c) => c.enabled) ?? [];
              const hasDropdown = enabledChildren.length > 0;
              const isCurrent =
                item.to === '/'
                  ? location.pathname === '/'
                  : item.to
                  ? location.pathname.startsWith(item.to)
                  : false;

              if (!hasDropdown) {
                return (
                  <Link
                    key={item.id}
                    to={item.to || '/'}
                    onMouseEnter={() => setOpenMenuId(null)}
                    className={`text-sm font-semibold whitespace-nowrap shrink-0 py-2 transition-colors border-b-2 ${
                      isCurrent
                        ? 'text-[#052E20] border-[#00B5B9]'
                        : 'text-[#171717]/75 border-transparent hover:text-[#08452E] hover:border-[#126448]/35'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              }

              const isOpen = openMenuId === item.id;
              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => setOpenMenuId(item.id)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenuId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    className={`inline-flex items-center gap-1 text-sm font-semibold whitespace-nowrap shrink-0 py-2 transition-colors border-b-2 ${
                      isCurrent || isOpen
                        ? 'text-[#052E20] border-[#00B5B9]'
                        : 'text-[#171717]/75 border-transparent hover:text-[#08452E]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#08452E]' : 'text-[#171717]/45'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Electric Lime Primary CTA + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/ppdb"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-[#052E20] bg-[#C5F65C] hover:bg-[#d5fa82] transition-colors whitespace-nowrap shrink-0"
            >
              Daftar Santri Baru
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#052E20] border border-[#052E20]/20 hover:bg-[#F2F7F3] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu Panel */}
        <AnimatePresence>
          {activeMegaItem && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onMouseLeave={() => setOpenMenuId(null)}
              className="hidden lg:block absolute left-0 right-0 top-full bg-[#FFFFFF] border-b border-[#052E20]/15 shadow-[0_20px_48px_rgba(5,46,32,0.14)]"
            >
              <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-12 gap-8">
                <div className="col-span-4 pr-6 border-r border-[#052E20]/10 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#00B5B9] mb-2">
                      {cms.site.abbreviation} · {cms.site.academicYear}
                    </p>
                    <h3 className="text-2xl font-bold text-[#052E20] mb-2">
                      {activeMegaItem.label}
                    </h3>
                    <p className="font-quote italic text-base text-[#08452E]/80 leading-relaxed">
                      “{cms.site.officialMotto}”
                    </p>
                  </div>
                  {activeMegaItem.to && (
                    <Link
                      to={activeMegaItem.to}
                      onClick={() => setOpenMenuId(null)}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#08452E] hover:text-[#00B5B9] transition-colors"
                    >
                      <span>Lihat ringkasan {activeMegaItem.label}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>

                <div className="col-span-8 grid grid-cols-2 gap-x-6 gap-y-4">
                  {activeMegaItem.children
                    ?.filter((child) => child.enabled)
                    .map((child) => (
                      <Link
                        key={child.to}
                        to={child.to}
                        onClick={() => setOpenMenuId(null)}
                        className="group p-3 -m-3 hover:bg-[#F2F7F3] transition-colors block"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#052E20] group-hover:text-[#126448] transition-colors">
                            {child.label}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#00B5B9] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                        </div>
                        {child.description && (
                          <p className="mt-1 text-xs text-[#171717]/68 leading-relaxed">
                            {child.description}
                          </p>
                        )}
                      </Link>
                    ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-[#071F17]/65 backdrop-blur-xs z-40"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Navigasi Seluler"
              className="lg:hidden fixed top-0 right-0 bottom-0 w-full max-w-sm bg-[#F2F7F3] z-50 flex flex-col border-l border-[#052E20]/15 overflow-y-auto"
            >
              <div className="px-5 h-16 flex items-center justify-between border-b border-[#052E20]/12 bg-[#FFFFFF]">
                <BrandLogo surface="light" compact />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Tutup menu"
                  className="w-11 h-11 inline-flex items-center justify-center text-[#052E20]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 px-5 py-6 divide-y divide-[#052E20]/10">
                {visibleNavItems.map((item) => {
                  const enabledChildren = item.children?.filter((c) => c.enabled) ?? [];
                  const hasChildren = enabledChildren.length > 0;
                  const isExpanded = mobileExpandedId === item.id;

                  if (!hasChildren) {
                    return (
                      <Link
                        key={item.id}
                        to={item.to || '/'}
                        onClick={() => setMobileOpen(false)}
                        className="block py-3.5 text-base font-bold text-[#052E20]"
                      >
                        {item.label}
                      </Link>
                    );
                  }

                  return (
                    <div key={item.id} className="py-1">
                      <button
                        type="button"
                        onClick={() => setMobileExpandedId(isExpanded ? null : item.id)}
                        aria-expanded={isExpanded}
                        className="w-full py-3 flex items-center justify-between text-left text-base font-bold text-[#052E20]"
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#00B5B9] transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isExpanded && (
                        <div className="pb-3 pl-3 space-y-1">
                          {enabledChildren.map((child) => (
                            <Link
                              key={child.to}
                              to={child.to}
                              onClick={() => setMobileOpen(false)}
                              className="block py-2 text-sm font-medium text-[#171717]/80 hover:text-[#08452E]"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="p-5 border-t border-[#052E20]/12 bg-[#FFFFFF] space-y-3">
                <p className="font-quote italic text-base text-[#08452E]">
                  “{cms.site.officialMotto}”
                </p>
                <Link
                  to="/ppdb"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center px-5 py-3 text-sm font-bold text-[#052E20] bg-[#C5F65C] hover:bg-[#d5fa82] transition-colors"
                >
                  Daftar Santri Baru
                </Link>
                <a
                  href={buildWhatsAppLink(0)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#052E20] border border-[#052E20]/25 hover:bg-[#F2F7F3] transition-colors"
                >
                  Konsultasi via WhatsApp
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
