import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CmsProvider, useCms } from './context/CmsContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { EducationIndexPage } from './pages/EducationIndexPage';
import { EducationUnitDetailPage } from './pages/EducationUnitDetailPage';
import { ProgramsIndexPage } from './pages/ProgramsIndexPage';
import { ProgramDetailPage } from './pages/ProgramDetailPage';
import { StudentLifePage } from './pages/StudentLifePage';
import { PpdbPage } from './pages/PpdbPage';
import { DigitalBrochurePage } from './pages/DigitalBrochurePage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { ChildFriendlyPesantrenPage } from './pages/ChildFriendlyPesantrenPage';
import { GalleryDetailPage, GalleryPage } from './pages/GalleryPage';
import { CustomPageView, NewsDetailPage, NewsIndexPage } from './pages/NewsAndCustomPages';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

function NotFoundPage() {
  const { cms } = useCms();
  return (
    <section className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
        {cms.site.institutionTitleCase} ({cms.site.abbreviation})
      </p>
      <h1 className="text-4xl sm:text-5xl font-extrabold text-[#052E20]">
        Halaman Tidak Ditemukan
      </h1>
      <p className="text-sm sm:text-base text-[#171717]/75 leading-relaxed">
        Tautan yang Anda tuju belum tersedia atau telah dipindahkan. Silakan kembali ke beranda
        untuk menelusuri informasi resmi Pondok Qur’an Para Sahabat.
      </p>
      <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="px-6 py-3 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors"
        >
          Kembali ke Beranda
        </Link>
        <Link
          to="/ppdb"
          className="px-6 py-3 border border-[#052E20]/25 text-[#052E20] text-sm font-semibold"
        >
          Informasi PPDB {cms.site.academicYear}
        </Link>
      </div>
    </section>
  );
}

function PublicRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tentang" element={<AboutPage />} />
        <Route path="/pesantren-ramah-anak" element={<ChildFriendlyPesantrenPage />} />
        <Route path="/pendidikan" element={<EducationIndexPage />} />
        <Route path="/pendidikan/:slug" element={<EducationUnitDetailPage />} />
        <Route path="/program" element={<ProgramsIndexPage />} />
        <Route path="/program/:slug" element={<ProgramDetailPage />} />
        <Route path="/kehidupan-santri" element={<StudentLifePage />} />
        <Route path="/galeri" element={<GalleryPage mode="all" />} />
        <Route path="/galeri/foto" element={<GalleryPage mode="photo" />} />
        <Route path="/galeri/video" element={<GalleryPage mode="video" />} />
        <Route path="/galeri/:slug" element={<GalleryDetailPage />} />
        <Route path="/berita" element={<NewsIndexPage />} />
        <Route path="/berita/:slug" element={<NewsDetailPage />} />
        <Route path="/halaman/:slug" element={<CustomPageView />} />
        <Route path="/ppdb" element={<PpdbPage />} />
        <Route path="/brosur" element={<DigitalBrochurePage />} />
        <Route path="/hubungi-kami" element={<ContactPage />} />
        <Route path="/kebijakan-privasi" element={<PrivacyPolicyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <CmsProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/*" element={<AdminDashboardPage />} />
              <Route path="/*" element={<PublicRoutes />} />
            </Routes>
          </BrowserRouter>
        </CmsProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
