import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { TransitionDirection } from '../../lib/navigation';

interface VoscomoTransitionProps {
  transitionKey: number;
  direction: TransitionDirection;
  children: React.ReactNode;
}

/**
 * Signature VOSCOMO Transition:
 * Combines GSAP horizontal page slide (entering from right on forward division navigation,
 * reversing from left when returning to Studio) with a geometric diagonal light sweep
 * inspired by the VOSCOMO emblem cut.
 */
export const VoscomoTransition: React.FC<VoscomoTransitionProps> = ({
  transitionKey,
  direction,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sweepRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (transitionKey === 0 || direction === 'none') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const container = containerRef.current;
    const sweep = sweepRef.current;
    if (!container) return;

    const enterX = direction === 'forward' ? '6vw' : '-6vw';

    const ctx = gsap.context(() => {
      gsap.set(container, { willChange: 'transform, opacity' });
      gsap.fromTo(
        container,
        { opacity: 0.25, x: enterX },
        {
          opacity: 1,
          x: 0,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform,opacity,willChange',
        },
      );

      if (sweep) {
        gsap.fromTo(
          sweep,
          { xPercent: direction === 'forward' ? -120 : 120, opacity: 0.85 },
          {
            xPercent: direction === 'forward' ? 120 : -120,
            opacity: 0,
            duration: 0.56,
            ease: 'power2.inOut',
          },
        );
      }
    });

    return () => ctx.revert();
  }, [transitionKey, direction]);

  return (
    <div className="relative overflow-x-clip">
      {/* Diagonal geometric sweep derived from the VOSCOMO mark */}
      <div
        ref={sweepRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 w-48 z-40 opacity-0"
        style={{
          background:
            'linear-gradient(112deg, transparent 20%, rgba(255, 77, 0, 0.14) 48%, rgba(255, 255, 255, 0.08) 52%, transparent 80%)',
        }}
      />
      <div ref={containerRef}>
        {children}
      </div>
    </div>
  );
};
