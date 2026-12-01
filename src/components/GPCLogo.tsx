import React from 'react';

interface GPCLogoProps {
  variant?: 'badge' | 'horizontal' | 'symbol' | 'badge-minimal';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showTagline?: boolean;
}

export const GPCLogo: React.FC<GPCLogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  className = '',
  showTagline = false,
}) => {
  // SVG Gradients
  const Gradients = () => (
    <defs>
      <linearGradient id="goldMetallic" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F5D76E" />
        <stop offset="45%" stopColor="#D4AF37" />
        <stop offset="85%" stopColor="#AA821A" />
        <stop offset="100%" stopColor="#7E5C0D" />
      </linearGradient>
      <linearGradient id="goldBright" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FFF2A3" />
        <stop offset="50%" stopColor="#F5D76E" />
        <stop offset="100%" stopColor="#D4AF37" />
      </linearGradient>
      <linearGradient id="goldDark" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#8A6613" />
      </linearGradient>
    </defs>
  );

  // Isometric architectural planes mark (Golden Phi spatial symbol)
  const IsometricSymbol = ({ strokeWidth = 8 }: { strokeWidth?: number }) => (
    <g>
      {/* Front Isometric Plane */}
      <polygon
        points="32,72 82,32 148,58 98,98"
        fill="none"
        stroke="url(#goldMetallic)"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* Back Offset Isometric Plane (overlapping) */}
      <polygon
        points="52,50 102,12 166,38 116,76"
        fill="none"
        stroke="url(#goldBright)"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* Structural connection accent */}
      <line
        x1="98"
        y1="98"
        x2="116"
        y2="76"
        stroke="url(#goldMetallic)"
        strokeWidth={strokeWidth * 0.75}
      />
    </g>
  );

  if (variant === 'symbol') {
    const dim = size === 'sm' ? 28 : size === 'md' ? 40 : size === 'lg' ? 56 : 72;
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 190 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <Gradients />
        <IsometricSymbol strokeWidth={7} />
      </svg>
    );
  }

  if (variant === 'badge' || variant === 'badge-minimal') {
    const dim = size === 'sm' ? 90 : size === 'md' ? 140 : size === 'lg' ? 180 : 230;
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <svg
          width={dim}
          height={dim * 1.15}
          viewBox="0 0 240 270"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <Gradients />
          {/* Hexagonal Frame (sharp vertices at top and bottom) */}
          <polygon
            points="120,8 226,68 226,192 120,252 14,192 14,68"
            fill="#0A0A0A"
            stroke="url(#goldMetallic)"
            strokeWidth="10"
            strokeLinejoin="miter"
          />
          {/* Inner Hexagon Glow Line */}
          <polygon
            points="120,22 214,75 214,185 120,238 26,185 26,75"
            fill="none"
            stroke="url(#goldDark)"
            strokeWidth="1.5"
            strokeOpacity="0.4"
          />

          {/* Isometric Logo Center */}
          <g transform="translate(24, 60)">
            <IsometricSymbol strokeWidth={8} />
          </g>

          {/* GPC Monogram at bottom inside hexagon */}
          <text
            x="120"
            y="218"
            textAnchor="middle"
            fill="url(#goldBright)"
            fontFamily="'Cinzel', 'Plus Jakarta Sans', sans-serif"
            fontWeight="800"
            fontSize="26"
            letterSpacing="5"
          >
            GPC
          </text>
        </svg>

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
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Isometric Symbol */}
      <div className="shrink-0 flex items-center justify-center">
        <svg
          width={size === 'sm' ? 32 : size === 'md' ? 44 : 56}
          height={size === 'sm' ? 22 : size === 'md' ? 30 : 38}
          viewBox="0 0 190 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <Gradients />
          <IsometricSymbol strokeWidth={9} />
        </svg>
      </div>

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
