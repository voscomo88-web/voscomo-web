import React, { useEffect, useRef, useState } from 'react';
import { computeMagneticOffset, detectHardwareMotionProfile } from '../../lib/motionProfile';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
  maxOffsetPx?: number;
}

/**
 * Zero-rerender, rAF-driven magnetic button.
 * Mutates GPU transform directly via ref instead of triggering React state updates on mousemove.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.16,
  maxOffsetPx = 9,
  onMouseMove,
  onMouseLeave,
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    onMouseMove?.(e);
    const el = btnRef.current;
    if (!el || !detectHardwareMotionProfile().enableCursorSpotlight) return;

    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const { x, y } = computeMagneticOffset(
        clientX,
        clientY,
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        strength,
        maxOffsetPx,
      );
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    });
  };

  const handleLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    onMouseLeave?.(e);
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const el = btnRef.current;
    if (el) el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <button
      ref={btnRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`active:scale-[0.98] ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

interface PerspectiveCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Zero-rerender 3D perspective card with a cursor-reactive studio softbox sheen overlay.
 */
export const PerspectiveCard: React.FC<PerspectiveCardProps> = ({
  children,
  className = '',
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || !detectHardwareMotionProfile().enableCursorSpotlight) return;

    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      const rx = -(py - 0.5) * 4.2;
      const ry = (px - 0.5) * 5.2;
      el.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      const sheen = sheenRef.current;
      if (sheen) {
        sheen.style.opacity = '1';
        sheen.style.background = `radial-gradient(380px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.16), transparent 60%)`;
      }
    });
  };

  const handleLeave = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`relative ${className}`}
    >
      {children}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300"
      />
    </div>
  );
};

interface EditorialImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  priority?: boolean;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  title,
  className = '',
  priority = false,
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
        className={`w-full h-full bg-[#141414] flex flex-col items-center justify-center p-6 text-center border border-white/10 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-xs tracking-[0.22em] uppercase text-[#FF4D00] mb-2">
          VOSCOMO
        </span>
        <span className="text-xs sm:text-sm text-[#EAEAEA]/75 max-w-xs">{title || alt}</span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`bg-[#141414] transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        loaded ? 'opacity-100' : 'opacity-0 scale-[1.03]'
      } ${className}`}
    />
  );
};
