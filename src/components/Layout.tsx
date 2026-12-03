import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { AdminInlineToolbar } from './AdminInlineToolbar';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  if (isAdminRoute) {
    return <div className="min-h-screen bg-[#F2F7F3] text-[#171717]">{children}</div>;
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--pqps-soft-white, #F2F7F3)',
        color: 'var(--pqps-text-color, #171717)',
        fontFamily: 'var(--pqps-body-font, var(--font-sans))',
      }}
    >
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#C5F65C] focus:text-[#052E20] focus:text-sm focus:font-bold"
      >
        Langsung ke konten utama
      </a>
      <AdminInlineToolbar />
      <Header />
      <main id="konten-utama" className="flex-1">
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
