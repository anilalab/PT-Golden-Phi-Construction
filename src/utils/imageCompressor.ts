/**
 * Client-side image compression utility producing compact Base64 Data URLs
 * suitable for permanent storage in Neon PostgreSQL tables.
 */

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0.1 to 1.0
  format?: 'image/jpeg' | 'image/webp';
  maxTargetKb?: number;
}

function renderScaledBase64(
  img: HTMLImageElement,
  maxWidth: number,
  maxHeight: number,
  format: 'image/jpeg' | 'image/webp',
  quality: number
): string {
  let width = img.width;
  let height = img.height;

  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL(format, quality);
}

function estimateBase64Kb(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const b64Length = commaIdx >= 0 ? dataUrl.length - commaIdx - 1 : dataUrl.length;
  return Math.round((b64Length * 3) / 4 / 1024);
}

export const compressImageFile = (
  file: File,
  options: CompressOptions = {}
): Promise<{ base64: string; originalSizeKb: number; compressedSizeKb: number }> => {
  const {
    maxWidth = 1280,
    maxHeight = 960,
    quality = 0.78,
    format = 'image/jpeg',
    maxTargetKb = 400,
  } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = (err) => reject(err);
    reader.onload = (e) => {
      const src = e.target?.result as string;
      if (!src) {
        reject(new Error('Gagal membaca file gambar'));
        return;
      }

      const img = new Image();
      img.onerror = (err) => reject(err);
      img.onload = () => {
        const originalSizeKb = Math.round(file.size / 1024);

        let compressedBase64 = renderScaledBase64(img, maxWidth, maxHeight, format, quality);
        if (!compressedBase64) {
          resolve({
            base64: src,
            originalSizeKb,
            compressedSizeKb: originalSizeKb,
          });
          return;
        }

        let compressedSizeKb = estimateBase64Kb(compressedBase64);

        // Adaptive re-compression so uploaded Base64 photos stay compact for Neon DB & serverless payloads
        if (compressedSizeKb > maxTargetKb) {
          const pass2 = renderScaledBase64(
            img,
            Math.min(maxWidth, 1024),
            Math.min(maxHeight, 768),
            'image/jpeg',
            Math.min(quality, 0.65)
          );
          if (pass2) {
            compressedBase64 = pass2;
            compressedSizeKb = estimateBase64Kb(pass2);
          }
        }

        if (compressedSizeKb > maxTargetKb) {
          const pass3 = renderScaledBase64(
            img,
            Math.min(maxWidth, 800),
            Math.min(maxHeight, 600),
            'image/jpeg',
            0.55
          );
          if (pass3) {
            compressedBase64 = pass3;
            compressedSizeKb = estimateBase64Kb(pass3);
          }
        }

        resolve({
          base64: compressedBase64,
          originalSizeKb,
          compressedSizeKb,
        });
      };

      img.src = src;
    };

    reader.readAsDataURL(file);
  });
};
