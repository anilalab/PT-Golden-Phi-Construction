/**
 * Utility to compress and optimize images client-side before storing or saving to localStorage.
 * Prevents LocalStorage QuotaExceededError when owners upload raw 12MP smartphone photos.
 */

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0.1 to 1.0
  format?: 'image/jpeg' | 'image/webp';
}

export const compressImageFile = (
  file: File,
  options: CompressOptions = {}
): Promise<{ base64: string; originalSizeKb: number; compressedSizeKb: number }> => {
  const {
    maxWidth = 1600,
    maxHeight = 1200,
    quality = 0.82,
    format = 'image/jpeg',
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
        let width = img.width;
        let height = img.height;

        // Calculate aspect-ratio preserved dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          // Fallback to original if canvas context unavailable
          resolve({
            base64: src,
            originalSizeKb: Math.round(file.size / 1024),
            compressedSizeKb: Math.round(file.size / 1024),
          });
          return;
        }

        // Draw image onto canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to compressed data url
        const compressedBase64 = canvas.toDataURL(format, quality);
        const compressedSizeKb = Math.round((compressedBase64.length * 3) / 4 / 1024);

        resolve({
          base64: compressedBase64,
          originalSizeKb: Math.round(file.size / 1024),
          compressedSizeKb,
        });
      };

      img.src = src;
    };

    reader.readAsDataURL(file);
  });
};
