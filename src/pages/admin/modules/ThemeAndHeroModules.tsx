import { useState } from 'react';
import { Eye, Monitor, RotateCcw, Save, Send, Smartphone } from 'lucide-react';
import { THEME_PRESETS } from '../../../data/cmsDefaults';
import type { CmsDocumentPayload, MediaAssetRecord, ThemeSettings } from '../../../types/cms';

interface ThemeModuleProps {
  draft: CmsDocumentPayload;
  onChange: (next: CmsDocumentPayload) => void;
  onLivePreviewTheme: (theme: ThemeSettings) => void;
  onSaveDraft: (label?: string) => Promise<void>;
  onPublish: (label?: string) => Promise<void>;
  onResetTheme: () => Promise<void>;
  busy: boolean;
}

const COLOR_FIELDS: { key: keyof ThemeSettings; label: string }[] = [
  { key: 'primaryColor', label: 'Warna Utama (Deep Forest)' },
  { key: 'secondaryColor', label: 'Warna Sekunder (Emerald)' },
  { key: 'accentColor', label: 'Warna Aksen (Electric Lime)' },
  { key: 'backgroundColor', label: 'Warna Background' },
  { key: 'textColor', label: 'Warna Teks' },
  { key: 'headingColor', label: 'Warna Heading' },
  { key: 'buttonBgColor', label: 'Warna Tombol' },
  { key: 'buttonTextColor', label: 'Warna Teks Tombol' },
  { key: 'headerBgColor', label: 'Warna Header' },
  { key: 'footerBgColor', label: 'Warna Footer' },
];

