/**
 * Adaptive rendering quality profile for the 3D marble bust intro.
 * Pure, dependency-free logic suitable for node:test unit verification.
 */

export type RenderTier = 'desktop' | 'mobile' | 'software';

export interface QualityProfileInput {
  viewportWidth: number;
  devicePixelRatio: number;
  isSoftwareGl: boolean;
  isTouchDevice?: boolean;
  deviceMemoryGb?: number;
}

export interface SculptureQualityProfile {
  tier: RenderTier;
  segX: number;
  segY: number;
  albedoWidth: number;
  procWidth: number;
  blurScale: number;
  moteCount: number;
  maxPixelRatio: number;
  anisotropyCap: number;
  antialias: boolean;
  enableGrain: boolean;
  shadowsEnabled: boolean;
  frameIntervalMs: number;
  powerPreference: 'default' | 'high-performance';
}

export function computeSculptureQualityProfile(
  input: QualityProfileInput,
): SculptureQualityProfile {
  const safeWidth = Math.max(1, Number.isFinite(input.viewportWidth) ? input.viewportWidth : 1280);
  const safeDpr = Math.max(1, Number.isFinite(input.devicePixelRatio) ? input.devicePixelRatio : 1);
  const isLowMemory =
    typeof input.deviceMemoryGb === 'number' &&
    Number.isFinite(input.deviceMemoryGb) &&
    input.deviceMemoryGb <= 4;

  if (input.isSoftwareGl) {
    return {
      tier: 'software',
      segX: 64,
      segY: 80,
      albedoWidth: 480,
      procWidth: 224,
      blurScale: 0.65,
      moteCount: 48,
      maxPixelRatio: 1,
      anisotropyCap: 2,
      antialias: false,
      enableGrain: false,
      shadowsEnabled: false,
      frameIntervalMs: 0,
      powerPreference: 'default',
    };
  }

  const isMobile = safeWidth < 768 || (Boolean(input.isTouchDevice) && safeWidth < 1024);

  if (isMobile) {
    return {
      tier: 'mobile',
      segX: isLowMemory ? 44 : 56,
      segY: isLowMemory ? 56 : 72,
      albedoWidth: isLowMemory ? 384 : 448,
      procWidth: isLowMemory ? 160 : 192,
      blurScale: 0.55,
      moteCount: isLowMemory ? 28 : 42,
      maxPixelRatio: Math.max(1, Math.min(safeDpr, isLowMemory ? 1.15 : 1.35)),
      anisotropyCap: 2,
      antialias: !isLowMemory,
      enableGrain: false,
      shadowsEnabled: false,
      frameIntervalMs: 16,
      powerPreference: 'default',
    };
  }

  return {
    tier: 'desktop',
    segX: isLowMemory ? 96 : 128,
    segY: isLowMemory ? 120 : 160,
    albedoWidth: 736,
    procWidth: isLowMemory ? 320 : 384,
    blurScale: 1.0,
    moteCount: isLowMemory ? 96 : 140,
    maxPixelRatio: Math.min(safeDpr, 2),
    anisotropyCap: isLowMemory ? 4 : 8,
    antialias: true,
    enableGrain: true,
    shadowsEnabled: false,
    frameIntervalMs: 0,
    powerPreference: 'high-performance',
  };
}
