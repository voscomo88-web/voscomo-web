/**
 * Pure timing and volume-envelope math for the VOSCOMO 30-second intro soundtrack
 * that carries seamlessly from the marble bust intro into the main studio page.
 */

export const INTRO_MUSIC_DURATION_SEC = 30;
export const INTRO_MUSIC_FADE_IN_SEC = 0.8;
export const INTRO_MUSIC_FADE_OUT_SEC = 3.5;
export const INTRO_MUSIC_TARGET_VOLUME = 0.72;

/**
 * Returns true once playback reaches or passes the 30-second cut point.
 */
export function shouldStopIntroMusic(
  currentTimeSec: number,
  durationSec: number = INTRO_MUSIC_DURATION_SEC,
): boolean {
  if (!Number.isFinite(currentTimeSec)) return false;
  return currentTimeSec >= durationSec;
}

/**
 * Returns clamped remaining seconds (rounded up to whole seconds for display).
 */
export function getRemainingIntroMusicSec(
  currentTimeSec: number,
  durationSec: number = INTRO_MUSIC_DURATION_SEC,
): number {
  if (!Number.isFinite(currentTimeSec) || currentTimeSec < 0) return durationSec;
  return Math.max(0, Math.ceil(durationSec - currentTimeSec));
}

/**
 * Smooth volume envelope across the 30-second playback window:
 *  - Soft fade-in from 0s -> 0.8s
 *  - Steady target level across the intro and main page handoff
 *  - Smooth cinematic fade-out over the final 3.5s (26.5s -> 30s)
 */
export function computeIntroMusicVolume(
  currentTimeSec: number,
  isMuted: boolean,
  targetVolume: number = INTRO_MUSIC_TARGET_VOLUME,
  durationSec: number = INTRO_MUSIC_DURATION_SEC,
): number {
  if (isMuted || !Number.isFinite(currentTimeSec) || currentTimeSec < 0) {
    return 0;
  }
  const safeTarget = Math.max(0, Math.min(1, targetVolume));
  if (currentTimeSec >= durationSec) {
    return 0;
  }

  let gain = 1;
  if (currentTimeSec < INTRO_MUSIC_FADE_IN_SEC) {
    const t = Math.max(0, Math.min(1, currentTimeSec / INTRO_MUSIC_FADE_IN_SEC));
    // Fast perceptual ease-out so music hits immediately instead of lingering near silence
    gain = 1 - Math.pow(1 - t, 4);
  } else if (currentTimeSec > durationSec - INTRO_MUSIC_FADE_OUT_SEC) {
    const remaining = durationSec - currentTimeSec;
    const t = Math.max(0, Math.min(1, remaining / INTRO_MUSIC_FADE_OUT_SEC));
    gain = t * t * (3 - 2 * t);
  }

  return Math.max(0, Math.min(1, safeTarget * gain));
}

/**
 * Computes a target seek position (in seconds) strictly when an unmute or delayed
 * gesture-unlock would otherwise play from 0:00 or fall far behind the continuous
 * intro timeline. Returns null when the native audio element is already progressing
 * smoothly and must NOT be seeked.
 */
export function resolveContinuousPlaybackTime(
  audioCurrentTimeSec: number,
  timelineElapsedSec: number,
  audioIsPaused: boolean,
  durationSec: number = INTRO_MUSIC_DURATION_SEC,
): number | null {
  if (!Number.isFinite(timelineElapsedSec) || timelineElapsedSec <= 0.25) {
    return null;
  }
  const safeMedia = Number.isFinite(audioCurrentTimeSec) ? Math.max(0, audioCurrentTimeSec) : 0;
  const maxSeek = Math.max(0, durationSec - 0.1);
  const clampedTimeline = Math.min(timelineElapsedSec, maxSeek);

  // When audio is already playing smoothly, never disturb or seek it
  if (!audioIsPaused && safeMedia > 0.05) {
    return null;
  }

  // If audio was never started (still near 0s) or fell > 1.0s behind while paused,
  // join seamlessly at the continuous timeline position instead of restarting at 0:00
  if (safeMedia <= 0.05 || clampedTimeline - safeMedia > 1.0) {
    return clampedTimeline;
  }

  return null;
}

