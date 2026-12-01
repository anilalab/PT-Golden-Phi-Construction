import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageLightboxProps {
  images: string[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  title?: string;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  currentIndex,
  isOpen,
  onClose,
  onIndexChange,
  title,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onIndexChange((currentIndex - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight' && images.length > 1) {
        onIndexChange((currentIndex + 1) % images.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, images.length, onClose, onIndexChange]);

  if (!isOpen || images.length === 0) return null;

  const currentSrc = images[currentIndex];

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between text-neutral-300 z-10 max-w-7xl mx-auto w-full">
        <div>
          {title && <h4 className="text-sm font-semibold text-neutral-100">{title}</h4>}
          <div className="text-xs text-[#D4AF37] font-mono">
            Foto {currentIndex + 1} dari {images.length}
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-neutral-900/80 hover:bg-[#D4AF37] hover:text-black text-neutral-200 transition-colors focus:outline-none"
          title="Tutup (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image Container */}
      <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
        {images.length > 1 && (
          <button
            onClick={() => onIndexChange((currentIndex - 1 + images.length) % images.length)}
            className="absolute left-2 sm:left-6 z-10 p-3 rounded-full bg-neutral-900/80 border border-[#D4AF37]/30 hover:bg-[#D4AF37] hover:text-black text-neutral-200 transition-all focus:outline-none"
            aria-label="Foto sebelumnya"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <img
          src={currentSrc}
          alt={title || 'Dokumentasi Proyek GPC'}
          referrerPolicy="no-referrer"
          className="max-h-[82vh] max-w-[92vw] object-contain rounded-md shadow-2xl border border-neutral-800"
        />

        {images.length > 1 && (
          <button
            onClick={() => onIndexChange((currentIndex + 1) % images.length)}
            className="absolute right-2 sm:right-6 z-10 p-3 rounded-full bg-neutral-900/80 border border-[#D4AF37]/30 hover:bg-[#D4AF37] hover:text-black text-neutral-200 transition-all focus:outline-none"
            aria-label="Foto berikutnya"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Thumbnails row */}
      {images.length > 1 && (
        <div className="flex items-center justify-center gap-2 overflow-x-auto py-2 max-w-4xl mx-auto">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => onIndexChange(idx)}
              className={`shrink-0 w-14 h-14 rounded overflow-hidden border transition-all ${
                idx === currentIndex
                  ? 'border-[#F5D76E] scale-105 shadow-md shadow-[#D4AF37]/30'
                  : 'border-neutral-800 opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={img}
                alt={`Thumbnail ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
