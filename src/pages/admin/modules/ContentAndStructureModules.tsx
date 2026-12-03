import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  Layers,
  Menu as MenuIcon,
  Plus,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import type {
  CmsArticle,
  CmsCustomPage,
  CmsDocumentPayload,
  CustomPageSection,
  MediaAssetRecord,
  PageSectionType,
} from '../../../types/cms';
import type { EducationUnit } from '../../../data/educationUnits';
import type { SignatureProgram } from '../../../data/programs';

type AdminFetchFn = <T = unknown>(url: string, init?: RequestInit) => Promise<T>;

const SECTION_TYPE_OPTIONS: { value: PageSectionType; label: string }[] = [
  { value: 'hero', label: 'Hero Banner' },
  { value: 'rich-text', label: 'Teks / Rich Text' },
  { value: 'photo-text', label: 'Foto & Teks (Split)' },
  { value: 'video', label: 'Video Player' },
  { value: 'gallery', label: 'Galeri Foto' },
  { value: 'timeline', label: 'Timeline / Tahapan' },
  { value: 'programs', label: 'Kartu Program' },
  { value: 'pricing', label: 'Kartu Biaya Pendidikan' },
  { value: 'faq', label: 'FAQ (Tanya Jawab)' },
  { value: 'stats', label: 'Statistik / Fakta' },
  { value: 'quote', label: 'Kutipan / Motto' },
  { value: 'announcement', label: 'Pengumuman Penting' },
  { value: 'cta', label: 'Tombol CTA' },
  { value: 'contact', label: 'Kontak Resmi' },
  { value: 'maps', label: 'Lokasi & Google Maps' },
  { value: 'divider', label: 'Garis Pemisah (Divider)' },
];

function createEmptySection(type: PageSectionType, sortOrder: number): CustomPageSection {
  return {
    id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    visible: true,
    background: 'soft-white',
    layout: 'default',
    title: 'Judul Section Baru',
    subtitle: 'Subjudul atau Eyebrow',
    body: 'Tulis isi konten bagian ini secara ringkas dan jelas.',
    ctaLabel: type === 'cta' || type === 'hero' ? 'Informasi PPDB' : '',
    ctaLink: type === 'cta' || type === 'hero' ? '/ppdb' : '',
    sortOrder,
  };
}

// =============================================================================
// 1. PAGE BUILDER & SECTION EDITOR (Beranda + Halaman Kustom /halaman/:slug)
// =============================================================================
interface PageBuilderProps {
  draft: CmsDocumentPayload;
  mediaAssets: MediaAssetRecord[];
  onChange: (next: CmsDocumentPayload) => void;
  onSaveDraft: (label?: string) => Promise<void>;
  onPublish: (label?: string) => Promise<void>;
  busy: boolean;
}

