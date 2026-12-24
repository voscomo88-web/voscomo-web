import React, { useEffect, useRef, useState } from 'react';

interface LazySectionProps {
  children: React.ReactNode;
  className?: string;
  minHeight?: string;
  rootMargin?: string;
}

/**
 * Defers mounting of offscreen editorial sections until the visitor scrolls near them,
 * using IntersectionObserver + CSS content-visibility to cut initial mobile DOM/paint work.
 */
export const LazySection: React.FC<LazySectionProps> = ({
  children,
  className = '',
  minHeight = '320px',
  rootMargin = '260px 0px',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (visible) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  return (
    <div
      ref={hostRef}
      className={className}
      data-lazy-section={visible ? 'loaded' : 'deferred'}
      style={
        visible
          ? undefined
          : {
              minHeight,
              contentVisibility: 'auto',
              containIntrinsicSize: `auto ${minHeight}`,
            }
      }
    >
      {visible ? children : null}
    </div>
  );
};
