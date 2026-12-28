import React, { useEffect, useRef, useState } from 'react';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
  maxOffsetPx?: number;
}

/**
 * Stationary, crisp editorial CTA button — keeps motion reserved for page transitions
 * rather than shifting or wobbling individual buttons.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength: _strength,
  maxOffsetPx: _maxOffsetPx,
  ...rest
}) => {
  return (
    <button className={className} {...rest}>
      {children}
    </button>
  );
};

interface PerspectiveCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Calm architectural media frame container (stationary on hover so page movement stays primary).
 */
export const PerspectiveCard: React.FC<PerspectiveCardProps> = ({
  children,
  className = '',
}) => {
  return <div className={`relative ${className}`}>{children}</div>;
};

interface EditorialImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  title,
  className = '',
  priority = false,
  width,
  height,
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(priority);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-[#121212] flex flex-col items-center justify-center p-6 text-center border border-white/10 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-xs tracking-[0.22em] uppercase text-[#FF4D00] mb-2">
          VOSCOMO
        </span>
        <span className="text-xs sm:text-sm text-[#D9D9D9]/80 max-w-xs">{title || alt}</span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`bg-[#121212] transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
};
