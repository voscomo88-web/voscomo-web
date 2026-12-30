import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { VOSCOMO_ASSETS } from '../lib/media';
import {
  computeIntroMusicVolume,
  getRemainingIntroMusicSec,
  INTRO_MUSIC_DURATION_SEC,
  resolveContinuousPlaybackTime,
  shouldStopIntroMusic,
} from '../lib/introAudio';

interface IntroAudioContextValue {
  /** True from the moment the intro session initializes until the 30s track finishes. */
  isActive: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  isFinished: boolean;
  needsGestureUnlock: boolean;
  elapsedSec: number;
  remainingSec: number;
  durationSec: number;
  toggleMute: () => void;
  ensureStartedOnGesture: () => void;
  stop: () => void;
  replay: () => void;
}

const IntroAudioContext = createContext<IntroAudioContextValue | null>(null);

// Single persistent module-level audio element so React re-renders, StrictMode mounts,
// mute/unmute toggles, or route transitions never recreate, reload, or restart the track.
let persistentIntroAudio: HTMLAudioElement | null = null;

function createIntroAudioElement(): HTMLAudioElement {
  const audio = new Audio(VOSCOMO_ASSETS.introMusic);
  audio.preload = 'auto';
  audio.loop = false;
  audio.setAttribute('playsinline', '');
  audio.setAttribute('webkit-playsinline', '');
  audio.volume = computeIntroMusicVolume(0.12, false);
  audio.load();
  return audio;
}

if (typeof window !== 'undefined') {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  if (path === '/' || path === '/studio' || params.get('intro') === '1') {
    try {
      persistentIntroAudio = createIntroAudioElement();
    } catch {
      persistentIntroAudio = null;
    }
  }
}

function getPersistentIntroAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!persistentIntroAudio) {
    persistentIntroAudio = createIntroAudioElement();
  }
  return persistentIntroAudio;
}

interface IntroAudioProviderProps {
  /** Whether the intro sequence is active on initial load (deep links bypass autoplay). */
  autoStartOnMount: boolean;
  children: React.ReactNode;
}

