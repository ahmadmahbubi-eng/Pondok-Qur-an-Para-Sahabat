import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, LayoutDashboard, Pencil, Save, Send, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import type { CmsDocumentPayload } from '../types/cms';

const INLINE_SECTIONS = [
  { id: 'hero', label: 'Hero Utama' },
  { id: 'profile', label: 'Profil Pondok' },
  { id: 'leadership', label: 'Sambutan Pimpinan' },
  { id: 'futureGeneration', label: 'Future Generation & Rihlah' },
  { id: 'site', label: 'Identitas & Pengumuman Atas' },
];

export function AdminInlineToolbar() {
  const {
    isAdmin,
    cms,
    previewDraft,
    setPreviewDraft,
    inlineEditOpen,
    setInlineEditOpen,
    activeInlineSection,
    setActiveInlineSection,
    adminFetch,
    refreshPublic,
  } = useCms();

  const [draft, setDraft] = useState<CmsDocumentPayload>(cms);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [hasUnsaved, setHasUnsaved] = useState(false);

  useEffect(() => {
    setDraft(cms);
    setHasUnsaved(false);
  }, [cms]);

  // Strictly hidden from public visitors
  if (!isAdmin) return null;

  const selected = activeInlineSection || 'hero';

  async function handleSaveDraft() {
    setBusy(true);
    setStatusMsg(null);
    try {
      await adminFetch('/api/admin/cms/draft', {
        method: 'PUT',
        body: JSON.stringify({ draft, label: `Inline Edit (${selected})` }),
      });
      setHasUnsaved(false);
      setPreviewDraft(true);
      await refreshPublic(true);
      setStatusMsg('Draft tersimpan. Aktifkan Publikasikan agar tampil di website publik.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal menyimpan draft.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePublish() {
    setBusy(true);
    setStatusMsg(null);
    try {
      await adminFetch('/api/admin/cms/publish', {
        method: 'POST',
        body: JSON.stringify({ draft, label: `Publikasi Inline (${selected})` }),
      });
      setHasUnsaved(false);
      setPreviewDraft(false);
      await refreshPublic(false);
      setStatusMsg('Perubahan telah dipublikasikan ke website publik.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal mempublikasikan.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="no-print">
      {/* Admin Floating Top/Bottom Control Ribbon */}
      <div className="bg-[#071F17] text-[#F2F7F3] border-b border-[#C5F65C]/40 px-4 py-2 text-xs z-50 relative">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-extrabold tracking-[0.14em] uppercase text-[#C5F65C]">
              PQPS Admin Bar
            </span>
            <span className="text-[#F2F7F3]/50">|</span>
            <button
              type="button"
              onClick={() => {
                setInlineEditOpen(!inlineEditOpen);
                if (!activeInlineSection) setActiveInlineSection('hero');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-bold transition-colors ${
                inlineEditOpen
                  ? 'bg-[#C5F65C] text-[#052E20]'
                  : 'bg-[#08452E] text-[#FFFFFF] hover:bg-[#126448]'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{inlineEditOpen ? 'Tutup Editor Section' : 'Edit Section'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDraft(!previewDraft)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-bold transition-colors ${
                previewDraft
                  ? 'bg-[#00B5B9] text-[#052E20]'
                  : 'bg-[#052E20] border border-[#F2F7F3]/25 text-[#F2F7F3]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{previewDraft ? 'Mode Preview Draft' : 'Preview Draft'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasUnsaved && (
              <span className="text-[#FFB547] font-semibold">Ada perubahan belum disimpan</span>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#08452E] hover:bg-[#126448] text-[#FFFFFF] font-bold transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5 text-[#C5F65C]" aria-hidden="true" />
              <span>Simpan Draft</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handlePublish}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] font-bold transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Publikasikan</span>
            </button>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#F2F7F3]/25 hover:border-[#C5F65C] text-[#F2F7F3] font-semibold transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[#C5F65C]" aria-hidden="true" />
              <span>Kembali ke Dashboard</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Inline Slide-Over Section Editor Panel */}
      {inlineEditOpen && (
        <aside
          aria-label="Inline Visual Section Editor"
          className="fixed right-0 top-12 bottom-0 w-full max-w-md bg-[#FFFFFF] border-l border-[#052E20]/20 shadow-2xl z-50 flex flex-col"
        >
          <div className="px-5 py-4 bg-[#052E20] text-[#F2F7F3] flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
                Inline Visual Editor
              </p>
              <p className="text-sm font-bold">Edit Konten Langsung</p>
            </div>
            <button
              type="button"
              onClick={() => setInlineEditOpen(false)}
              aria-label="Tutup panel edit"
              className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#08452E]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Section Switcher */}
          <div className="px-5 py-3 bg-[#F2F7F3] border-b border-[#052E20]/12 flex flex-wrap gap-1.5">
            {INLINE_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveInlineSection(sec.id)}
                className={`px-3 py-1.5 text-xs font-bold transition-colors ${
                  selected === sec.id
                    ? 'bg-[#052E20] text-[#C5F65C]'
                    : 'bg-[#FFFFFF] text-[#052E20] border border-[#052E20]/15'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
            {statusMsg && (
              <div className="p-3 bg-[#F2F7F3] border border-[#126448] text-xs font-semibold text-[#052E20] flex items-center gap-2">
                <Check className="w-4 h-4 text-[#009640] shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            {selected === 'hero' && (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Eyebrow Text</span>
                  <input
                    value={draft.hero.eyebrowText}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({ ...draft, hero: { ...draft.hero, eyebrowText: e.target.value } });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Judul Baris 1</span>
                  <input
                    value={draft.hero.titleLine1}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({ ...draft, hero: { ...draft.hero, titleLine1: e.target.value } });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Judul Baris 2 (Lime)</span>
                  <input
                    value={draft.hero.titleLine2}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({ ...draft, hero: { ...draft.hero, titleLine2: e.target.value } });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Deskripsi Hero</span>
                  <textarea
                    rows={4}
                    value={draft.hero.description}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({ ...draft, hero: { ...draft.hero, description: e.target.value } });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Label Tombol Utama</span>
                  <input
                    value={draft.hero.primaryCtaLabel}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, primaryCtaLabel: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
              </div>
            )}

            {selected === 'profile' && (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Headline Baris 1</span>
                  <input
                    value={draft.profile.headlineLine1}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, headlineLine1: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Headline Baris 2</span>
                  <input
                    value={draft.profile.headlineLine2}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, headlineLine2: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">
                    Paragraf Profil (pisahkan dengan baris kosong)
                  </span>
                  <textarea
                    rows={8}
                    value={draft.profile.paragraphs.join('\n\n')}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        profile: {
                          ...draft.profile,
                          paragraphs: e.target.value
                            .split(/\n{2,}/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
              </div>
            )}

            {selected === 'leadership' && (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Judul Baris 1</span>
                  <input
                    value={draft.leadership.headlineLine1}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        leadership: { ...draft.leadership, headlineLine1: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Judul Baris 2</span>
                  <input
                    value={draft.leadership.headlineLine2}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        leadership: { ...draft.leadership, headlineLine2: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Isi Sambutan</span>
                  <textarea
                    rows={8}
                    value={draft.leadership.paragraphs.join('\n\n')}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        leadership: {
                          ...draft.leadership,
                          paragraphs: e.target.value
                            .split(/\n{2,}/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Nama Pimpinan</span>
                  <input
                    value={draft.leadership.leaderName}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        leadership: { ...draft.leadership, leaderName: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Jabatan Pimpinan</span>
                  <input
                    value={draft.leadership.leaderRole}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        leadership: { ...draft.leadership, leaderRole: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
              </div>
            )}

            {selected === 'futureGeneration' && (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Headline Future Generation</span>
                  <input
                    value={draft.futureGeneration.headlineLine1}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        futureGeneration: {
                          ...draft.futureGeneration,
                          headlineLine1: e.target.value,
                        },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Judul Rihlah Santri</span>
                  <input
                    value={draft.futureGeneration.rihlahHeadline}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        futureGeneration: {
                          ...draft.futureGeneration,
                          rihlahHeadline: e.target.value,
                        },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Frekuensi Rihlah</span>
                  <input
                    value={draft.futureGeneration.rihlahFrequency}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        futureGeneration: {
                          ...draft.futureGeneration,
                          rihlahFrequency: e.target.value,
                        },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
              </div>
            )}

            {selected === 'site' && (
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs font-bold text-[#052E20]">
                  <input
                    type="checkbox"
                    checked={draft.site.announcementBarEnabled}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        site: { ...draft.site, announcementBarEnabled: e.target.checked },
                      });
                    }}
                  />
                  <span>Tampilkan Bar Pengumuman Atas</span>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Teks Pengumuman</span>
                  <input
                    value={draft.site.announcementBarText}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        site: { ...draft.site, announcementBarText: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#052E20]">Tahun Pelajaran</span>
                  <input
                    value={draft.site.academicYear}
                    onChange={(e) => {
                      setHasUnsaved(true);
                      setDraft({
                        ...draft,
                        site: { ...draft.site, academicYear: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 border border-[#052E20]/20 text-sm"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-[#052E20]/12 bg-[#F2F7F3] flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleSaveDraft}
              className="flex-1 py-2.5 bg-[#08452E] text-[#FFFFFF] text-xs font-bold hover:bg-[#126448] transition-colors"
            >
              Simpan Draft
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handlePublish}
              className="flex-1 py-2.5 bg-[#C5F65C] text-[#052E20] text-xs font-bold hover:bg-[#d5fa82] transition-colors"
            >
              Publikasikan
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
