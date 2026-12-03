import { useMemo, useRef, useState, type DragEvent } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Film,
  FolderPlus,
  Image as ImageIcon,
  Plus,
  Search,
  Star,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  GalleryAlbum,
  GalleryCategory,
  GalleryPhoto,
  GalleryVideo,
  MediaAssetRecord,
} from '../../../types/cms';

type AdminFetchFn = <T = unknown>(url: string, init?: RequestInit) => Promise<T>;

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// =============================================================================
// 1. GALERI FOTO MANAGER (Upload Multi-Foto, Kategori, Album, Metadata, Publish)
// =============================================================================
interface PhotoManagerProps {
  photos: GalleryPhoto[];
  categories: GalleryCategory[];
  albums: GalleryAlbum[];
  mediaAssets: MediaAssetRecord[];
  adminFetch: AdminFetchFn;
  onSync: (patch: {
    photos?: GalleryPhoto[];
    categories?: GalleryCategory[];
    albums?: GalleryAlbum[];
    mediaAssets?: MediaAssetRecord[];
  }) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function PhotoGalleryManagerModule({
  photos,
  categories,
  albums,
  mediaAssets,
  adminFetch,
  onSync,
  onNotify,
}: PhotoManagerProps) {
  const [subTab, setSubTab] = useState<'photos' | 'categories' | 'albums'>('photos');
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [queuedFiles, setQueuedFiles] = useState<{ file: File; preview: string }[]>([]);
  const [batchCategory, setBatchCategory] = useState(categories[0]?.id || 'cat-tahfizh');
  const [batchAlbum, setBatchAlbum] = useState('');
  const [batchDate, setBatchDate] = useState(new Date().toISOString().slice(0, 10));
  const [batchStatus, setBatchStatus] = useState<'published' | 'draft'>('published');
  const [batchConsent, setBatchConsent] = useState(true);
  const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null);
  const [newPhotoFromMedia, setNewPhotoFromMedia] = useState(false);

