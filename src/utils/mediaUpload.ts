import type { MediaAssetRecord } from '../types/cms';

type AdminFetchFn = <T = unknown>(url: string, init?: RequestInit) => Promise<T>;

const MAX_IMAGE_DIMENSION = 1920;
const WEBP_QUALITY = 0.82;
const DIRECT_UPLOAD_THRESHOLD_BYTES = 3.5 * 1024 * 1024; // Keep below Vercel 4.5MB serverless body limit

/**
 * Optimizes an image file in the browser before uploading to Supabase Storage:
 * - Resizes to max 1920px on the longest side
 * - Re-encodes to WebP (quality 0.82) to save Supabase Free Tier storage & bandwidth
 * - Strips EXIF metadata via Canvas redraw
 */
export async function optimizeImageFileBeforeUpload(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        URL.revokeObjectURL(objectUrl);
        let { naturalWidth: width, naturalHeight: height } = img;
        if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
          const ratio = Math.min(MAX_IMAGE_DIMENSION / width, MAX_IMAGE_DIMENSION / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, '');
            const optimized = new File([blob], `${baseName}.webp`, {
              type: 'image/webp',
              lastModified: Date.now(),
            });
            // Keep original only if it is already WebP and smaller
            if (file.type === 'image/webp' && file.size <= optimized.size) {
              resolve(file);
            } else {
              resolve(optimized);
            }
          },
          'image/webp',
          WEBP_QUALITY
        );
      } catch {
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

/**
 * Uploads one or more files to Supabase Storage via authenticated PQPS backend:
 * - Optimizes images client-side first
 * - Uses direct multipart /api/admin/media/upload for files <= 3.5MB
 * - Uses Supabase signed upload URLs for larger files (e.g. MP4 videos up to 50MB)
 *   so Vercel Serverless Function payload limits are never exceeded
 */
export async function uploadOptimizedMediaFiles(
  adminFetch: AdminFetchFn,
  rawFiles: File[],
  visibility: 'public' | 'private' = 'public'
): Promise<{ assets: MediaAssetRecord[]; mediaAssets: MediaAssetRecord[] }> {
  const preparedFiles = await Promise.all(
    rawFiles.map((f) => (f.type.startsWith('image/') ? optimizeImageFileBeforeUpload(f) : Promise.resolve(f)))
  );

  const collectedAssets: MediaAssetRecord[] = [];
  let latestMediaAssets: MediaAssetRecord[] = [];

  for (const file of preparedFiles) {
    if (file.size > DIRECT_UPLOAD_THRESHOLD_BYTES || file.type === 'video/mp4') {
      // Two-step signed upload directly to Supabase Storage
      const signed = await adminFetch<{
        ok: boolean;
        id: string;
        bucket: string;
        visibility: 'public' | 'private';
        filename: string;
        originalName: string;
        mimeType: string;
        storagePath: string;
        signedUrl: string;
        token: string;
        publicUrl: string;
      }>('/api/admin/media/signed-upload', {
        method: 'POST',
        body: JSON.stringify({
          originalName: file.name,
          mimeType: file.type || 'application/octet-stream',
          visibility,
        }),
      });

      const putRes = await fetch(signed.signedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'x-upsert': 'false',
        },
        body: file,
      });

      if (!putRes.ok) {
        throw new Error(`Gagal mengunggah ${file.name} langsung ke Supabase Storage.`);
      }

      const registered = await adminFetch<{
        ok: boolean;
        asset: MediaAssetRecord;
        mediaAssets: MediaAssetRecord[];
      }>('/api/admin/media/register', {
        method: 'POST',
        body: JSON.stringify({
          id: signed.id,
          bucket: signed.bucket,
          storagePath: signed.storagePath,
          filename: signed.filename,
          originalName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          publicUrl: signed.publicUrl,
        }),
      });

      collectedAssets.push(registered.asset);
      latestMediaAssets = registered.mediaAssets;
    } else {
      const formData = new FormData();
      formData.append('visibility', visibility);
      formData.append('files', file);

      const res = await adminFetch<{
        ok: boolean;
        assets: MediaAssetRecord[];
        mediaAssets: MediaAssetRecord[];
      }>('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });

      collectedAssets.push(...res.assets);
      latestMediaAssets = res.mediaAssets;
    }
  }

  return { assets: collectedAssets, mediaAssets: latestMediaAssets };
}
