import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { BrandLogo } from '../../components/BrandLogo';
import { usePageSeo } from '../../hooks/usePageSeo';

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: '#94A3B8' };
  if (pw.length < 12) return { score: 1, label: 'Terlalu pendek (minimal 12 karakter)', color: '#DC2626' };
  let score = 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score >= 4) return { score: 4, label: 'Sangat Kuat', color: '#16A34A' };
  if (score === 3) return { score: 3, label: 'Kuat', color: '#009640' };
  return { score: 2, label: 'Cukup (disarankan tambah angka/simbol)', color: '#D97706' };
}

export function AdminLoginPage() {
  const navigate = useNavigate();
  const {
    isAdmin,
    needsInitialSetup,
    authChecked,
    backendAvailable,
    supabaseConfigured,
    needsDatabaseMigration,
    loginAdmin,
    setupInitialPassword,
  } = useCms();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authReady = !authChecked || (backendAvailable && supabaseConfigured && !needsDatabaseMigration);

  usePageSeo({
    title: 'PQPS ADMIN — Website Management System',
    description: 'Halaman login resmi PQPS Smart CMS Pondok Qur’an Para Sahabat.',
  });

  useEffect(() => {
    if (authChecked && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authChecked, isAdmin, navigate]);

  const strength = getPasswordStrength(password);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!authReady) {
      setError(
        !supabaseConfigured
          ? 'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi pada environment variables server.'
          : needsDatabaseMigration
          ? 'Tabel Supabase belum tersedia. Jalankan supabase/setup.sql di Supabase SQL Editor.'
          : 'Backend API /api PQPS Smart CMS belum merespons.'
      );
      return;
    }
    setError(null);
    setSubmitting(true);

    if (needsInitialSetup) {
      const res = await setupInitialPassword(password, confirmPassword);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error || 'Gagal menyimpan kata sandi admin awal.');
        return;
      }
      navigate('/admin', { replace: true });
      return;
    }

    const res = await loginAdmin(password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Kata sandi admin tidak sesuai.');
      return;
    }
    navigate('/admin', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#052E20] text-[#F2F7F3] flex flex-col justify-between relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(18,100,72,0.7),transparent_60%),linear-gradient(160deg,#08452E_0%,#052E20_65%,#071F17_100%)] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-56 bg-pqps-arches opacity-90 pointer-events-none"
      />

      <div className="relative p-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#F2F7F3]/75 hover:text-[#C5F65C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Website PQPS</span>
        </Link>
      </div>

      <main className="relative flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-[#071F17]/92 border border-[#126448] p-8 sm:p-10 space-y-8 shadow-2xl">
          <div className="space-y-5 text-center">
            <div className="flex justify-center">
              <BrandLogo surface="dark" compact />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FFFFFF]">
                PQPS ADMIN
              </h1>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C5F65C]">
                Website Management System
              </p>
            </div>
          </div>

          {authChecked && !supabaseConfigured ? (
            <div
              role="status"
              className="bg-[#451A03]/70 border border-[#FFB547]/55 p-4 text-xs text-[#FEF3C7] leading-relaxed space-y-1.5"
            >
              <p className="font-bold text-[#FFB547]">
                Konfigurasi Supabase Belum Lengkap
              </p>
              <p>
                Tambahkan <code className="text-[#C5F65C]">SUPABASE_SERVICE_ROLE_KEY</code>,{' '}
                <code className="text-[#C5F65C]">PQPS_ADMIN_PASSWORD</code>, dan{' '}
                <code className="text-[#C5F65C]">PQPS_SESSION_SECRET</code> di Environment
                Variables Vercel serta jalankan <code className="text-[#C5F65C]">supabase/setup.sql</code>{' '}
                pada Supabase SQL Editor untuk mengaktifkan Dashboard Admin.
              </p>
            </div>
          ) : authChecked && needsDatabaseMigration ? (
            <div
              role="status"
              className="bg-[#451A03]/70 border border-[#FFB547]/55 p-4 text-xs text-[#FEF3C7] leading-relaxed space-y-1.5"
            >
              <p className="font-bold text-[#FFB547]">
                Skema Database Supabase Belum Dijalankan
              </p>
              <p>
                Koneksi Supabase aktif, namun tabel belum ditemukan. Jalankan file{' '}
                <code className="text-[#C5F65C]">supabase/setup.sql</code> sekali pada Supabase SQL
                Editor lalu muat ulang halaman ini.
              </p>
            </div>
          ) : authChecked && !backendAvailable ? (
            <div
              role="status"
              className="bg-[#451A03]/70 border border-[#FFB547]/55 p-4 text-xs text-[#FEF3C7] leading-relaxed space-y-1.5"
            >
              <p className="font-bold text-[#FFB547]">
                Endpoint API /api Belum Merespons
              </p>
              <p>
                Pastikan Vercel Functions pada folder <code className="text-[#C5F65C]">api/</code>{' '}
                telah terdeploy bersama aplikasi frontend.
              </p>
            </div>
          ) : needsInitialSetup ? (
            <div className="bg-[#08452E]/70 border border-[#C5F65C]/35 p-4 text-xs text-[#F2F7F3]/90 leading-relaxed space-y-1.5">
              <p className="font-bold text-[#C5F65C] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Pengaturan Kata Sandi Admin Pertama Kali</span>
              </p>
              <p>
                Belum ada kata sandi admin yang tersimpan di Supabase. Tetapkan satu kata sandi
                admin yang kuat (minimal 12 karakter). Kata sandi disimpan sebagai hash scrypt di
                Supabase dan tidak pernah disimpan di browser.
              </p>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div
                role="alert"
                className="p-3.5 bg-[#7F1D1D]/45 border border-[#F87171]/60 text-xs font-semibold text-[#FEE2E2]"
              >
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-[0.14em] text-[#F2F7F3]/85"
              >
                {needsInitialSetup ? 'Buat Kata Sandi Admin Baru' : 'Kata Sandi Admin'}
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#00B5B9] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={needsInitialSetup ? 'new-password' : 'current-password'}
                  required
                  disabled={!authReady}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    needsInitialSetup ? 'Minimal 12 karakter kuat' : 'Masukkan kata sandi admin'
                  }
                  className="w-full pl-10 pr-12 py-3.5 bg-[#052E20] border border-[#126448] focus:border-[#C5F65C] text-sm text-[#FFFFFF] placeholder:text-[#F2F7F3]/40 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center text-[#F2F7F3]/70 hover:text-[#C5F65C]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsInitialSetup && authReady && (
              <>
                {password && (
                  <div className="space-y-1.5">
                    <div className="h-1.5 bg-[#052E20] overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${(strength.score / 4) * 100}%`,
                          backgroundColor: strength.color,
                        }}
                      />
                    </div>
                    <p className="text-xs font-semibold" style={{ color: strength.color }}>
                      {strength.label}
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-bold uppercase tracking-[0.14em] text-[#F2F7F3]/85"
                  >
                    Konfirmasi Kata Sandi Admin
                  </label>
                  <input
                    id="admin-password-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ketik ulang kata sandi admin"
                    className="w-full px-4 py-3.5 bg-[#052E20] border border-[#126448] focus:border-[#C5F65C] text-sm text-[#FFFFFF] placeholder:text-[#F2F7F3]/40 focus:outline-none"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting || !authReady}
              className="w-full py-3.5 px-6 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-extrabold transition-colors disabled:opacity-50"
            >
              {submitting
                ? 'Memverifikasi...'
                : !authReady
                ? 'Menunggu Konfigurasi Supabase'
                : needsInitialSetup
                ? 'Simpan Kata Sandi & Masuk Dashboard'
                : 'Masuk Dashboard'}
            </button>
          </form>

          <p className="text-[11px] text-center text-[#F2F7F3]/55 leading-relaxed">
            Autentikasi terverifikasi server dengan hash scrypt, cookie HttpOnly, dan perlindungan
            brute-force.
          </p>
        </div>
      </main>

      <footer className="relative p-6 text-center text-xs text-[#F2F7F3]/50">
        PQPS SMART CMS · Pondok Qur’an Para Sahabat
      </footer>
    </div>
  );
}
