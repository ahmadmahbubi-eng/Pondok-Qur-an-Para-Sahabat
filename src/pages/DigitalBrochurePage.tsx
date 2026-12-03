import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  MessageCircle,
  Minimize2,
  Share2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { officialBrochurePages, type BrochurePageItem } from '../data/media';
import { siteConfig } from '../config/siteConfig';
import { buildWhatsAppLink } from '../data/contact';

function BrochureSheetCanvas({
  page,
  zoom,
}: {
  page: BrochurePageItem;
  zoom: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [page.imageUrl]);

  const showImage = Boolean(page.imageUrl) && !imgFailed;

  return (
    <div
      className="transition-transform duration-200 origin-top mx-auto max-w-2xl w-full"
      style={{ transform: `scale(${zoom})` }}
    >
      {showImage ? (
        <figure className="bg-[#FFFFFF] border border-[#052E20]/15 shadow-[0_14px_40px_rgba(5,46,32,0.14)] overflow-hidden">
          <img
            src={page.imageUrl}
            alt={`Brosur Resmi PQPS Halaman ${page.pageNumber} — ${page.title}`}
            referrerPolicy="no-referrer"
            loading="eager"
            onError={() => setImgFailed(true)}
            className="w-full h-auto block"
          />
          <figcaption className="px-5 py-3 bg-[#FFFFFF] border-t border-[#052E20]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#171717]/65">
            <span className="font-bold text-[#052E20]">
              Lembar 0{page.pageNumber} — {page.title}
            </span>
            <span>Brosur Resmi PQPS TP {siteConfig.academicYear}</span>
          </figcaption>
        </figure>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#052E20]/18 shadow-[0_12px_36px_rgba(5,46,32,0.08)] overflow-hidden">
          <div className="bg-[#052E20] text-[#F2F7F3] px-7 sm:px-10 py-8 border-b border-[#126448]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold tracking-[0.16em] uppercase text-[#C5F65C]">
              <span>
                {siteConfig.institutionName} ({siteConfig.abbreviation})
              </span>
              <span className="tabular-nums">
                Lembar 0{page.pageNumber} / 0{officialBrochurePages.length}
              </span>
            </div>
            <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] leading-tight">
              {page.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#F2F7F3]/75">{page.subtitle}</p>
          </div>
          <div className="p-7 sm:p-10 space-y-6">
            <ul className="space-y-3">
              {page.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm sm:text-[15px] text-[#171717]/85 leading-relaxed"
                >
                  <Check className="w-4 h-4 text-[#009640] mt-1 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export function DigitalBrochurePage() {
  usePageSeo({
    title: 'Brosur Digital Resmi TP 2027/2028 — PQPS',
    description:
      'Pelajari 7 lembar brosur digital resmi Penerimaan Santri Baru Pondok Qur’an Para Sahabat (PQPS) Tahun Pelajaran 2027/2028 dengan fitur zoom, layar penuh, unduh, dan bagikan tautan.',
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const totalPages = officialBrochurePages.length;
  const currentPage = officialBrochurePages[currentIndex];

  const goPrev = () => {
    setZoom(1);
    setCurrentIndex((idx) => Math.max(0, idx - 1));
  };

  const goNext = () => {
    setZoom(1);
    setCurrentIndex((idx) => Math.min(totalPages - 1, idx + 1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (delta > 45) goNext();
    if (delta < -45) goPrev();
    touchStartX.current = null;
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2400);
      }
    } catch {
      setCopiedLink(false);
    }
  };

  const handleDownloadOrPrint = () => {
    if (currentPage.imageUrl) {
      const link = document.createElement('a');
      link.href = currentPage.imageUrl;
      link.download = `brosur-pqps-2027-2028-halaman-${currentPage.pageNumber}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      window.print();
    }
  };

  return (
    <>
      <PageBanner
        eyebrow={`Dokumentasi Resmi · TP ${siteConfig.academicYear}`}
        title="Brosur Digital Pondok Qur’an Para Sahabat"
        subtitle="Seluruh tujuh lembar brosur asli PPDB 2027/2028 tersedia secara interaktif dengan dukungan zoom, layar penuh, unduh gambar, dan navigasi geser pada ponsel."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'PPDB', to: '/ppdb' },
          { label: 'Brosur Digital' },
        ]}
      />

      <section className="bg-[#F2F7F3] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Interactive Viewer Toolbar */}
          <div className="bg-[#FFFFFF] border border-[#052E20]/12 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                disabled={currentIndex === 0}
                aria-label="Halaman sebelumnya"
                className="w-10 h-10 inline-flex items-center justify-center border border-[#052E20]/20 text-[#052E20] hover:bg-[#F2F7F3] disabled:opacity-35"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs sm:text-sm font-bold text-[#052E20] tabular-nums">
                Halaman {currentIndex + 1} / {totalPages}
              </span>
              <button
                type="button"
                onClick={goNext}
                disabled={currentIndex === totalPages - 1}
                aria-label="Halaman berikutnya"
                className="w-10 h-10 inline-flex items-center justify-center border border-[#052E20]/20 text-[#052E20] hover:bg-[#F2F7F3] disabled:opacity-35"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
                aria-label="Perkecil tampilan"
                className="h-10 px-3 inline-flex items-center gap-1.5 border border-[#052E20]/20 text-xs font-semibold text-[#052E20] hover:bg-[#F2F7F3]"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs text-[#171717]/65 tabular-nums w-11 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                aria-label="Perbesar tampilan"
                className="h-10 px-3 inline-flex items-center gap-1.5 border border-[#052E20]/20 text-xs font-semibold text-[#052E20] hover:bg-[#F2F7F3]"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="h-10 px-3.5 inline-flex items-center gap-1.5 border border-[#052E20]/20 text-xs font-semibold text-[#052E20] hover:bg-[#F2F7F3]"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Layar Penuh</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadOrPrint}
                className="h-10 px-3.5 inline-flex items-center gap-1.5 border border-[#052E20]/20 text-xs font-semibold text-[#052E20] hover:bg-[#F2F7F3]"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Unduh Lembar Ini</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="h-10 px-3.5 inline-flex items-center gap-1.5 bg-[#052E20] text-[#C5F65C] text-xs font-bold hover:bg-[#08452E]"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Link Disalin' : 'Bagikan'}</span>
              </button>
            </div>
          </div>

          {/* Main Interactive Stage + Companion Official Text Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="lg:col-span-8 bg-[#E4EFE7] border border-[#052E20]/12 p-4 sm:p-7 overflow-auto"
            >
              <BrochureSheetCanvas page={currentPage} zoom={zoom} />
            </div>

            <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#052E20]/12 p-6 sm:p-7 space-y-6 lg:sticky lg:top-28">
              <div className="space-y-1.5 pb-4 border-b border-[#052E20]/10">
                <p className="text-xs uppercase tracking-[0.14em] text-[#00B5B9] font-bold tabular-nums">
                  Ringkasan Teks · Lembar 0{currentPage.pageNumber}
                </p>
                <h2 className="text-2xl font-extrabold text-[#052E20] leading-tight">
                  {currentPage.title}
                </h2>
                <p className="text-xs text-[#171717]/65">{currentPage.subtitle}</p>
              </div>

              <ul className="space-y-3">
                {currentPage.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#171717]/80 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-[#009640] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <dl className="divide-y divide-[#052E20]/10 border-t border-[#052E20]/10 text-xs">
                {currentPage.keyDetails.map((detail) => (
                  <div key={detail.label} className="py-3">
                    <dt className="uppercase tracking-wider text-[#171717]/55">{detail.label}</dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#052E20]">{detail.value}</dd>
                  </div>
                ))}
              </dl>

              <p className="text-xs text-[#171717]/55 leading-relaxed">
                Geser ke kiri/kanan pada layar sentuh atau gunakan tombol panah keyboard untuk
                berpindah antarlembar brosur.
              </p>
            </aside>
          </div>

          {/* 7-Page Visual Thumbnail Navigator */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 no-print">
            {officialBrochurePages.map((sheet, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={sheet.id}
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setCurrentIndex(idx);
                  }}
                  className={`text-left border transition-colors overflow-hidden flex flex-col ${
                    active
                      ? 'bg-[#052E20] text-[#F2F7F3] border-[#052E20] ring-2 ring-[#C5F65C]'
                      : 'bg-[#FFFFFF] text-[#052E20] border-[#052E20]/15 hover:border-[#126448]'
                  }`}
                >
                  {sheet.imageUrl && (
                    <div className="aspect-[4/5] w-full overflow-hidden bg-[#052E20]">
                      <img
                        src={sheet.imageUrl}
                        alt={`Thumbnail Brosur Halaman ${sheet.pageNumber}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-[#00B5B9] tabular-nums font-bold">
                      Hal. 0{sheet.pageNumber}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold line-clamp-2 leading-snug">
                      {sheet.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Consult & Registration Strip */}
          <div className="bg-[#052E20] text-[#F2F7F3] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 border border-[#126448] no-print">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
                Langkah Selanjutnya
              </p>
              <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#FFFFFF]">
                Siap mendaftarkan putra-putri Anda untuk Tahun Pelajaran {siteConfig.academicYear}?
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/ppdb"
                className="px-6 py-3 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors whitespace-nowrap"
              >
                Daftar Santri Baru
              </Link>
              <a
                href={buildWhatsAppLink(0)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#F2F7F3]/30 hover:border-[#C5F65C] text-[#F2F7F3] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#C5F65C]" />
                <span>Konsultasi Admin</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox Overlay */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tampilan Layar Penuh Brosur Digital PQPS"
          className="fixed inset-0 z-50 bg-[#071F17]/96 flex flex-col no-print"
        >
          <div className="px-5 py-4 border-b border-[#F2F7F3]/15 flex items-center justify-between text-[#F2F7F3]">
            <span className="text-sm font-bold tabular-nums">
              Brosur Digital PQPS · Halaman {currentIndex + 1} / {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                disabled={currentIndex === 0}
                aria-label="Sebelumnya"
                className="w-9 h-9 inline-flex items-center justify-center border border-[#F2F7F3]/25 disabled:opacity-35"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={currentIndex === totalPages - 1}
                aria-label="Berikutnya"
                className="w-9 h-9 inline-flex items-center justify-center border border-[#F2F7F3]/25 disabled:opacity-35"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="h-9 px-3 inline-flex items-center gap-1.5 bg-[#C5F65C] text-[#052E20] text-xs font-bold"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Tutup</span>
              </button>
            </div>
          </div>

          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="flex-1 overflow-auto p-4 sm:p-8 flex items-start justify-center"
          >
            <BrochureSheetCanvas page={currentPage} zoom={zoom} />
          </div>
        </div>
      )}
    </>
  );
}
