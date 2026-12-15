import React, { useState } from 'react';
import logoBadgeImg from '../assets/images/luckprops_logo_badge_1790529497712.jpg';

const FALLBACK_LOGO_SRC = '/assets/luckprops_logo.jpg';

interface LuckpropsLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  inverted?: boolean;
}

export const LuckpropsLogo: React.FC<LuckpropsLogoProps> = ({
  className = '',
  size = 'md',
  showTagline = true,
  inverted = false
}) => {
  const [currentSrc, setCurrentSrc] = useState<string>(logoBadgeImg || FALLBACK_LOGO_SRC);
  const [hasError, setHasError] = useState(false);

  const imageSizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-14 h-14 rounded-2xl',
    xl: 'w-20 h-20 rounded-2xl'
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl'
  };

  const taglineSizes = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
    xl: 'text-sm'
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Official Company Logo Badge */}
      <div
        className={`relative ${imageSizes[size]} shrink-0 overflow-hidden shadow-xs border transition-transform duration-200 group-hover:scale-105 flex items-center justify-center ${
          inverted
            ? 'border-amber-400/20 bg-[#0F3D2E] shadow-emerald-950/40'
            : 'border-emerald-900/10 dark:border-emerald-500/30 bg-[#0F3D2E] shadow-sm'
        }`}
      >
        {!hasError ? (
          <img
            src={currentSrc}
            alt="Luckprops Official Logo"
            className="w-full h-full object-cover transition-opacity duration-300"
            loading="eager"
            referrerPolicy="no-referrer"
            onError={() => {
              if (currentSrc !== FALLBACK_LOGO_SRC) {
                setCurrentSrc(FALLBACK_LOGO_SRC);
              } else {
                setHasError(true);
              }
            }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center w-full h-full bg-[#0F3D2E] text-white">
            <span className="font-serif font-black tracking-tight text-xs text-amber-300">LP</span>
          </div>
        )}
      </div>

      {/* Brand Name & Tagline */}
      <div className="flex flex-col justify-center text-left">
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`font-black tracking-tight font-serif ${textSizes[size]} ${
              inverted ? 'text-white' : 'text-[#18181B] dark:text-zinc-50'
            }`}
          >
            Luckprops
          </span>
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
        </div>

        {showTagline && (
          <span
            className={`tracking-wider font-semibold capitalize mt-0.5 hidden sm:block ${taglineSizes[size]} ${
              inverted ? 'text-amber-300/90' : 'text-[#0F3D2E] dark:text-emerald-300'
            }`}
          >
            Apne Ghar Jesa Kuch Nahi
          </span>
        )}
      </div>
    </div>
  );
};

