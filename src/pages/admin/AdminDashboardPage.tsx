import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Compass,
  Database,
  ExternalLink,
  Eye,
  FileText,
  Film,
  FolderOpen,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Palette,
  Phone,
  Plus,
  Save,
  Search,
  Send,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { useCms, type AdminBootstrapData } from '../../context/CmsContext';
import type { CmsDocumentPayload } from '../../types/cms';
import { HeroEditorModule, VisualThemeEditorModule } from './modules/ThemeAndHeroModules';
import {
  MediaLibraryModule,
  PhotoGalleryManagerModule,
  VideoGalleryManagerModule,
} from './modules/GalleryAndMediaModules';
import {
  ArticlesManagerModule,
  EducationUnitsManagerModule,
  NavigationManagerModule,
  PageBuilderAndSectionsModule,
  SignatureProgramsManagerModule,
} from './modules/ContentAndStructureModules';
import { BackupAndRestoreModule, SecuritySettingsModule } from './modules/SecurityAndBackupModules';

type AdminSectionKey =
  | 'dashboard'
  | 'tampilan'
  | 'halaman'
  | 'navigasi'
  | 'profil'
  | 'sambutan'
  | 'ramah-anak'
  | 'jenjang'
  | 'program'
  | 'kemusyrifan'
  | 'komunikasi'
  | 'galeri-foto'
  | 'galeri-video'
  | 'media-library'
  | 'berita'
  | 'pengumuman'
  | 'biaya'
  | 'ppdb'
  | 'brosur'
  | 'faq'
  | 'kontak'
  | 'seo'
  | 'backup'
  | 'pengaturan';

const SIDEBAR_ITEMS: { key: AdminSectionKey; num: string; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', num: '01', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'tampilan', num: '02', label: 'Tampilan Website', icon: Palette },
  { key: 'halaman', num: '03', label: 'Halaman dan Section', icon: Layers },
  { key: 'navigasi', num: '04', label: 'Navigasi Menu', icon: Compass },
  { key: 'profil', num: '05', label: 'Profil Pondok', icon: BookOpen },
  { key: 'sambutan', num: '06', label: 'Sambutan Pimpinan', icon: FileText },
  { key: 'ramah-anak', num: '07', label: 'Pesantren Ramah Anak', icon: HeartHandshake },
  { key: 'jenjang', num: '08', label: 'Jenjang Pendidikan', icon: GraduationCap },
  { key: 'program', num: '09', label: 'Program Unggulan', icon: Sparkles },
  { key: 'kemusyrifan', num: '10', label: 'Sistem Kemusyrifan', icon: Shield },
  { key: 'komunikasi', num: '11', label: 'Komunikasi Wali Santri', icon: MessageSquare },
  { key: 'galeri-foto', num: '12', label: 'Galeri Foto', icon: ImageIcon },
  { key: 'galeri-video', num: '13', label: 'Galeri Video', icon: Film },
  { key: 'media-library', num: '14', label: 'Media Library', icon: FolderOpen },
  { key: 'berita', num: '15', label: 'Berita dan Artikel', icon: FileText },
  { key: 'pengumuman', num: '16', label: 'Pengumuman', icon: Bell },
  { key: 'biaya', num: '17', label: 'Biaya Pendidikan', icon: Wallet },
  { key: 'ppdb', num: '18', label: 'PPDB', icon: UserCheck },
  { key: 'brosur', num: '19', label: 'Brosur Digital', icon: BookOpen },
  { key: 'faq', num: '20', label: 'FAQ', icon: HelpCircle },
  { key: 'kontak', num: '21', label: 'Kontak dan Media Sosial', icon: Phone },
  { key: 'seo', num: '22', label: 'SEO dan Metadata', icon: Search },
  { key: 'backup', num: '23', label: 'Backup dan Restore', icon: Database },
  { key: 'pengaturan', num: '24', label: 'Pengaturan', icon: Settings },
];

