import React, { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import type { TransitionDirection } from '../../lib/navigation';
import type { PageColorTheme } from '../../lib/pageThemes';

interface VoscomoTransitionProps {
  transitionKey: number;
  direction: TransitionDirection;
  transitionPhase?: 'idle' | 'exit' | 'enter';
  theme: PageColorTheme;
  children: React.ReactNode;
}

/**
 * Dynamic Corner-Origin Page Transition with Colour Wave Lighting:
 * Phase 1 (exit): Outgoing page glides gracefully aside with slight scale shift.
 * Phase 2 (enter): Incoming page arrives from the opposite corner accompanied by
 * a layered screen-blend colour wave (corner bloom, edge ring, primary ribbon,
 * and echo wave) tinted to the active page's palette.
 */
export const VoscomoTransition: React.FC<VoscomoTransitionProps> = ({
  transitionKey,
  direction,
  transitionPhase = 'idle',
  theme,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cornerWaveRef = useRef<HTMLDivElement | null>(null);
  const edgeRingRef = useRef<HTMLDivElement | null>(null);
  const primaryRibbonRef = useRef<HTMLDivElement | null>(null);
  const echoWaveRef = useRef<HTMLDivElement | null>(null);

  // Phase 1: Outgoing page glide-out
  useEffect(() => {
    if (transitionPhase !== 'exit' || direction === 'none') return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const container = containerRef.current;
    if (!container) return;

    const isForward = direction === 'forward';
    const ctx = gsap.context(() => {
      gsap.set(container, {
        transformOrigin: isForward ? '0% 35%' : '100% 35%',
        willChange: 'transform, opacity',
      });
      gsap.to(container, {
        opacity: 0.08,
        x: isForward ? '-7vw' : '7vw',
        y: '-2vh',
        scale: 0.975,
        duration: 0.21,
        ease: 'power2.in',
      });
    });

    return () => ctx.revert();
  }, [transitionPhase, direction]);

  // Phase 2: Incoming page weighted arrival + corner colour wave lighting sweep
  // useLayoutEffect runs synchronously before browser paint so colour waves never appear delayed
  useLayoutEffect(() => {
    if (transitionKey === 0 || direction === 'none' || transitionPhase === 'exit') return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const container = containerRef.current;
    const cornerWave = cornerWaveRef.current;
    const edgeRing = edgeRingRef.current;
    const primaryRibbon = primaryRibbonRef.current;
    const echoWave = echoWaveRef.current;
    if (!container) return;

    const isForward = direction === 'forward';
    const origin = isForward ? '100% 100%' : '0% 100%';
    const enterX = isForward ? '6vw' : '-6vw';
    const enterY = '2.5vh';
    const startClip = isForward ? 'inset(3% 0% 0% 3%)' : 'inset(3% 3% 0% 0%)';

    const ctx = gsap.context(() => {
      gsap.set(container, {
        transformOrigin: origin,
        willChange: 'transform, opacity, clip-path',
      });
      gsap.fromTo(
        container,
        {
          opacity: 0.45,
          x: enterX,
          y: enterY,
          scale: 0.975,
          clipPath: startClip,
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.52,
          ease: 'expo.out',
          clearProps: 'transform,opacity,clipPath,transformOrigin,willChange',
        },
      );

      if (cornerWave) {
        gsap.fromTo(
          cornerWave,
          {
            opacity: 0.95,
            scale: 0.45,
            x: isForward ? '28%' : '-28%',
            y: '28%',
          },
          {
            opacity: 0,
            scale: 2.25,
            x: isForward ? '-16%' : '16%',
            y: '-20%',
            duration: 0.58,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      if (edgeRing) {
        gsap.fromTo(
          edgeRing,
          { opacity: 0.9, scale: 0.35 },
          {
            opacity: 0,
            scale: 2.15,
            duration: 0.52,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      if (primaryRibbon) {
        gsap.fromTo(
          primaryRibbon,
          {
            opacity: 0.9,
            x: isForward ? '85%' : '-85%',
            skewX: isForward ? -14 : 14,
          },
          {
            opacity: 0,
            x: isForward ? '-115%' : '115%',
            skewX: isForward ? -8 : 8,
            duration: 0.5,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      if (echoWave) {
        gsap.fromTo(
          echoWave,
          {
            opacity: 0.72,
            x: isForward ? '95%' : '-95%',
            skewX: isForward ? -16 : 16,
          },
          {
            opacity: 0,
            x: isForward ? '-125%' : '125%',
            skewX: isForward ? -10 : 10,
            duration: 0.58,
            delay: 0.03,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }
    });

    return () => ctx.revert();
  }, [transitionKey, direction, transitionPhase]);

  const cornerPosClass =
    direction === 'backward' ? 'bottom-0 left-0 origin-bottom-left' : 'bottom-0 right-0 origin-bottom-right';

  return (
    <div
      className="relative overflow-x-clip"
      data-testid="voscomo-wave-transition"
      data-page-theme={theme.id}
      data-transition-phase={transitionPhase}
    >
      <div ref={containerRef}>{children}</div>

      {/* Dynamic Corner Colour Wave Lighting Overlay */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
      >
        <div
          ref={cornerWaveRef}
          className={`absolute ${cornerPosClass} w-[70vw] h-[70vw] max-w-[960px] max-h-[960px] rounded-full opacity-0`}
          style={{
            mixBlendMode: 'screen',
            background: `radial-gradient(circle, ${theme.accent}CC 0%, ${theme.secondary}88 38%, ${theme.tertiary}33 64%, transparent 78%)`,
            filter: 'blur(20px)',
            willChange: 'transform, opacity',
            transform: 'translate3d(0, 0, 0)',
          }}
        />
        <div
          ref={edgeRingRef}
          className={`absolute ${cornerPosClass} w-[65vw] h-[65vw] max-w-[840px] max-h-[840px] rounded-full opacity-0`}
          style={{
            mixBlendMode: 'screen',
            border: `2px solid ${theme.tertiary}`,
            boxShadow: `0 0 48px ${theme.accent}`,
            willChange: 'transform, opacity',
            transform: 'translate3d(0, 0, 0)',
          }}
        />
        <div
          ref={primaryRibbonRef}
          className="absolute inset-y-0 -inset-x-[20%] opacity-0"
          style={{
            mixBlendMode: 'screen',
            background: `linear-gradient(105deg, transparent 30%, ${theme.accent}66 46%, ${theme.secondary}88 54%, transparent 70%)`,
            filter: 'blur(16px)',
            willChange: 'transform, opacity',
            transform: 'translate3d(0, 0, 0)',
          }}
        />
        <div
          ref={echoWaveRef}
          className="absolute inset-y-0 -inset-x-[20%] opacity-0"
          style={{
            mixBlendMode: 'screen',
            background: `linear-gradient(105deg, transparent 34%, ${theme.tertiary}55 50%, ${theme.accent}33 62%, transparent 76%)`,
            filter: 'blur(18px)',
            willChange: 'transform, opacity',
            transform: 'translate3d(0, 0, 0)',
          }}
        />
      </div>
    </div>
  );
};
