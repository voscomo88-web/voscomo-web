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
  replay: () => void;
}

const IntroAudioContext = createContext<IntroAudioContextValue | null>(null);

// Shared module-level audio element pre-warmed as soon as the app bundle evaluates on `/` or `/studio`
// so the browser begins downloading & decoding before React even mounts the intro overlay.
let prewarmedAudio: HTMLAudioElement | null = null;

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
      prewarmedAudio = createIntroAudioElement();
    } catch {
      prewarmedAudio = null;
    }
  }
}

function claimOrCreateAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (prewarmedAudio) {
    const audio = prewarmedAudio;
    prewarmedAudio = null;
    return audio;
  }
  return createIntroAudioElement();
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
  const explicitMuteRef = useRef(false);
  const isPlayingRef = useRef(false);
  const playWallStartRef = useRef<number | null>(null);

  const [isActive, setIsActive] = useState(autoStartOnMount);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFinished, setIsFinished] = useState(!autoStartOnMount);
  const [needsGestureUnlock, setNeedsGestureUnlock] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const getOrCreateAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === 'undefined') return null;
    if (!audioRef.current) {
      audioRef.current = claimOrCreateAudio();
    }
    return audioRef.current;
  }, []);

  const syncVolumeForCurrentTime = useCallback((audio: HTMLAudioElement) => {
    if (isMutedRef.current) {
      audio.volume = 0;
      return;
    }
    const mediaTime = audio.currentTime || 0;
    // Fallback to wall-clock hint during the very first buffered frame so volume is never stuck at 0
    const wallHint =
      playWallStartRef.current !== null ? Math.max(0, (performance.now() - playWallStartRef.current) / 1000) : 0;
    const effectiveTime = Math.max(mediaTime, Math.min(wallHint, 0.35), 0.12);
    audio.volume = computeIntroMusicVolume(effectiveTime, false);
  }, []);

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
    playWallStartRef.current = null;
    isPlayingRef.current = false;
    isFinishedRef.current = true;
    isActiveRef.current = false;
    setIsPlaying(false);
    setIsFinished(true);
    setIsActive(false);
    setNeedsGestureUnlock(false);
    setElapsedSec(INTRO_MUSIC_DURATION_SEC);
  }, []);

  const attemptPlay = useCallback(
    (fromStart: boolean = false) => {
      if (isFinishedRef.current || explicitMuteRef.current) return;
      const audio = getOrCreateAudio();
      if (!audio) return;

      // Avoid resetting currentTime when already at 0 — seeking during initial buffering stalls mobile browsers
      if (fromStart && audio.currentTime > 0.05) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
        setElapsedSec(0);
      }

      audio.muted = isMutedRef.current;
      playWallStartRef.current = performance.now();
      syncVolumeForCurrentTime(audio);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            isPlayingRef.current = true;
            syncVolumeForCurrentTime(audio);
            setIsPlaying(true);
            setNeedsGestureUnlock(false);
          })
          .catch(() => {
            // Browser blocked autoplay until first user gesture
            playWallStartRef.current = null;
            isPlayingRef.current = false;
            setIsPlaying(false);
            setNeedsGestureUnlock(true);
          });
      }
    },
    [getOrCreateAudio, syncVolumeForCurrentTime],
  );

  // Sync audio playback time, 30-second cap, and fast responsive fade envelope
  useEffect(() => {
    const audio = getOrCreateAudio();
    if (!audio) return;

    const handleEnded = () => finishTrack();
    const handlePlaying = () => {
      isPlayingRef.current = true;
      if (playWallStartRef.current === null) {
        playWallStartRef.current = performance.now();
      }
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
      syncVolumeForCurrentTime(audio);
      setElapsedSec(current);
    };
    const handlePause = () => {
      isPlayingRef.current = false;
      setIsPlaying(false);
    };
    const handleError = () => {
      playWallStartRef.current = null;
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

    // Lightweight 50ms backup timer so fade-out & 30s stop stay exact even between native timeupdate ticks
    const intervalId = window.setInterval(() => {
      if (!isActiveRef.current || isFinishedRef.current || !isPlayingRef.current) return;
      const current = audio.currentTime || 0;
      if (shouldStopIntroMusic(current, INTRO_MUSIC_DURATION_SEC)) {
        finishTrack();
        return;
      }
      syncVolumeForCurrentTime(audio);
      setElapsedSec(current);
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
  }, [finishTrack, getOrCreateAudio, syncVolumeForCurrentTime]);

  // Attempt immediate playback when intro starts on initial mount
  useEffect(() => {
    if (autoStartOnMount) {
      attemptPlay(true);
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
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
      if (!explicitMuteRef.current && !isFinishedRef.current && isActiveRef.current) {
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
    if (!isActiveRef.current || isFinishedRef.current || explicitMuteRef.current) return;
    if (!isPlayingRef.current) {
      attemptPlay(false);
    }
  }, [attemptPlay]);

  const toggleMute = useCallback(() => {
    const audio = getOrCreateAudio();
    if (!audio || isFinishedRef.current) return;

    // If autoplay was blocked and user clicked the sound button, start playback unmuted immediately
    if (needsGestureUnlock && !isPlayingRef.current && !isMutedRef.current) {
      explicitMuteRef.current = false;
      isMutedRef.current = false;
      setIsMuted(false);
      audio.muted = false;
      attemptPlay(false);
      return;
    }

    const nextMuted = !isMutedRef.current;
    explicitMuteRef.current = nextMuted;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    audio.muted = nextMuted;

    if (nextMuted) {
      audio.volume = 0;
    } else {
      syncVolumeForCurrentTime(audio);
      if (!isPlayingRef.current && isActiveRef.current) {
        attemptPlay(false);
      }
    }
  }, [attemptPlay, getOrCreateAudio, needsGestureUnlock, syncVolumeForCurrentTime]);

  const replay = useCallback(() => {
    explicitMuteRef.current = false;
    isMutedRef.current = false;
    isFinishedRef.current = false;
    isActiveRef.current = true;
    playWallStartRef.current = performance.now();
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
