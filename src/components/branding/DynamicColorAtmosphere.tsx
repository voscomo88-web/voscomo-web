import React, { useMemo } from 'react';
import type { PageColorTheme } from '../../lib/pageThemes';
import { detectHardwareMotionProfile } from '../../lib/motionProfile';

interface DynamicColorAtmosphereProps {
  theme: PageColorTheme;
  isLightSurface: boolean;
}

/**
 * Fixed, GPU-composited ambient color lighting that breathes softly behind every page,
 * automatically shifting palette to match the active route without hurting readability.
 * Adapts gracefully on constrained hardware and reduced-motion preferences.
 */
export const DynamicColorAtmosphere: React.FC<DynamicColorAtmosphereProps> = ({
  theme,
  isLightSurface,
}) => {
  const animateAurora = useMemo(() => detectHardwareMotionProfile().enableAmbientAurora, []);
  const opacityClass = isLightSurface ? 'opacity-40' : 'opacity-65';

  return (
    <div
      aria-hidden="true"
      data-testid="dynamic-color-atmosphere"
      data-theme-id={theme.id}
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-700 ${opacityClass}`}
    >
      <div
        className={`absolute -top-[18vmax] -left-[12vmax] w-[54vmax] h-[54vmax] rounded-full transition-[background] duration-700 ${
          animateAurora ? 'voscomo-aurora-a' : ''
        }`}
        style={{
          background: `radial-gradient(circle at center, ${theme.glow1} 0%, ${theme.glow2} 38%, transparent 72%)`,
        }}
      />
      <div
        className={`absolute -bottom-[20vmax] -right-[12vmax] w-[58vmax] h-[58vmax] rounded-full transition-[background] duration-700 ${
          animateAurora ? 'voscomo-aurora-b' : ''
        }`}
        style={{
          background: `radial-gradient(circle at center, ${theme.glow3} 0%, ${theme.glow2} 42%, transparent 72%)`,
        }}
      />
    </div>
  );
};
