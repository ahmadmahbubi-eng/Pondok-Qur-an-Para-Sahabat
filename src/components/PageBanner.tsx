import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { GeometricCornerOrnament } from './GeometricCornerOrnament';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageBannerProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  breadcrumbs: BreadcrumbItem[];
}

export function PageBanner({ eyebrow, title, subtitle, breadcrumbs }: PageBannerProps) {
  return (
    <section className="relative bg-[#052E20] text-[#F2F7F3] border-b border-[#126448]/60 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,181,185,0.14),transparent_52%),linear-gradient(135deg,#052E20_0%,#08452E_60%,#052E20_100%)] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 bg-pqps-arches opacity-90 pointer-events-none"
      />
      <GeometricCornerOrnament size="sm" className="opacity-85" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#F2F7F3]/65">
            {breadcrumbs.map((crumb, idx) => (
              <li key={crumb.label} className="inline-flex items-center gap-1.5">
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#00B5B9]" />}
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-[#C5F65C] transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-[#F2F7F3] font-medium">{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">{eyebrow}</p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold text-[#FFFFFF] leading-[1.08] max-w-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 text-base sm:text-lg text-[#F2F7F3]/82 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
