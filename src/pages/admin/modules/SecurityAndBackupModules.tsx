import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  History,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type {
  AuditLogEntry,
  CmsDocumentPayload,
  CmsRevisionSummary,
} from '../../../types/cms';

type AdminFetchFn = <T = unknown>(url: string, init?: RequestInit) => Promise<T>;

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  if (score <= 2) return { score, label: 'Lemah', color: '#E1395E' };
  if (score <= 4) return { score, label: 'Cukup Kuat', color: '#F59E0B' };
  return { score, label: 'Sangat Kuat', color: '#126448' };
}

// =============================================================================
// 1. KEAMANAN & GANTI KATA SANDI (Pengaturan > Keamanan) + AUDIT LOG
// =============================================================================
export function SecuritySettingsModule({
  auditLogs,
  adminFetch,
  onPasswordChanged,
  onNotify,
}: {
  auditLogs: AuditLogEntry[];
  adminFetch: AdminFetchFn;
  onPasswordChanged: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(newPassword);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      onNotify('Lengkapi seluruh kolom kata sandi.', true);
      return;
    }
    if (newPassword.length < 12) {
      onNotify('Kata sandi baru minimal 12 karakter.', true);
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify('Konfirmasi kata sandi baru tidak cocok.', true);
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminFetch<{ ok: boolean; message: string }>('/api/admin/auth/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify(res.message || 'Kata sandi diperbarui. Silakan login kembali.');
      await onPasswordChanged();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengganti kata sandi.', true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#052E20]/12">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
          Pengaturan Keamanan Admin
        </p>
        <h2 className="text-2xl font-extrabold text-[#052E20]">
          Kata Sandi Admin, Sesi & Log Aktivitas
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleChangePassword}
          className="lg:col-span-6 bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#00B5B9]" />
            <h3 className="text-base font-extrabold text-[#052E20]">Ganti Kata Sandi Admin</h3>
          </div>
          <p className="text-xs text-[#171717]/70 leading-relaxed">
            Saat kata sandi diperbarui, seluruh sesi admin yang aktif akan dicabut secara otomatis dan Anda perlu login kembali dengan kata sandi baru.
          </p>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#052E20]">Kata Sandi Lama</span>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#052E20]">
              Kata Sandi Baru (Minimal 12 karakter + huruf besar, kecil, angka, simbol)
            </span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
            />
            {newPassword.length > 0 && (
              <div className="pt-1 space-y-1">
                <div className="h-1.5 bg-[#052E20]/10 overflow-hidden">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${(strength.score / 5) * 100}%`,
                      backgroundColor: strength.color,
                    }}
                  />
                </div>
                <p className="text-[11px] font-bold" style={{ color: strength.color }}>
                  Kekuatan: {strength.label}
                </p>
              </div>
            )}
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#052E20]">Konfirmasi Kata Sandi Baru</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-[#052E20] text-[#C5F65C] text-xs font-bold hover:bg-[#08452E] disabled:opacity-60"
          >
            {submitting ? 'Memperbarui Kata Sandi...' : 'Simpan Kata Sandi Baru & Cabut Sesi Lama'}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#052E20] text-[#F2F7F3] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#C5F65C]">
              <ShieldCheck className="w-4 h-4" />
              <h3 className="text-sm font-extrabold uppercase tracking-[0.1em]">
                Pemulihan Kata Sandi Tingkat Server
              </h3>
            </div>
            <p className="text-xs text-[#F2F7F3]/85 leading-relaxed">
              Demi menjaga keamanan lembaga, reset kata sandi tidak tersedia melalui formulir publik. Jika pengelola lupa kata sandi admin, lakukan reset melalui environment variable server:
            </p>
            <div className="p-3 bg-[#08452E] border border-[#C5F65C]/25 text-xs font-mono text-[#C5F65C]">
              PQPS_ADMIN_PASSWORD=&lt;kata-sandi-baru-kuat&gt;
            </div>
            <p className="text-[11px] text-[#F2F7F3]/70">
              Atur pada menu <strong>Settings → Secrets</strong> (AI Studio) atau <strong>Environment Variables</strong> (Vercel/Hosting), lalu muat ulang server dan ganti kembali dari halaman ini.
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-5 space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#126448]">
              Standar Perlindungan Aktif
            </h4>
            <ul className="space-y-1.5 text-xs text-[#171717]/80">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#126448]" />
                <span>Hashing kata sandi sisi server (salted scrypt + timing-safe comparison)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#126448]" />
                <span>Proteksi brute-force (pembatasan percobaan gagal per IP)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#126448]" />
                <span>Sesi terenkripsi dengan masa kedaluwarsa & validasi CSRF</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Audit Log */}
      <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-3">
        <h3 className="text-base font-extrabold text-[#052E20]">
          Riwayat Aktivitas Keamanan & Perubahan Konten
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F2F7F3] text-[#052E20]">
              <tr>
                <th className="px-3 py-2 font-bold">Waktu</th>
                <th className="px-3 py-2 font-bold">Aksi</th>
                <th className="px-3 py-2 font-bold">Keterangan</th>
                <th className="px-3 py-2 font-bold">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#052E20]/10">
              {auditLogs.slice(0, 20).map((log) => (
                <tr key={log.id}>
                  <td className="px-3 py-2 font-mono text-[11px] text-[#171717]/65">
                    {new Date(log.createdAt).toLocaleString('id-ID')}
                  </td>
                  <td className="px-3 py-2 font-bold text-[#052E20]">{log.action}</td>
                  <td className="px-3 py-2 text-[#171717]/80">{log.detail}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-[#171717]/60">
                    {log.ipAddress}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 2. BACKUP, RESTORE & RIWAYAT REVISI
// =============================================================================
export function BackupAndRestoreModule({
  revisions,
  storageInfo,
  adminFetch,
  onRestoredDraft,
  onNotify,
}: {
  revisions: CmsRevisionSummary[];
  storageInfo: {
    databaseEngine: string;
    objectStorage: string;
    maxImageSizeMb: number;
    maxVideoSizeMb: number;
  };
  adminFetch: AdminFetchFn;
  onRestoredDraft: (draft: CmsDocumentPayload, revisions: CmsRevisionSummary[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleExportBackup() {
    setBusy(true);
    try {
      const data = await adminFetch<Record<string, unknown>>('/api/admin/backup/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pqps-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onNotify('Backup konfigurasi dan konten berhasil diunduh (tanpa kredensial/sesi).');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengekspor backup.', true);
    } finally {
      setBusy(false);
    }
  }

  async function handleImportBackup(file: File | null) {
    if (!file) return;
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await adminFetch<{
        ok: boolean;
        draft: CmsDocumentPayload;
        revisions: CmsRevisionSummary[];
        message: string;
      }>('/api/admin/backup/import', {
        method: 'POST',
        body: JSON.stringify({ backup: parsed }),
      });
      onRestoredDraft(res.draft, res.revisions);
      onNotify(res.message || 'Backup dimuat ke Draft.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'File backup tidak valid.', true);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleRestoreRevision(revId: number) {
    setBusy(true);
    try {
      const res = await adminFetch<{
        ok: boolean;
        draft: CmsDocumentPayload;
        revisions: CmsRevisionSummary[];
      }>(`/api/admin/cms/revisions/${revId}/restore`, { method: 'POST' });
      onRestoredDraft(res.draft, res.revisions);
      onNotify(`Versi revisi #${revId} dimuat ke Draft. Klik Publikasikan jika ingin menerapkan ke publik.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memulihkan revisi.', true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#052E20]/12">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
          Keberlanjutan & Pemulihan Data
        </p>
        <h2 className="text-2xl font-extrabold text-[#052E20]">
          Backup, Restore & Riwayat Versi Website
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
          <h3 className="text-base font-extrabold text-[#052E20]">Ekspor Cadangan Konten</h3>
          <p className="text-xs text-[#171717]/75 leading-relaxed">
            Mengunduh seluruh konten halaman, tema visual, navigasi, jenjang pendidikan, program, biaya, FAQ, berita, dan metadata galeri dalam format JSON.
          </p>
          <p className="text-[11px] bg-[#F2F7F3] border border-[#052E20]/12 p-3 text-[#052E20]">
            <strong>Catatan Keamanan:</strong> File ekspor secara ketat <strong>tidak menyertakan</strong> hash kata sandi, token sesi, maupun rahasia server. Berkas foto/video fisik di folder <code>/data/uploads</code> dicadangkan terpisah.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
          >
            <Download className="w-4 h-4" />
            <span>Unduh File Backup JSON</span>
          </button>
        </div>

        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
          <h3 className="text-base font-extrabold text-[#052E20]">Restore dari File Backup</h3>
          <p className="text-xs text-[#171717]/75 leading-relaxed">
            Unggah file backup JSON PQPS yang sah. Data akan dimuat ke mode <strong>Draft</strong> terlebih dahulu agar Anda dapat meninjau sebelum dipublikasikan.
          </p>
          <label className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#052E20]/25 text-[#052E20] text-xs font-bold cursor-pointer hover:bg-[#F2F7F3]">
            <Upload className="w-4 h-4" />
            <span>Pilih File Backup (.json)</span>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={(e) => handleImportBackup(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Revision History */}
      <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#00B5B9]" />
          <h3 className="text-base font-extrabold text-[#052E20]">
            Riwayat Revisi Konten ({revisions.length})
          </h3>
        </div>
        <div className="divide-y divide-[#052E20]/10 border border-[#052E20]/12">
          {revisions.map((rev) => (
            <div key={rev.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#00B5B9]">#{rev.id}</span>
                  <span className="text-xs font-bold text-[#052E20]">{rev.label}</span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                      rev.status === 'published'
                        ? 'bg-[#C5F65C] text-[#052E20]'
                        : 'bg-[#052E20]/10 text-[#052E20]'
                    }`}
                  >
                    {rev.status}
                  </span>
                </div>
                <p className="text-[11px] text-[#171717]/60 mt-0.5">
                  {new Date(rev.createdAt).toLocaleString('id-ID')}
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRestoreRevision(rev.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#052E20]/20 text-xs font-bold text-[#052E20] hover:bg-[#F2F7F3]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Pulihkan ke Draft</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Infrastructure & Deployment Info */}
      <div className="bg-[#052E20] text-[#F2F7F3] p-6 space-y-2">
        <div className="flex items-center gap-2 text-[#C5F65C]">
          <Database className="w-4 h-4" />
          <h3 className="text-sm font-extrabold uppercase tracking-[0.1em]">
            Infrastruktur Database & Kesiapan Deploy
          </h3>
        </div>
        <p className="text-xs text-[#F2F7F3]/85">
          <strong>Database:</strong> {storageInfo.databaseEngine}
        </p>
        <p className="text-xs text-[#F2F7F3]/85">
          <strong>Penyimpanan Media:</strong> {storageInfo.objectStorage} (Maks. Foto{' '}
          {storageInfo.maxImageSizeMb}MB · Maks. Video {storageInfo.maxVideoSizeMb}MB)
        </p>
      </div>
    </div>
  );
}