  // Category state
  const [newCatName, setNewCatName] = useState('');
  const [editCatId, setEditCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');

  // Album state
  const [albumTitle, setAlbumTitle] = useState('');
  const [albumDesc, setAlbumDesc] = useState('');
  const [albumCat, setAlbumCat] = useState(categories[0]?.id || 'cat-tahfizh');
  const [albumDate, setAlbumDate] = useState(new Date().toISOString().slice(0, 10));
  const [albumCover, setAlbumCover] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const imageAssets = useMemo(
    () => mediaAssets.filter((m) => m.mediaType === 'image'),
    [mediaAssets]
  );

  const filteredPhotos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return photos.filter((p) => {
      if (filterCat !== 'all' && p.categoryId !== filterCat) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.altText.toLowerCase().includes(q)
      );
    });
  }, [photos, search, filterCat]);

  function handleSelectFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const valid = Array.from(fileList).filter((f) =>
      ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(f.type)
    );
    if (valid.length === 0) {
      onNotify('Format foto harus JPG, JPEG, PNG, atau WebP.', true);
      return;
    }
    const items = valid.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setQueuedFiles((prev) => [...prev, ...items]);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    handleSelectFiles(e.dataTransfer.files);
  }

  function removeQueued(index: number) {
    setQueuedFiles((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function handleBatchUpload() {
    if (queuedFiles.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      queuedFiles.forEach((item) => formData.append('files', item.file));
      const res = await adminFetch<{
        ok: boolean;
        assets: MediaAssetRecord[];
        mediaAssets: MediaAssetRecord[];
      }>('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });

      let latestPhotos = photos;
      for (let i = 0; i < res.assets.length; i++) {
        const asset = res.assets[i];
        const created = await adminFetch<{ ok: boolean; photos: GalleryPhoto[] }>(
          '/api/admin/photos',
          {
            method: 'POST',
            body: JSON.stringify({
              title: asset.title || 'Dokumentasi Kegiatan PQPS',
              description: '',
              imageUrl: asset.url,
              thumbnailUrl: asset.url,
              mediaAssetId: asset.id,
              eventDate: batchDate,
              categoryId: batchCategory,
              albumId: batchAlbum,
              altText: asset.altText || asset.title,
              featured: false,
              sortOrder: i,
              parentalConsent: batchConsent,
              status: batchStatus,
            }),
          }
        );
        latestPhotos = created.photos;
      }

      queuedFiles.forEach((q) => URL.revokeObjectURL(q.preview));
      setQueuedFiles([]);
      onSync({ mediaAssets: res.mediaAssets, photos: latestPhotos });
      onNotify(`${res.assets.length} foto berhasil dioptimalkan dan ditambahkan ke Galeri.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengunggah foto.', true);
    } finally {
      setUploading(false);
    }
  }

  async function handleAddFromMedia(asset: MediaAssetRecord) {
    try {
      const res = await adminFetch<{ ok: boolean; photos: GalleryPhoto[] }>('/api/admin/photos', {
        method: 'POST',
        body: JSON.stringify({
          title: asset.title || 'Dokumentasi PQPS',
          description: '',
          imageUrl: asset.url,
          thumbnailUrl: asset.url,
          mediaAssetId: asset.id,
          eventDate: batchDate,
          categoryId: batchCategory,
          albumId: batchAlbum,
          altText: asset.altText || asset.title,
          featured: false,
          sortOrder: 0,
          parentalConsent: true,
          status: 'published',
        }),
      });
      onSync({ photos: res.photos });
      setNewPhotoFromMedia(false);
      onNotify('Foto dari Media Library ditambahkan ke Galeri.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menambahkan foto.', true);
    }
  }

  async function handleSaveEditPhoto() {
    if (!editingPhoto) return;
    try {
      const res = await adminFetch<{ ok: boolean; photos: GalleryPhoto[] }>(
        `/api/admin/photos/${editingPhoto.id}`,
        {
          method: 'PUT',
          body: JSON.stringify(editingPhoto),
        }
      );
      onSync({ photos: res.photos });
      setEditingPhoto(null);
      onNotify('Detail foto berhasil diperbarui.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menyimpan perubahan foto.', true);
    }
  }

  async function handleTogglePhotoStatus(photo: GalleryPhoto) {
    try {
      const nextStatus = photo.status === 'published' ? 'draft' : 'published';
      const res = await adminFetch<{ ok: boolean; photos: GalleryPhoto[] }>(
        `/api/admin/photos/${photo.id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ ...photo, status: nextStatus }),
        }
      );
      onSync({ photos: res.photos });
      onNotify(nextStatus === 'published' ? 'Foto dipublikasikan.' : 'Foto diubah ke Draft.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengubah status foto.', true);
    }
  }

  async function handleDeletePhoto(id: string) {
    try {
      const res = await adminFetch<{ ok: boolean; photos: GalleryPhoto[] }>(
        `/api/admin/photos/${id}`,
        { method: 'DELETE' }
      );
      onSync({ photos: res.photos });
      onNotify('Foto dihapus dari Galeri.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menghapus foto.', true);
    }
  }

  async function handleCreateCategory() {
    if (!newCatName.trim()) return;
    try {
      const res = await adminFetch<{ ok: boolean; categories: GalleryCategory[] }>(
        '/api/admin/categories',
        {
          method: 'POST',
          body: JSON.stringify({ name: newCatName.trim() }),
        }
      );
      setNewCatName('');
      onSync({ categories: res.categories });
      onNotify('Kategori galeri ditambahkan.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menambah kategori.', true);
    }
  }

  async function handleSaveCategory(cat: GalleryCategory) {
    try {
      const res = await adminFetch<{ ok: boolean; categories: GalleryCategory[] }>(
        `/api/admin/categories/${cat.id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ name: editCatName.trim() || cat.name, sortOrder: cat.sortOrder }),
        }
      );
      setEditCatId(null);
      onSync({ categories: res.categories });
      onNotify('Kategori berhasil diperbarui.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memperbarui kategori.', true);
    }
  }

  async function handleDeleteCategory(id: string) {
    try {
      const res = await adminFetch<{ ok: boolean; categories: GalleryCategory[] }>(
        `/api/admin/categories/${id}`,
        { method: 'DELETE' }
      );
      onSync({ categories: res.categories });
      onNotify('Kategori dihapus.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menghapus kategori.', true);
    }
  }

  async function handleCreateAlbum() {
    if (!albumTitle.trim()) return;
    try {
      const res = await adminFetch<{ ok: boolean; albums: GalleryAlbum[] }>('/api/admin/albums', {
        method: 'POST',
        body: JSON.stringify({
          title: albumTitle.trim(),
          description: albumDesc.trim(),
          categoryId: albumCat,
          eventDate: albumDate,
          coverUrl: albumCover,
          status: 'published',
        }),
      });
      setAlbumTitle('');
      setAlbumDesc('');
      setAlbumCover('');
      onSync({ albums: res.albums });
      onNotify('Album dokumentasi berhasil dibuat.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal membuat album.', true);
    }
  }

  async function handleDeleteAlbum(id: string) {
    try {
      const res = await adminFetch<{ ok: boolean; albums: GalleryAlbum[] }>(
        `/api/admin/albums/${id}`,
        { method: 'DELETE' }
      );
      onSync({ albums: res.albums });
      onNotify('Album dihapus.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menghapus album.', true);
    }
  }

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#052E20]/12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
            Galeri Dokumentasi Resmi
          </p>
          <h2 className="text-2xl font-extrabold text-[#052E20]">
            Manajemen Galeri Foto, Kategori & Album
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'photos', label: `Foto (${photos.length})` },
              { id: 'albums', label: `Album (${albums.length})` },
              { id: 'categories', label: `Kategori (${categories.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-bold transition-colors ${
                subTab === tab.id
                  ? 'bg-[#052E20] text-[#C5F65C]'
                  : 'bg-[#FFFFFF] border border-[#052E20]/15 text-[#052E20] hover:bg-[#F2F7F3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'photos' && (
        <div className="space-y-6">
          {/* Drag & Drop Multi-Photo Upload Zone */}
          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-[#052E20]">
                  Unggah Foto Baru (Optimasi WebP Otomatis)
                </h3>
                <p className="text-xs text-[#171717]/65">
                  Format JPG, JPEG, PNG, atau WebP (maks. 12MB/file). Foto asli dioptimalkan otomatis di server untuk performa cepat.
                </p>
              </div>
              {imageAssets.length > 0 && (
                <button
                  type="button"
                  onClick={() => setNewPhotoFromMedia((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold border border-[#052E20]/20 text-[#052E20] hover:bg-[#F2F7F3]"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#126448]" />
                  <span>Pilih dari Media Library</span>
                </button>
              )}
            </div>

            {newPhotoFromMedia && (
              <div className="p-4 bg-[#F2F7F3] border border-[#052E20]/15 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#052E20]">
                    Klik foto dari Media Library untuk dimasukkan ke Galeri Foto:
                  </p>
                  <button
                    type="button"
                    onClick={() => setNewPhotoFromMedia(false)}
                    className="text-xs font-bold text-[#08452E]"
                  >
                    Tutup
                  </button>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 max-h-48 overflow-y-auto">
                  {imageAssets.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => handleAddFromMedia(img)}
                      className="group relative aspect-square overflow-hidden border border-[#052E20]/15 hover:border-[#08452E]"
                    >
                      <img src={img.url} alt={img.altText} className="w-full h-full object-cover" />
                      <span className="absolute inset-0 bg-[#052E20]/65 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] font-bold text-[#C5F65C] transition-opacity">
                        + Tambah
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
                dragging
                  ? 'border-[#00B5B9] bg-[#00B5B9]/10'
                  : 'border-[#052E20]/20 bg-[#F2F7F3]/60 hover:border-[#126448]'
              }`}
            >
              <Upload className="w-8 h-8 text-[#08452E] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#052E20]">
                Tarik & lepas satu atau beberapa foto di sini, atau klik untuk memilih berkas
              </p>
              <p className="text-xs text-[#171717]/60 mt-1">
                Mendukung unggahan banyak foto sekaligus · EXIF dibersihkan otomatis demi privasi santri
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleSelectFiles(e.target.files)}
                className="hidden"
              />
            </div>

            {queuedFiles.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {queuedFiles.map((q, idx) => (
                    <div key={idx} className="relative border border-[#052E20]/15 bg-[#F2F7F3]">
                      <img src={q.preview} alt={q.file.name} className="w-full aspect-square object-cover" />
                      <button
                        type="button"
                        onClick={() => removeQueued(idx)}
                        className="absolute top-1 right-1 p-1 bg-[#052E20] text-white hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <p className="text-[10px] truncate px-1.5 py-1 text-[#052E20]">{q.file.name}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#052E20]/10">
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Kategori Kegiatan</span>
                    <select
                      value={batchCategory}
                      onChange={(e) => setBatchCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#052E20]/20 bg-[#FFFFFF]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Album (Opsional)</span>
                    <select
                      value={batchAlbum}
                      onChange={(e) => setBatchAlbum(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#052E20]/20 bg-[#FFFFFF]"
                    >
                      <option value="">Tanpa Album</option>
                      {albums.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Tanggal Kegiatan</span>
                    <input
                      type="date"
                      value={batchDate}
                      onChange={(e) => setBatchDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#052E20]/20"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Status Publikasi</span>
                    <select
                      value={batchStatus}
                      onChange={(e) => setBatchStatus(e.target.value as 'published' | 'draft')}
                      className="w-full px-3 py-2 text-xs border border-[#052E20]/20 bg-[#FFFFFF]"
                    >
                      <option value="published">Langsung Publish</option>
                      <option value="draft">Simpan sebagai Draft</option>
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#052E20]">
                    <input
                      type="checkbox"
                      checked={batchConsent}
                      onChange={(e) => setBatchConsent(e.target.checked)}
                    />
                    <span>Dokumentasi ini menjaga adab, martabat, dan persetujuan publikasi pesantren</span>
                  </label>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={handleBatchUpload}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#052E20] text-[#C5F65C] text-xs font-bold hover:bg-[#08452E] disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploading
                        ? 'Mengunggah & Mengoptimalkan...'
                        : `Unggah ${queuedFiles.length} Foto ke Galeri`}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Search & Filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#08452E]/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul atau deskripsi foto..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] border border-[#052E20]/15"
              />
            </div>
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="px-3 py-2 text-xs font-bold bg-[#FFFFFF] border border-[#052E20]/15 text-[#052E20]"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Photos Grid */}
          {filteredPhotos.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-10 text-center space-y-2">
              <ImageIcon className="w-8 h-8 text-[#08452E]/40 mx-auto" />
              <p className="text-sm font-bold text-[#052E20]">Belum ada foto dokumentasi</p>
              <p className="text-xs text-[#171717]/65">
                Unggah dokumentasi asli kegiatan Pondok Qur’an Para Sahabat pada area unggah di atas.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPhotos.map((photo) => (
                <div key={photo.id} className="bg-[#FFFFFF] border border-[#052E20]/12 flex flex-col">
                  <div className="relative aspect-[4/3] bg-[#052E20]/10 overflow-hidden">
                    <img
                      src={photo.thumbnailUrl || photo.imageUrl}
                      alt={photo.altText || photo.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 flex gap-1.5">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                          photo.status === 'published'
                            ? 'bg-[#C5F65C] text-[#052E20]'
                            : 'bg-[#052E20] text-white'
                        }`}
                      >
                        {photo.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                      {photo.featured && (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-[#F5F329] text-[#052E20] inline-flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5" /> Utama
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold text-[#00B5B9]">
                        {catMap.get(photo.categoryId) || 'Dokumentasi'}
                        {photo.eventDate ? ` · ${photo.eventDate}` : ''}
                      </p>
                      <h4 className="text-sm font-extrabold text-[#052E20] mt-0.5">{photo.title}</h4>
                      {photo.description && (
                        <p className="text-xs text-[#171717]/70 mt-1 line-clamp-2">
                          {photo.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#052E20]/10">
                      <button
                        type="button"
                        onClick={() => handleTogglePhotoStatus(photo)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#08452E] hover:underline"
                      >
                        {photo.status === 'published' ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Unpublish
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Publish
                          </>
                        )}
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPhoto(photo)}
                          className="p-1.5 border border-[#052E20]/15 text-[#052E20] hover:bg-[#F2F7F3]"
                          title="Edit metadata foto"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(photo.id)}
                          className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50"
                          title="Hapus foto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Edit Photo Modal */}
          {editingPhoto && (
            <div className="fixed inset-0 z-50 bg-[#052E20]/70 flex items-center justify-center p-4">
              <div className="bg-[#FFFFFF] border border-[#052E20]/20 max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#052E20]/10 pb-3">
                  <h3 className="text-lg font-extrabold text-[#052E20]">Edit Metadata Foto</h3>
                  <button
                    type="button"
                    onClick={() => setEditingPhoto(null)}
                    className="p-1 text-[#052E20]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="sm:col-span-2 space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Judul Foto</span>
                    <input
                      value={editingPhoto.title}
                      onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                  <label className="sm:col-span-2 space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Deskripsi Singkat</span>
                    <textarea
                      rows={3}
                      value={editingPhoto.description}
                      onChange={(e) =>
                        setEditingPhoto({ ...editingPhoto, description: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Kategori</span>
                    <select
                      value={editingPhoto.categoryId}
                      onChange={(e) =>
                        setEditingPhoto({ ...editingPhoto, categoryId: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Album</span>
                    <select
                      value={editingPhoto.albumId || ''}
                      onChange={(e) =>
                        setEditingPhoto({ ...editingPhoto, albumId: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
                    >
                      <option value="">Tanpa Album</option>
                      {albums.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Tanggal Kegiatan</span>
                    <input
                      type="date"
                      value={editingPhoto.eventDate}
                      onChange={(e) =>
                        setEditingPhoto({ ...editingPhoto, eventDate: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Urutan Tampil</span>
                    <input
                      type="number"
                      value={editingPhoto.sortOrder}
                      onChange={(e) =>
                        setEditingPhoto({ ...editingPhoto, sortOrder: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                  <label className="sm:col-span-2 space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Alt Text (SEO & Aksesibilitas)</span>
                    <input
                      value={editingPhoto.altText}
                      onChange={(e) =>
                        setEditingPhoto({ ...editingPhoto, altText: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-[#052E20]">
                    <input
                      type="checkbox"
                      checked={editingPhoto.featured}
                      onChange={(e) =>
                        setEditingPhoto({ ...editingPhoto, featured: e.target.checked })
                      }
                    />
                    <span>Tandai sebagai Foto Utama (Featured)</span>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-[#052E20]">Status</span>
                    <select
                      value={editingPhoto.status}
                      onChange={(e) =>
                        setEditingPhoto({
                          ...editingPhoto,
                          status: e.target.value as 'draft' | 'published',
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </label>
                </div>
                <div className="flex justify-end gap-2 pt-3 border-t border-[#052E20]/10">
                  <button
                    type="button"
                    onClick={() => setEditingPhoto(null)}
                    className="px-4 py-2 text-xs font-bold border border-[#052E20]/20 text-[#052E20]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEditPhoto}
                    className="px-5 py-2 text-xs font-bold bg-[#052E20] text-[#C5F65C]"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'albums' && (
        <div className="space-y-6">
          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
            <h3 className="text-base font-extrabold text-[#052E20] flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-[#00B5B9]" />
              <span>Buat Album Dokumentasi Baru</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={albumTitle}
                onChange={(e) => setAlbumTitle(e.target.value)}
                placeholder="Nama Album (mis. Rihlah Santri Semester Genap)"
                className="px-3 py-2 text-sm border border-[#052E20]/20"
              />
              <select
                value={albumCat}
                onChange={(e) => setAlbumCat(e.target.value)}
                className="px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={albumDate}
                onChange={(e) => setAlbumDate(e.target.value)}
                className="px-3 py-2 text-sm border border-[#052E20]/20"
              />
              <input
                value={albumCover}
                onChange={(e) => setAlbumCover(e.target.value)}
                placeholder="URL Sampul Album (Opsional)"
                className="px-3 py-2 text-sm border border-[#052E20]/20"
              />
              <textarea
                rows={2}
                value={albumDesc}
                onChange={(e) => setAlbumDesc(e.target.value)}
                placeholder="Deskripsi singkat kegiatan pada album ini"
                className="sm:col-span-2 px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </div>
            <button
              type="button"
              onClick={handleCreateAlbum}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Album</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {albums.map((alb) => (
              <div
                key={alb.id}
                className="bg-[#FFFFFF] border border-[#052E20]/12 p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-[11px] font-bold text-[#00B5B9]">
                    {catMap.get(alb.categoryId) || 'Galeri'} {alb.eventDate ? `· ${alb.eventDate}` : ''}
                  </p>
                  <h4 className="text-sm font-extrabold text-[#052E20]">{alb.title}</h4>
                  {alb.description && (
                    <p className="text-xs text-[#171717]/70 mt-1">{alb.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAlbum(alb.id)}
                  className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'categories' && (
        <div className="space-y-4">
          <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-5 flex flex-wrap gap-2">
            <input
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Tambah kategori galeri baru..."
              className="flex-1 min-w-[220px] px-3 py-2 text-sm border border-[#052E20]/20"
            />
            <button
              type="button"
              onClick={handleCreateCategory}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Tambah Kategori</span>
            </button>
          </div>

          <div className="bg-[#FFFFFF] border border-[#052E20]/12 divide-y divide-[#052E20]/10">
            {categories.map((cat) => (
              <div key={cat.id} className="px-4 py-3 flex items-center justify-between gap-3">
                {editCatId === cat.id ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      value={editCatName}
                      onChange={(e) => setEditCatName(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-sm border border-[#052E20]/25"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveCategory(cat)}
                      className="px-3 py-1.5 bg-[#052E20] text-[#C5F65C] text-xs font-bold"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditCatId(null)}
                      className="px-3 py-1.5 border border-[#052E20]/20 text-xs"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="text-sm font-bold text-[#052E20]">{cat.name}</p>
                      <p className="text-[11px] font-mono text-[#171717]/50">/{cat.slug}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditCatId(cat.id);
                          setEditCatName(cat.name);
                        }}
                        className="p-1.5 border border-[#052E20]/15 text-[#052E20] hover:bg-[#F2F7F3]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 2. GALERI VIDEO MANAGER (MP4 Upload + YouTube/Facebook/URL + Thumbnail)
// =============================================================================
interface VideoManagerProps {
  videos: GalleryVideo[];
  categories: GalleryCategory[];
  mediaAssets: MediaAssetRecord[];
  adminFetch: AdminFetchFn;
  onSync: (patch: { videos?: GalleryVideo[]; mediaAssets?: MediaAssetRecord[] }) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function VideoGalleryManagerModule({
  videos,
  categories,
  mediaAssets,
  adminFetch,
  onSync,
  onNotify,
}: VideoManagerProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sourceType, setSourceType] = useState<'youtube' | 'facebook' | 'mp4' | 'url'>('youtube');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat-tahfizh');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [featured, setFeatured] = useState(false);
  const [uploadingMp4, setUploadingMp4] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingVideo, setEditingVideo] = useState<GalleryVideo | null>(null);

  const imageAssets = mediaAssets.filter((m) => m.mediaType === 'image');
  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  async function handleUploadMp4(file: File | null) {
    if (!file) return;
    if (file.type !== 'video/mp4') {
      onNotify('Format video unggahan langsung harus MP4.', true);
      return;
    }
    setUploadingMp4(true);
    try {
      const formData = new FormData();
      formData.append('files', file);
      const res = await adminFetch<{
        ok: boolean;
        assets: MediaAssetRecord[];
        mediaAssets: MediaAssetRecord[];
      }>('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      if (res.assets[0]) {
        setSourceType('mp4');
        setVideoUrl(res.assets[0].url);
        if (!title) setTitle(res.assets[0].title);
        onSync({ mediaAssets: res.mediaAssets });
        onNotify('Berkas MP4 berhasil diunggah dan divalidasi.');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengunggah video MP4.', true);
    } finally {
      setUploadingMp4(false);
    }
  }

  async function handleSaveVideo() {
    if (!title.trim() || !videoUrl.trim()) {
      onNotify('Judul video dan tautan/berkas video wajib diisi.', true);
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        sourceType,
        videoUrl: videoUrl.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
        categoryId,
        eventDate,
        featured,
        parentalConsent: true,
        status,
      };
      const endpoint = editingVideo ? `/api/admin/videos/${editingVideo.id}` : '/api/admin/videos';
      const method = editingVideo ? 'PUT' : 'POST';
      const res = await adminFetch<{ ok: boolean; videos: GalleryVideo[] }>(endpoint, {
        method,
        body: JSON.stringify(payload),
      });
      onSync({ videos: res.videos });
      setTitle('');
      setDescription('');
      setVideoUrl('');
      setThumbnailUrl('');
      setEditingVideo(null);
      onNotify(editingVideo ? 'Video diperbarui.' : 'Video berhasil ditambahkan ke Galeri.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menyimpan video.', true);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(v: GalleryVideo) {
    setEditingVideo(v);
    setTitle(v.title);
    setDescription(v.description);
    setSourceType(v.sourceType);
    setVideoUrl(v.videoUrl);
    setThumbnailUrl(v.thumbnailUrl);
    setCategoryId(v.categoryId);
    setEventDate(v.eventDate);
    setStatus(v.status);
    setFeatured(v.featured);
  }

  async function handleToggleStatus(v: GalleryVideo) {
    try {
      const next = v.status === 'published' ? 'draft' : 'published';
      const res = await adminFetch<{ ok: boolean; videos: GalleryVideo[] }>(
        `/api/admin/videos/${v.id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ ...v, status: next }),
        }
      );
      onSync({ videos: res.videos });
      onNotify(next === 'published' ? 'Video dipublikasikan.' : 'Video diubah ke Draft.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengubah status video.', true);
    }
  }

  async function handleDeleteVideo(id: string) {
    try {
      const res = await adminFetch<{ ok: boolean; videos: GalleryVideo[] }>(
        `/api/admin/videos/${id}`,
        { method: 'DELETE' }
      );
      onSync({ videos: res.videos });
      onNotify('Video dihapus dari Galeri.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menghapus video.', true);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#052E20]/12">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
          Galeri Video & Dokumentasi
        </p>
        <h2 className="text-2xl font-extrabold text-[#052E20]">
          Manajemen Video (YouTube, Facebook, & Unggah MP4)
        </h2>
      </div>

      {/* Add / Edit Video Form */}
      <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#052E20]">
            {editingVideo ? `Edit Video: ${editingVideo.title}` : 'Tambah Video Baru'}
          </h3>
          {editingVideo && (
            <button
              type="button"
              onClick={() => {
                setEditingVideo(null);
                setTitle('');
                setDescription('');
                setVideoUrl('');
                setThumbnailUrl('');
              }}
              className="text-xs font-bold text-[#08452E] underline"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1">
            <span className="text-xs font-bold text-[#052E20]">Judul Video</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Wisuda Tahfizh & Rihlah Santri PQPS"
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-[#052E20]">Sumber Video</span>
            <select
              value={sourceType}
              onChange={(e) =>
                setSourceType(e.target.value as 'youtube' | 'facebook' | 'mp4' | 'url')
              }
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
            >
              <option value="youtube">Link YouTube (Otomatis Embed & Thumbnail)</option>
              <option value="facebook">Link Video Facebook</option>
              <option value="mp4">Unggah File MP4 Langsung (Maks 50MB)</option>
              <option value="url">URL Video Valid Lainnya (HTTPS)</option>
            </select>
          </label>

          {sourceType === 'mp4' ? (
            <div className="md:col-span-2 p-4 bg-[#F2F7F3] border border-[#052E20]/15 space-y-2">
              <p className="text-xs font-bold text-[#052E20]">Unggah Berkas MP4 (Divalidasi di Server)</p>
              <input
                type="file"
                accept="video/mp4"
                onChange={(e) => handleUploadMp4(e.target.files?.[0] || null)}
                className="text-xs"
              />
              {uploadingMp4 && <p className="text-xs text-[#08452E]">Mengunggah video MP4...</p>}
              {videoUrl && (
                <p className="text-xs font-mono text-[#08452E]">Berkas aktif: {videoUrl}</p>
              )}
            </div>
          ) : (
            <label className="md:col-span-2 space-y-1">
              <span className="text-xs font-bold text-[#052E20]">
                {sourceType === 'youtube'
                  ? 'URL Video YouTube'
                  : sourceType === 'facebook'
                  ? 'URL Video Facebook'
                  : 'URL Video (HTTPS)'}
              </span>
              <input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder={
                  sourceType === 'youtube'
                    ? 'https://www.youtube.com/watch?v=...'
                    : 'https://...'
                }
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </label>
          )}

          <label className="space-y-1">
            <span className="text-xs font-bold text-[#052E20]">Kategori</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold text-[#052E20]">Tanggal Kegiatan</span>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold text-[#052E20]">
              Thumbnail Kustom (Opsional — Otomatis untuk YouTube)
            </span>
            <input
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="/uploads/... atau https://..."
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
            />
            {imageAssets.length > 0 && (
              <select
                value=""
                onChange={(e) => e.target.value && setThumbnailUrl(e.target.value)}
                className="w-full px-2 py-1.5 text-xs border border-[#052E20]/15 bg-[#F2F7F3]"
              >
                <option value="">-- Pilih thumbnail dari Media Library --</option>
                {imageAssets.map((img) => (
                  <option key={img.id} value={img.url}>
                    {img.title || img.originalName}
                  </option>
                ))}
              </select>
            )}
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold text-[#052E20]">Status Publikasi</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20 bg-[#FFFFFF]"
            >
              <option value="published">Published (Tampil di Galeri)</option>
              <option value="draft">Draft</option>
            </select>
          </label>

          <label className="md:col-span-2 space-y-1">
            <span className="text-xs font-bold text-[#052E20]">Deskripsi Video</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#052E20]">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <span>Tampilkan sebagai Video Unggulan</span>
          </label>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveVideo}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#052E20] text-[#C5F65C] text-xs font-bold hover:bg-[#08452E] disabled:opacity-60"
          >
            <Film className="w-3.5 h-3.5" />
            <span>{saving ? 'Menyimpan...' : editingVideo ? 'Perbarui Video' : 'Simpan Video'}</span>
          </button>
        </div>
      </div>

      {/* Video List */}
      {videos.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-10 text-center space-y-2">
          <Film className="w-8 h-8 text-[#08452E]/40 mx-auto" />
          <p className="text-sm font-bold text-[#052E20]">Belum ada video di Galeri</p>
          <p className="text-xs text-[#171717]/65">
            Tambahkan tautan YouTube Para Sahabat TV, Facebook resmi, atau unggah berkas MP4 di atas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {videos.map((v) => (
            <div key={v.id} className="bg-[#FFFFFF] border border-[#052E20]/12 flex flex-col">
              <div className="relative aspect-video bg-[#052E20] overflow-hidden">
                {v.thumbnailUrl ? (
                  <img src={v.thumbnailUrl} alt={v.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#C5F65C]">
                    <Film className="w-10 h-10" />
                  </div>
                )}
                <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold uppercase bg-[#052E20]/90 text-[#C5F65C]">
                  {v.sourceType} · {v.status}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold text-[#00B5B9]">
                    {catMap.get(v.categoryId) || 'Video'} {v.eventDate ? `· ${v.eventDate}` : ''}
                  </p>
                  <h4 className="text-sm font-extrabold text-[#052E20] mt-0.5">{v.title}</h4>
                  {v.description && (
                    <p className="text-xs text-[#171717]/70 mt-1 line-clamp-2">{v.description}</p>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#052E20]/10">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(v)}
                    className="text-xs font-bold text-[#08452E] hover:underline"
                  >
                    {v.status === 'published' ? 'Ubah ke Draft' : 'Publikasikan'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(v)}
                      className="p-1.5 border border-[#052E20]/15 text-[#052E20]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteVideo(v.id)}
                      className="p-1.5 border border-red-200 text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 3. MEDIA LIBRARY TERPUSAT (Search, Filter, Rename, Alt Text, Copy URL, Delete)
// =============================================================================
interface MediaLibraryProps {
  mediaAssets: MediaAssetRecord[];
  adminFetch: AdminFetchFn;
  onSync: (mediaAssets: MediaAssetRecord[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function MediaLibraryModule({
  mediaAssets,
  adminFetch,
  onSync,
  onNotify,
}: MediaLibraryProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video'>('all');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaAssetRecord | null>(null);
  const [forceDeleteTarget, setForceDeleteTarget] = useState<{
    asset: MediaAssetRecord;
    refs: string[];
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mediaAssets.filter((m) => {
      if (typeFilter !== 'all' && m.mediaType !== typeFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.originalName.toLowerCase().includes(q) ||
        m.altText.toLowerCase().includes(q)
      );
    });
  }, [mediaAssets, search, typeFilter]);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      const res = await adminFetch<{ ok: boolean; mediaAssets: MediaAssetRecord[] }>(
        '/api/admin/media/upload',
        { method: 'POST', body: formData }
      );
      onSync(res.mediaAssets);
      onNotify(`${files.length} berkas berhasil disimpan ke Media Library.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengunggah berkas.', true);
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveMeta() {
    if (!editing) return;
    try {
      const res = await adminFetch<{ ok: boolean; mediaAssets: MediaAssetRecord[] }>(
        `/api/admin/media/${editing.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ title: editing.title, altText: editing.altText }),
        }
      );
      onSync(res.mediaAssets);
      setEditing(null);
      onNotify('Nama dan Alt Text media diperbarui.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memperbarui media.', true);
    }
  }

  async function handleDelete(asset: MediaAssetRecord, force = false) {
    try {
      const url = force ? `/api/admin/media/${asset.id}?force=true` : `/api/admin/media/${asset.id}`;
      const res = await adminFetch<{ ok: boolean; mediaAssets: MediaAssetRecord[] }>(url, {
        method: 'DELETE',
      });
      onSync(res.mediaAssets);
      setForceDeleteTarget(null);
      onNotify('Media berhasil dihapus dari server.');
    } catch (err) {
      // Check usage references cleanly
      const msg = err instanceof Error ? err.message : 'Gagal menghapus media.';
      if (!force && msg.includes('masih digunakan')) {
        setForceDeleteTarget({
          asset,
          refs: ['Halaman/Galeri aktif pada CMS PQPS'],
        });
      } else {
        onNotify(msg, true);
      }
    }
  }

  function handleCopyUrl(asset: MediaAssetRecord) {
    navigator.clipboard?.writeText(asset.url).catch(() => {});
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#052E20]/12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B5B9]">
            Penyimpanan Terpusat
          </p>
          <h2 className="text-2xl font-extrabold text-[#052E20]">
            Media Library PQPS ({mediaAssets.length} Berkas)
          </h2>
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#052E20] text-[#C5F65C] text-xs font-bold cursor-pointer hover:bg-[#08452E]">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Mengunggah...' : 'Unggah Foto / Video MP4'}</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,video/mp4"
            onChange={(e) => handleUpload(e.target.files)}
            className="hidden"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#08452E]/60 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama berkas atau alt text..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] border border-[#052E20]/15"
          />
        </div>
        <div className="flex gap-1.5">
          {(['all', 'image', 'video'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-2 text-xs font-bold ${
                typeFilter === t
                  ? 'bg-[#052E20] text-[#C5F65C]'
                  : 'bg-[#FFFFFF] border border-[#052E20]/15 text-[#052E20]'
              }`}
            >
              {t === 'all' ? 'Semua' : t === 'image' ? 'Foto' : 'Video'}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-10 text-center text-xs text-[#171717]/65">
          Belum ada berkas media pada pustaka ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((m) => (
            <div key={m.id} className="bg-[#FFFFFF] border border-[#052E20]/12 flex flex-col">
              <div className="aspect-square bg-[#052E20]/5 overflow-hidden relative">
                {m.mediaType === 'image' ? (
                  <img src={m.url} alt={m.altText} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#052E20] flex flex-col items-center justify-center text-[#C5F65C] gap-2">
                    <Film className="w-8 h-8" />
                    <span className="text-[10px] font-mono uppercase">MP4 Video</span>
                  </div>
                )}
              </div>
              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold text-[#052E20] truncate">{m.title || m.originalName}</p>
                  <p className="text-[11px] text-[#171717]/55">
                    {formatBytes(m.sizeBytes)}
                    {m.width && m.height ? ` · ${m.width}×${m.height}` : ''}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#052E20]/10">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(m)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#08452E]"
                  >
                    {copiedId === m.id ? (
                      <>
                        <Check className="w-3 h-3" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy URL
                      </>
                    )}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing(m)}
                      className="p-1 border border-[#052E20]/15 text-[#052E20]"
                      title="Rename / Alt Text"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m, false)}
                      className="p-1 border border-red-200 text-red-700"
                      title="Hapus"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rename / Alt Text Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-[#052E20]/70 flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#052E20]/20 max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-extrabold text-[#052E20]">Edit Informasi Media</h3>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Nama / Judul Media</span>
              <input
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#052E20]">Alt Text (SEO)</span>
              <input
                value={editing.altText}
                onChange={(e) => setEditing({ ...editing, altText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#052E20]/20"
              />
            </label>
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
                onClick={handleSaveMeta}
                className="px-4 py-2 text-xs font-bold bg-[#052E20] text-[#C5F65C]"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete In-Use Confirmation Modal */}
      {forceDeleteTarget && (
        <div className="fixed inset-0 z-50 bg-[#052E20]/70 flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-red-300 max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-extrabold text-red-700">Media Sedang Digunakan</h3>
            <p className="text-xs text-[#171717]/80 leading-relaxed">
              Berkas <strong>{forceDeleteTarget.asset.title}</strong> masih dipakai pada halaman atau galeri website. Menghapusnya dapat menyebabkan gambar tidak tampil pada halaman terkait.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForceDeleteTarget(null)}
                className="px-4 py-2 text-xs font-bold border border-[#052E20]/20"
              >
                Batalkan
              </button>
              <button
                type="button"
                onClick={() => handleDelete(forceDeleteTarget.asset, true)}
                className="px-4 py-2 text-xs font-bold bg-red-700 text-white"
              >
                Tetap Hapus Media
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
