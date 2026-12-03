import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, ExternalLink, Newspaper } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { useCms } from '../context/CmsContext';
import { CustomSectionRenderer } from '../components/CustomSectionRenderer';

export function NewsIndexPage() {
  const { articles, cms } = useCms();

  usePageSeo({
    title: `Berita & Artikel — ${cms.site.institutionTitleCase}`,
    description: `Publikasi berita pondok, kegiatan santri, pengumuman, dan artikel pendidikan resmi ${cms.site.institutionTitleCase} (${cms.site.abbreviation}).`,
  });

  return (
    <>
      <PageBanner
        eyebrow={`Publikasi Resmi · ${cms.site.abbreviation}`}
        title="Berita, Kegiatan, dan Artikel Pendidikan."
        subtitle="Informasi terbaru seputar kegiatan pondok, tulisan pendidikan Islam, dan kabar resmi Pondok Qur’an Para Sahabat."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Berita & Artikel' },
        ]}
      />

      <section className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {articles.length === 0 ? (
            <div className="bg-[#052E20] text-[#F2F7F3] border border-[#126448] p-10 sm:p-14 max-w-3xl space-y-5">
              <Newspaper className="w-8 h-8 text-[#C5F65C]" aria-hidden="true" />
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                Belum Ada Artikel yang Dipublikasikan.
              </h2>
              <p className="text-sm sm:text-base text-[#F2F7F3]/80 leading-relaxed">
                Artikel dan berita resmi pondok yang dipublikasikan melalui PQPS Smart CMS akan
                otomatis tampil di halaman ini.
              </p>
              <a
                href={cms.contacts.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#C5F65C] text-[#052E20] text-sm font-bold"
              >
                <span>Kunjungi Facebook Resmi PQPS</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="bg-[#FFFFFF] border border-[#052E20]/12 flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {article.coverUrl && (
                      <img
                        src={article.coverUrl}
                        alt={article.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-52 object-cover"
                      />
                    )}
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#171717]/60">
                        <span className="font-bold text-[#00B5B9]">{article.category}</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          {article.publishedDate}
                        </span>
                      </div>
                      <h2 className="text-xl font-extrabold text-[#052E20] leading-snug">
                        <Link to={`/berita/${article.slug}`} className="hover:text-[#126448]">
                          {article.title}
                        </Link>
                      </h2>
                      <p className="text-sm text-[#171717]/75 leading-relaxed">{article.excerpt}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 border-t border-[#052E20]/10">
                    <Link
                      to={`/berita/${article.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#08452E] hover:text-[#00B5B9]"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function NewsDetailPage() {
  const { slug = '' } = useParams();
  const { articles } = useCms();
  const article = articles.find((a) => a.slug === slug);

  usePageSeo({
    title: article ? article.seoTitle || article.title : 'Artikel Tidak Ditemukan',
    description: article?.metaDescription || article?.excerpt || 'Artikel Pondok Qur’an Para Sahabat.',
  });

  if (!article) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="text-3xl font-extrabold text-[#052E20]">Artikel Tidak Ditemukan</h1>
        <Link
          to="/berita"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#C5F65C] text-[#052E20] text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Berita & Artikel</span>
        </Link>
      </section>
    );
  }

  return (
    <>
      <PageBanner
        eyebrow={`${article.category} · ${article.publishedDate}`}
        title={article.title}
        subtitle={`Ditulis oleh ${article.author}`}
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Berita', to: '/berita' },
          { label: article.title },
        ]}
      />
      <section className="bg-[#F2F7F3] py-14 sm:py-20">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {article.coverUrl && (
            <img
              src={article.coverUrl}
              alt={article.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[520px] object-cover border border-[#052E20]/12"
            />
          )}
          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-7 sm:p-10 space-y-5 text-base text-[#171717]/84 leading-[1.9] whitespace-pre-line">
            {article.body}
          </div>
          <Link
            to="/berita"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#08452E] hover:text-[#00B5B9]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Berita</span>
          </Link>
        </article>
      </section>
    </>
  );
}

export function CustomPageView() {
  const { slug = '' } = useParams();
  const { cms, isAdmin, previewDraft } = useCms();

  const page = cms.customPages.find(
    (p) => p.slug === slug && (p.status === 'published' || (isAdmin && previewDraft))
  );

  usePageSeo({
    title: page ? page.seoTitle || page.title : 'Halaman Tidak Ditemukan',
    description: page?.metaDescription || cms.site.seoDefaultDescription,
  });

  if (!page) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="text-3xl font-extrabold text-[#052E20]">Halaman Tidak Ditemukan</h1>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#C5F65C] text-[#052E20] text-sm font-bold"
        >
          <span>Kembali ke Beranda</span>
        </Link>
      </section>
    );
  }

  return (
    <>
      <PageBanner
        eyebrow={cms.site.institutionTitleCase}
        title={page.title}
        subtitle={page.metaDescription || `Halaman resmi ${cms.site.institutionTitleCase}`}
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: page.title },
        ]}
      />
      {[...page.sections]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((sec) => (
          <CustomSectionRenderer key={sec.id} section={sec} />
        ))}
    </>
  );
}
