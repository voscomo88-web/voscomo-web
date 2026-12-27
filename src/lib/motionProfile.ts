/**
 * Pure motion math and adaptive hardware profile helpers for VOSCOMO WEB.
 * Keeps dynamic cinematic motion silky at 60fps on desktop and mobile while
 * scaling back expensive secondary effects on constrained hardware or reduced-motion.
 */

export interface HardwareMotionProfile {
  prefersReducedMotion: boolean;
  /** True on low-core or data-saver devices where subtle parallax/blur should stay lighter */
  isConstrainedHardware: boolean;
  enableParallax: boolean;
  enableCursorSpotlight: boolean;
  enableAmbientAurora: boolean;
}

export interface HardwareProbeInput {
  prefersReducedMotion?: boolean;
  hardwareConcurrency?: number | null;
  deviceMemoryGb?: number | null;
  saveData?: boolean;
  isTouchOnly?: boolean;
}

export function resolveHardwareMotionProfile(input: HardwareProbeInput): HardwareMotionProfile {
  const prefersReducedMotion = Boolean(input.prefersReducedMotion);
  const lowCores =
    typeof input.hardwareConcurrency === 'number' &&
    input.hardwareConcurrency > 0 &&
    input.hardwareConcurrency <= 2;
  const lowMemory =
    typeof input.deviceMemoryGb === 'number' &&
    input.deviceMemoryGb > 0 &&
    input.deviceMemoryGb <= 2;
  const isConstrainedHardware = Boolean(input.saveData) || lowCores || lowMemory;

  return {
    prefersReducedMotion,
    isConstrainedHardware,
    enableParallax: !prefersReducedMotion && !isConstrainedHardware,
    enableCursorSpotlight: !prefersReducedMotion && !input.isTouchOnly,
    // Keep subtle brand atmosphere on normal mobile & desktop; simplify only on reduced-motion/constrained
    enableAmbientAurora: !prefersReducedMotion && !isConstrainedHardware,
  };
}

export function detectHardwareMotionProfile(): HardwareMotionProfile {
  if (typeof window === 'undefined') {
    return resolveHardwareMotionProfile({ prefersReducedMotion: true });
  }
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return resolveHardwareMotionProfile({
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    hardwareConcurrency: nav.hardwareConcurrency ?? null,
    deviceMemoryGb: nav.deviceMemory ?? null,
    saveData: Boolean(nav.connection?.saveData),
    isTouchOnly: !window.matchMedia('(pointer: fine)').matches,
  });
}

/**
 * Returns clamped 0..1 scroll reading progress for the hairline spectrum rail.
 */
export function computeScrollProgress(
  scrollY: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const scrollable = Math.max(0, scrollHeight - viewportHeight);
  if (scrollable <= 1 || !Number.isFinite(scrollY)) return 0;
  return Math.max(0, Math.min(1, scrollY / scrollable));
}

/**
 * Computes restrained, clamped magnetic button displacement (in px) so hover
 * attraction feels weighted and refined instead of twitchy.
 */
export function computeMagneticOffset(
  cursorX: number,
  cursorY: number,
  centerX: number,
  centerY: number,
  strength: number = 0.16,
  maxPx: number = 10,
): { x: number; y: number } {
  const rawX = (cursorX - centerX) * strength;
  const rawY = (cursorY - centerY) * strength;
  const clamp = (v: number) => Math.max(-maxPx, Math.min(maxPx, v));
  return { x: clamp(rawX), y: clamp(rawY) };
}

/**
 * Computes gentle GPU-friendly vertical micro-parallax for the homepage hero banner.
 * Clamped so it never detaches the banner edge or induces jitter.
 */
export function computeHeroParallaxY(scrollY: number, maxShiftPx: number = 28): number {
  if (!Number.isFinite(scrollY) || scrollY <= 0) return 0;
  return Math.min(maxShiftPx, Number((scrollY * 0.12).toFixed(2)));
}
