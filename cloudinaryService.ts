import { v2 as cloudinary } from 'cloudinary';

export const CLOUDINARY_OPTIMIZE_TRANSFORM = 'f_auto,q_auto,w_1600,c_limit';
export const CLOUDINARY_UPLOAD_FOLDER = 'gpc-construction';

export interface CloudinaryEnvConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export interface CloudinaryValidationResult {
  valid: boolean;
  missing: string[];
  message: string;
  config: CloudinaryEnvConfig | null;
}

export function getCloudinaryConfig(): CloudinaryEnvConfig | null {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }
  return { cloudName, apiKey, apiSecret };
}

export function validateCloudinaryConfig(): CloudinaryValidationResult {
  const missing: string[] = [];
  if (!(process.env.CLOUDINARY_CLOUD_NAME || '').trim()) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!(process.env.CLOUDINARY_API_KEY || '').trim()) missing.push('CLOUDINARY_API_KEY');
  if (!(process.env.CLOUDINARY_API_SECRET || '').trim()) missing.push('CLOUDINARY_API_SECRET');

  if (missing.length > 0) {
    return {
      valid: false,
      missing,
      message: `Konfigurasi environment Cloudinary belum lengkap (${missing.join(', ')}). Silakan atur di Secrets / Environment Variables server.`,
      config: null,
    };
  }

  return {
    valid: true,
    missing: [],
    message: 'OK',
    config: getCloudinaryConfig(),
  };
}

export function isBlockedImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim().toLowerCase();
  return (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.startsWith('blob:')
  );
}

export function isAllowedPublicImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || isBlockedImageUrl(trimmed)) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('/src/assets/images/')
  );
}

/**
 * Applies automatic Cloudinary optimization transformation (f_auto,q_auto,w_1600,c_limit)
 * cleanly and idempotently on Cloudinary delivery URLs, and normalizes legacy local static paths.
 */
export function optimizeCloudinaryUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  let trimmed = url.trim();
  if (!trimmed) return '';
  if (isBlockedImageUrl(trimmed)) return '';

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
        // If our exact optimization transform is already the first segment, avoid duplicating
        if (segments[0] === CLOUDINARY_OPTIMIZE_TRANSFORM) {
          parsed.pathname = `${prefix}${segments.join('/')}`;
          return parsed.toString();
        }

        // Remove duplicate f_auto/q_auto/w_1600/c_limit only if identical to avoid breaking named transforms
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

/**
 * Extracts Cloudinary public_id from a Cloudinary image delivery URL.
 * Only returns a public_id when the URL belongs to res.cloudinary.com (and matches
 * the configured cloudName when CLOUDINARY_CLOUD_NAME is set).
 */
export function extractCloudinaryPublicId(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!/^https?:\/\/res\.cloudinary\.com\//i.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    const parts = parsed.pathname.split('/').filter(Boolean);
    // Expected structure: [<cloud_name>, 'image', 'upload', ...transformsOrVersion, ...publicIdParts]
    if (parts.length < 4) return null;
    const urlCloudName = parts[0];
    const configuredCloud = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
    if (configuredCloud && urlCloudName !== configuredCloud) {
      return null;
    }

    const uploadIdx = parts.findIndex((seg, i) => seg === 'upload' && parts[i - 1] === 'image');
    if (uploadIdx === -1 || uploadIdx + 1 >= parts.length) return null;

    let remaining = parts.slice(uploadIdx + 1);
    // Skip any leading transformation segments before version or public_id
    while (
      remaining.length > 1 &&
      !remaining[0].match(/^v\d+$/) &&
      (remaining[0].includes(',') || /^(f_|q_|w_|h_|c_|g_|dpr_|ar_|e_|fl_|t_)/.test(remaining[0]))
    ) {
      remaining = remaining.slice(1);
    }

    // Strip optional version segment (e.g. v1712345678)
    if (remaining.length > 1 && /^v\d+$/.test(remaining[0])) {
      remaining = remaining.slice(1);
    }

    if (remaining.length === 0) return null;

    const joined = decodeURIComponent(remaining.join('/'));
    const withoutExt = joined.replace(/\.(jpg|jpeg|png|webp|gif|avif|svg|bmp|tiff?)$/i, '');
    return withoutExt || null;
  } catch {
    return null;
  }
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  originalFilename?: string
): Promise<{ secure_url: string; public_id: string; bytes: number }> {
  const validation = validateCloudinaryConfig();
  if (!validation.valid || !validation.config) {
    const err: any = new Error(validation.message);
    err.statusCode = 503;
    throw err;
  }

  const { cloudName, apiKey, apiSecret } = validation.config;
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const cleanBaseName = (originalFilename || `gpc-${Date.now()}`)
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || `gpc-${Date.now()}`;

  const result = await new Promise<any>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: CLOUDINARY_UPLOAD_FOLDER,
        resource_type: 'image',
        type: 'upload',
        overwrite: false,
        unique_filename: true,
        use_filename: true,
        filename_override: cleanBaseName,
        transformation: [
          {
            width: 1600,
            crop: 'limit',
            quality: 'auto',
            fetch_format: 'auto',
          },
        ],
      },
      (error, uploadResult) => {
        if (error) {
          reject(error);
        } else {
          resolve(uploadResult);
        }
      }
    );

    stream.end(buffer);
  });

  const rawSecureUrl =
    typeof result?.secure_url === 'string' && result.secure_url.startsWith('https://')
      ? result.secure_url
      : '';

  if (!rawSecureUrl) {
    throw new Error('Cloudinary tidak mengembalikan secure_url yang valid.');
  }

  const optimizedUrl = optimizeCloudinaryUrl(rawSecureUrl);
  return {
    secure_url: optimizedUrl,
    public_id: String(result.public_id || extractCloudinaryPublicId(optimizedUrl) || ''),
    bytes: Number(result.bytes || buffer.length),
  };
}

