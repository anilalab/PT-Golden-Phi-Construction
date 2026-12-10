import { compressImageFile, CompressOptions } from './imageCompressor';
import { Project } from '../types/database';
import { getInMemoryAuthToken } from './authSession';

export const CLOUDINARY_OPTIMIZE_TRANSFORM = 'f_auto,q_auto,w_1600,c_limit';
export const DEFAULT_FALLBACK_IMAGE = '/images/hero_luxury_modern_mansion_1791637147192.jpg';

const MAX_DIRECT_SERVER_UPLOAD_BYTES = 3.5 * 1024 * 1024;

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64Body] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);base64/i);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64Body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export function isBlockedImageDataUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim().toLowerCase();
  return (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.startsWith('blob:')
  );
}

/**
 * Applies Cloudinary auto optimization (f_auto,q_auto,w_1600,c_limit) cleanly and idempotently,
 * normalizes legacy /src/assets/images/ paths to /images/, and blocks Base64/unsafe schemes.
 */
export function optimizeCloudinaryUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || isBlockedImageDataUrl(trimmed)) return '';

  if (trimmed.startsWith('/src/assets/images/')) {
    return trimmed.replace('/src/assets/images/', '/images/');
  }

  try {
    if (/^https?:\/\/res\.cloudinary\.com\//i.test(trimmed)) {
      const parsed = new URL(trimmed.replace(/^http:\/\//i, 'https://'));
      const uploadMarker = '/image/upload/';
      const idx = parsed.pathname.indexOf(uploadMarker);
      if (idx !== -1) {
        const prefix = parsed.pathname.slice(0, idx + uploadMarker.length);
        const afterUpload = parsed.pathname.slice(idx + uploadMarker.length).replace(/^\/+/, '');
        if (!afterUpload) return parsed.toString();

        const segments = afterUpload.split('/').filter(Boolean);
        if (segments[0] === CLOUDINARY_OPTIMIZE_TRANSFORM) {
          parsed.pathname = `${prefix}${segments.join('/')}`;
          return parsed.toString();
        }

        const firstSeg = segments[0] || '';
        const looksLikeTransform =
          !firstSeg.match(/^v\d+$/) &&
          (firstSeg.includes(',') || /^(f_|q_|w_|h_|c_|g_|dpr_|ar_|e_|fl_)/.test(firstSeg));

        if (
          looksLikeTransform &&
          firstSeg.includes('f_auto') &&
          firstSeg.includes('q_auto') &&
          firstSeg.includes('w_1600') &&
          firstSeg.includes('c_limit')
        ) {
          return parsed.toString();
        }

        parsed.pathname = `${prefix}${CLOUDINARY_OPTIMIZE_TRANSFORM}/${segments.join('/')}`;
        return parsed.toString();
      }
      return parsed.toString();
    }
  } catch {
    return trimmed;
  }

  return trimmed;
}

export function normalizeStaticImagePath(url?: string): string {
  return optimizeCloudinaryUrl(url);
}

export function validateImageUrlInput(rawUrl?: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'URL gambar wajib diisi.' };
  }
  if (isBlockedImageDataUrl(trimmed)) {
    return {
      valid: false,
      normalized: '',
      error:
        'Data gambar Base64 tidak diperbolehkan. Silakan unggah file ke Cloudinary atau tempel URL HTTPS Cloudinary.',
    };
  }
  if (
    !trimmed.startsWith('https://') &&
    !trimmed.startsWith('http://') &&
    !trimmed.startsWith('/images/') &&
    !trimmed.startsWith('/src/assets/images/')
  ) {
    return {
      valid: false,
      normalized: '',
      error: 'URL gambar harus diawali https:// (mis. https://res.cloudinary.com/...) atau path /images/...',
    };
  }
  return {
    valid: true,
    normalized: optimizeCloudinaryUrl(trimmed),
  };
}

/**
 * Server-side signed upload to Cloudinary via /api/upload-image (FormData multipart).
 * Compresses images > 3.5 MB client-side first so smartphone photos fit smoothly inside serverless limits.
 * Returns permanent HTTPS Cloudinary secure_url with f_auto,q_auto,w_1600,c_limit optimization.
 */
export async function uploadFileToCloudinary(
  file: File,
  options: CompressOptions = {}
): Promise<{ url: string; publicId?: string; originalSizeKb: number; compressedSizeKb: number }> {
  const token = getInMemoryAuthToken();
  if (!token) {
    throw new Error('Sesi otorisasi admin tidak ditemukan. Silakan masuk ulang sebelum mengunggah foto.');
  }

  const originalSizeKb = Math.max(1, Math.round(file.size / 1024));
  let fileToUpload: File | Blob = file;
  let uploadFilename = file.name || `gpc-upload-${Date.now()}.jpg`;

  if (file.size > MAX_DIRECT_SERVER_UPLOAD_BYTES) {
    const compressed = await compressImageFile(file, {
      maxWidth: options.maxWidth || 1600,
      maxHeight: options.maxHeight || 1200,
      quality: options.quality || 0.84,
      maxTargetKb: 2500,
    });
    const blob = dataUrlToBlob(compressed.base64);
    const cleanBaseName = uploadFilename.replace(/\.[^/.]+$/, '') || 'gpc-photo';
    fileToUpload = new File([blob], `${cleanBaseName}.jpg`, {
      type: blob.type || 'image/jpeg',
    });
    uploadFilename = `${cleanBaseName}.jpg`;
  }

  const formData = new FormData();
  formData.append('file', fileToUpload, uploadFilename);

  const response = await fetch('/api/upload-image', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const result = await response.json().catch(() => null);
  const rawUrl =
    typeof result?.secure_url === 'string'
      ? result.secure_url
      : typeof result?.url === 'string'
      ? result.url
      : '';
  const secureUrl =
    rawUrl.startsWith('https://') ? optimizeCloudinaryUrl(rawUrl) : '';

  if (!response.ok || !secureUrl) {
    const errMsg =
      result?.error ||
      `Gagal mengunggah gambar "${file.name}" ke Cloudinary (HTTP ${response.status}).`;
    throw new Error(errMsg);
  }

  const uploadedSizeKb =
    typeof result?.bytes === 'number' && result.bytes > 0
      ? Math.max(1, Math.round(result.bytes / 1024))
      : Math.max(1, Math.round(fileToUpload.size / 1024));

  return {
    url: secureUrl,
    publicId: typeof result?.public_id === 'string' ? result.public_id : undefined,
    originalSizeKb,
    compressedSizeKb: uploadedSizeKb,
  };
}

export async function uploadCompressedImage(
  file: File,
  options: CompressOptions = {}
): Promise<{ url: string; publicId?: string; originalSizeKb: number; compressedSizeKb: number }> {
  return uploadFileToCloudinary(file, options);
}

export async function offloadProjectImagesToServer(project: Project): Promise<Project> {
  const normalizeOptional = (val?: string): string | undefined => {
    if (!val) return val;
    const norm = optimizeCloudinaryUrl(val);
    return norm || undefined;
  };

  const cover_image = optimizeCloudinaryUrl(project.cover_image);
  const before_image = normalizeOptional(project.before_image);
  const progress_image = normalizeOptional(project.progress_image);
  const after_image = normalizeOptional(project.after_image);

  const gallery_images = Array.from(
    new Set(
      (project.gallery_images || [])
        .map((img) => optimizeCloudinaryUrl(img))
        .filter(Boolean)
    )
  );

  return {
    ...project,
    cover_image,
    gallery_images,
    before_image,
    progress_image,
    after_image,
  };
}
