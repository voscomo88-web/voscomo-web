/**
 * Pure asymmetric timeline and 180-degree camera orbit math for the VOSCOMO
 * full-body classical Greek statue introduction.
 *
 * Choreography phases:
 *  0.0s - 1.6s : Chiaroscuro opening emergence (camera behind-right 3/4 silhouette)
 *  1.6s - 6.2s : First half SLOW (0 deg -> 90 deg camera orbit around statue)
 *  6.2s - 7.6s : Second half FAST (90 deg -> 180 deg decisive camera sweep to front)
 *  7.5s - 8.9s : Statue moves smoothly to the RIGHT side of frame
 *  7.9s - 10.6s: VOSCOMO wordmark & editorial About copy animate dynamically on the LEFT
 */

export const ROTATION_START_SEC = 1.6;
export const ROTATION_MID_SEC = 6.2;
export const ROTATION_END_SEC = 7.6;

export const LOGO_REVEAL_SEC = 7.8;
export const WELCOME_COPY_SEC = 8.4;
export const ENTER_CTA_SEC = 9.8;
export const MANIFESTO_REVEAL_SEC = 11.8;
export const FINALE_SWEEP_START_SEC = 15.2;
export const FINALE_SWEEP_MID_SEC = 17.5;
export const FINALE_SWEEP_END_SEC = 18.4;
export const FINALE_CLOSEUP_START_SEC = 18.1;
export const FINALE_CLOSEUP_END_SEC = 19.6;
export const FINALE_LOGO_START_SEC = 19.2;
export const FINALE_EXIT_START_SEC = 21.0;
export const INTRO_AUTO_END_SEC = 21.6;

/**
 * Total camera azimuth sweep: starts at +165° (dramatic back-right 3/4 silhouette)
 * and orbits a full 180° (π radians) counterclockwise to -15° (commanding front-left
 * 3/4 heroic view subtly angled toward the VOSCOMO typography on the left).
 */
