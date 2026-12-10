import React, { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';
import {
  DEFAULT_FALLBACK_IMAGE,
  optimizeCloudinaryUrl,
} from '../utils/imageUploadService';

interface SafeImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  fallbackSrc?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  fallbackSrc = DEFAULT_FALLBACK_IMAGE,
  alt = 'Dokumentasi PT Golden Phi Construction',
  className = '',
  onError,
  ...rest
}) => {
  const normalizedPrimary = optimizeCloudinaryUrl(src);
  const normalizedFallback = optimizeCloudinaryUrl(fallbackSrc) || DEFAULT_FALLBACK_IMAGE;

  const [activeSrc, setActiveSrc] = useState<string>(
    normalizedPrimary || normalizedFallback
  );
  const [usedFallback, setUsedFallback] = useState<boolean>(!normalizedPrimary);
  const [fallbackFailed, setFallbackFailed] = useState<boolean>(false);

  useEffect(() => {
    const nextPrimary = optimizeCloudinaryUrl(src);
    if (nextPrimary) {
      setActiveSrc(nextPrimary);
      setUsedFallback(false);
      setFallbackFailed(false);
    } else {
      setActiveSrc(normalizedFallback);
      setUsedFallback(true);
      setFallbackFailed(false);
    }
  }, [src, normalizedFallback]);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (!usedFallback && normalizedFallback && activeSrc !== normalizedFallback) {
      setUsedFallback(true);
      setActiveSrc(normalizedFallback);
    } else {
      setFallbackFailed(true);
    }
    if (onError) {
      onError(e);
    }
  };

  if (fallbackFailed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#141414] via-[#101010] to-[#080808] border border-neutral-800 text-neutral-500 p-3 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-6 h-6 text-[#D4AF37]/60 mb-1" />
        <span className="text-[10px] text-neutral-400 line-clamp-1">PT Golden Phi Construction</span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
      {...rest}
    />
  );
};
