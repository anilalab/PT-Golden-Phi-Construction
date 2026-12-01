import { compressImageFile, CompressOptions } from './imageCompressor';
import { Project } from '../types/database';

/**
 * Normalize static asset paths from legacy /src/assets/images/... to /images/... (public folder).
 * Compressed Base64 data URLs (data:image/...) are preserved directly so they persist inside Neon PostgreSQL.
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

export async function uploadCompressedImage(
  file: File,
  options: CompressOptions = {}
): Promise<{ url: string; originalSizeKb: number; compressedSizeKb: number }> {
  const { base64, originalSizeKb, compressedSizeKb } = await compressImageFile(file, options);
  return { url: base64, originalSizeKb, compressedSizeKb };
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