export async function destroyCloudinaryImageByUrl(
  url: string
): Promise<{ destroyed: boolean; publicId: string | null; reason?: string }> {
  const publicId = extractCloudinaryPublicId(url);
  if (!publicId) {
    return { destroyed: false, publicId: null, reason: 'not_managed_cloudinary_url' };
  }

  const validation = validateCloudinaryConfig();
  if (!validation.valid || !validation.config) {
    return { destroyed: false, publicId, reason: 'cloudinary_not_configured' };
  }

  const { cloudName, apiKey, apiSecret } = validation.config;
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  try {
    const res = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
      type: 'upload',
      invalidate: true,
    });
    const ok = res?.result === 'ok' || res?.result === 'not found';
    if (!ok) {
      console.warn(`[Cloudinary] Destroy response for ${publicId}:`, res?.result);
    }
    return { destroyed: ok, publicId, reason: res?.result };
  } catch (err: any) {
    console.error(`[Cloudinary] Failed to destroy ${publicId}:`, err?.message || err);
    return { destroyed: false, publicId, reason: 'destroy_error' };
  }
}

export function collectProjectImageUrls(projectList: any[]): string[] {
  const urls: string[] = [];
  for (const p of projectList || []) {
    if (!p) continue;
    if (p.cover_image) urls.push(String(p.cover_image));
    if (Array.isArray(p.gallery_images)) {
      for (const g of p.gallery_images) {
        if (g) urls.push(String(g));
      }
    }
    if (p.before_image) urls.push(String(p.before_image));
    if (p.progress_image) urls.push(String(p.progress_image));
    if (p.after_image) urls.push(String(p.after_image));
  }
  return urls;
}

export function collectAllReferencedImageUrls(state: {
  projects?: any[];
  media?: any[];
  services?: any[];
  reports?: any[];
}): string[] {
  const urls: string[] = [];
  urls.push(...collectProjectImageUrls(state.projects || []));
  for (const m of state.media || []) {
    if (m?.url) urls.push(String(m.url));
  }
  for (const s of state.services || []) {
    if (s?.image_url) urls.push(String(s.image_url));
  }
  for (const r of state.reports || []) {
    if (Array.isArray(r?.images)) {
      for (const img of r.images) {
        if (img) urls.push(String(img));
      }
    }
  }
  return urls;
}

export async function destroyUnusedRemovedCloudinaryImages(
  candidateRemovedUrls: string[],
  stillReferencedUrls: string[]
): Promise<void> {
  if (!candidateRemovedUrls.length) return;
  const activePublicIds = new Set<string>();
  const activeNormalizedUrls = new Set<string>();

  for (const url of stillReferencedUrls) {
    const norm = optimizeCloudinaryUrl(url);
    if (norm) activeNormalizedUrls.add(norm);
    const pid = extractCloudinaryPublicId(url);
    if (pid) activePublicIds.add(pid);
  }

  const destroyedIds = new Set<string>();
  for (const oldUrl of candidateRemovedUrls) {
    const pid = extractCloudinaryPublicId(oldUrl);
    if (!pid) continue;
    if (activePublicIds.has(pid) || activeNormalizedUrls.has(optimizeCloudinaryUrl(oldUrl))) {
      continue;
    }
    if (destroyedIds.has(pid)) continue;
    destroyedIds.add(pid);
    await destroyCloudinaryImageByUrl(oldUrl);
  }
}