export function AdminDashboardPage() {
  const {
    isAdmin,
    authChecked,
    adminFetch,
    logoutAdmin,
    refreshPublic,
    setLiveThemeOverride,
    setPreviewDraft,
    setInlineEditOpen,
  } = useCms();
  const navigate = useNavigate();

  const [activeKey, setActiveKey] = useState<AdminSectionKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<AdminBootstrapData | null>(null);
  const [draft, setDraft] = useState<CmsDocumentPayload | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);
  const [settingsSubTab, setSettingsSubTab] = useState<'keamanan' | 'identitas'>('keamanan');

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 4500);
  }, []);

  const loadBootstrap = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<AdminBootstrapData>('/api/admin/bootstrap');
      setData(res);
      setDraft(res.draft);
      setHasUnsavedChanges(false);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memuat data CMS.', true);
    } finally {
      setLoading(false);
    }
  }, [adminFetch, notify]);

  useEffect(() => {
    if (authChecked && !isAdmin) {
      navigate('/admin/login', { replace: true });
    }
  }, [authChecked, isAdmin, navigate]);

  useEffect(() => {
    if (isAdmin) {
      loadBootstrap();
    }
  }, [isAdmin, loadBootstrap]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  function updateDraft(next: CmsDocumentPayload) {
    setDraft(next);
    setHasUnsavedChanges(true);
  }

  async function handleSaveDraft(label = 'Simpan Draft CMS') {
    if (!draft) return;
    setBusy(true);
    try {
      const res = await adminFetch<{
        ok: boolean;
        draft: CmsDocumentPayload;
        revisions: AdminBootstrapData['revisions'];
      }>('/api/admin/cms/draft', {
        method: 'PUT',
        body: JSON.stringify({ draft, label }),
      });
      setDraft(res.draft);
      setData((prev) => (prev ? { ...prev, draft: res.draft, revisions: res.revisions } : prev));
      setHasUnsavedChanges(false);
      notify('Perubahan berhasil disimpan sebagai Draft.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan draft.', true);
    } finally {
      setBusy(false);
    }
  }

  async function handlePublish(label = 'Publikasi Perubahan Website PQPS') {
    if (!draft) return;
    setBusy(true);
    try {
      const res = await adminFetch<{
        ok: boolean;
        published: CmsDocumentPayload;
        draft: CmsDocumentPayload;
        revisions: AdminBootstrapData['revisions'];
      }>('/api/admin/cms/publish', {
        method: 'POST',
        body: JSON.stringify({ draft, label }),
      });
      setDraft(res.draft);
      setData((prev) =>
        prev
          ? { ...prev, draft: res.draft, published: res.published, revisions: res.revisions }
          : prev
      );
      setHasUnsavedChanges(false);
      setLiveThemeOverride(null);
      await refreshPublic(false);
      notify('Seluruh perubahan berhasil dipublikasikan ke website publik.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mempublikasikan perubahan.', true);
    } finally {
      setBusy(false);
    }
  }

  async function handleResetTheme() {
    setBusy(true);
    try {
      const res = await adminFetch<{ ok: boolean; draft: CmsDocumentPayload }>(
        '/api/admin/cms/reset-theme',
        { method: 'POST' }
      );
      setDraft(res.draft);
      setLiveThemeOverride(res.draft.theme);
      setHasUnsavedChanges(false);
      notify('Tema dikembalikan ke Emerald Cinematic Edition (Default).');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mereset tema.', true);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
  }

  function handleOpenVisualEditorOnSite() {
    setPreviewDraft(true);
    setInlineEditOpen(true);
    navigate('/');
  }

  if (!authChecked || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#052E20] text-[#F2F7F3] flex items-center justify-center p-6">
        <p className="text-sm font-semibold">Memverifikasi sesi PQPS Smart CMS...</p>
      </div>
    );
  }

  if (loading || !data || !draft) {
    return (
      <div className="min-h-screen bg-[#F2F7F3] text-[#052E20] flex items-center justify-center p-6">
        <p className="text-sm font-bold">Memuat PQPS Smart CMS V2.0...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2F7F3] text-[#171717] flex">
      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-[#052E20] text-[#F2F7F3] flex flex-col border-r border-[#C5F65C]/15 transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={draft.site.logoDarkBgUrl}
              alt="Logo PQPS"
              className="w-9 h-9 object-contain shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold tracking-wide text-white truncate">
                PQPS SMART CMS
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
                V2.0 Signature Edition
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sidebar Navigation (24 items + 25 Keluar) */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeKey === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveKey(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#C5F65C] text-[#052E20] font-extrabold'
                    : 'text-[#F2F7F3]/85 hover:bg-[#08452E] hover:text-white'
                }`}
              >
                <span
                  className={`text-[10px] font-mono ${
                    active ? 'text-[#052E20]/70' : 'text-[#00B5B9]'
                  }`}
                >
                  {item.num}
                </span>
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-xs font-bold text-[#F5F329] hover:bg-red-900/40 transition-colors"
            >
              <span className="text-[10px] font-mono opacity-75">25</span>
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#052E20]/12 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 border border-[#052E20]/20 text-[#052E20]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#00B5B9]">
                Pondok Qur’an Para Sahabat · TP {draft.site.academicYear}
              </p>
              <p className="text-xs text-[#171717]/65">
                {hasUnsavedChanges ? (
                  <span className="font-bold text-[#B45309]">
                    Ada perubahan belum disimpan ke Draft
                  </span>
                ) : (
                  <span>Sinkron dengan server · Terakhir diperbarui {new Date(draft.updatedAt).toLocaleString('id-ID')}</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenVisualEditorOnSite}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#052E20]/20 text-xs font-bold text-[#052E20] hover:bg-[#F2F7F3]"
            >
              <Eye className="w-3.5 h-3.5 text-[#00B5B9]" />
              <span>Preview & Edit Visual</span>
            </button>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#052E20]/20 text-xs font-bold text-[#052E20] hover:bg-[#F2F7F3]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Lihat Website</span>
            </a>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSaveDraft()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#08452E] text-white text-xs font-bold hover:bg-[#126448] disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5 text-[#C5F65C]" />
              <span>Simpan Draft</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handlePublish()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C5F65C] text-[#052E20] text-xs font-extrabold hover:bg-[#d5fa82] disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publikasikan</span>
            </button>
          </div>
        </header>

        {/* Toast Banner */}
        {toast && (
          <div
            className={`px-6 py-3 text-xs font-bold flex items-center justify-between ${
              toast.isError ? 'bg-red-700 text-white' : 'bg-[#052E20] text-[#C5F65C]'
            }`}
          >
            <span>{toast.msg}</span>
            <button type="button" onClick={() => setToast(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Active Module Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeKey === 'dashboard' && (
            <div className="space-y-6">
              <div className="bg-[#052E20] text-[#F2F7F3] p-6 sm:p-8 space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                  PQPS DIGITAL ECOSYSTEM V2.0
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Selamat Datang di Dashboard PQPS Smart CMS
                </h1>
                <p className="text-sm text-[#F2F7F3]/80 max-w-2xl leading-relaxed">
                  Kelola seluruh teks, warna, tipografi, galeri foto dan video, program pendidikan, biaya, PPDB, hingga keamanan website Pondok Qur’an Para Sahabat dari satu pusat kendali.
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveKey('galeri-foto')}
                    className="px-4 py-2 bg-[#C5F65C] text-[#052E20] text-xs font-extrabold"
                  >
                    + Unggah Foto Galeri
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveKey('tampilan')}
                    className="px-4 py-2 border border-white/25 text-white text-xs font-bold"
                  >
                    Buka Visual Theme Editor
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenVisualEditorOnSite}
                    className="px-4 py-2 border border-[#00B5B9]/60 text-[#00B5B9] text-xs font-bold"
                  >
                    Edit Langsung di Halaman Website
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Foto Galeri', value: data.photos.length, go: 'galeri-foto' as const },
                  { label: 'Video Galeri', value: data.videos.length, go: 'galeri-video' as const },
                  { label: 'Berkas Media', value: data.mediaAssets.length, go: 'media-library' as const },
                  { label: 'Berita & Artikel', value: data.articles.length, go: 'berita' as const },
                  { label: 'Jenjang Pendidikan', value: draft.educationUnits.length, go: 'jenjang' as const },
                  { label: 'Program Unggulan', value: draft.programs.length, go: 'program' as const },
                  { label: 'Halaman Kustom', value: draft.customPages.length, go: 'halaman' as const },
                  { label: 'Riwayat Revisi', value: data.revisions.length, go: 'backup' as const },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveKey(stat.go)}
                    className="bg-[#FFFFFF] border border-[#052E20]/12 p-5 text-left hover:border-[#08452E] transition-colors"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#126448]">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-extrabold text-[#052E20] mt-2">{stat.value}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeKey === 'tampilan' && (
            <div className="space-y-8">
              <VisualThemeEditorModule
                draft={draft}
                onChange={updateDraft}
                onLivePreviewTheme={(theme) => setLiveThemeOverride(theme)}
                onSaveDraft={handleSaveDraft}
                onPublish={handlePublish}
                onResetTheme={handleResetTheme}
                busy={busy}
              />
              <HeroEditorModule
                draft={draft}
                mediaAssets={data.mediaAssets}
                onChange={updateDraft}
              />
            </div>
          )}

          {activeKey === 'halaman' && (
            <PageBuilderAndSectionsModule
              draft={draft}
              mediaAssets={data.mediaAssets}
              onChange={updateDraft}
              onSaveDraft={handleSaveDraft}
              onPublish={handlePublish}
              busy={busy}
            />
          )}

          {activeKey === 'navigasi' && (
            <NavigationManagerModule draft={draft} onChange={updateDraft} />
          )}

          {activeKey === 'profil' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">Profil Pondok Qur’an Para Sahabat</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Eyebrow</span>
                  <input
                    value={draft.profile.eyebrow}
                    onChange={(e) =>
                      updateDraft({ ...draft, profile: { ...draft.profile, eyebrow: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Headline Baris 1</span>
                  <input
                    value={draft.profile.headlineLine1}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        profile: { ...draft.profile, headlineLine1: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Headline Baris 2</span>
                  <input
                    value={draft.profile.headlineLine2}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        profile: { ...draft.profile, headlineLine2: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">
                    Paragraf Narasi Profil (Pisahkan tiap paragraf dengan baris kosong)
                  </span>
                  <textarea
                    rows={6}
                    value={draft.profile.paragraphs.join('\n\n')}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        profile: {
                          ...draft.profile,
                          paragraphs: e.target.value
                            .split(/\n\s*\n/)
                            .map((p) => p.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Visi Lembaga</span>
                  <textarea
                    rows={2}
                    value={draft.profile.visionText}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        profile: { ...draft.profile, visionText: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Misi Lembaga (1 poin per baris)</span>
                  <textarea
                    rows={4}
                    value={draft.profile.missionItems.join('\n')}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        profile: {
                          ...draft.profile,
                          missionItems: e.target.value.split('\n').filter((x) => x.trim()),
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
              </div>
            </div>
          )}

          {activeKey === 'sambutan' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
                  Layout Editorial Tanpa Kotak Foto
                </p>
                <h2 className="text-xl font-extrabold text-[#052E20]">Sambutan Pimpinan PQPS</h2>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-[#052E20]">
                <input
                  type="checkbox"
                  checked={draft.leadership.visible}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      leadership: { ...draft.leadership, visible: e.target.checked },
                    })
                  }
                />
                <span>Tampilkan Section Sambutan Pimpinan</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Judul Baris 1</span>
                  <input
                    value={draft.leadership.headlineLine1}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        leadership: { ...draft.leadership, headlineLine1: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Judul Baris 2</span>
                  <input
                    value={draft.leadership.headlineLine2}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        leadership: { ...draft.leadership, headlineLine2: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Salam Pembuka</span>
                  <input
                    value={draft.leadership.opening}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        leadership: { ...draft.leadership, opening: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">
                    Isi Sambutan (Pisahkan paragraf dengan baris kosong)
                  </span>
                  <textarea
                    rows={8}
                    value={draft.leadership.paragraphs.join('\n\n')}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        leadership: {
                          ...draft.leadership,
                          paragraphs: e.target.value
                            .split(/\n\s*\n/)
                            .map((p) => p.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Nama Pimpinan (Ditampilkan 1x)</span>
                  <input
                    value={draft.leadership.leaderName}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        leadership: { ...draft.leadership, leaderName: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Jabatan Pimpinan</span>
                  <input
                    value={draft.leadership.leaderRole}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        leadership: { ...draft.leadership, leaderRole: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
              </div>
            </div>
          )}

          {activeKey === 'ramah-anak' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">Pesantren Ramah Anak</h2>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Headline</span>
                <input
                  value={draft.childFriendly.headline}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      childFriendly: { ...draft.childFriendly, headline: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Kutipan Utama</span>
                <textarea
                  rows={2}
                  value={draft.childFriendly.leadQuote}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      childFriendly: { ...draft.childFriendly, leadQuote: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Catatan Sertifikasi</span>
                <textarea
                  rows={2}
                  value={draft.childFriendly.certificationNote}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      childFriendly: { ...draft.childFriendly, certificationNote: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
            </div>
          )}

          {activeKey === 'jenjang' && (
            <EducationUnitsManagerModule draft={draft} onChange={updateDraft} />
          )}

          {activeKey === 'program' && (
            <div className="space-y-6">
              <SignatureProgramsManagerModule draft={draft} onChange={updateDraft} />
              <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
                <h3 className="text-lg font-extrabold text-[#052E20]">
                  PQPS Future Generation (Robotik, STEAM, Pengembangan Diri & Rihlah)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Headline Baris 1</span>
                    <input
                      value={draft.futureGeneration.headlineLine1}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          futureGeneration: {
                            ...draft.futureGeneration,
                            headlineLine1: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Headline Baris 2</span>
                    <input
                      value={draft.futureGeneration.headlineLine2}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          futureGeneration: {
                            ...draft.futureGeneration,
                            headlineLine2: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                  <label className="sm:col-span-2 space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Frekuensi Program Rihlah Santri</span>
                    <input
                      value={draft.futureGeneration.rihlahFrequency}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          futureGeneration: {
                            ...draft.futureGeneration,
                            rihlahFrequency: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeKey === 'kemusyrifan' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">
                Sistem Kemusyrifan 24 Jam & Pencegahan Bullying
              </h2>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Headline</span>
                <input
                  value={draft.kemusyrifan.headline}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      kemusyrifan: { ...draft.kemusyrifan, headline: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Ringkasan Sistem Kemusyrifan</span>
                <textarea
                  rows={3}
                  value={draft.kemusyrifan.summary}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      kemusyrifan: { ...draft.kemusyrifan, summary: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Komitmen Pencegahan Bullying</span>
                <textarea
                  rows={3}
                  value={draft.kemusyrifan.antiBullyingCommitment}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      kemusyrifan: {
                        ...draft.kemusyrifan,
                        antiBullyingCommitment: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
            </div>
          )}

          {activeKey === 'komunikasi' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">
                Komunikasi Wali Santri (Grup WhatsApp Resmi)
              </h2>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Headline</span>
                <input
                  value={draft.parentCommunication.headline}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      parentCommunication: {
                        ...draft.parentCommunication,
                        headline: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Penjelasan</span>
                <textarea
                  rows={3}
                  value={draft.parentCommunication.summary}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      parentCommunication: {
                        ...draft.parentCommunication,
                        summary: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Catatan Privasi & Etika Dokumentasi</span>
                <textarea
                  rows={2}
                  value={draft.parentCommunication.privacyNote}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      parentCommunication: {
                        ...draft.parentCommunication,
                        privacyNote: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
            </div>
          )}

          {activeKey === 'galeri-foto' && (
            <PhotoGalleryManagerModule
              photos={data.photos}
              categories={data.categories}
              albums={data.albums}
              mediaAssets={data.mediaAssets}
              adminFetch={adminFetch}
              onSync={(patch) => setData((prev) => (prev ? { ...prev, ...patch } : prev))}
              onNotify={notify}
            />
          )}

          {activeKey === 'galeri-video' && (
            <VideoGalleryManagerModule
              videos={data.videos}
              categories={data.categories}
              mediaAssets={data.mediaAssets}
              adminFetch={adminFetch}
              onSync={(patch) => setData((prev) => (prev ? { ...prev, ...patch } : prev))}
              onNotify={notify}
            />
          )}

          {activeKey === 'media-library' && (
            <MediaLibraryModule
              mediaAssets={data.mediaAssets}
              adminFetch={adminFetch}
              onSync={(mediaAssets) => setData((prev) => (prev ? { ...prev, mediaAssets } : prev))}
              onNotify={notify}
            />
          )}

          {activeKey === 'berita' && (
            <ArticlesManagerModule
              articles={data.articles}
              mediaAssets={data.mediaAssets}
              adminFetch={adminFetch}
              onSync={(articles) => setData((prev) => (prev ? { ...prev, articles } : prev))}
              onNotify={notify}
            />
          )}

          {activeKey === 'pengumuman' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">Pita Pengumuman Website</h2>
              <label className="flex items-center gap-2 text-xs font-bold text-[#052E20]">
                <input
                  type="checkbox"
                  checked={draft.site.announcementBarEnabled}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      site: { ...draft.site, announcementBarEnabled: e.target.checked },
                    })
                  }
                />
                <span>Tampilkan Pita Pengumuman di Bagian Atas Website</span>
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Teks Pengumuman</span>
                <input
                  value={draft.site.announcementBarText}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      site: { ...draft.site, announcementBarText: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Label Tombol</span>
                  <input
                    value={draft.site.announcementBarCtaLabel}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        site: { ...draft.site, announcementBarCtaLabel: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Tautan Tujuan</span>
                  <input
                    value={draft.site.announcementBarCtaTo}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        site: { ...draft.site, announcementBarCtaTo: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
              </div>
            </div>
          )}

          {activeKey === 'biaya' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">Rincian Biaya Pendidikan Resmi</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Biaya Pendaftaran (Rp)</span>
                  <input
                    type="number"
                    value={draft.admission.registrationFee}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        admission: { ...draft.admission, registrationFee: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Biaya Awal Santri Baru (Rp)</span>
                  <input
                    type="number"
                    value={draft.admission.initialFeeNormal}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        admission: { ...draft.admission, initialFeeNormal: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Potongan Early Bird (Rp)</span>
                  <input
                    type="number"
                    value={draft.admission.earlyBirdDiscount}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        admission: { ...draft.admission, earlyBirdDiscount: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">SPP Bulanan (Rp)</span>
                  <input
                    type="number"
                    value={draft.admission.monthlySpp}
                    onChange={(e) => {
                      const spp = Number(e.target.value);
                      updateDraft({
                        ...draft,
                        admission: {
                          ...draft.admission,
                          monthlySpp: spp,
                          monthlyTotal: spp + draft.admission.monthlyMeal,
                        },
                      });
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Makan Bulanan (Rp)</span>
                  <input
                    type="number"
                    value={draft.admission.monthlyMeal}
                    onChange={(e) => {
                      const meal = Number(e.target.value);
                      updateDraft({
                        ...draft,
                        admission: {
                          ...draft.admission,
                          monthlyMeal: meal,
                          monthlyTotal: draft.admission.monthlySpp + meal,
                        },
                      });
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Total Bulanan (Otomatis)</span>
                  <input
                    type="number"
                    value={draft.admission.monthlyTotal}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        admission: { ...draft.admission, monthlyTotal: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#F2F7F3]"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Aturan Potongan</span>
                  <input
                    value={draft.admission.earlyBirdRule}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        admission: { ...draft.admission, earlyBirdRule: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Batas Akhir Pelunasan</span>
                  <input
                    value={draft.admission.paymentDeadline}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        admission: { ...draft.admission, paymentDeadline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="sm:col-span-3 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Manfaat Gratis Air Minum</span>
                  <input
                    value={draft.admission.drinkingWaterBenefit}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        admission: { ...draft.admission, drinkingWaterBenefit: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
              </div>
            </div>
          )}

          {activeKey === 'ppdb' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">Pengaturan PPDB PQPS</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Tahun Pelajaran</span>
                  <input
                    value={draft.admission.academicYear}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        site: { ...draft.site, academicYear: e.target.value },
                        admission: { ...draft.admission, academicYear: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Status Pendaftaran</span>
                  <input
                    value={draft.admission.statusLabel}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        admission: { ...draft.admission, statusLabel: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Catatan Jenjang Pendaftaran</span>
                  <textarea
                    rows={2}
                    value={draft.admission.unitScopeNote}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        admission: { ...draft.admission, unitScopeNote: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
              </div>
            </div>
          )}

          {activeKey === 'brosur' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">
                Brosur Digital Resmi ({draft.brochures.length} Halaman)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {draft.brochures.map((b, idx) => (
                  <div key={b.id} className="border border-[#052E20]/12 p-3 flex gap-3">
                    {b.imageUrl && (
                      <img src={b.imageUrl} alt={b.title} className="w-16 h-20 object-cover shrink-0" />
                    )}
                    <div className="flex-1 space-y-1.5">
                      <input
                        value={b.title}
                        onChange={(e) => {
                          const next = [...draft.brochures];
                          next[idx] = { ...b, title: e.target.value };
                          updateDraft({ ...draft, brochures: next });
                        }}
                        className="w-full px-2 py-1 text-xs font-bold border border-[#052E20]/15"
                      />
                      <textarea
                        rows={2}
                        value={b.subtitle}
                        onChange={(e) => {
                          const next = [...draft.brochures];
                          next[idx] = { ...b, subtitle: e.target.value };
                          updateDraft({ ...draft, brochures: next });
                        }}
                        className="w-full px-2 py-1 text-xs border border-[#052E20]/15"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeKey === 'faq' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#052E20]">
                  Manajemen FAQ ({draft.faqs.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft({
                      ...draft,
                      faqs: [
                        ...draft.faqs,
                        {
                          id: `faq-${Date.now()}`,
                          category: 'profil',
                          question: 'Pertanyaan baru?',
                          answer: 'Jawaban resmi Pondok Qur’an Para Sahabat.',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah FAQ
                </button>
              </div>
              <div className="space-y-3">
                {draft.faqs.map((faq, idx) => (
                  <div key={faq.id} className="border border-[#052E20]/15 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        value={faq.question}
                        onChange={(e) => {
                          const next = [...draft.faqs];
                          next[idx] = { ...faq, question: e.target.value };
                          updateDraft({ ...draft, faqs: next });
                        }}
                        className="flex-1 px-3 py-1.5 text-xs font-bold border border-[#052E20]/20"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft({
                            ...draft,
                            faqs: draft.faqs.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1.5 border border-red-200 text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...draft.faqs];
                        next[idx] = { ...faq, answer: e.target.value };
                        updateDraft({ ...draft, faqs: next });
                      }}
                      className="w-full px-3 py-1.5 text-xs border border-[#052E20]/20"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeKey === 'kontak' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">Kontak Resmi & Media Sosial</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Alamat Lengkap</span>
                  <input
                    value={draft.contacts.fullAddress}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        contacts: { ...draft.contacts, fullAddress: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Link Google Maps</span>
                  <input
                    value={draft.contacts.mapsUrl}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        contacts: { ...draft.contacts, mapsUrl: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Instagram URL</span>
                  <input
                    value={draft.contacts.instagramUrl}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        contacts: { ...draft.contacts, instagramUrl: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Facebook URL</span>
                  <input
                    value={draft.contacts.facebookUrl}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        contacts: { ...draft.contacts, facebookUrl: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">YouTube URL</span>
                  <input
                    value={draft.contacts.youtubeUrl}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        contacts: { ...draft.contacts, youtubeUrl: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                  />
                </label>
              </div>
              <div className="pt-3 border-t border-[#052E20]/10 space-y-2">
                <p className="text-xs font-bold text-[#052E20]">Nomor WhatsApp Admin PPDB</p>
                {draft.contacts.whatsappAdmins.map((wa, idx) => (
                  <div key={wa.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      value={wa.label}
                      onChange={(e) => {
                        const next = [...draft.contacts.whatsappAdmins];
                        next[idx] = { ...wa, label: e.target.value };
                        updateDraft({
                          ...draft,
                          contacts: { ...draft.contacts, whatsappAdmins: next },
                        });
                      }}
                      className="px-3 py-1.5 text-xs border border-[#052E20]/20"
                    />
                    <input
                      value={wa.displayPhone}
                      onChange={(e) => {
                        const next = [...draft.contacts.whatsappAdmins];
                        next[idx] = { ...wa, displayPhone: e.target.value };
                        updateDraft({
                          ...draft,
                          contacts: { ...draft.contacts, whatsappAdmins: next },
                        });
                      }}
                      className="px-3 py-1.5 text-xs border border-[#052E20]/20"
                    />
                    <input
                      value={wa.waNumber}
                      onChange={(e) => {
                        const next = [...draft.contacts.whatsappAdmins];
                        next[idx] = { ...wa, waNumber: e.target.value };
                        updateDraft({
                          ...draft,
                          contacts: { ...draft.contacts, whatsappAdmins: next },
                        });
                      }}
                      placeholder="628..."
                      className="px-3 py-1.5 text-xs font-mono border border-[#052E20]/20"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeKey === 'seo' && (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#052E20]">SEO & Metadata Website</h2>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Default Meta Title</span>
                <input
                  value={draft.site.seoDefaultTitle}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      site: { ...draft.site, seoDefaultTitle: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Default Meta Description</span>
                <textarea
                  rows={3}
                  value={draft.site.seoDefaultDescription}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      site: { ...draft.site, seoDefaultDescription: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Ringkasan Footer Lembaga</span>
                <textarea
                  rows={3}
                  value={draft.site.footerSummary}
                  onChange={(e) =>
                    updateDraft({
                      ...draft,
                      site: { ...draft.site, footerSummary: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
            </div>
          )}

          {activeKey === 'backup' && (
            <BackupAndRestoreModule
              revisions={data.revisions}
              storageInfo={data.storageInfo}
              adminFetch={adminFetch}
              onRestoredDraft={(restoredDraft, revisions) => {
                setDraft(restoredDraft);
                setData((prev) => (prev ? { ...prev, draft: restoredDraft, revisions } : prev));
                setHasUnsavedChanges(false);
              }}
              onNotify={notify}
            />
          )}

          {activeKey === 'pengaturan' && (
            <div className="space-y-6">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSettingsSubTab('keamanan')}
                  className={`px-4 py-2 text-xs font-bold ${
                    settingsSubTab === 'keamanan'
                      ? 'bg-[#052E20] text-[#C5F65C]'
                      : 'bg-[#FFFFFF] border border-[#052E20]/15 text-[#052E20]'
                  }`}
                >
                  Keamanan & Kata Sandi
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsSubTab('identitas')}
                  className={`px-4 py-2 text-xs font-bold ${
                    settingsSubTab === 'identitas'
                      ? 'bg-[#052E20] text-[#C5F65C]'
                      : 'bg-[#FFFFFF] border border-[#052E20]/15 text-[#052E20]'
                  }`}
                >
                  Identitas Resmi PQPS
                </button>
              </div>

              {settingsSubTab === 'keamanan' ? (
                <SecuritySettingsModule
                  auditLogs={data.auditLogs}
                  adminFetch={adminFetch}
                  onPasswordChanged={async () => {
                    await logoutAdmin();
                    navigate('/admin/login', { replace: true });
                  }}
                  onNotify={notify}
                />
              ) : (
                <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
                  <h3 className="text-lg font-extrabold text-[#052E20]">Identitas Resmi Lembaga</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="space-y-1">
                      <span className="text-xs font-bold text-[#052E20]">Nama Lembaga</span>
                      <input
                        value={draft.site.institutionName}
                        onChange={(e) =>
                          updateDraft({
                            ...draft,
                            site: { ...draft.site, institutionName: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-xs font-bold text-[#052E20]">Singkatan Resmi</span>
                      <input
                        value={draft.site.abbreviation}
                        readOnly
                        className="w-full px-3 py-2 text-sm border border-[#052E20]/15 bg-[#F2F7F3] text-[#052E20]/70"
                      />
                    </label>
                    <label className="sm:col-span-2 space-y-1">
                      <span className="text-xs font-bold text-[#052E20]">
                        Motto Resmi (Dilindungi — Sesuai Ketetapan Lembaga)
                      </span>
                      <input
                        value={draft.site.officialMotto}
                        readOnly
                        className="w-full px-3 py-2 text-sm border border-[#052E20]/15 bg-[#F2F7F3] text-[#052E20]"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
