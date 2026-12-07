import { compressImageFile, CompressOptions } from './imageCompressor';
import { Project } from '../types/database';

export const CLOUDINARY_CLOUD_NAME = 'iadb1jj8';
export const CLOUDINARY_UPLOAD_PRESET = 'gpc_upload';
export const CLOUDINARY_UPLOAD_ENDPOINT =
  'https://api.cloudinary.com/v1_1/iadb1jj8/image/upload';

const MAX_DIRECT_CLOUDINARY_BYTES = 9.5 * 1024 * 1024;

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

/**
 * Normalize static asset paths from legacy /src/assets/images/... to /images/... (public folder).
 * Hybrid image URLs (legacy data:image/... Base64, https://... Cloudinary URLs, /uploads/...)
 * are preserved untouched for seamless Neon PostgreSQL compatibility.
 */
export function normalizeStaticImagePath(url?: string): string {
  if (!url) return '';
  if (url.startsWith('/src/assets/images/')) {
    return url.replace('/src/assets/images/', '/images/');
  }
  return url;
}

export async function uploadBase64ToServer(
  base64: string,
  _filename?: string
): Promise<string> {
  return normalizeStaticImagePath(base64);
}

/**
 * Unsigned upload directly to Cloudinary using FormData (file + upload_preset: "gpc_upload").
 * Returns the HTTPS secure_url to be stored permanently in Neon PostgreSQL.
 */
export async function uploadFileToCloudinary(
  file: File,
  options: CompressOptions = {}
): Promise<{ url: string; originalSizeKb: number; compressedSizeKb: number }> {
  const originalSizeKb = Math.max(1, Math.round(file.size / 1024));
  let fileToUpload: File | Blob = file;
  let uploadFilename = file.name || `gpc-upload-${Date.now()}.jpg`;

  // Compress oversized files (>9.5 MB) so they always fit within Cloudinary's 10 MB unsigned limit
  if (file.size > MAX_DIRECT_CLOUDINARY_BYTES) {
    const compressed = await compressImageFile(file, {
      maxWidth: options.maxWidth || 1920,
      maxHeight: options.maxHeight || 1440,
      quality: options.quality || 0.85,
      maxTargetKb: 4000,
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
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(CLOUDINARY_UPLOAD_ENDPOINT, {
    method: 'POST',
    body: formData,
  });

  const result = await response.json().catch(() => null);
  const secureUrl =
    typeof result?.secure_url === 'string' && result.secure_url.startsWith('https://')
      ? result.secure_url
      : '';

  if (!response.ok || !secureUrl) {
    const errMsg =
      result?.error?.message ||
      `Gagal mengunggah gambar "${file.name}" ke Cloudinary (HTTP ${response.status}).`;
    throw new Error(errMsg);
  }

  const uploadedSizeKb =
    typeof result?.bytes === 'number' && result.bytes > 0
      ? Math.max(1, Math.round(result.bytes / 1024))
      : Math.max(1, Math.round(fileToUpload.size / 1024));

  return {
    url: secureUrl,
    originalSizeKb,
    compressedSizeKb: uploadedSizeKb,
  };
}

export async function uploadCompressedImage(
  file: File,
  options: CompressOptions = {}
): Promise<{ url: string; originalSizeKb: number; compressedSizeKb: number }> {
  return uploadFileToCloudinary(file, options);
}

export async function offloadProjectImagesToServer(project: Project): Promise<Project> {
  const normalizeOptional = (val?: string): string | undefined => {
    if (!val) return val;
    return normalizeStaticImagePath(val);
  };

  const cover_image = normalizeStaticImagePath(project.cover_image);
  const before_image = normalizeOptional(project.before_image);
  const progress_image = normalizeOptional(project.progress_image);
  const after_image = normalizeOptional(project.after_image);

  const gallery_images = Array.from(
    new Set(
      (project.gallery_images || [])
        .map((img) => normalizeStaticImagePath(img))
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