export function PageBuilderAndSectionsModule({
  draft,
  mediaAssets,
  onChange,
  onSaveDraft,
  onPublish,
  busy,
}: PageBuilderProps) {
  const [tab, setTab] = useState<'home' | 'pages'>('home');
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [newSectionType, setNewSectionType] = useState<PageSectionType>('rich-text');
  const [selectedPageId, setSelectedPageId] = useState<string | null>(
    draft.customPages[0]?.id || null
  );
  const [newPageTitle, setNewPageTitle] = useState('');

  const imageAssets = mediaAssets.filter((m) => m.mediaType === 'image');

  function moveHomeSection(from: number, to: number) {
    if (to < 0 || to >= draft.homeSectionOrder.length) return;
    const next = [...draft.homeSectionOrder];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange({ ...draft, homeSectionOrder: next });
  }

  function toggleHomeSection(id: string) {
    onChange({
      ...draft,
      homeSectionOrder: draft.homeSectionOrder.map((s) =>
        s.id === id ? { ...s, visible: !s.visible } : s
      ),
    });
  }

  function addHomeCustomSection() {
    const nextSec = createEmptySection(newSectionType, draft.homeCustomSections.length);
    onChange({ ...draft, homeCustomSections: [...draft.homeCustomSections, nextSec] });
  }

  function updateHomeCustomSection(id: string, patch: Partial<CustomPageSection>) {
    onChange({
      ...draft,
      homeCustomSections: draft.homeCustomSections.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    });
  }

  function duplicateHomeCustomSection(sec: CustomPageSection) {
    const copy: CustomPageSection = {
      ...sec,
      id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${sec.title} (Salinan)`,
      sortOrder: draft.homeCustomSections.length,
    };
    onChange({ ...draft, homeCustomSections: [...draft.homeCustomSections, copy] });
  }

  function deleteHomeCustomSection(id: string) {
    onChange({
      ...draft,
      homeCustomSections: draft.homeCustomSections.filter((s) => s.id !== id),
    });
  }

  function createCustomPage() {
    if (!newPageTitle.trim()) return;
    const slug = newPageTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const page: CmsCustomPage = {
      id: `page-${Date.now()}`,
      title: newPageTitle.trim(),
      slug: slug || `halaman-${Date.now()}`,
      seoTitle: `${newPageTitle.trim()} — Pondok Qur'an Para Sahabat (PQPS)`,
      metaDescription: `Informasi resmi ${newPageTitle.trim()} Pondok Qur'an Para Sahabat (PQPS).`,
      status: 'published',
      sections: [createEmptySection('rich-text', 0)],
      updatedAt: new Date().toISOString(),
    };
    onChange({ ...draft, customPages: [...draft.customPages, page] });
    setSelectedPageId(page.id);
    setNewPageTitle('');
  }

  const activePage = draft.customPages.find((p) => p.id === selectedPageId) || null;

  function updateActivePage(patch: Partial<CmsCustomPage>) {
    if (!activePage) return;
    onChange({
      ...draft,
      customPages: draft.customPages.map((p) =>
        p.id === activePage.id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    });
  }

  function deleteCustomPage(id: string) {
    const remaining = draft.customPages.filter((p) => p.id !== id);
    onChange({ ...draft, customPages: remaining });
    setSelectedPageId(remaining[0]?.id || null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#052E20]/12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
            Page Builder & Section Editor
          </p>
          <h2 className="text-2xl font-extrabold text-[#052E20]">
            Kelola Halaman & Susunan Section Website
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onSaveDraft('Simpan Struktur Halaman')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#08452E] text-white text-xs font-bold"
          >
            <Save className="w-3.5 h-3.5 text-[#C5F65C]" />
            <span>Simpan Draft</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onPublish('Publikasi Struktur Halaman')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C5F65C] text-[#052E20] text-xs font-bold"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publikasikan</span>
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('home')}
          className={`px-4 py-2 text-xs font-bold ${
            tab === 'home'
              ? 'bg-[#052E20] text-[#C5F65C]'
              : 'bg-[#FFFFFF] border border-[#052E20]/15 text-[#052E20]'
          }`}
        >
          Susunan Section Beranda
        </button>
        <button
          type="button"
          onClick={() => setTab('pages')}
          className={`px-4 py-2 text-xs font-bold ${
            tab === 'pages'
              ? 'bg-[#052E20] text-[#C5F65C]'
              : 'bg-[#FFFFFF] border border-[#052E20]/15 text-[#052E20]'
          }`}
        >
          Halaman Kustom ({draft.customPages.length})
        </button>
      </div>

      {tab === 'home' && (
        <div className="space-y-6">
          {/* Drag-and-drop Built-in Homepage Section Order */}
          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-[#052E20]">
                Urutan & Visibilitas Section Beranda (Drag & Drop)
              </h3>
              <p className="text-xs text-[#171717]/65">
                Seret baris atau gunakan panah atas/bawah untuk mengubah urutan tampil section di Homepage.
              </p>
            </div>
            <div className="divide-y divide-[#052E20]/10 border border-[#052E20]/12">
              {draft.homeSectionOrder.map((sec, idx) => (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null && dragIdx !== idx) moveHomeSection(dragIdx, idx);
                    setDragIdx(null);
                  }}
                  className="px-4 py-3 flex items-center justify-between gap-3 bg-[#FFFFFF] hover:bg-[#F2F7F3]/70"
                >
                  <div className="flex items-center gap-3">
                    <GripVertical className="w-4 h-4 text-[#08452E]/50 cursor-grab" />
                    <span className="text-xs font-mono text-[#00B5B9] font-bold">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-bold text-[#052E20]">{sec.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveHomeSection(idx, idx - 1)}
                      disabled={idx === 0}
                      className="p-1.5 border border-[#052E20]/15 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveHomeSection(idx, idx + 1)}
                      disabled={idx === draft.homeSectionOrder.length - 1}
                      className="p-1.5 border border-[#052E20]/15 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleHomeSection(sec.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold ${
                        sec.visible
                          ? 'bg-[#C5F65C] text-[#052E20]'
                          : 'bg-[#052E20]/10 text-[#052E20]/60'
                      }`}
                    >
                      {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{sec.visible ? 'Tampil' : 'Disembunyikan'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Sections appended to Homepage */}
          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#052E20]">
                  Section Tambahan di Beranda (16 Komponen Siap Pakai)
                </h3>
                <p className="text-xs text-[#171717]/65">
                  Tambahkan blok pengumuman khusus, video, kutipan, statistik, atau CTA tambahan ke beranda.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={newSectionType}
                  onChange={(e) => setNewSectionType(e.target.value as PageSectionType)}
                  className="px-3 py-2 text-xs border border-[#052E20]/20 bg-[#FFFFFF]"
                >
                  {SECTION_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addHomeCustomSection}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Section</span>
                </button>
              </div>
            </div>

            {draft.homeCustomSections.map((sec) => (
              <CustomSectionEditorCard
                key={sec.id}
                section={sec}
                imageAssets={imageAssets}
                onUpdate={(patch) => updateHomeCustomSection(sec.id, patch)}
                onDuplicate={() => duplicateHomeCustomSection(sec)}
                onDelete={() => deleteHomeCustomSection(sec.id)}
              />
            ))}
          </div>
        </div>
      )}

      {tab === 'pages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#052E20]">Buat Halaman Baru (`/halaman/:slug`)</p>
              <input
                value={newPageTitle}
                onChange={(e) => setNewPageTitle(e.target.value)}
                placeholder="Mis. Jadwal Kegiatan Ramadhan"
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
              <button
                type="button"
                onClick={createCustomPage}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Halaman</span>
              </button>
            </div>

            <div className="bg-[#FFFFFF] border border-[#052E20]/12 divide-y divide-[#052E20]/10">
              {draft.customPages.length === 0 ? (
                <p className="p-4 text-xs text-[#171717]/60">Belum ada halaman kustom.</p>
              ) : (
                draft.customPages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPageId(p.id)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between ${
                      selectedPageId === p.id ? 'bg-[#052E20] text-white' : 'hover:bg-[#F2F7F3]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold">{p.title}</p>
                      <p className="text-[11px] opacity-70 font-mono">/halaman/{p.slug}</p>
                    </div>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-[#C5F65C] text-[#052E20]">
                      {p.status}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {!activePage ? (
              <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-8 text-center text-xs text-[#171717]/65">
                Pilih halaman kustom di sebelah kiri atau buat halaman baru.
              </div>
            ) : (
              <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#052E20]/10">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#00B5B9]" />
                    <h3 className="text-base font-extrabold text-[#052E20]">{activePage.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`/halaman/${activePage.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold border border-[#052E20]/20 text-[#052E20]"
                    >
                      <ExternalLink className="w-3 h-3" /> Buka Halaman
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteCustomPage(activePage.id)}
                      className="p-1.5 border border-red-200 text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Judul Halaman</span>
                    <input
                      value={activePage.title}
                      onChange={(e) => updateActivePage({ title: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Slug URL (/halaman/...)</span>
                    <input
                      value={activePage.slug}
                      onChange={(e) =>
                        updateActivePage({
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono border border-[#052E20]/20"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Status</span>
                    <select
                      value={activePage.status}
                      onChange={(e) =>
                        updateActivePage({ status: e.target.value as 'draft' | 'published' })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">SEO Meta Title</span>
                    <input
                      value={activePage.seoTitle}
                      onChange={(e) => updateActivePage({ seoTitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                </div>

                <div className="pt-3 border-t border-[#052E20]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#126448]">
                      Komponen Section Halaman ({activePage.sections.length})
                    </p>
                    <div className="flex items-center gap-2">
                      <select
                        value={newSectionType}
                        onChange={(e) => setNewSectionType(e.target.value as PageSectionType)}
                        className="px-2.5 py-1.5 text-xs border border-[#052E20]/20 bg-[#FFFFFF]"
                      >
                        {SECTION_TYPE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          updateActivePage({
                            sections: [
                              ...activePage.sections,
                              createEmptySection(newSectionType, activePage.sections.length),
                            ],
                          })
                        }
                        className="px-3 py-1.5 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
                      >
                        + Tambah
                      </button>
                    </div>
                  </div>

                  {activePage.sections.map((sec) => (
                    <CustomSectionEditorCard
                      key={sec.id}
                      section={sec}
                      imageAssets={imageAssets}
                      onUpdate={(patch) =>
                        updateActivePage({
                          sections: activePage.sections.map((s) =>
                            s.id === sec.id ? { ...s, ...patch } : s
                          ),
                        })
                      }
                      onDuplicate={() =>
                        updateActivePage({
                          sections: [
                            ...activePage.sections,
                            {
                              ...sec,
                              id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                              title: `${sec.title} (Salinan)`,
                            },
                          ],
                        })
                      }
                      onDelete={() =>
                        updateActivePage({
                          sections: activePage.sections.filter((s) => s.id !== sec.id),
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CustomSectionEditorCard({
  section,
  imageAssets,
  onUpdate,
  onDuplicate,
  onDelete,
}: {
  section: CustomPageSection;
  imageAssets: MediaAssetRecord[];
  onUpdate: (patch: Partial<CustomPageSection>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="border border-[#052E20]/15 bg-[#F2F7F3]/60 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-[#052E20] text-[#C5F65C]">
          {SECTION_TYPE_OPTIONS.find((o) => o.value === section.type)?.label || section.type}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdate({ visible: !section.visible })}
            className="px-2 py-1 text-[11px] font-bold border border-[#052E20]/15 bg-[#FFFFFF]"
          >
            {section.visible ? 'Tampil' : 'Sembunyi'}
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            className="p-1.5 border border-[#052E20]/15 bg-[#FFFFFF]"
            title="Duplikasi"
          >
            <Copy className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="p-1.5 border border-red-200 bg-[#FFFFFF] text-red-700"
            title="Hapus"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          value={section.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Judul Section"
          className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#052E20]/20"
        />
        <input
          value={section.subtitle}
          onChange={(e) => onUpdate({ subtitle: e.target.value })}
          placeholder="Eyebrow / Subjudul"
          className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#052E20]/20"
        />
        <select
          value={section.background}
          onChange={(e) =>
            onUpdate({ background: e.target.value as CustomPageSection['background'] })
          }
          className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#052E20]/20"
        >
          <option value="soft-white">Background Soft White</option>
          <option value="white">Background Putih</option>
          <option value="emerald">Background Emerald Green</option>
          <option value="deep-forest">Background Deep Forest</option>
        </select>
        <select
          value={section.layout}
          onChange={(e) => onUpdate({ layout: e.target.value as CustomPageSection['layout'] })}
          className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#052E20]/20"
        >
          <option value="default">Layout Standar</option>
          <option value="split">Layout Split 2 Kolom</option>
          <option value="centered">Layout Tengah</option>
        </select>
        <textarea
          rows={3}
          value={section.body}
          onChange={(e) => onUpdate({ body: e.target.value })}
          placeholder="Isi teks (gunakan baris baru untuk memisahkan poin/paragraf)"
          className="sm:col-span-2 px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#052E20]/20"
        />
        <input
          value={section.imageUrl || ''}
          onChange={(e) => onUpdate({ imageUrl: e.target.value })}
          placeholder="URL Foto (Opsional)"
          className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#052E20]/20"
        />
        {imageAssets.length > 0 && (
          <select
            value=""
            onChange={(e) => e.target.value && onUpdate({ imageUrl: e.target.value })}
            className="px-2 py-1.5 text-xs bg-[#FFFFFF] border border-[#052E20]/20"
          >
            <option value="">-- Pilih Foto dari Media Library --</option>
            {imageAssets.map((img) => (
              <option key={img.id} value={img.url}>
                {img.title || img.originalName}
              </option>
            ))}
          </select>
        )}
        <input
          value={section.ctaLabel || ''}
          onChange={(e) => onUpdate({ ctaLabel: e.target.value })}
          placeholder="Teks Tombol CTA (Opsional)"
          className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#052E20]/20"
        />
        <input
          value={section.ctaLink || ''}
          onChange={(e) => onUpdate({ ctaLink: e.target.value })}
          placeholder="Link Tombol CTA (mis. /ppdb)"
          className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#052E20]/20"
        />
      </div>
    </div>
  );
}

// =============================================================================
// 2. JENJANG PENDIDIKAN & PROGRAM UNGGULAN MANAGER
// =============================================================================
export function EducationUnitsManagerModule({
  draft,
  onChange,
}: {
  draft: CmsDocumentPayload;
  onChange: (next: CmsDocumentPayload) => void;
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>(draft.educationUnits[0]?.slug || '');
  const active = draft.educationUnits.find((u) => u.slug === selectedSlug) || draft.educationUnits[0];

  function updateUnit(slug: string, patch: Partial<EducationUnit>) {
    onChange({
      ...draft,
      educationUnits: draft.educationUnits.map((u) => (u.slug === slug ? { ...u, ...patch } : u)),
    });
  }

  function addUnit() {
    const slug = `jenjang-${Date.now()}`;
    const next: EducationUnit = {
      id: `unit-${Date.now()}`,
      slug,
      code: String(draft.educationUnits.length + 1).padStart(2, '0'),
      name: 'Jenjang Pendidikan Baru',
      shortTitle: 'Program Pendidikan PQPS Baru',
      level: 'Lainnya',
      mode: 'Asrama',
      campusBranch: 'Kampus Utama PQPS — Desa Pelayangan',
      location: draft.contacts.fullAddress,
      summary: 'Deskripsi singkat jenjang pendidikan baru Pondok Qur’an Para Sahabat.',
      profile: 'Profil lengkap jenjang pendidikan baru Pondok Qur’an Para Sahabat.',
      featuredPrograms: ['Tahsin Al-Qur’an', 'Tahfizhul Qur’an', 'Adab dan Akhlak'],
      curriculumNotes: ['Pembinaan Al-Qur’an dan karakter Islami terpadu.'],
      appliesSixYearBoardingJourney: false,
      achievementTargets: ['Lulusan berakhlak mulia dan cinta Al-Qur’an.'],
      suppliesAndFacilitiesNote: 'Konfirmasi perlengkapan resmi melalui panitia PPDB PQPS.',
      feeReferenceNote: 'Rincian biaya resmi dikonfirmasikan melalui panitia PPDB PQPS.',
      usesBrochureBoardingFeeReference: false,
      requirementsSummary: ['Mengisi formulir pendaftaran', 'Dokumen identitas santri & wali'],
      admissionStatus: 'dibuka',
      admissionPeriod: `Tahun Pelajaran ${draft.site.academicYear}`,
      adminContactIndex: 0,
      galleryImages: [],
      published: true,
      sortOrder: draft.educationUnits.length + 1,
    };
    onChange({ ...draft, educationUnits: [...draft.educationUnits, next] });
    setSelectedSlug(next.slug);
  }

  function deleteUnit(slug: string) {
    const rest = draft.educationUnits.filter((u) => u.slug !== slug);
    onChange({ ...draft, educationUnits: rest });
    setSelectedSlug(rest[0]?.slug || '');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#052E20]/12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
            Struktur Pendidikan PQPS
          </p>
          <h2 className="text-2xl font-extrabold text-[#052E20]">
            Manajemen Jenjang Pendidikan ({draft.educationUnits.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={addUnit}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Jenjang</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#052E20]/12 divide-y divide-[#052E20]/10">
          {draft.educationUnits.map((u) => (
            <button
              key={u.slug}
              type="button"
              onClick={() => setSelectedSlug(u.slug)}
              className={`w-full text-left px-4 py-3 flex items-center justify-between ${
                active?.slug === u.slug ? 'bg-[#052E20] text-white' : 'hover:bg-[#F2F7F3]'
              }`}
            >
              <div>
                <p className="text-xs font-bold">{u.name}</p>
                <p className="text-[11px] opacity-70">
                  {u.level} · {u.mode}
                </p>
              </div>
              <span className="text-xs font-mono opacity-60">{u.code}</span>
            </button>
          ))}
        </div>

        {active && (
          <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#052E20]">{active.name}</h3>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#052E20]">
                  <input
                    type="checkbox"
                    checked={active.published}
                    onChange={(e) => updateUnit(active.slug, { published: e.target.checked })}
                  />
                  <span>Publish</span>
                </label>
                <button
                  type="button"
                  onClick={() => deleteUnit(active.slug)}
                  className="p-1.5 border border-red-200 text-red-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Nama Unit Pendidikan</span>
                <input
                  value={active.name}
                  onChange={(e) => updateUnit(active.slug, { name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Judul Lengkap</span>
                <input
                  value={active.shortTitle}
                  onChange={(e) => updateUnit(active.slug, { shortTitle: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Jenjang</span>
                <select
                  value={active.level}
                  onChange={(e) =>
                    updateUnit(active.slug, { level: e.target.value as EducationUnit['level'] })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
                >
                  {(['TK', 'SD', 'SMP', 'SMA', 'Dauroh', 'Bahasa Arab', 'Lainnya'] as const).map(
                    (lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    )
                  )}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Sistem Pendidikan</span>
                <select
                  value={active.mode}
                  onChange={(e) =>
                    updateUnit(active.slug, { mode: e.target.value as EducationUnit['mode'] })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
                >
                  <option value="Asrama">Asrama</option>
                  <option value="Nonasrama">Nonasrama</option>
                  <option value="Asrama / Konfirmasi Admin">Asrama / Konfirmasi Admin</option>
                </select>
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Ringkasan Unit</span>
                <textarea
                  rows={3}
                  value={active.summary}
                  onChange={(e) => updateUnit(active.slug, { summary: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="text-xs font-bold text-[#052E20]">
                  Fokus Pembinaan (1 poin per baris)
                </span>
                <textarea
                  rows={4}
                  value={active.featuredPrograms.join('\n')}
                  onChange={(e) =>
                    updateUnit(active.slug, {
                      featuredPrograms: e.target.value.split('\n').filter((x) => x.trim()),
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="text-xs font-bold text-[#052E20]">
                  Target Capaian (1 poin per baris)
                </span>
                <textarea
                  rows={4}
                  value={active.achievementTargets.join('\n')}
                  onChange={(e) =>
                    updateUnit(active.slug, {
                      achievementTargets: e.target.value.split('\n').filter((x) => x.trim()),
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function SignatureProgramsManagerModule({
  draft,
  onChange,
}: {
  draft: CmsDocumentPayload;
  onChange: (next: CmsDocumentPayload) => void;
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>(draft.programs[0]?.slug || '');
  const active = draft.programs.find((p) => p.slug === selectedSlug) || draft.programs[0];

  function updateProgram(slug: string, patch: Partial<SignatureProgram>) {
    onChange({
      ...draft,
      programs: draft.programs.map((p) => (p.slug === slug ? { ...p, ...patch } : p)),
    });
  }

  function addProgram() {
    const slug = `program-${Date.now()}`;
    const next: SignatureProgram = {
      id: `prog-${Date.now()}`,
      slug,
      code: String(draft.programs.length + 1).padStart(2, '0'),
      name: 'Program Unggulan Baru',
      category: 'quran-keilmuan',
      categoryLabel: 'Al-Qur’an & Keilmuan',
      shortDescription: 'Ringkasan program unggulan Pondok Qur’an Para Sahabat.',
      editorialLead: 'Penjelasan utama mengenai program unggulan baru PQPS.',
      focusPoints: ['Poin keunggulan pertama', 'Poin keunggulan kedua'],
      expectedBenefits: ['Manfaat utama bagi santri'],
      connectionToJourney: 'Terintegrasi dengan perjalanan pendidikan santri PQPS.',
      confirmedExecutionInfo: 'Informasi pelaksanaan dikonfirmasikan bersama admin PQPS.',
      galleryCategory: 'kebersamaan',
      published: true,
      sortOrder: draft.programs.length + 1,
    };
    onChange({ ...draft, programs: [...draft.programs, next] });
    setSelectedSlug(slug);
  }

  function deleteProgram(slug: string) {
    const rest = draft.programs.filter((p) => p.slug !== slug);
    onChange({ ...draft, programs: rest });
    setSelectedSlug(rest[0]?.slug || '');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#052E20]/12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
            Program Pendidikan Unggulan
          </p>
          <h2 className="text-2xl font-extrabold text-[#052E20]">
            Manajemen Program Unggulan ({draft.programs.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={addProgram}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Program</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#052E20]/12 divide-y divide-[#052E20]/10">
          {draft.programs.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setSelectedSlug(p.slug)}
              className={`w-full text-left px-4 py-3 flex items-center justify-between ${
                active?.slug === p.slug ? 'bg-[#052E20] text-white' : 'hover:bg-[#F2F7F3]'
              }`}
            >
              <div>
                <p className="text-xs font-bold">{p.name}</p>
                <p className="text-[11px] opacity-70 truncate max-w-[200px]">{p.categoryLabel}</p>
              </div>
              <span className="text-xs font-mono opacity-60">{p.code}</span>
            </button>
          ))}
        </div>

        {active && (
          <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#052E20]">{active.name}</h3>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#052E20]">
                  <input
                    type="checkbox"
                    checked={active.published}
                    onChange={(e) => updateProgram(active.slug, { published: e.target.checked })}
                  />
                  <span>Publish</span>
                </label>
                <button
                  type="button"
                  onClick={() => deleteProgram(active.slug)}
                  className="p-1.5 border border-red-200 text-red-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Nama Program</span>
                <input
                  value={active.name}
                  onChange={(e) => updateProgram(active.slug, { name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Label Kategori</span>
                <input
                  value={active.categoryLabel}
                  onChange={(e) => updateProgram(active.slug, { categoryLabel: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Deskripsi Singkat</span>
                <textarea
                  rows={2}
                  value={active.shortDescription}
                  onChange={(e) => updateProgram(active.slug, { shortDescription: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">Narasi Editorial Utama</span>
                <textarea
                  rows={3}
                  value={active.editorialLead}
                  onChange={(e) => updateProgram(active.slug, { editorialLead: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#052E20]">
                  Poin Fokus Pembinaan (1 poin per baris)
                </span>
                <textarea
                  rows={4}
                  value={active.focusPoints.join('\n')}
                  onChange={(e) =>
                    updateProgram(active.slug, {
                      focusPoints: e.target.value.split('\n').filter((x) => x.trim()),
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// 3. NAVIGATION MANAGER (Header Desktop/Mobile + Footer Menu)
// =============================================================================
export function NavigationManagerModule({
  draft,
  onChange,
}: {
  draft: CmsDocumentPayload;
  onChange: (next: CmsDocumentPayload) => void;
}) {
  const [newLabel, setNewLabel] = useState('');
  const [newTo, setNewTo] = useState('/halaman/');

  function moveNav(idx: number, delta: number) {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= draft.navigation.length) return;
    const copy = [...draft.navigation];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    onChange({ ...draft, navigation: copy });
  }

  function addNavItem() {
    if (!newLabel.trim() || !newTo.trim()) return;
    onChange({
      ...draft,
      navigation: [
        ...draft.navigation,
        { id: `nav-${Date.now()}`, label: newLabel.trim(), to: newTo.trim(), enabled: true },
      ],
    });
    setNewLabel('');
    setNewTo('/halaman/');
  }

  function updateNavItem(idx: number, patch: { label?: string; to?: string }) {
    onChange({
      ...draft,
      navigation: draft.navigation.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    });
  }

  function deleteNavItem(idx: number) {
    onChange({
      ...draft,
      navigation: draft.navigation.filter((_, i) => i !== idx),
    });
  }

  function toggleFooterItem(idx: number) {
    onChange({
      ...draft,
      footerNavigation: draft.footerNavigation.map((item, i) =>
        i === idx ? { ...item, enabled: !item.enabled } : item
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#052E20]/12">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
          Navigation Manager
        </p>
        <h2 className="text-2xl font-extrabold text-[#052E20]">
          Pengaturan Menu Header & Navigasi Footer
        </h2>
      </div>

      {/* Main Header Navigation */}
      <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
        <h3 className="text-base font-extrabold text-[#052E20] flex items-center gap-2">
          <MenuIcon className="w-4 h-4 text-[#00B5B9]" />
          <span>Menu Utama (Desktop & Mobile)</span>
        </h3>

        <div className="space-y-2">
          {draft.navigation.map((item, idx) => (
            <div
              key={`${item.to}-${idx}`}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 border border-[#052E20]/12 bg-[#F2F7F3]/50"
            >
              <input
                value={item.label}
                onChange={(e) => updateNavItem(idx, { label: e.target.value })}
                className="sm:col-span-4 px-2.5 py-1.5 text-xs font-bold bg-[#FFFFFF] border border-[#052E20]/20"
              />
              <input
                value={item.to}
                onChange={(e) => updateNavItem(idx, { to: e.target.value })}
                className="sm:col-span-5 px-2.5 py-1.5 text-xs font-mono bg-[#FFFFFF] border border-[#052E20]/20"
              />
              <div className="sm:col-span-3 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => moveNav(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 border border-[#052E20]/15 bg-[#FFFFFF] disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveNav(idx, 1)}
                  disabled={idx === draft.navigation.length - 1}
                  className="p-1.5 border border-[#052E20]/15 bg-[#FFFFFF] disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteNavItem(idx)}
                  className="p-1.5 border border-red-200 bg-[#FFFFFF] text-red-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-[#052E20]/10">
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Label menu baru"
            className="sm:col-span-4 px-3 py-2 text-xs border border-[#052E20]/20"
          />
          <input
            value={newTo}
            onChange={(e) => setNewTo(e.target.value)}
            placeholder="/berita atau /halaman/slug"
            className="sm:col-span-5 px-3 py-2 text-xs font-mono border border-[#052E20]/20"
          />
          <button
            type="button"
            onClick={addNavItem}
            className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-4 py-2 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Menu
          </button>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-3">
        <h3 className="text-base font-extrabold text-[#052E20]">Tautan Navigasi Footer</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {draft.footerNavigation.map((item, idx) => (
            <label
              key={`${item.to}-${idx}`}
              className="flex items-center justify-between p-3 border border-[#052E20]/12 bg-[#F2F7F3]/50"
            >
              <div>
                <p className="text-xs font-bold text-[#052E20]">{item.label}</p>
                <p className="text-[11px] font-mono text-[#171717]/60">{item.to}</p>
              </div>
              <input
                type="checkbox"
                checked={item.enabled}
                onChange={() => toggleFooterItem(idx)}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 4. BERITA & ARTIKEL MANAGER
// =============================================================================
export function ArticlesManagerModule({
  articles,
  mediaAssets,
  adminFetch,
  onSync,
  onNotify,
}: {
  articles: CmsArticle[];
  mediaAssets: MediaAssetRecord[];
  adminFetch: AdminFetchFn;
  onSync: (articles: CmsArticle[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [editing, setEditing] = useState<Partial<CmsArticle> | null>(null);
  const imageAssets = mediaAssets.filter((m) => m.mediaType === 'image');

  async function handleSave() {
    if (!editing || !editing.title?.trim()) {
      onNotify('Judul berita/artikel wajib diisi.', true);
      return;
    }
    try {
      const endpoint = editing.id ? `/api/admin/articles/${editing.id}` : '/api/admin/articles';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await adminFetch<{ ok: boolean; articles: CmsArticle[] }>(endpoint, {
        method,
        body: JSON.stringify(editing),
      });
      onSync(res.articles);
      setEditing(null);
      onNotify('Berita / artikel berhasil disimpan.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menyimpan artikel.', true);
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await adminFetch<{ ok: boolean; articles: CmsArticle[] }>(
        `/api/admin/articles/${id}`,
        { method: 'DELETE' }
      );
      onSync(res.articles);
      onNotify('Artikel dihapus.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menghapus artikel.', true);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#052E20]/12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
            Publikasi Resmi PQPS
          </p>
          <h2 className="text-2xl font-extrabold text-[#052E20]">
            Berita & Artikel ({articles.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              coverUrl: '',
              excerpt: '',
              body: '',
              category: 'Berita Pondok',
              author: 'Tim Redaksi PQPS',
              publishedDate: new Date().toISOString().slice(0, 10),
              seoTitle: '',
              metaDescription: '',
              status: 'published',
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tulis Berita Baru</span>
        </button>
      </div>

      {editing && (
        <div className="bg-[#FFFFFF] border border-[#052E20]/15 p-6 space-y-4">
          <h3 className="text-base font-extrabold text-[#052E20]">
            {editing.id ? 'Edit Berita / Artikel' : 'Tulis Berita / Artikel Baru'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="sm:col-span-2 space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Judul Berita</span>
              <input
                value={editing.title || ''}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Kategori</span>
              <input
                value={editing.category || ''}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Tanggal Terbit</span>
              <input
                type="date"
                value={editing.publishedDate || ''}
                onChange={(e) => setEditing({ ...editing, publishedDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Penulis</span>
              <input
                value={editing.author || ''}
                onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Status</span>
              <select
                value={editing.status || 'draft'}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as 'draft' | 'published' })
                }
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </label>
            <label className="sm:col-span-2 space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Gambar Sampul (URL / Media Library)</span>
              <input
                value={editing.coverUrl || ''}
                onChange={(e) => setEditing({ ...editing, coverUrl: e.target.value })}
                placeholder="/uploads/..."
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
              {imageAssets.length > 0 && (
                <select
                  value=""
                  onChange={(e) => e.target.value && setEditing({ ...editing, coverUrl: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs border border-[#052E20]/15 bg-[#F2F7F3]"
                >
                  <option value="">-- Pilih foto sampul dari Media Library --</option>
                  {imageAssets.map((img) => (
                    <option key={img.id} value={img.url}>
                      {img.title || img.originalName}
                    </option>
                  ))}
                </select>
              )}
            </label>
            <label className="sm:col-span-2 space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Ringkasan (Excerpt)</span>
              <textarea
                rows={2}
                value={editing.excerpt || ''}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </label>
            <label className="sm:col-span-2 space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Isi Lengkap Berita / Artikel</span>
              <textarea
                rows={8}
                value={editing.body || ''}
                onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-bold border border-[#052E20]/20"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-bold bg-[#052E20] text-[#C5F65C]"
            >
              Simpan Berita
            </button>
          </div>
        </div>
      )}

      {articles.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-10 text-center space-y-2">
          <FileText className="w-8 h-8 text-[#08452E]/40 mx-auto" />
          <p className="text-sm font-bold text-[#052E20]">Belum ada berita atau artikel</p>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#052E20]/12 divide-y divide-[#052E20]/10">
          {articles.map((art) => (
            <div key={art.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-[#C5F65C] text-[#052E20]">
                    {art.status}
                  </span>
                  <span className="text-[11px] font-bold text-[#00B5B9]">{art.category}</span>
                  <span className="text-[11px] text-[#171717]/55">{art.publishedDate}</span>
                </div>
                <h4 className="text-sm font-extrabold text-[#052E20] mt-1">{art.title}</h4>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/berita/${art.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 border border-[#052E20]/15 text-[#052E20]"
                  title="Lihat artikel"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setEditing(art)}
                  className="p-1.5 border border-[#052E20]/15 text-[#052E20]"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(art.id)}
                  className="p-1.5 border border-red-200 text-red-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
