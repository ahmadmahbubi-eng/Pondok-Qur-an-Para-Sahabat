import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Maximize2,
  Play,
  Search,
  X,
} from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { useCms } from '../context/CmsContext';
import type { GalleryPhoto, GalleryVideo } from '../types/cms';

interface GalleryPageProps {
  mode: 'all' | 'photo' | 'video';
}

export function GalleryPage({ mode }: GalleryPageProps) {
  const { galleryCategories, photos, videos, cms } = useCms();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState<number | null>(null);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  const pageTitle =
    mode === 'photo'
      ? 'Galeri Foto — Cerita Kehidupan Para Sahabat'
      : mode === 'video'
      ? 'Galeri Video — Cerita Kehidupan Para Sahabat'
      : 'Galeri Dokumentasi — Cerita Kehidupan Para Sahabat';

  usePageSeo({
    title: pageTitle,
    description:
      'Mengabadikan perjalanan belajar, kebersamaan, dan pertumbuhan santri Pondok Qur’an Para Sahabat (PQPS).',
  });

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    galleryCategories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [galleryCategories]);

  const q = searchQuery.trim().toLowerCase();

  const filteredPhotos = useMemo(() => {
    if (mode === 'video') return [];
    return photos.filter((p) => {
      if (selectedCategoryId !== 'all' && p.categoryId !== selectedCategoryId) return false;
      if (q) {
        const hay = `${p.title} ${p.description} ${categoryMap.get(p.categoryId) || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [photos, mode, selectedCategoryId, q, categoryMap]);

  const filteredVideos = useMemo(() => {
    if (mode === 'photo') return [];
    return videos.filter((v) => {
      if (selectedCategoryId !== 'all' && v.categoryId !== selectedCategoryId) return false;
      if (q) {
        const hay = `${v.title} ${v.description} ${categoryMap.get(v.categoryId) || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [videos, mode, selectedCategoryId, q, categoryMap]);

  const totalCount = filteredPhotos.length + filteredVideos.length;
  const activeLightboxPhoto: GalleryPhoto | null =
    lightboxPhotoIndex !== null ? filteredPhotos[lightboxPhotoIndex] ?? null : null;

  return (
    <>
      <PageBanner
        eyebrow={`Galeri Resmi · ${cms.site.abbreviation}`}
        title="Cerita Kehidupan Para Sahabat."
        subtitle="Mengabadikan perjalanan belajar, kebersamaan, dan pertumbuhan santri."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Galeri', to: mode === 'all' ? undefined : '/galeri' },
          ...(mode === 'photo'
            ? [{ label: 'Galeri Foto' }]
            : mode === 'video'
            ? [{ label: 'Galeri Video' }]
            : []),
        ]}
      />

      <section className="bg-[#F2F7F3] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Navigation Tabs & Search Bar */}
          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/galeri"
                  className={`px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    mode === 'all'
                      ? 'bg-[#052E20] text-[#C5F65C]'
                      : 'bg-[#F2F7F3] text-[#052E20] hover:bg-[#08452E]/10'
                  }`}
                >
                  Semua Dokumentasi
                </Link>
                <Link
                  to="/galeri/foto"
                  className={`px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                    mode === 'photo'
                      ? 'bg-[#052E20] text-[#C5F65C]'
                      : 'bg-[#F2F7F3] text-[#052E20] hover:bg-[#08452E]/10'
                  }`}
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Galeri Foto ({photos.length})</span>
                </Link>
                <Link
                  to="/galeri/video"
                  className={`px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                    mode === 'video'
                      ? 'bg-[#052E20] text-[#C5F65C]'
                      : 'bg-[#F2F7F3] text-[#052E20] hover:bg-[#08452E]/10'
                  }`}
                >
                  <Film className="w-4 h-4" aria-hidden="true" />
                  <span>Galeri Video ({videos.length})</span>
                </Link>
              </div>

              <div className="relative w-full md:w-80">
                <Search
                  className="w-4 h-4 text-[#126448] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul atau kegiatan..."
                  aria-label="Cari dokumentasi galeri"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F2F7F3] border border-[#052E20]/15 text-[#052E20] placeholder:text-[#171717]/45 focus:outline-none focus:border-[#126448]"
                />
              </div>
            </div>

            {/* Category Filter Bar */}
            <div className="pt-4 border-t border-[#052E20]/10 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategoryId('all')}
                className={`px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedCategoryId === 'all'
                    ? 'bg-[#08452E] text-[#C5F65C]'
                    : 'bg-[#F2F7F3] text-[#052E20] hover:bg-[#08452E]/10'
                }`}
              >
                Semua Kategori
              </button>
              {galleryCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCategoryId === cat.id
                      ? 'bg-[#08452E] text-[#C5F65C]'
                      : 'bg-[#F2F7F3] text-[#052E20] hover:bg-[#08452E]/10'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Elegant Empty State when No Official Documentation Published Yet */}
          {totalCount === 0 ? (
            <div className="relative bg-[#052E20] text-[#F2F7F3] border border-[#126448] p-10 sm:p-16 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-40 bg-pqps-arches opacity-80 pointer-events-none"
              />
              <div className="relative max-w-2xl space-y-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                  Dokumentasi Resmi & Perlindungan Privasi Santri
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] leading-tight">
                  {searchQuery || selectedCategoryId !== 'all'
                    ? 'Belum Ada Dokumentasi pada Filter Ini.'
                    : 'Dokumentasi Resmi Sedang Disiapkan oleh Tim Media PQPS.'}
                </h2>
                <p className="text-sm sm:text-base text-[#F2F7F3]/80 leading-relaxed">
                  Pondok Qur’an Para Sahabat hanya mempublikasikan dokumentasi asli kegiatan pondok
                  yang telah terverifikasi dan memenuhi ketentuan privasi santri. Sambil menunggu
                  publikasi galeri terbaru di halaman ini, Bapak/Ibu dapat mengikuti kanal resmi
                  media sosial PQPS.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  {(searchQuery || selectedCategoryId !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategoryId('all');
                      }}
                      className="px-5 py-3 bg-[#C5F65C] text-[#052E20] text-sm font-bold hover:bg-[#d5fa82] transition-colors"
                    >
                      Tampilkan Semua Kategori
                    </button>
                  )}
                  <a
                    href={cms.contacts.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#08452E] hover:bg-[#126448] border border-[#C5F65C]/35 text-sm font-bold text-[#FFFFFF] transition-colors"
                  >
                    <span>Instagram · {cms.contacts.instagramHandle}</span>
                    <ExternalLink className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
                  </a>
                  <a
                    href={cms.contacts.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#08452E] hover:bg-[#126448] border border-[#C5F65C]/35 text-sm font-bold text-[#FFFFFF] transition-colors"
                  >
                    <span>YouTube · {cms.contacts.youtubeHandle}</span>
                    <ExternalLink className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-14">
              {/* PHOTOS MASONRY / BENTO GRID */}
              {filteredPhotos.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-end justify-between border-b border-[#052E20]/12 pb-3">
                    <h2 className="text-2xl font-extrabold text-[#052E20]">
                      Dokumentasi Foto ({filteredPhotos.length})
                    </h2>
                    <span className="text-xs font-semibold text-[#126448]">
                      Klik foto untuk tampilan layar penuh
                    </span>
                  </div>

                  <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
                    {filteredPhotos.map((photo, idx) => (
                      <article
                        key={photo.id}
                        className="break-inside-avoid bg-[#FFFFFF] border border-[#052E20]/12 overflow-hidden group"
                      >
                        <div className="relative overflow-hidden bg-[#052E20]">
                          <img
                            src={photo.imageUrl}
                            alt={photo.altText || photo.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onClick={() => setLightboxPhotoIndex(idx)}
                            className="w-full h-auto object-cover cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <button
                            type="button"
                            onClick={() => setLightboxPhotoIndex(idx)}
                            aria-label={`Perbesar foto ${photo.title}`}
                            className="absolute top-3 right-3 w-9 h-9 bg-[#052E20]/80 hover:bg-[#C5F65C] text-[#FFFFFF] hover:text-[#052E20] flex items-center justify-center transition-colors"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#171717]/60">
                            <span className="font-bold text-[#00B5B9]">
                              {categoryMap.get(photo.categoryId) || 'Dokumentasi'}
                            </span>
                            {photo.eventDate && (
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                                {photo.eventDate}
                              </span>
                            )}
                          </div>
                          <Link
                            to={`/galeri/${photo.slug}`}
                            className="block text-lg font-extrabold text-[#052E20] hover:text-[#126448] transition-colors"
                          >
                            {photo.title}
                          </Link>
                          {photo.description && (
                            <p className="text-sm text-[#171717]/75 leading-relaxed">
                              {photo.description}
                            </p>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* VIDEOS GRID (Thumbnail-first, Lazy-loaded, Never Autoplay) */}
              {filteredVideos.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-end justify-between border-b border-[#052E20]/12 pb-3">
                    <h2 className="text-2xl font-extrabold text-[#052E20]">
                      Dokumentasi Video ({filteredVideos.length})
                    </h2>
                    <span className="text-xs font-semibold text-[#126448]">
                      Klik tombol putar pada video yang ingin ditonton
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredVideos.map((video) => {
                      const isPlaying = playingVideoId === video.id;
                      return (
                        <article
                          key={video.id}
                          className="bg-[#FFFFFF] border border-[#052E20]/12 overflow-hidden flex flex-col"
                        >
                          <div className="relative aspect-video bg-[#052E20] overflow-hidden">
                            {isPlaying ? (
                              <VideoPlayerEmbed video={video} />
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPlayingVideoId(video.id)}
                                aria-label={`Putar video ${video.title}`}
                                className="w-full h-full relative group text-left"
                              >
                                {video.thumbnailUrl ? (
                                  <img
                                    src={video.thumbnailUrl}
                                    alt={video.title}
                                    loading="lazy"
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-[#08452E] bg-pqps-arches flex items-center justify-center p-6">
                                    <Film className="w-10 h-10 text-[#C5F65C]/60" aria-hidden="true" />
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-[#052E20]/35 group-hover:bg-[#052E20]/20 transition-colors flex items-center justify-center">
                                  <span className="w-14 h-14 bg-[#C5F65C] text-[#052E20] flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                                    <Play className="w-6 h-6 fill-current ml-0.5" />
                                  </span>
                                </div>
                              </button>
                            )}
                          </div>

                          <div className="p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2 text-xs text-[#171717]/60">
                                <span className="font-bold text-[#00B5B9]">
                                  {categoryMap.get(video.categoryId) || 'Video'}
                                </span>
                                {video.eventDate && (
                                  <span className="tabular-nums">{video.eventDate}</span>
                                )}
                              </div>
                              <Link
                                to={`/galeri/${video.slug}`}
                                className="block text-lg font-extrabold text-[#052E20] hover:text-[#126448]"
                              >
                                {video.title}
                              </Link>
                              {video.description && (
                                <p className="text-sm text-[#171717]/75 leading-relaxed">
                                  {video.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Fullscreen Lightbox Viewer for Photos */}
      {activeLightboxPhoto && lightboxPhotoIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxPhoto.title}
          className="fixed inset-0 z-50 bg-[#071F17]/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-8"
        >
          <div className="flex items-center justify-between text-[#F2F7F3]">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C] tabular-nums">
              {lightboxPhotoIndex + 1} / {filteredPhotos.length} ·{' '}
              {categoryMap.get(activeLightboxPhoto.categoryId) || 'Dokumentasi'}
            </div>
            <button
              type="button"
              onClick={() => setLightboxPhotoIndex(null)}
              aria-label="Tutup pratinjau layar penuh"
              className="w-11 h-11 bg-[#08452E] hover:bg-[#C5F65C] text-[#FFFFFF] hover:text-[#052E20] flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center gap-4 min-h-0 my-4">
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxPhotoIndex(
                    (lightboxPhotoIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                  )
                }
                aria-label="Foto sebelumnya"
                className="w-11 h-11 bg-[#08452E] hover:bg-[#C5F65C] text-[#FFFFFF] hover:text-[#052E20] flex items-center justify-center shrink-0 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <img
              src={activeLightboxPhoto.imageUrl}
              alt={activeLightboxPhoto.altText || activeLightboxPhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain border border-[#F2F7F3]/15"
            />
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxPhotoIndex((lightboxPhotoIndex + 1) % filteredPhotos.length)
                }
                aria-label="Foto berikutnya"
                className="w-11 h-11 bg-[#08452E] hover:bg-[#C5F65C] text-[#FFFFFF] hover:text-[#052E20] flex items-center justify-center shrink-0 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="max-w-3xl mx-auto text-center text-[#F2F7F3] space-y-1">
            <h3 className="text-lg sm:text-xl font-extrabold">{activeLightboxPhoto.title}</h3>
            {activeLightboxPhoto.description && (
              <p className="text-sm text-[#F2F7F3]/75">{activeLightboxPhoto.description}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function VideoPlayerEmbed({ video }: { video: GalleryVideo }) {
  if (video.sourceType === 'mp4' || video.sourceType === 'url') {
    return (
      <video
        src={video.embedUrl || video.videoUrl}
        controls
        playsInline
        poster={video.thumbnailUrl || undefined}
        className="w-full h-full object-contain bg-black"
      />
    );
  }
  return (
    <iframe
      src={video.embedUrl}
      title={video.title}
      loading="lazy"
      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
      className="w-full h-full border-0"
    />
  );
}

export function GalleryDetailPage() {
  const { slug = '' } = useParams();
  const { photos, videos, galleryCategories } = useCms();

  const photo = photos.find((p) => p.slug === slug);
  const video = !photo ? videos.find((v) => v.slug === slug) : undefined;
  const item = photo || video;
  const categoryName =
    galleryCategories.find((c) => c.id === item?.categoryId)?.name || 'Dokumentasi';

  usePageSeo({
    title: item ? `${item.title} — Galeri PQPS` : 'Dokumentasi Tidak Ditemukan',
    description:
      item?.description || 'Dokumentasi resmi Pondok Qur’an Para Sahabat (PQPS).',
  });

  if (!item) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="text-3xl font-extrabold text-[#052E20]">Dokumentasi Tidak Ditemukan</h1>
        <Link
          to="/galeri"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#C5F65C] text-[#052E20] text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Galeri</span>
        </Link>
      </section>
    );
  }

  return (
    <>
      <PageBanner
        eyebrow={`Galeri · ${categoryName}`}
        title={item.title}
        subtitle={item.eventDate ? `Tanggal Kegiatan: ${item.eventDate}` : 'Dokumentasi Resmi PQPS'}
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Galeri', to: '/galeri' },
          { label: item.title },
        ]}
      />

      <section className="bg-[#F2F7F3] py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-[#052E20] border border-[#052E20]/15 overflow-hidden">
            {photo ? (
              <img
                src={photo.imageUrl}
                alt={photo.altText || photo.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[75vh] object-contain mx-auto"
              />
            ) : video ? (
              <div className="aspect-video">
                <VideoPlayerEmbed video={video} />
              </div>
            ) : null}
          </div>

          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-7 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#171717]/60">
              <span className="font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
                {categoryName}
              </span>
              {item.eventDate && <span className="tabular-nums">{item.eventDate}</span>}
            </div>
            <h2 className="text-2xl font-extrabold text-[#052E20]">{item.title}</h2>
            {item.description && (
              <p className="text-sm sm:text-base text-[#171717]/80 leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            )}
            <div className="pt-4 border-t border-[#052E20]/10">
              <Link
                to="/galeri"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#08452E] hover:text-[#00B5B9]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Semua Dokumentasi</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
