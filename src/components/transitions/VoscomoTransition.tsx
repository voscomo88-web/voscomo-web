import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { TransitionDirection } from '../../lib/navigation';
import type { PageColorTheme } from '../../lib/pageThemes';

interface VoscomoTransitionProps {
  transitionKey: number;
  direction: TransitionDirection;
  theme: PageColorTheme;
  children: React.ReactNode;
}

/**
 * Signature VOSCOMO Corner-Wave Dynamic Transition:
 * Sweeps every incoming page smoothly out from the active lower corner paired with
 * a synchronized, GPU-composited multi-layer color wave tailored to the destination
 * page's own dynamic palette.
 */
export const VoscomoTransition: React.FC<VoscomoTransitionProps> = ({
  transitionKey,
  direction,
  theme,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cornerWaveRef = useRef<HTMLDivElement | null>(null);
  const edgeRingRef = useRef<HTMLDivElement | null>(null);
  const primaryRibbonRef = useRef<HTMLDivElement | null>(null);
  const echoWaveRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (transitionKey === 0 || direction === 'none') return;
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
    const enterX = isForward ? '5.5vw' : '-5.5vw';
    const enterY = '4vh';
    const enterRotate = isForward ? 0.65 : -0.65;

    const ctx = gsap.context(() => {
      // 1. Incoming page kinetic corner surge & crisp settle
      gsap.set(container, {
        transformOrigin: origin,
        willChange: 'transform, opacity',
      });
      gsap.fromTo(
        container,
        {
          opacity: 0.14,
          x: enterX,
          y: enterY,
          scale: 0.965,
          rotation: enterRotate,
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          duration: 0.68,
          ease: 'expo.out',
          clearProps: 'transform,opacity,transformOrigin,willChange',
        },
      );

      // 2. Primary expanding corner color wave burst
      if (cornerWave) {
        gsap.set(cornerWave, {
          transformOrigin: origin,
          willChange: 'transform, opacity',
          left: isForward ? 'auto' : '-26vmax',
          right: isForward ? '-26vmax' : 'auto',
          bottom: '-26vmax',
        });
        gsap.fromTo(
          cornerWave,
          { scale: 0.1, opacity: 0.98 },
          {
            scale: 3.35,
            opacity: 0,
            duration: 0.88,
            ease: 'power2.out',
            clearProps: 'willChange',
          },
        );
      }

      // 3. Razor-crisp luminous shockwave ring expanding from the corner
      if (edgeRing) {
        gsap.set(edgeRing, {
          transformOrigin: '50% 50%',
          willChange: 'transform, opacity',
          left: isForward ? 'auto' : '-18vmax',
          right: isForward ? '-18vmax' : 'auto',
          bottom: '-18vmax',
        });
        gsap.fromTo(
          edgeRing,
          { scale: 0.25, opacity: 0.95 },
          {
            scale: 4.1,
            opacity: 0,
            duration: 0.84,
            ease: 'power3.out',
            clearProps: 'willChange',
          },
        );
      }

      // 4. Diagonal prismatic light ribbon sweeping corner-to-corner
      if (primaryRibbon) {
        gsap.set(primaryRibbon, {
          willChange: 'transform, opacity',
          rotation: isForward ? -32 : 32,
        });
        gsap.fromTo(
          primaryRibbon,
          {
            xPercent: isForward ? 120 : -120,
            yPercent: 48,
            opacity: 0.95,
          },
          {
            xPercent: isForward ? -135 : 135,
            yPercent: -52,
            opacity: 0,
            duration: 0.78,
            ease: 'power2.inOut',
            clearProps: 'willChange',
          },
        );
      }

      // 5. Secondary harmonic trailing wave pulse
      if (echoWave) {
        gsap.set(echoWave, {
          transformOrigin: origin,
          willChange: 'transform, opacity',
          left: isForward ? 'auto' : '-20vmax',
          right: isForward ? '-20vmax' : 'auto',
          bottom: '-20vmax',
        });
        gsap.fromTo(
          echoWave,
          { scale: 0.08, opacity: 0.88 },
          {
            scale: 2.75,
            opacity: 0,
            duration: 0.82,
            delay: 0.09,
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
      {/* GPU-composited dynamic corner-origin wave lighting stage */}
      <div
        aria-hidden="true"
        data-testid="voscomo-wave-transition"
        data-wave-theme={theme.id}
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {/* Primary expanding corner spectrum wave (destination page palette) */}
        <div
          ref={cornerWaveRef}
          className="absolute w-[64vmax] h-[64vmax] rounded-full opacity-0"
          style={{
            mixBlendMode: 'screen',
            background: `radial-gradient(circle at center, rgba(255,255,255,0.48) 0%, ${theme.accent}CC 20%, ${theme.accent2}88 40%, ${theme.accent3}66 60%, transparent 86%)`,
          }}
        />

        {/* Crisp luminous leading shockwave ring */}
        <div
          ref={edgeRingRef}
          className="absolute w-[36vmax] h-[36vmax] rounded-full opacity-0 border-2"
          style={{
            borderColor: theme.accent,
            boxShadow: `0 0 36px ${theme.glow1}, inset 0 0 24px ${theme.glow2}`,
            mixBlendMode: 'screen',
          }}
        />

        {/* Secondary harmonic trailing color pulse */}
        <div
          ref={echoWaveRef}
          className="absolute w-[50vmax] h-[50vmax] rounded-full opacity-0"
          style={{
            mixBlendMode: 'screen',
            background: `radial-gradient(circle at center, ${theme.accent2}80 0%, ${theme.accent3}66 42%, transparent 82%)`,
          }}
        />

        {/* Diagonal prismatic light crest racing corner-to-corner */}
        <div
          ref={primaryRibbonRef}
          className="absolute -inset-y-1/2 left-0 w-full opacity-0"
          style={{
            mixBlendMode: 'screen',
            background: `linear-gradient(90deg, transparent 0%, ${theme.accent3}55 24%, ${theme.accent2}77 40%, ${theme.accent}99 50%, rgba(255,255,255,0.52) 55%, ${theme.accent2}66 62%, transparent 84%)`,
          }}
        />
      </div>

      <div ref={containerRef}>{children}</div>
    </div>
  );
};