export const IntroAudioProvider: React.FC<IntroAudioProviderProps> = ({
  autoStartOnMount,
  children,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isMutedRef = useRef(false);
  const isFinishedRef = useRef(!autoStartOnMount);
  const isActiveRef = useRef(autoStartOnMount);
  const isPlayingRef = useRef(false);
  const timelineAnchorMsRef = useRef<number | null>(
    autoStartOnMount && typeof performance !== 'undefined' ? performance.now() : null,
  );
  const didInitialAutoStartRef = useRef(false);

  const [isActive, setIsActive] = useState(autoStartOnMount);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFinished, setIsFinished] = useState(!autoStartOnMount);
  const [needsGestureUnlock, setNeedsGestureUnlock] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const elapsedSecRef = useRef(0);
  const lastPublishedSecRef = useRef(-1);

  const publishElapsedWholeSecond = useCallback((sec: number) => {
    elapsedSecRef.current = sec;
    const floored = Math.floor(sec);
    if (floored !== lastPublishedSecRef.current) {
      lastPublishedSecRef.current = floored;
      setElapsedSec(floored);
    }
  }, []);

  const getOrCreateAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === 'undefined') return null;
    if (!audioRef.current) {
      audioRef.current = getPersistentIntroAudio();
    }
    return audioRef.current;
  }, []);

  const getTimelineElapsedSec = useCallback((): number => {
    if (timelineAnchorMsRef.current === null) return 0;
    return Math.max(0, (performance.now() - timelineAnchorMsRef.current) / 1000);
  }, []);

  const syncVolumeForCurrentTime = useCallback(
    (audio: HTMLAudioElement) => {
      if (isMutedRef.current) {
        audio.volume = 0;
        return;
      }
      const mediaTime = audio.currentTime || 0;
      const wallTime = getTimelineElapsedSec();
      // Keep volume matched to the continuous timeline even during initial buffering
      const effectiveTime = mediaTime > 0.05 ? mediaTime : Math.max(wallTime, 0.12);
      audio.volume = computeIntroMusicVolume(effectiveTime, false);
    },
    [getTimelineElapsedSec],
  );

  const finishTrack = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      if (audio.currentTime > 0.05) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors
        }
      }
      audio.volume = 0;
    }
    timelineAnchorMsRef.current = null;
    isPlayingRef.current = false;
    isFinishedRef.current = true;
    isActiveRef.current = false;
    elapsedSecRef.current = INTRO_MUSIC_DURATION_SEC;
    lastPublishedSecRef.current = INTRO_MUSIC_DURATION_SEC;
    setIsPlaying(false);
    setIsFinished(true);
    setIsActive(false);
    setNeedsGestureUnlock(false);
    setElapsedSec(INTRO_MUSIC_DURATION_SEC);
  }, []);

  const seekToContinuousPositionIfNeeded = useCallback(
    (audio: HTMLAudioElement) => {
      const targetSec = resolveContinuousPlaybackTime(
        audio.currentTime || 0,
        getTimelineElapsedSec(),
        audio.paused,
        INTRO_MUSIC_DURATION_SEC,
      );
      if (targetSec === null) return;
      try {
        if (audio.readyState >= 1) {
          audio.currentTime = targetSec;
        } else {
          const onMeta = () => {
            try {
              const latestTarget = resolveContinuousPlaybackTime(
                audio.currentTime || 0,
                getTimelineElapsedSec(),
                false,
                INTRO_MUSIC_DURATION_SEC,
              );
              const seekSec =
                latestTarget ?? Math.min(getTimelineElapsedSec(), INTRO_MUSIC_DURATION_SEC - 0.1);
              if (seekSec > 0.25 && (audio.currentTime || 0) <= 0.15) {
                audio.currentTime = seekSec;
              }
            } catch {
              // Ignore seek errors
            }
          };
          audio.addEventListener('loadedmetadata', onMeta, { once: true });
        }
      } catch {
        // Ignore seek errors before metadata is ready
      }
    },
    [getTimelineElapsedSec],
  );

  const attemptPlay = useCallback(
    (fromStart: boolean = false) => {
      if (isFinishedRef.current || !isActiveRef.current) return;
      const audio = getOrCreateAudio();
      if (!audio) return;

      if (fromStart) {
        // Explicit start or explicit Replay only — never called by mute/unmute
        timelineAnchorMsRef.current = performance.now();
        if (audio.currentTime > 0.05) {
          try {
            audio.currentTime = 0;
          } catch {
            // Ignore seek errors before metadata loads
          }
        }
        elapsedSecRef.current = 0;
        lastPublishedSecRef.current = 0;
        setElapsedSec(0);
      } else {
        // Preserve continuous playback timeline; never reset currentTime to 0
        if (timelineAnchorMsRef.current === null) {
          timelineAnchorMsRef.current = performance.now() - (audio.currentTime || 0) * 1000;
        }
        // If audio is already actively playing, never call play() or seek() again
        if (!audio.paused && !audio.ended) {
          isPlayingRef.current = true;
          audio.muted = isMutedRef.current;
          syncVolumeForCurrentTime(audio);
          setIsPlaying(true);
          setNeedsGestureUnlock(false);
          return;
        }
        seekToContinuousPositionIfNeeded(audio);
      }

      audio.muted = isMutedRef.current;
      syncVolumeForCurrentTime(audio);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!isActiveRef.current || isFinishedRef.current) return;
            isPlayingRef.current = true;
            if (!fromStart) {
              // Keep media clock synced with continuous timeline if metadata finished loading right as play resolved
              const drift = getTimelineElapsedSec() - (audio.currentTime || 0);
              if (drift > 1.0 && (audio.currentTime || 0) <= 0.25 && audio.readyState >= 1) {
                try {
                  audio.currentTime = Math.min(getTimelineElapsedSec(), INTRO_MUSIC_DURATION_SEC - 0.1);
                } catch {
                  // Ignore seek errors
                }
              }
            }
            audio.muted = isMutedRef.current;
            syncVolumeForCurrentTime(audio);
            setIsPlaying(true);
            setNeedsGestureUnlock(false);
          })
          .catch(() => {
            // Browser blocked autoplay until first user gesture; continuous timeline keeps advancing
            isPlayingRef.current = false;
            setIsPlaying(false);
            setNeedsGestureUnlock(true);
          });
      }
    },
    [
      getOrCreateAudio,
      getTimelineElapsedSec,
      seekToContinuousPositionIfNeeded,
      syncVolumeForCurrentTime,
    ],
  );

  // Sync audio playback time, 30-second cap, and smooth volume envelope
  useEffect(() => {
    const audio = getOrCreateAudio();
    if (!audio) return;

    const handleEnded = () => finishTrack();
    const handlePlaying = () => {
      if (!isActiveRef.current || isFinishedRef.current) return;
      isPlayingRef.current = true;
      if (timelineAnchorMsRef.current === null) {
        timelineAnchorMsRef.current = performance.now() - (audio.currentTime || 0) * 1000;
      }
      audio.muted = isMutedRef.current;
      syncVolumeForCurrentTime(audio);
      setIsPlaying(true);
      setNeedsGestureUnlock(false);
    };
    const handleTimeUpdate = () => {
      if (!isActiveRef.current || isFinishedRef.current) return;
      const current = audio.currentTime || 0;
      if (shouldStopIntroMusic(current, INTRO_MUSIC_DURATION_SEC)) {
        finishTrack();
        return;
      }
      // Keep the wall-clock anchor gently locked to the real media clock while playing
      if (!audio.paused && current > 0.05) {
        timelineAnchorMsRef.current = performance.now() - current * 1000;
      }
      syncVolumeForCurrentTime(audio);
      publishElapsedWholeSecond(current);
    };
    const handlePause = () => {
      isPlayingRef.current = false;
      setIsPlaying(false);
    };
    const handleError = () => {
      isPlayingRef.current = false;
      setIsPlaying(false);
      setNeedsGestureUnlock(false);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlaying);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    // Lightweight 50ms clock ensures fade-out & 30s stop stay exact and timeline advances continuously
    // even while muted or awaiting browser gesture authorization.
    const intervalId = window.setInterval(() => {
      if (!isActiveRef.current || isFinishedRef.current) return;

      const mediaCurrent = audio.currentTime || 0;
      const timelineCurrent = getTimelineElapsedSec();
      const effectiveCurrent = !audio.paused && mediaCurrent > 0.05 ? mediaCurrent : timelineCurrent;

      if (shouldStopIntroMusic(effectiveCurrent, INTRO_MUSIC_DURATION_SEC)) {
        finishTrack();
        return;
      }
      syncVolumeForCurrentTime(audio);
      publishElapsedWholeSecond(effectiveCurrent);
    }, 50);

    return () => {
      window.clearInterval(intervalId);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlaying);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
    };
  }, [finishTrack, getOrCreateAudio, getTimelineElapsedSec, publishElapsedWholeSecond, syncVolumeForCurrentTime]);

  // Attempt immediate playback ONCE on initial mount when intro is active.
  // Never destroy or clear persistentIntroAudio on React re-renders or StrictMode cleanup.
  useEffect(() => {
    if (autoStartOnMount && !didInitialAutoStartRef.current) {
      didInitialAutoStartRef.current = true;
      attemptPlay(true);
    }
  }, [autoStartOnMount, attemptPlay]);

  // One-time gesture unlock when browser blocks initial autoplay
  useEffect(() => {
    if (!isActive || isFinished || !needsGestureUnlock || isMuted) return;

    const cleanup = () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };

    const unlock = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[data-audio-toggle="true"]')
      ) {
        return;
      }
      if (!isMutedRef.current && !isFinishedRef.current && isActiveRef.current) {
        cleanup();
        attemptPlay(false);
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });

    return cleanup;
  }, [isActive, isFinished, needsGestureUnlock, isMuted, attemptPlay]);

  const ensureStartedOnGesture = useCallback(() => {
    if (!isActiveRef.current || isFinishedRef.current) return;
    isMutedRef.current = false;
    setIsMuted(false);
    const audio = getOrCreateAudio();
    if (!audio) return;
    audio.muted = false;
    if (!audio.paused && !audio.ended) {
      syncVolumeForCurrentTime(audio);
      return;
    }
    attemptPlay(false);
  }, [attemptPlay, getOrCreateAudio, syncVolumeForCurrentTime]);

  const toggleMute = useCallback(() => {
    const audio = getOrCreateAudio();
    if (!audio || isFinishedRef.current) return;

    // If autoplay was blocked and the user taps the sound control to enable sound,
    // authorize playback starting at the current continuous intro timeline position.
    if (needsGestureUnlock && audio.paused && !isMutedRef.current) {
      isMutedRef.current = false;
      setIsMuted(false);
      audio.muted = false;
      attemptPlay(false);
      return;
    }

    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    // Output control ONLY — never pauses, never reloads, never resets currentTime
    audio.muted = nextMuted;

    if (nextMuted) {
      audio.volume = 0;
    } else {
      syncVolumeForCurrentTime(audio);
      // Only call play() if the browser itself paused playback; otherwise let the running stream continue untouched
      if (audio.paused && isActiveRef.current && !audio.ended) {
        attemptPlay(false);
      }
    }
  }, [attemptPlay, getOrCreateAudio, needsGestureUnlock, syncVolumeForCurrentTime]);

  const replay = useCallback(() => {
    isMutedRef.current = false;
    isFinishedRef.current = false;
    isActiveRef.current = true;
    timelineAnchorMsRef.current = performance.now();
    elapsedSecRef.current = 0;
    lastPublishedSecRef.current = 0;
    setIsMuted(false);
    setIsFinished(false);
    setIsActive(true);
    setNeedsGestureUnlock(false);
    setElapsedSec(0);
    attemptPlay(true);
  }, [attemptPlay]);

  const remainingSec = getRemainingIntroMusicSec(elapsedSec, INTRO_MUSIC_DURATION_SEC);

  const value = useMemo<IntroAudioContextValue>(
    () => ({
      isActive,
      isPlaying,
      isMuted,
      isFinished,
      needsGestureUnlock,
      elapsedSec,
      remainingSec,
      durationSec: INTRO_MUSIC_DURATION_SEC,
      toggleMute,
      ensureStartedOnGesture,
      stop: finishTrack,
      replay,
    }),
    [
      isActive,
      isPlaying,
      isMuted,
      isFinished,
      needsGestureUnlock,
      elapsedSec,
      remainingSec,
      toggleMute,
      ensureStartedOnGesture,
      finishTrack,
      replay,
    ],
  );

  return <IntroAudioContext.Provider value={value}>{children}</IntroAudioContext.Provider>;
};

export function useIntroAudio(): IntroAudioContextValue {
  const ctx = useContext(IntroAudioContext);
  if (!ctx) {
    throw new Error('useIntroAudio must be used within an IntroAudioProvider');
  }
  return ctx;
}
