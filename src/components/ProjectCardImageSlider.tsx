import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Layers } from 'lucide-react';

interface ProjectCardImageSliderProps {
  images: string[];
  title: string;
  category: string;
  status: string;
  aspectRatioClass?: string;
  onOpenLightbox?: (e: React.MouseEvent, index: number) => void;
}

export const ProjectCardImageSlider: React.FC<ProjectCardImageSliderProps> = ({
  images,
  title,
  category,
  status,
  aspectRatioClass = 'aspect-[4/3]',
  onOpenLightbox,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Clean list of unique valid images
  const validImages = images && images.length > 0 ? Array.from(new Set(images.filter(Boolean))) : [];
  const displayImages = validImages.length > 0 ? validImages : ['/src/assets/images/hero_luxury_modern_mansion_1791637147192.jpg'];
  const hasMultiple = displayImages.length > 1;
  const safeIndex = Math.min(currentIndex, Math.max(0, displayImages.length - 1));

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((safeIndex - 1 + displayImages.length) % displayImages.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((safeIndex + 1) % displayImages.length);
  };

  const handleDotClick = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    setCurrentIndex(idx);
  };

  const handleZoom = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onOpenLightbox) {
      onOpenLightbox(e, safeIndex);
    }
  };

  return (
    <div className={`relative ${aspectRatioClass} w-full overflow-hidden bg-neutral-900 group select-none`}>
      {/* Active Image */}
      <img
        src={displayImages[safeIndex] || displayImages[0]}
        alt={`${title} - Foto ${safeIndex + 1}`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Subtle overlay for legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30 pointer-events-none" />

      {/* Top Badges */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
        <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 bg-black/85 border border-[#D4AF37]/50 text-[#F5D76E] rounded shadow">
          {category}
        </span>
      </div>

      <div className="absolute top-3 right-3 z-10">
        <span className="text-[10px] font-medium text-neutral-200 px-2 py-0.5 bg-black/80 rounded border border-neutral-700 shadow">
          {status}
        </span>
      </div>

      {/* Slide Navigation Arrows (Prev / Next) */}
      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-1.5 sm:p-2 rounded-full bg-black/75 border border-[#D4AF37]/40 text-[#F5D76E] hover:bg-[#D4AF37] hover:text-black transition-all shadow-lg opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 hover:scale-110"
            title="Slide foto sebelumnya (proyek ini)"
            aria-label="Foto sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-1.5 sm:p-2 rounded-full bg-black/75 border border-[#D4AF37]/40 text-[#F5D76E] hover:bg-[#D4AF37] hover:text-black transition-all shadow-lg opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 hover:scale-110"
            title="Slide foto berikutnya (proyek ini)"
            aria-label="Foto berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Bottom Controls Row: Counter & Dots + Zoom */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between">
        {/* Photo Counter Pill */}
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-black/80 border border-neutral-800 text-[10px] font-mono font-medium text-neutral-300 shadow">
            {safeIndex + 1} / {displayImages.length}
          </span>

          {/* Dots Indicator */}
          {hasMultiple && (
            <div className="flex items-center gap-1 bg-black/70 px-2 py-1 rounded-full border border-neutral-800">
              {displayImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => handleDotClick(e, idx)}
                  aria-label={`Lihat foto ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === safeIndex
                      ? 'w-4 bg-gradient-to-r from-[#F5D76E] to-[#D4AF37]'
                      : 'w-1.5 bg-neutral-600 hover:bg-neutral-400'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Zoom Lightbox Trigger */}
        {onOpenLightbox && (
          <button
            type="button"
            onClick={handleZoom}
            className="p-1.5 sm:p-2 rounded-full bg-black/80 border border-[#D4AF37]/40 text-[#F5D76E] hover:bg-[#D4AF37] hover:text-black transition-all shadow-md"
            title="Perbesar Layar Penuh (Semua Foto Proyek Ini)"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
