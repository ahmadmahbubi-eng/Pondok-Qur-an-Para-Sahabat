import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import type { CustomPageSection } from '../types/cms';
import { useCms } from '../context/CmsContext';

function getBgClasses(bg: CustomPageSection['background']): {
  wrapper: string;
  heading: string;
  body: string;
  eyebrow: string;
} {
  switch (bg) {
    case 'deep-forest':
      return {
        wrapper: 'bg-[#052E20] text-[#F2F7F3] border-t border-[#126448]',
        heading: 'text-[#FFFFFF]',
        body: 'text-[#F2F7F3]/82',
        eyebrow: 'text-[#C5F65C]',
      };
    case 'emerald':
      return {
        wrapper: 'bg-[#08452E] text-[#F2F7F3] border-t border-[#126448]',
        heading: 'text-[#FFFFFF]',
        body: 'text-[#F2F7F3]/85',
        eyebrow: 'text-[#C5F65C]',
      };
    case 'white':
      return {
        wrapper: 'bg-[#FFFFFF] text-[#171717] border-t border-[#052E20]/10',
        heading: 'text-[#052E20]',
        body: 'text-[#171717]/80',
        eyebrow: 'text-[#00B5B9]',
      };
    default:
      return {
        wrapper: 'bg-[#F2F7F3] text-[#171717] border-t border-[#052E20]/10',
        heading: 'text-[#052E20]',
        body: 'text-[#171717]/80',
        eyebrow: 'text-[#126448]',
      };
  }
}

export function CustomSectionRenderer({ section }: { section: CustomPageSection }) {
  const { cms, photos } = useCms();
  if (!section.visible) return null;

  const tone = getBgClasses(section.background);

  if (section.type === 'divider') {
    return (
      <div className={tone.wrapper}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <hr className="border-[#052E20]/15" />
        </div>
      </div>
    );
  }

  return (
    <section className={`${tone.wrapper} py-14 sm:py-20`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {section.type === 'quote' ? (
          <div className="max-w-4xl mx-auto text-center space-y-4">
            {section.subtitle && (
              <p className={`text-xs font-bold uppercase tracking-[0.16em] ${tone.eyebrow}`}>
                {section.subtitle}
              </p>
            )}
            <blockquote className={`font-quote text-3xl sm:text-4xl italic leading-snug ${tone.heading}`}>
              “{section.body || section.title}”
            </blockquote>
            {section.quoteAuthor && (
              <p className={`text-sm font-bold ${tone.eyebrow}`}>{section.quoteAuthor}</p>
            )}
          </div>
        ) : section.type === 'photo-text' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              {section.subtitle && (
                <p className={`text-xs font-bold uppercase tracking-[0.16em] ${tone.eyebrow}`}>
                  {section.subtitle}
                </p>
              )}
              <h2 className={`text-3xl sm:text-4xl font-extrabold leading-tight ${tone.heading}`}>
                {section.title}
              </h2>
              <p className={`text-sm sm:text-base leading-[1.85] whitespace-pre-line ${tone.body}`}>
                {section.body}
              </p>
              {section.ctaLabel && section.ctaLink && (
                <div className="pt-2">
                  <Link
                    to={section.ctaLink}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#C5F65C] text-[#052E20] text-sm font-bold hover:bg-[#d5fa82] transition-colors"
                  >
                    <span>{section.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
            <div className="lg:col-span-6">
              {section.imageUrl ? (
                <img
                  src={section.imageUrl}
                  alt={section.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[440px] object-cover border border-[#052E20]/15"
                />
              ) : null}
            </div>
          </div>
        ) : section.type === 'gallery' ? (
          <div className="space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                {section.subtitle && (
                  <p className={`text-xs font-bold uppercase tracking-[0.16em] ${tone.eyebrow}`}>
                    {section.subtitle}
                  </p>
                )}
                <h2 className={`text-3xl font-extrabold mt-1 ${tone.heading}`}>{section.title}</h2>
              </div>
              <Link
                to="/galeri"
                className={`text-sm font-bold inline-flex items-center gap-1.5 ${tone.eyebrow}`}
              >
                <span>Buka Galeri</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {photos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {photos.slice(0, 6).map((p) => (
                  <Link
                    key={p.id}
                    to={`/galeri/${p.slug}`}
                    className="block overflow-hidden border border-[#052E20]/15"
                  >
                    <img
                      src={p.imageUrl}
                      alt={p.altText || p.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-56 object-cover"
                    />
                  </Link>
                ))}
              </div>
            ) : (
              <p className={`text-sm ${tone.body}`}>
                Belum ada foto dokumentasi yang dipublikasikan.
              </p>
            )}
          </div>
        ) : section.type === 'maps' ? (
          <div className="max-w-4xl mx-auto space-y-4 text-center">
            <h2 className={`text-3xl font-extrabold ${tone.heading}`}>{section.title}</h2>
            <p className={`text-sm sm:text-base ${tone.body}`}>
              {section.body || cms.contacts.fullAddress}
            </p>
            <a
              href={cms.contacts.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C5F65C] text-[#052E20] text-sm font-bold"
            >
              <MapPin className="w-4 h-4" />
              <span>Buka Lokasi di Google Maps</span>
            </a>
          </div>
        ) : (
          <div
            className={`space-y-5 ${
              section.layout === 'centered' ? 'max-w-3xl mx-auto text-center' : 'max-w-4xl'
            }`}
          >
            {section.subtitle && (
              <p className={`text-xs font-bold uppercase tracking-[0.16em] ${tone.eyebrow}`}>
                {section.subtitle}
              </p>
            )}
            <h2 className={`text-3xl sm:text-4xl font-extrabold leading-tight ${tone.heading}`}>
              {section.title}
            </h2>
            {section.body && (
              <p className={`text-sm sm:text-base leading-[1.85] whitespace-pre-line ${tone.body}`}>
                {section.body}
              </p>
            )}
            {section.ctaLabel && section.ctaLink && (
              <div className="pt-2">
                <Link
                  to={section.ctaLink}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors"
                >
                  <span>{section.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