export function VisualThemeEditorModule({
  draft,
  onChange,
  onLivePreviewTheme,
  onSaveDraft,
  onPublish,
  onResetTheme,
  busy,
}: ThemeModuleProps) {
  const { theme } = draft;

  function updateTheme(patch: Partial<ThemeSettings>) {
    const nextTheme: ThemeSettings = {
      ...theme,
      ...patch,
      preset: patch.preset ?? 'custom',
    };
    onChange({ ...draft, theme: nextTheme });
    onLivePreviewTheme(nextTheme);
  }

  function applyPreset(preset: Exclude<ThemeSettings['preset'], 'custom'>) {
    const nextTheme = { ...THEME_PRESETS[preset] };
    onChange({ ...draft, theme: nextTheme });
    onLivePreviewTheme(nextTheme);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#052E20]/12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
            Visual Website Editor
          </p>
          <h2 className="text-2xl font-extrabold text-[#052E20]">
            Pengaturan Tampilan, Warna & Tipografi Website
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onResetTheme}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#052E20]/20 text-xs font-bold text-[#052E20] hover:bg-[#F2F7F3]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset ke Default</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSaveDraft('Simpan Draft Tampilan Website')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#08452E] text-[#FFFFFF] text-xs font-bold hover:bg-[#126448]"
          >
            <Save className="w-3.5 h-3.5 text-[#C5F65C]" />
            <span>Simpan Draft</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onPublish('Publikasi Tampilan Website')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C5F65C] text-[#052E20] text-xs font-bold hover:bg-[#d5fa82]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publikasikan</span>
          </button>
        </div>
      </div>

      {/* Theme Presets */}
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#126448]">
          Pilihan Tema Resmi (Warna Logo Asli Selalu Dipertahankan)
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              { id: 'emerald-cinematic', label: 'Emerald Cinematic (Default)', swatch: ['#052E20', '#08452E', '#C5F65C'] },
              { id: 'forest-green', label: 'Forest Green', swatch: ['#063726', '#0D563B', '#B8F255'] },
              { id: 'modern-white', label: 'Modern White', swatch: ['#FFFFFF', '#052E20', '#C5F65C'] },
              { id: 'custom', label: 'Custom Theme', swatch: [theme.primaryColor, theme.secondaryColor, theme.accentColor] },
            ] as const
          ).map((p) => {
            const active = theme.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  p.id === 'custom' ? updateTheme({ preset: 'custom' }) : applyPreset(p.id)
                }
                className={`p-4 text-left border transition-colors ${
                  active
                    ? 'bg-[#052E20] text-[#FFFFFF] border-[#C5F65C]'
                    : 'bg-[#FFFFFF] text-[#052E20] border-[#052E20]/15 hover:border-[#126448]'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-3">
                  {p.swatch.map((hex, i) => (
                    <span
                      key={i}
                      className="w-5 h-5 border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <p className="text-xs font-extrabold">{p.label}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Preview Banner */}
      <div
        className="border border-[#052E20]/15 p-6 sm:p-8 space-y-4"
        style={{
          backgroundColor: theme.primaryColor,
          borderRadius: `${theme.borderRadius}px`,
        }}
      >
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em]">
          <span style={{ color: theme.accentColor }}>Live Preview Tampilan</span>
          <span className="text-[#F2F7F3]/70 inline-flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            <span>{theme.headingFont}</span>
          </span>
        </div>
        <h3
          className="text-2xl sm:text-3xl leading-tight"
          style={{
            color: '#FFFFFF',
            fontFamily: theme.headingFont,
            fontWeight: theme.headingWeight,
          }}
        >
          {draft.site.officialMottoLine1}{' '}
          <span style={{ color: theme.accentColor }}>{draft.site.officialMottoLine2}</span>
        </h3>
        <div className="flex flex-wrap gap-3 pt-1">
          <span
            className="px-5 py-2.5 text-xs font-extrabold"
            style={{
              backgroundColor: theme.buttonBgColor,
              color: theme.buttonTextColor,
              borderRadius: `${theme.borderRadius}px`,
            }}
          >
            Tombol Utama CTA
          </span>
          <span
            className="px-4 py-2.5 text-xs font-semibold border border-white/25 text-white"
            style={{ borderRadius: `${theme.borderRadius}px` }}
          >
            Sekunder · Radius {theme.borderRadius}px
          </span>
        </div>
      </div>

      {/* Color Pickers + HEX Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {COLOR_FIELDS.map(({ key, label }) => {
          const val = String(theme[key]);
          return (
            <div key={key} className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2">
              <label className="block text-xs font-bold text-[#052E20]">{label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(val) ? val : '#052E20'}
                  onChange={(e) => updateTheme({ [key]: e.target.value } as Partial<ThemeSettings>)}
                  className="w-10 h-9 border border-[#052E20]/20 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={val}
                  onChange={(e) => updateTheme({ [key]: e.target.value } as Partial<ThemeSettings>)}
                  className="flex-1 px-3 py-2 text-xs font-mono border border-[#052E20]/20 uppercase"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Typography, Spacing, Pattern & Ornaments */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2">
          <label className="block text-xs font-bold text-[#052E20]">Jenis Font Heading</label>
          <select
            value={theme.headingFont}
            onChange={(e) =>
              updateTheme({ headingFont: e.target.value as ThemeSettings['headingFont'] })
            }
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
          >
            <option value="Plus Jakarta Sans">Plus Jakarta Sans (Default)</option>
            <option value="Cormorant Garamond">Cormorant Garamond (Serif)</option>
            <option value="Manrope">Manrope</option>
            <option value="Outfit">Outfit</option>
          </select>
        </div>

        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2">
          <label className="block text-xs font-bold text-[#052E20]">Jenis Font Body</label>
          <select
            value={theme.bodyFont}
            onChange={(e) => updateTheme({ bodyFont: e.target.value as ThemeSettings['bodyFont'] })}
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
          >
            <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
            <option value="Manrope">Manrope</option>
            <option value="DM Sans">DM Sans</option>
          </select>
        </div>

        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2">
          <label className="block text-xs font-bold text-[#052E20]">
            Ukuran Font Dasar ({theme.baseFontSize}px)
          </label>
          <input
            type="range"
            min={14}
            max={18}
            value={theme.baseFontSize}
            onChange={(e) => updateTheme({ baseFontSize: Number(e.target.value) })}
            className="w-full accent-[#08452E]"
          />
        </div>

        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2">
          <label className="block text-xs font-bold text-[#052E20]">Ketebalan Heading</label>
          <select
            value={theme.headingWeight}
            onChange={(e) => updateTheme({ headingWeight: Number(e.target.value) as 700 | 800 })}
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
          >
            <option value={800}>ExtraBold (800)</option>
            <option value={700}>Bold (700)</option>
          </select>
        </div>

        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2">
          <label className="block text-xs font-bold text-[#052E20]">
            Border Radius ({theme.borderRadius}px)
          </label>
          <input
            type="range"
            min={0}
            max={16}
            value={theme.borderRadius}
            onChange={(e) => updateTheme({ borderRadius: Number(e.target.value) })}
            className="w-full accent-[#08452E]"
          />
        </div>

        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2">
          <label className="block text-xs font-bold text-[#052E20]">Jarak Antar-Section</label>
          <select
            value={theme.sectionSpacing}
            onChange={(e) =>
              updateTheme({ sectionSpacing: e.target.value as ThemeSettings['sectionSpacing'] })
            }
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
          >
            <option value="compact">Padat</option>
            <option value="normal">Normal (Default)</option>
            <option value="spacious">Lega</option>
          </select>
        </div>

        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2">
          <label className="block text-xs font-bold text-[#052E20]">
            Intensitas Ornamen ({theme.ornamentIntensity}%)
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={theme.ornamentIntensity}
            onChange={(e) => updateTheme({ ornamentIntensity: Number(e.target.value) })}
            className="w-full accent-[#08452E]"
          />
        </div>

        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 space-y-2">
          <label className="block text-xs font-bold text-[#052E20]">Pola Background</label>
          <select
            value={theme.backgroundPattern}
            onChange={(e) =>
              updateTheme({
                backgroundPattern: e.target.value as ThemeSettings['backgroundPattern'],
              })
            }
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
          >
            <option value="arches">Lengkungan Geometris Brosur PQPS</option>
            <option value="subtle">Halus</option>
            <option value="none">Tanpa Pola</option>
          </select>
        </div>

        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 flex items-center justify-between">
          <span className="text-xs font-bold text-[#052E20]">Animasi Halus</span>
          <input
            type="checkbox"
            checked={theme.animationsEnabled}
            onChange={(e) => updateTheme({ animationsEnabled: e.target.checked })}
            className="w-4 h-4 accent-[#08452E]"
          />
        </div>
      </div>
    </div>
  );
}

interface HeroEditorProps {
  draft: CmsDocumentPayload;
  mediaAssets: MediaAssetRecord[];
  onChange: (next: CmsDocumentPayload) => void;
}

export function HeroEditorModule({ draft, mediaAssets, onChange }: HeroEditorProps) {
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [allowOfficialMottoEdit, setAllowOfficialMottoEdit] = useState(false);

  const { hero } = draft;
  const images = mediaAssets.filter((m) => m.mediaType === 'image');

  function updateHero(patch: Partial<CmsDocumentPayload['hero']>) {
    onChange({ ...draft, hero: { ...hero, ...patch } });
  }

  return (
    <div className="space-y-6 pt-8 border-t border-[#052E20]/15">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
            Hero Section Editor
          </p>
          <h3 className="text-xl font-extrabold text-[#052E20]">
            Pengaturan Hero Utama (Desktop & Mobile Preview)
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPreviewDevice('desktop')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
              previewDevice === 'desktop'
                ? 'bg-[#052E20] text-[#C5F65C]'
                : 'bg-[#FFFFFF] border border-[#052E20]/15 text-[#052E20]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewDevice('mobile')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
              previewDevice === 'mobile'
                ? 'bg-[#052E20] text-[#C5F65C]'
                : 'bg-[#FFFFFF] border border-[#052E20]/15 text-[#052E20]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile</span>
          </button>
        </div>
      </div>

      {/* Live Hero Preview Box */}
      <div className="bg-[#071F17]/10 p-4 border border-[#052E20]/12 flex justify-center">
        <div
          className={`relative overflow-hidden text-[#F2F7F3] p-6 sm:p-8 transition-all ${
            previewDevice === 'mobile' ? 'w-[340px]' : 'w-full'
          }`}
          style={{ backgroundColor: draft.theme.primaryColor }}
        >
          {hero.backgroundPhotoUrl && (
            <img
              src={hero.backgroundPhotoUrl}
              alt="Preview Hero"
              className="absolute inset-0 w-full h-full object-cover opacity-40"
            />
          )}
          {hero.overlayEnabled && (
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: hero.overlayColor,
                opacity: hero.overlayOpacity / 100,
              }}
            />
          )}
          <div
            className={`relative space-y-3 ${hero.textAlign === 'center' ? 'text-center' : ''}`}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
              {hero.eyebrowText}
            </p>
            <h4 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              <span className="block text-white">{hero.titleLine1}</span>
              <span className="block text-[#C5F65C]">{hero.titleLine2}</span>
            </h4>
            <p className="text-xs sm:text-sm text-[#F2F7F3]/85 max-w-xl leading-relaxed">
              {hero.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="px-4 py-2 bg-[#C5F65C] text-[#052E20] text-xs font-bold">
                {hero.primaryCtaLabel}
              </span>
              <span className="px-4 py-2 border border-white/30 text-white text-xs font-semibold">
                {hero.secondaryCtaLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FFFFFF] border border-[#052E20]/12 p-6">
        <label className="md:col-span-2 flex items-center gap-2 text-xs font-bold text-[#052E20]">
          <input
            type="checkbox"
            checked={hero.visible}
            onChange={(e) => updateHero({ visible: e.target.checked })}
          />
          <span>Tampilkan Hero Section di Beranda</span>
        </label>

        <label className="space-y-1">
          <span className="text-xs font-bold text-[#052E20]">Eyebrow Text</span>
          <input
            value={hero.eyebrowText}
            onChange={(e) => updateHero({ eyebrowText: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs font-bold text-[#052E20]">Posisi Teks</span>
          <select
            value={hero.textAlign}
            onChange={(e) => updateHero({ textAlign: e.target.value as 'left' | 'center' })}
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
          >
            <option value="left">Rata Kiri (Editorial Split)</option>
            <option value="center">Rata Tengah</option>
          </select>
        </label>

        {/* Official Motto Protection Notice */}
        <div className="md:col-span-2 p-4 bg-[#F2F7F3] border border-[#126448]/25 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#052E20]">
              Perlindungan Motto Resmi: “Mencintai Allah dan Rasul Sekokoh Para Sahabat”
            </p>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#08452E]">
              <input
                type="checkbox"
                checked={allowOfficialMottoEdit}
                onChange={(e) => setAllowOfficialMottoEdit(e.target.checked)}
              />
              <span>Saya konfirmasi ingin menyunting judul/motto hero</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              disabled={!allowOfficialMottoEdit}
              value={hero.titleLine1}
              onChange={(e) => updateHero({ titleLine1: e.target.value })}
              className="px-3 py-2 text-sm border border-[#052E20]/20 disabled:bg-[#E5ECE7] disabled:text-[#171717]/60"
            />
            <input
              disabled={!allowOfficialMottoEdit}
              value={hero.titleLine2}
              onChange={(e) => updateHero({ titleLine2: e.target.value })}
              className="px-3 py-2 text-sm border border-[#052E20]/20 disabled:bg-[#E5ECE7] disabled:text-[#171717]/60"
            />
          </div>
        </div>

        <label className="md:col-span-2 space-y-1">
          <span className="text-xs font-bold text-[#052E20]">Deskripsi Hero</span>
          <textarea
            rows={3}
            value={hero.description}
            onChange={(e) => updateHero({ description: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs font-bold text-[#052E20]">
            Foto Background (URL / Pilih dari Media Library)
          </span>
          <input
            value={hero.backgroundPhotoUrl}
            onChange={(e) => updateHero({ backgroundPhotoUrl: e.target.value })}
            placeholder="/uploads/..."
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
          />
          {images.length > 0 && (
            <select
              value=""
              onChange={(e) => e.target.value && updateHero({ backgroundPhotoUrl: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs border border-[#052E20]/15 bg-[#F2F7F3]"
            >
              <option value="">-- Pilih foto dari Media Library --</option>
              {images.map((img) => (
                <option key={img.id} value={img.url}>
                  {img.title || img.originalName}
                </option>
              ))}
            </select>
          )}
        </label>

        <label className="space-y-1">
          <span className="text-xs font-bold text-[#052E20]">Video Background MP4 (Opsional)</span>
          <input
            value={hero.backgroundVideoUrl}
            onChange={(e) => updateHero({ backgroundVideoUrl: e.target.value })}
            placeholder="/uploads/video.mp4"
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
          />
        </label>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-bold text-[#052E20]">
            <input
              type="checkbox"
              checked={hero.overlayEnabled}
              onChange={(e) => updateHero({ overlayEnabled: e.target.checked })}
            />
            <span>Aktifkan Overlay ({hero.overlayOpacity}%)</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={hero.overlayColor}
              onChange={(e) => updateHero({ overlayColor: e.target.value })}
              className="w-9 h-8 border border-[#052E20]/20"
            />
            <input
              type="range"
              min={0}
              max={95}
              value={hero.overlayOpacity}
              onChange={(e) => updateHero({ overlayOpacity: Number(e.target.value) })}
              className="flex-1 accent-[#08452E]"
            />
          </div>
        </div>

        <label className="space-y-1">
          <span className="text-xs font-bold text-[#052E20]">Posisi Foto Background</span>
          <select
            value={hero.photoPosition}
            onChange={(e) =>
              updateHero({ photoPosition: e.target.value as 'center' | 'top' | 'bottom' })
            }
            className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
          >
            <option value="center">Tengah</option>
            <option value="top">Atas</option>
            <option value="bottom">Bawah</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-xs font-bold text-[#052E20]">Tombol Utama & Link</span>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={hero.primaryCtaLabel}
              onChange={(e) => updateHero({ primaryCtaLabel: e.target.value })}
              className="px-3 py-2 text-sm border border-[#052E20]/20"
            />
            <input
              value={hero.primaryCtaLink}
              onChange={(e) => updateHero({ primaryCtaLink: e.target.value })}
              className="px-3 py-2 text-sm border border-[#052E20]/20"
            />
          </div>
        </label>

        <label className="space-y-1">
          <span className="text-xs font-bold text-[#052E20]">Tombol Kedua & Link</span>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={hero.secondaryCtaLabel}
              onChange={(e) => updateHero({ secondaryCtaLabel: e.target.value })}
              className="px-3 py-2 text-sm border border-[#052E20]/20"
            />
            <input
              value={hero.secondaryCtaLink}
              onChange={(e) => updateHero({ secondaryCtaLink: e.target.value })}
              className="px-3 py-2 text-sm border border-[#052E20]/20"
            />
          </div>
        </label>
      </div>
    </div>
  );
}
