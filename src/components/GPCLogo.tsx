import React from 'react';

const GPC_LOGO_URL =
  'https://res.cloudinary.com/iadb1jj8/image/upload/v1798186348/logo_gpc.webp';

// Exact 6 outer vertices of the gold hexagon frame inside the 1137x896 image
const HEXAGON_CLIP_PATH =
  'polygon(51.35% 0.68%, 85.71% 22.50%, 85.71% 77.37%, 51.35% 99.17%, 17.02% 77.34%, 17.02% 22.50%)';

interface GPCLogoProps {
  variant?: 'badge' | 'horizontal' | 'symbol' | 'badge-minimal';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showTagline?: boolean;
}

const ClippedLogoMark: React.FC<{ heightClass: string; widthClass: string; className?: string }> = ({
  heightClass,
  widthClass,
  className = '',
}) => (
  <div className={`relative shrink-0 overflow-hidden select-none ${heightClass} ${widthClass} ${className}`}>
    <img
      src={GPC_LOGO_URL}
      alt="Logo PT Golden Phi Construction"
      draggable={false}
      className="absolute max-w-none object-contain pointer-events-none"
      style={{
        width: '145.58%',
        height: '101.53%',
        left: '-24.78%',
        top: '-0.69%',
        clipPath: HEXAGON_CLIP_PATH,
        WebkitClipPath: HEXAGON_CLIP_PATH,
      }}
    />
  </div>
);

export const GPCLogo: React.FC<GPCLogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  className = '',
  showTagline = false,
}) => {
  if (variant === 'symbol') {
    const sizeClasses =
      size === 'sm'
        ? { h: 'h-8', w: 'w-[28px]' }
        : size === 'md'
        ? { h: 'h-12', w: 'w-[42px]' }
        : size === 'lg'
        ? { h: 'h-16', w: 'w-[57px]' }
        : { h: 'h-20', w: 'w-[71px]' };
    return (
      <ClippedLogoMark
        heightClass={sizeClasses.h}
        widthClass={sizeClasses.w}
        className={className}
      />
    );
  }

  if (variant === 'badge' || variant === 'badge-minimal') {
    const sizeClasses =
      size === 'sm'
        ? { h: 'h-[104px]', w: 'w-[92px]' }
        : size === 'md'
        ? { h: 'h-[160px]', w: 'w-[142px]' }
        : size === 'lg'
        ? { h: 'h-[206px]', w: 'w-[182px]' }
        : { h: 'h-[260px]', w: 'w-[230px]' };

    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <ClippedLogoMark heightClass={sizeClasses.h} widthClass={sizeClasses.w} />

        {variant === 'badge' && showTagline && (
          <div className="mt-3 flex flex-col items-center">
            <span className="font-mono text-xs tracking-widest text-[#D4AF37] font-semibold">
              2026
            </span>
            <span className="text-xs tracking-widest text-[#B8B8B8] uppercase mt-1">
              Golden Phi Construction
            </span>
            <span className="text-[10px] tracking-wider text-neutral-400 mt-0.5">
              Interior Specialist · Building · Electrical · Mechanical
            </span>
          </div>
        )}
      </div>
    );
  }

  // Default: Horizontal Logo Lockup
  const sizeClasses =
    size === 'sm'
      ? { h: 'h-10', w: 'w-[35px]' }
      : size === 'md'
      ? { h: 'h-12', w: 'w-[42px]' }
      : size === 'lg'
      ? { h: 'h-14', w: 'w-[50px]' }
      : { h: 'h-16', w: 'w-[57px]' };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <ClippedLogoMark heightClass={sizeClasses.h} widthClass={sizeClasses.w} />

      {/* Brand Typography */}
      <div className="flex flex-col">
        <div className="flex items-baseline gap-1.5 leading-none">
          <span className="font-serif-luxury text-xl sm:text-2xl font-black tracking-wider text-gold-gradient">
            GPC
          </span>
          <span className="text-xs sm:text-sm font-semibold tracking-wide text-neutral-200 uppercase">
            Golden Phi
          </span>
        </div>
        <span className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-[#D4AF37]/90 font-medium mt-0.5">
          Construction
        </span>
      </div>
    </div>
  );
};
