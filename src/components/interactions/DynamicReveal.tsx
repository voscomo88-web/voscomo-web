import React, { useEffect, useRef, useState } from 'react';

export type DynamicRevealVariant = 'rise' | 'fade' | 'scale' | 'curtain';

interface DynamicRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: DynamicRevealVariant;
}

const VARIANT_CLASS: Record<DynamicRevealVariant, string> = {
  rise: 'voscomo-reveal',
  fade: 'voscomo-reveal-fade',
  scale: 'voscomo-reveal-scale',
  curtain: 'voscomo-reveal-curtain',
};

/**
 * Lightweight 60fps IntersectionObserver entrance reveal supporting intentional
 * cinema variants (rise, fade, scale, curtain). Zero scroll event listeners.
 */
export const DynamicReveal: React.FC<DynamicRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  variant = 'rise',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setVisible(true);
      return;
    }

    const isInOrAboveViewport = () => {
      const rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight - 16 && rect.bottom > 0;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: '0px 0px -16px 0px' },
    );

    observer.observe(el);

    const rafId = window.requestAnimationFrame(() => {
      if (isInOrAboveViewport()) {
        setVisible(true);
        observer.unobserve(el);
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`${VARIANT_CLASS[variant]} ${visible ? 'is-visible' : ''} ${className}`}
      style={
        delayMs > 0
          ? { transitionDelay: `${delayMs}ms`, animationDelay: `${delayMs}ms` }
          : undefined
      }
    >
      {children}
    </div>
  );
};
