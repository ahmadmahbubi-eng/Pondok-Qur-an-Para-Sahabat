import { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CmsProvider, useCms } from './context/CmsContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const EducationIndexPage = lazy(() =>
  import('./pages/EducationIndexPage').then((m) => ({ default: m.EducationIndexPage }))
);
const EducationUnitDetailPage = lazy(() =>
  import('./pages/EducationUnitDetailPage').then((m) => ({ default: m.EducationUnitDetailPage }))
);
const ProgramsIndexPage = lazy(() =>
  import('./pages/ProgramsIndexPage').then((m) => ({ default: m.ProgramsIndexPage }))
);
const ProgramDetailPage = lazy(() =>
  import('./pages/ProgramDetailPage').then((m) => ({ default: m.ProgramDetailPage }))
);
const StudentLifePage = lazy(() =>
  import('./pages/StudentLifePage').then((m) => ({ default: m.StudentLifePage }))
);
const PpdbPage = lazy(() =>
  import('./pages/PpdbPage').then((m) => ({ default: m.PpdbPage }))
);
const DigitalBrochurePage = lazy(() =>
  import('./pages/DigitalBrochurePage').then((m) => ({ default: m.DigitalBrochurePage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const ChildFriendlyPesantrenPage = lazy(() =>
  import('./pages/ChildFriendlyPesantrenPage').then((m) => ({
    default: m.ChildFriendlyPesantrenPage,
  }))
);
const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const GalleryDetailPage = lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryDetailPage }))
);
const NewsIndexPage = lazy(() =>
  import('./pages/NewsAndCustomPages').then((m) => ({ default: m.NewsIndexPage }))
);
const NewsDetailPage = lazy(() =>
  import('./pages/NewsAndCustomPages').then((m) => ({ default: m.NewsDetailPage }))
);
const CustomPageView = lazy(() =>
  import('./pages/NewsAndCustomPages').then((m) => ({ default: m.CustomPageView }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#F2F7F3] px-4 py-20">
      <div className="text-center space-y-3">
        <div className="w-8 h-8 mx-auto border-2 border-[#052E20]/20 border-t-[#052E20] rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
          Memuat Halaman PQPS…
        </p>
      </div>
    </div>
  );
}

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
      <Suspense fallback={<RouteLoadingFallback />}>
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
      </Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <CmsProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/*" element={<AdminDashboardPage />} />
                <Route path="/*" element={<PublicRoutes />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </CmsProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
