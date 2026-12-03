import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('PQPS application boundary caught an error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F2F7F3] text-[#171717] flex items-center justify-center px-6 py-16">
          <div className="max-w-lg text-center space-y-5 border border-[#052E20]/15 bg-[#FFFFFF] p-10">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
              {siteConfig.institutionTitleCase} ({siteConfig.abbreviation})
            </p>
            <h1 className="text-3xl font-bold text-[#052E20]">
              Terjadi Kendala saat Memuat Halaman
            </h1>
            <p className="text-sm text-[#171717]/75 leading-relaxed">
              Mohon muat ulang halaman atau kembali ke beranda untuk melanjutkan penelusuran
              informasi Pondok Qur’an Para Sahabat.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#C5F65C] text-[#052E20] text-sm font-bold"
              >
                Muat Ulang
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false })}
                className="px-5 py-2.5 border border-[#052E20]/25 text-[#052E20] text-sm font-semibold"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
