import React from 'react';
import { VOSCOMO_ASSETS } from '../lib/media';
import {
  computeAsymmetricTurnProgress,
  computeSideLockupShift,
  smoothstep01,
} from './rotationCurve';

interface SceneFallbackProps {
  elapsedSec: number;
  reducedMotion: boolean;
  reason?: 'webgl-unavailable' | 'reduced-motion';
}

/**
 * High-contrast monochrome fallback plate using the exact user-supplied classical marble bust.
 * Mirrors the asymmetric chiaroscuro reveal timing and right-side lockup against pure obsidian black.
 */
export const SceneFallback: React.FC<SceneFallbackProps> = ({
  elapsedSec,
  reducedMotion,
  reason = 'webgl-unavailable',
}) => {
  const reveal = reducedMotion ? 1 : smoothstep01(elapsedSec / 2.2);
  const rotateProgress = reducedMotion ? 1 : computeAsymmetricTurnProgress(elapsedSec);
  const sideShift = reducedMotion ? 1 : computeSideLockupShift(elapsedSec);

  const yawDeg = reducedMotion ? 0 : (1 - rotateProgress) * -18;
  const shiftX = reducedMotion ? 22 : sideShift * 22;

  return (
    <div
      className="absolute inset-0 flex items-end md:items-center justify-center bg-[#020203] overflow-hidden"
      data-testid="statue-fallback-scene"
      data-fallback-reason={reason}
    >
      {/* Subtle monochrome rim aura behind sculpture */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-500"
        style={{
          opacity: 0.25 + reveal * 0.65,
          background:
            sideShift > 0.35
              ? 'radial-gradient(ellipse at 72% 52%, rgba(220, 224, 232, 0.08) 0%, rgba(2, 2, 3, 0.96) 54%, #020203 100%)'
              : 'radial-gradient(ellipse at 50% 50%, rgba(220, 224, 232, 0.09) 0%, rgba(2, 2, 3, 0.95) 54%, #020203 100%)',
        }}
      />

      {/* Feathered marble bust plate gliding gracefully right for left-side VOSCOMO typography */}
      <div
        className="relative w-[min(92vw,520px)] md:w-[min(46vw,620px)] h-[88vh] flex items-end justify-center overflow-hidden"
        style={{
          opacity: 0.22 + reveal * 0.78,
          transform: `translateX(${shiftX}%) perspective(1400px) rotateY(${yawDeg}deg) scale(${
            0.96 + reveal * 0.05
          })`,
          maskImage:
            'linear-gradient(to top, transparent 0%, black 14%, black 92%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to top, transparent 0%, black 14%, black 92%, transparent 100%)',
          transition: reducedMotion ? 'none' : 'transform 180ms linear, opacity 400ms ease-out',
        }}
      >
        <img
          src={VOSCOMO_ASSETS.statueReference}
          alt="Classical Greek marble bust anatomy reference"
          referrerPolicy="no-referrer"
          decoding="async"
          className="w-full h-full object-cover object-bottom select-none pointer-events-none"
          style={{
            filter: 'grayscale(0.92) contrast(1.08) brightness(0.98)',
          }}
        />
      </div>
    </div>
  );
};