export const CAMERA_ORBIT_START_RAD = (165 * Math.PI) / 180;
export const CAMERA_ORBIT_END_RAD = CAMERA_ORBIT_START_RAD - Math.PI; // -15 deg (-PI/12)

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function smoothstep01(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function cubicHermite(p0: number, p1: number, t0: number, t1: number, s: number): number {
  const s2 = s * s;
  const s3 = s2 * s;
  return (
    (2 * s3 - 3 * s2 + 1) * p0 +
    (s3 - 2 * s2 + s) * t0 +
    (-2 * s3 + 3 * s2) * p1 +
    (s3 - s2) * t1
  );
}

/**
 * Smoothly ramps subtle idle drift/breathing on after lockup and off before the finale
 * so camera azimuth, bust yaw, and key light never pop across boolean thresholds.
 */
export function computeIdleBreathWeight(sideShift: number, craneDrop: number): number {
  const enter = smoothstep01((sideShift - 0.35) / 0.55);
  const exit = 1 - smoothstep01(craneDrop / 0.35);
  return enter * exit;
}

/**
 * Computes normalized progress [0, 1] for the 180-degree orbit:
 *  - [0, 0.5] spans 1.6s -> 6.2s (4.6s duration: deliberately slow, contemplative)
 *  - [0.5, 1.0] spans 6.2s -> 7.6s (1.4s duration: >3x faster decisive whip-orbit)
 * Exact C1-continuous velocity handoff at 90° (0.28/s on both sides) via monotone
 * cubic Hermite splines so camera acceleration never snaps or jerks.
 */
export function computeAsymmetricTurnProgress(elapsedSec: number): number {
  if (elapsedSec <= ROTATION_START_SEC) return 0;
  if (elapsedSec >= ROTATION_END_SEC) return 1;

  const d1 = ROTATION_MID_SEC - ROTATION_START_SEC;
  const d2 = ROTATION_END_SEC - ROTATION_MID_SEC;
  const midSlopePerSec = 0.28;

  if (elapsedSec <= ROTATION_MID_SEC) {
    const u = clamp01((elapsedSec - ROTATION_START_SEC) / d1);
    return clamp01(cubicHermite(0, 0.5, 0, midSlopePerSec * d1, u));
  }

  const v = clamp01((elapsedSec - ROTATION_MID_SEC) / d2);
  return clamp01(cubicHermite(0.5, 1.0, midSlopePerSec * d2, 0, v));
}

/**
 * Legacy helper returning normalized angle swept [0, Math.PI].
 */
export function computeStatueRotationRadians(elapsedSec: number): number {
  return computeAsymmetricTurnProgress(elapsedSec) * Math.PI;
}

/**
 * Exact camera azimuth angle around the stationary full-body Greek statue.
 * Sweeps exactly 180 degrees (Math.PI radians): slow 0°->90°, fast 90°->180°.
 */
export function computeCameraOrbitAngleRadians(elapsedSec: number): number {
  const progress = computeAsymmetricTurnProgress(elapsedSec);
  return lerp(CAMERA_ORBIT_START_RAD, CAMERA_ORBIT_END_RAD, progress);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Returns horizontal staging shift [0, 1] after the 180° camera orbit completes,
 * panning the camera target left so the Greek statue moves to the RIGHT side of screen
 * while the VOSCOMO word & About story enter on the LEFT.
 */
export function computeSideLockupShift(elapsedSec: number): number {
  if (elapsedSec <= ROTATION_END_SEC - 0.15) return 0;
  return smoothstep01((elapsedSec - (ROTATION_END_SEC - 0.15)) / 1.1);
}

/**
 * Smoothly blends into the dramatic low-left angled crane position before sweeping right.
 */
export function computeFinaleCraneDrop(elapsedSec: number): number {
  return smoothstep01((elapsedSec - (FINALE_SWEEP_START_SEC - 0.9)) / 1.05);
}

/**
 * Asymmetric low-left -> right finale camera sweep [0, 1]:
 *  - [0.0, 0.5] spans 15.2s -> 17.5s (2.3s: deliberately slow low-angle reveal)
 *  - [0.5, 1.0] spans 17.5s -> 18.4s (0.9s: >2.5x faster decisive whip right)
 * Exact C1-continuous velocity handoff at midpoint (0.56/s on both sides).
 */
export function computeFinaleSweepProgress(elapsedSec: number): number {
  if (elapsedSec <= FINALE_SWEEP_START_SEC) return 0;
  if (elapsedSec >= FINALE_SWEEP_END_SEC) return 1;

  const d1 = FINALE_SWEEP_MID_SEC - FINALE_SWEEP_START_SEC;
  const d2 = FINALE_SWEEP_END_SEC - FINALE_SWEEP_MID_SEC;
  const midSlopePerSec = 0.56;

  if (elapsedSec <= FINALE_SWEEP_MID_SEC) {
    const u = clamp01((elapsedSec - FINALE_SWEEP_START_SEC) / d1);
    return clamp01(cubicHermite(0, 0.5, 0, midSlopePerSec * d1, u));
  }

  const v = clamp01((elapsedSec - FINALE_SWEEP_MID_SEC) / d2);
  return clamp01(cubicHermite(0.5, 1.0, midSlopePerSec * d2, 0, v));
}

/**
 * Smooth dynamic close-up push-in toward the sculpted Greek marble face [0, 1].
 */
export function computeFinaleCloseUp(elapsedSec: number): number {
  if (elapsedSec <= FINALE_CLOSEUP_START_SEC) return 0;
  if (elapsedSec >= FINALE_CLOSEUP_END_SEC) return 1;
  const u =
    (elapsedSec - FINALE_CLOSEUP_START_SEC) /
    (FINALE_CLOSEUP_END_SEC - FINALE_CLOSEUP_START_SEC);
  // Crisp cinema ease-out deceleration right into the portrait frame
  return 1 - Math.pow(1 - clamp01(u), 2.65);
}

/**
 * Subtle final dissolve [0, 1] exiting smoothly into the main flagship page
 * without any harsh white light blast.
 */
export function computeFinaleExitFade(elapsedSec: number): number {
  if (elapsedSec <= FINALE_EXIT_START_SEC) return 0;
  if (elapsedSec >= INTRO_AUTO_END_SEC) return 1;
  return smoothstep01(
    (elapsedSec - FINALE_EXIT_START_SEC) / (INTRO_AUTO_END_SEC - FINALE_EXIT_START_SEC),
  );
}

/**
 * Returns subtle exhibition stage caption for minimal gallery HUD telemetry.
 */
export function getIntroStageLabel(elapsedSec: number): string {
  if (elapsedSec < ROTATION_START_SEC) return 'I · Emergence';
  if (elapsedSec < ROTATION_MID_SEC) return 'II · Slow Orbit (0°–90°)';
  if (elapsedSec < ROTATION_END_SEC) return 'III · Fast Sweep (90°–180°)';
  if (elapsedSec < WELCOME_COPY_SEC) return 'IV · Staging Right';
  if (elapsedSec < MANIFESTO_REVEAL_SEC) return 'V · VOSCOMO Identity';
  if (elapsedSec < FINALE_SWEEP_START_SEC - 0.8) return 'VI · Manifesto';
  if (elapsedSec < FINALE_SWEEP_MID_SEC) return 'VII · Low Angle Drift';
  if (elapsedSec < FINALE_CLOSEUP_START_SEC) return 'VIII · Fast Sweep Right';
  if (elapsedSec < FINALE_LOGO_START_SEC) return 'IX · Close Approach';
  return 'X · VOSCOMO';
}
