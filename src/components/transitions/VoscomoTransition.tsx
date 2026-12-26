import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { TransitionDirection } from '../../lib/navigation';

interface VoscomoTransitionProps {
  transitionKey: number;
  direction: TransitionDirection;
  children: React.ReactNode;
}

/**
 * Signature VOSCOMO Corner-Wave Transition:
 * Sweeps each incoming page dynamically out from the lower corner (bottom-right when
 * moving forward, bottom-left when returning) paired with a synchronized, GPU-composited
 * colorful wave lighting crest that washes diagonally across the viewport.
 */
export const VoscomoTransition: React.FC<VoscomoTransitionProps> = ({
  transitionKey,
  direction,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cornerWaveRef = useRef<HTMLDivElement | null>(null);
  const primaryRibbonRef = useRef<HTMLDivElement | null>(null);
  const echoWaveRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (transitionKey === 0 || direction === 'none') return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const container = containerRef.current;
    const cornerWave = cornerWaveRef.current;
    const primaryRibbon = primaryRibbonRef.current;
    const echoWave = echoWaveRef.current;
    if (!container) return;

    const isForward = direction === 'forward';
    const origin = isForward ? '100% 100%' : '0% 100%';
    const enterX = isForward ? '6.5vw' : '-6.5vw';
    const enterY = '4.5vh';
    const enterRotate = isForward ? 0.8 : -0.8;

    const ctx = gsap.context(() => {
      // 1. Incoming page dynamic corner surge
      gsap.set(container, {
        transformOrigin: origin,
        willChange: 'transform, opacity',
      });
      gsap.fromTo(
        container,
        {
          opacity: 0.18,
          x: enterX,
          y: enterY,
          scale: 0.96,
          rotation: enterRotate,
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          duration: 0.62,
          ease: 'expo.out',
          clearProps: 'transform,opacity,transformOrigin,willChange',
        },
      );

      // 2. Expanding radial colorful wave bursting from the active bottom corner
      if (cornerWave) {
        gsap.set(cornerWave, {
          transformOrigin: origin,
          willChange: 'transform, opacity',
          left: isForward ? 'auto' : '-25vmax',
          right: isForward ? '-25vmax' : 'auto',
          bottom: '-25vmax',
        });
        gsap.fromTo(
          cornerWave,
          { scale: 0.12, opacity: 0.95 },
          {
            scale: 3.1,
            opacity: 0,
            duration: 0.82,
            ease: 'power2.out',
            clearProps: 'willChange',
          },
        );
      }

      // 3. Leading prismatic diagonal wave crest sweeping corner-to-corner
      if (primaryRibbon) {
        gsap.set(primaryRibbon, {
          willChange: 'transform, opacity',
          rotation: isForward ? -34 : 34,
        });
        gsap.fromTo(
          primaryRibbon,
          {
            xPercent: isForward ? 115 : -115,
            yPercent: 45,
            opacity: 0.95,
          },
          {
            xPercent: isForward ? -135 : 135,
            yPercent: -55,
            opacity: 0,
            duration: 0.74,
            ease: 'power2.inOut',
            clearProps: 'willChange',
          },
        );
      }

      // 4. Secondary harmonic trailing wave for layered color depth
      if (echoWave) {
        gsap.set(echoWave, {
          transformOrigin: origin,
          willChange: 'transform, opacity',
          left: isForward ? 'auto' : '-18vmax',
          right: isForward ? '-18vmax' : 'auto',
          bottom: '-18vmax',
        });
        gsap.fromTo(
          echoWave,
          { scale: 0.08, opacity: 0.82 },
          {
            scale: 2.55,
            opacity: 0,
            duration: 0.78,
            delay: 0.08,
            ease: 'power3.out',
            clearProps: 'willChange',
          },
        );
      }
    });

    return () => ctx.revert();
  }, [transitionKey, direction]);

  return (
    <div className="relative overflow-x-clip">
      {/* GPU-composited corner-origin colorful wave lighting stage */}
      <div
        aria-hidden="true"
        data-testid="voscomo-wave-transition"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {/* Primary expanding corner spectrum wave */}
        <div
          ref={cornerWaveRef}
          className="absolute w-[62vmax] h-[62vmax] rounded-full opacity-0"
          style={{
            mixBlendMode: 'screen',
            background:
              'radial-gradient(circle at center, rgba(255,255,255,0.42) 0%, rgba(255,77,0,0.68) 20%, rgba(255,158,0,0.46) 36%, rgba(255,46,126,0.42) 52%, rgba(123,47,255,0.34) 66%, rgba(0,212,255,0.22) 78%, transparent 92%)',
          }}
        />

        {/* Secondary harmonic trailing color pulse */}
        <div
          ref={echoWaveRef}
          className="absolute w-[48vmax] h-[48vmax] rounded-full opacity-0"
          style={{
            mixBlendMode: 'screen',
            background:
              'radial-gradient(circle at center, rgba(255,190,60,0.38) 0%, rgba(255,46,126,0.34) 38%, rgba(0,212,255,0.3) 64%, transparent 86%)',
          }}
        />

        {/* Diagonal prismatic light crest racing across the viewport */}
        <div
          ref={primaryRibbonRef}
          className="absolute -inset-y-1/2 left-0 w-full opacity-0"
          style={{
            mixBlendMode: 'screen',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(0,212,255,0.28) 26%, rgba(123,47,255,0.42) 38%, rgba(255,46,126,0.5) 47%, rgba(255,77,0,0.62) 54%, rgba(255,255,255,0.48) 57%, rgba(255,180,40,0.42) 63%, transparent 82%)',
          }}
        />
      </div>

      <div ref={containerRef}>{children}</div>
    </div>
  );
};
