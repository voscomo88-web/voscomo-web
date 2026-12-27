import React, { useState } from 'react';
import { VOSCOMO_ASSETS } from '../../lib/media';

interface VoscomoLogoProps {
  variant?: 'emblem' | 'wordmark' | 'lockup';
  className?: string;
  accentColor?: string;
  invert?: boolean;
}

/**
 * Official VOSCOMO Brand Identity
 * Renders the supplied official VOSCOMO logo artwork with locked 3:2 aspect ratio
 * and automatic obsidian inversion for light #EAEAEA architectural headers.
 */
export const VoscomoLogo: React.FC<VoscomoLogoProps> = ({
  variant = 'lockup',
  className = '',
  invert = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === 'wordmark') {
    return (
      <span
        className={`inline-flex items-center font-display font-bold tracking-[0.26em] uppercase select-none whitespace-nowrap ${
          invert ? 'text-[#0B0B0B]' : 'text-white'
        } ${className}`}
      >
        VOSCOMO
      </span>
    );
  }

  if (imgFailed) {
    return (
      <span
        className={`inline-flex items-center font-display font-bold text-sm sm:text-base tracking-[0.26em] uppercase select-none whitespace-nowrap ${
          invert ? 'text-[#0B0B0B]' : 'text-white'
        } ${className}`}
      >
        VOSCOMO
      </span>
    );
  }

  const sizeClasses =
    className.includes('w-') || className.includes('h-')
      ? 'aspect-[3/2]'
      : variant === 'emblem'
        ? 'w-56 sm:w-72 md:w-88 aspect-[3/2]'
        : 'h-11 sm:h-12 aspect-[3/2]';

  return (
    <span
      className={`voscomo-logo-wrap inline-flex items-center justify-center select-none shrink-0 ${sizeClasses} ${className}`}
    >
      <img
        src={VOSCOMO_ASSETS.officialLogo}
        alt="VOSCOMO Official Logo"
        width={612}
        height={408}
        decoding="async"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-contain pointer-events-none transition-[filter] duration-300 ${
          invert ? 'brightness-0' : 'brightness-100'
        }`}
      />
    </span>
  );
};
