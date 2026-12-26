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

  const [isActive, setIsActive] = useState(autoStartOnMount);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFinished, setIsFinished] = useState(!autoStartOnMount);
  const [needsGestureUnlock, setNeedsGestureUnlock] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const getOrCreateAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === 'undefined') return null;
    if (!audioRef.current) {
      const audio = new Audio(VOSCOMO_ASSETS.introMusic);
      audio.preload = 'auto';
      audio.loop = false;
      audio.volume = computeIntroMusicVolume(0, false);
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const finishTrack = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0;
    }
    isPlayingRef.current = false;
    isFinishedRef.current = true;
    isActiveRef.current = false;
    setIsPlaying(false);
    setIsFinished(true);
    setIsActive(false);
    setNeedsGestureUnlock(false);
    setElapsedSec(INTRO_MUSIC_DURATION_SEC);
  }, []);

  const isPlayingRef = useRef(false);

  const attemptPlay = useCallback(
    (fromStart: boolean = false) => {
      if (isFinishedRef.current || explicitMuteRef.current) return;
      const audio = getOrCreateAudio();
      if (!audio) return;

      if (fromStart) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
        setElapsedSec(0);
      }

      audio.muted = isMutedRef.current;
      audio.volume = computeIntroMusicVolume(audio.currentTime || 0, isMutedRef.current);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            isPlayingRef.current = true;
            setIsPlaying(true);
            setNeedsGestureUnlock(false);
          })
          .catch(() => {
            // Browser blocked autoplay until first user gesture
            isPlayingRef.current = false;
            setIsPlaying(false);
            setNeedsGestureUnlock(true);
          });
      }
    },
    [getOrCreateAudio],
  );

  // Sync audio playback time, 30-second cap, and smooth fade-in/fade-out envelope
  useEffect(() => {
    const audio = getOrCreateAudio();
    if (!audio) return;

    const handleEnded = () => finishTrack();
    const handlePlay = () => {
      isPlayingRef.current = true;
      setIsPlaying(true);
      setNeedsGestureUnlock(false);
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
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    const intervalId = window.setInterval(() => {
      if (!isActiveRef.current || isFinishedRef.current) return;
      const current = audio.currentTime || 0;
      if (shouldStopIntroMusic(current, INTRO_MUSIC_DURATION_SEC)) {
        finishTrack();
        return;
      }
      audio.volume = computeIntroMusicVolume(current, isMutedRef.current);
      setElapsedSec(current);
    }, 100);

    return () => {
      window.clearInterval(intervalId);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
    };
  }, [finishTrack, getOrCreateAudio]);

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
      audio.volume = computeIntroMusicVolume(audio.currentTime || 0, false);
      if (!isPlayingRef.current && isActiveRef.current) {
        attemptPlay(false);
      }
    }
  }, [attemptPlay, getOrCreateAudio, needsGestureUnlock]);

  const replay = useCallback(() => {
    explicitMuteRef.current = false;
    isMutedRef.current = false;
    isFinishedRef.current = false;
    isActiveRef.current = true;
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
