import React, { useMemo } from 'react';
import type { PageColorTheme } from '../../lib/pageThemes';
import { detectHardwareMotionProfile } from '../../lib/motionProfile';

interface DynamicColorAtmosphereProps {
  theme: PageColorTheme;
}

/**
 * Ambient Dynamic Colour Atmosphere:
 * Renders subtle, GPU-composited drifting aurora washes matched to each page's
 * signature colour palette. Automatically disables animation on reduced-motion
 * or constrained hardware profiles.
 */
export const DynamicColorAtmosphere: React.FC<DynamicColorAtmosphereProps> = ({ theme }) => {
  const enableAurora = useMemo(() => detectHardwareMotionProfile().enableAmbientAurora, []);

  // Keep the flagship homepage calm obsidian without decorative colour washes
  if (theme.id === 'flagship') {
    return (
      <div
        aria-hidden="true"
        data-testid="dynamic-color-atmosphere"
        data-atmosphere-theme={theme.id}
        className="fixed inset-0 z-0 pointer-events-none bg-[#0B0B0B]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      data-testid="dynamic-color-atmosphere"
      data-atmosphere-theme={theme.id}
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* Top-right drifting primary colour wash */}
      <div
        className={`absolute -top-[18%] -right-[12%] w-[58vw] h-[58vw] max-w-[780px] max-h-[780px] rounded-full blur-[110px] transition-colors duration-700 ${
          enableAurora ? 'voscomo-aurora-orb-a' : 'opacity-65'
        }`}
        style={{
          background: `radial-gradient(circle, ${theme.accent}36 0%, ${theme.secondary}1c 45%, transparent 72%)`,
        }}
      />

      {/* Bottom-left drifting secondary colour wash */}
      <div
        className={`absolute -bottom-[22%] -left-[12%] w-[52vw] h-[52vw] max-w-[700px] max-h-[700px] rounded-full blur-[120px] transition-colors duration-700 ${
          enableAurora ? 'voscomo-aurora-orb-b' : 'opacity-55'
        }`}
        style={{
          background: `radial-gradient(circle, ${theme.secondary}2e 0%, ${theme.tertiary}14 48%, transparent 74%)`,
        }}
      />

      {/* Subtle corner horizon tint */}
      <div
        className="absolute inset-0 opacity-50 transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle at 82% 10%, ${theme.glow} 0%, transparent 42%)`,
        }}
      />
    </div>
  );
};
