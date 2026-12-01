import { compressImageFile, CompressOptions } from './imageCompressor';
import { Project } from '../types/database';

export async function uploadBase64ToServer(
  base64: string,
  filename?: string
): Promise<string> {
  if (!base64 || !base64.startsWith('data:image/')) {
    return base64;
  }
  try {
    const res = await fetch('/api/upload-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base64, filename }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.url) {
        return data.url as string;
      }
    }
  } catch (err) {
    console.warn('Gagal upload gambar ke server, menggunakan cache lokal:', err);
  }
  return base64;
}

export async function uploadCompressedImage(
  file: File,
  options: CompressOptions = {}
): Promise<{ url: string; originalSizeKb: number; compressedSizeKb: number }> {
  const { base64, originalSizeKb, compressedSizeKb } = await compressImageFile(file, options);
  const url = await uploadBase64ToServer(base64, file.name);
  return { url, originalSizeKb, compressedSizeKb };
}

export async function offloadProjectImagesToServer(project: Project): Promise<Project> {
  const offloadIfNeeded = async (val?: string, hint?: string): Promise<string | undefined> => {
    if (!val) return val;
    if (val.startsWith('data:image/')) {
      return uploadBase64ToServer(val, hint);
    }
    return val;
  };

  const slugHint = project.slug || project.id || 'project';
  const cover_image = (await offloadIfNeeded(project.cover_image, `${slugHint}-cover`)) || '';
  const before_image = await offloadIfNeeded(project.before_image, `${slugHint}-before`);
  const progress_image = await offloadIfNeeded(project.progress_image, `${slugHint}-progress`);
  const after_image = await offloadIfNeeded(project.after_image, `${slugHint}-after`);

  const gallery_images: string[] = [];
  for (let i = 0; i < (project.gallery_images || []).length; i++) {
    const img = project.gallery_images[i];
    if (!img) continue;
    if (img === project.cover_image && cover_image) {
      gallery_images.push(cover_image);
    } else {
      const uploaded = await offloadIfNeeded(img, `${slugHint}-slide-${i + 1}`);
      if (uploaded) gallery_images.push(uploaded);
    }
  }

  return {
    ...project,
    cover_image,
    gallery_images: Array.from(new Set(gallery_images)),
    before_image,
    progress_image,
    after_image,
  };
}
