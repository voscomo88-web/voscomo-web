import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Volume2, VolumeX, ArrowRight, RotateCcw } from 'lucide-react';
import { StatueScene } from '../../three/StatueScene';
import { SceneFallback } from '../../three/SceneFallback';
import { StatueErrorBoundary } from './StatueErrorBoundary';
import { VoscomoLogo } from '../branding/VoscomoLogo';
import { useIntroAudio } from '../../context/IntroAudioContext';
import {
  computeFinaleCloseUp,
  computeFinaleExitFade,
  ENTER_CTA_SEC,
  FINALE_LOGO_START_SEC,
  FINALE_SWEEP_START_SEC,
  getIntroStageLabel,
  INTRO_AUTO_END_SEC,
  LOGO_REVEAL_SEC,
  MANIFESTO_REVEAL_SEC,
  WELCOME_COPY_SEC,
} from '../../three/rotationCurve';

const MANIFESTO_EYEBROW = 'VOSCOMO Manifesto';
const MANIFESTO_LINES = [
  'Create beyond the ordinary.',
  'Communicate beyond the visual.',
];
const MANIFESTO_SUBLINE = 'We create what the eye remembers.';

interface StatueIntroProps {
  onComplete: () => void;
}

export const StatueIntro: React.FC<StatueIntroProps> = ({ onComplete }) => {
  const {
    isPlaying,
    isMuted,
    needsGestureUnlock,
    toggleMute,
    ensureStartedOnGesture,
    replay: replayMusic,
  } = useIntroAudio();
  const [elapsed, setElapsed] = useState(0);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  // Never trap the user on slow connections if texture decoding stalls
  useEffect(() => {
    if (webglUnsupported || reducedMotion || sceneReady) return;
    const safetyTimer = window.setTimeout(() => setSceneReady(true), 2500);
    return () => window.clearTimeout(safetyTimer);
  }, [webglUnsupported, reducedMotion, sceneReady]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);
  const elapsedRef = useRef(0);
  const isPausedRef = useRef(false);
  const soundEnabled = isPlaying && !isMuted;

  // Refs for left-side dynamic GSAP choreography (Phase V: Identity & About)
  const aboutBlockRef = useRef<HTMLDivElement | null>(null);
  const logoSlotRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const dividerLineRef = useRef<HTMLDivElement | null>(null);
  const welcomeTitleRef = useRef<HTMLHeadingElement | null>(null);
  const welcomeSubRef = useRef<HTMLParagraphElement | null>(null);
  const aboutCopyRef = useRef<HTMLParagraphElement | null>(null);
  const disciplinesRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);

  // Refs for unique Phase VI dynamic manifesto motion (with official VOSCOMO logo above)
  const manifestoBlockRef = useRef<HTMLDivElement | null>(null);
  const manifestoLogoRef = useRef<HTMLDivElement | null>(null);
  const manifestoRuleRef = useRef<HTMLDivElement | null>(null);
  const manifestoEyebrowRef = useRef<HTMLParagraphElement | null>(null);
  const manifestoLineRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const manifestoSubRef = useRef<HTMLParagraphElement | null>(null);

  // Refs for Phase X dynamic center-stage VOSCOMO logo sign-off over close-up
  const finaleLogoWrapRef = useRef<HTMLDivElement | null>(null);
  const finaleLogoRef = useRef<HTMLDivElement | null>(null);
  const finaleLineRef = useRef<HTMLDivElement | null>(null);

  const logoAnimatedRef = useRef(false);
  const welcomeAnimatedRef = useRef(false);
  const ctaAnimatedRef = useRef(false);
  const aboutRecededRef = useRef(false);
  const manifestoAnimatedRef = useRef(false);
  const manifestoExitedRef = useRef(false);
  const finaleLogoAnimatedRef = useRef(false);

  const logoTlRef = useRef<gsap.core.Timeline | null>(null);
  const welcomeTlRef = useRef<gsap.core.Timeline | null>(null);
  const manifestoTlRef = useRef<gsap.core.Timeline | null>(null);
  const finaleTlRef = useRef<gsap.core.Timeline | null>(null);
  const lastObservedElapsedRef = useRef(0);
  const lastAdvanceAtRef = useRef(typeof performance !== 'undefined' ? performance.now() : 0);

  const killAllIntroTweens = useCallback(() => {
    logoTlRef.current?.kill();
    welcomeTlRef.current?.kill();
    manifestoTlRef.current?.kill();
    finaleTlRef.current?.kill();
    logoTlRef.current = null;
    welcomeTlRef.current = null;
    manifestoTlRef.current = null;
    finaleTlRef.current = null;

    const nodes = [
      aboutBlockRef.current,
      logoSlotRef.current,
      wordmarkRef.current,
      dividerLineRef.current,
      welcomeTitleRef.current,
      welcomeSubRef.current,
      aboutCopyRef.current,
      disciplinesRef.current,
      ctaRef.current,
      manifestoBlockRef.current,
      manifestoLogoRef.current,
      manifestoRuleRef.current,
      manifestoEyebrowRef.current,
      manifestoSubRef.current,
      finaleLogoWrapRef.current,
      finaleLogoRef.current,
      finaleLineRef.current,
      ...manifestoLineRefs.current,
    ].filter(Boolean);
    if (nodes.length > 0) {
      gsap.killTweensOf(nodes);
    }
  }, []);

  useEffect(() => killAllIntroTweens, [killAllIntroTweens]);

  // Sync HUD timeline display at <= 10Hz with wall-clock fallback so words never stall if WebGL stalls
  useEffect(() => {
    if (reducedMotion) {
      elapsedRef.current = 13.5;
      setElapsed(13.5);
      return;
    }

    lastObservedElapsedRef.current = elapsedRef.current;
    lastAdvanceAtRef.current = performance.now();

    const timer = window.setInterval(() => {
      const now = performance.now();
      const prevObserved = lastObservedElapsedRef.current;
      const current = elapsedRef.current;

      if (current > prevObserved + 0.005) {
        lastObservedElapsedRef.current = current;
        lastAdvanceAtRef.current = now;
      } else if (!isPausedRef.current && (webglUnsupported || sceneReady)) {
        const stalledMs = now - lastAdvanceAtRef.current;
        if (webglUnsupported || stalledMs > 280) {
          const dt = Math.min(0.2, Math.max(0.05, stalledMs / 1000));
          elapsedRef.current = Math.min(INTRO_AUTO_END_SEC, elapsedRef.current + dt);
          lastObservedElapsedRef.current = elapsedRef.current;
          lastAdvanceAtRef.current = now;
        }
      }
      setElapsed(elapsedRef.current);
    }, 100);

    return () => window.clearInterval(timer);
  }, [reducedMotion, webglUnsupported, sceneReady]);



  const showSideLogo = reducedMotion || elapsed >= LOGO_REVEAL_SEC;
  const showWelcomeCopy = reducedMotion || elapsed >= WELCOME_COPY_SEC;
  const showEnterCta = reducedMotion || elapsed >= ENTER_CTA_SEC;
  const showManifesto = !reducedMotion && elapsed >= MANIFESTO_REVEAL_SEC;
  const hideManifesto = !reducedMotion && elapsed >= FINALE_SWEEP_START_SEC - 0.55;
  const showFinaleLogo = !reducedMotion && elapsed >= FINALE_LOGO_START_SEC;
  const closeUpProgress = reducedMotion ? 0 : computeFinaleCloseUp(elapsed);
  const exitFadeProgress = reducedMotion ? 0 : computeFinaleExitFade(elapsed);

  // Dynamic GSAP Left-Side Identity Reveal: VOSCOMO emblem + oversized kinetic wordmark
  useEffect(() => {
    const aboutBlock = aboutBlockRef.current;
    const el = logoSlotRef.current;
    const wordEl = wordmarkRef.current;
    const ruleEl = dividerLineRef.current;
    if (!el || !wordEl || !ruleEl) return;

    logoTlRef.current?.kill();
    gsap.killTweensOf([el, wordEl, ruleEl]);

    if (reducedMotion) {
      if (aboutBlock) {
        gsap.killTweensOf(aboutBlock);
        gsap.set(aboutBlock, { opacity: 1, y: 0, scale: 1 });
      }
      gsap.set([el, wordEl], { opacity: 1, x: 0, skewX: 0, clearProps: 'clipPath' });
      gsap.set(ruleEl, { opacity: 1, scaleX: 1 });
      logoAnimatedRef.current = true;
      return;
    }

    if (showSideLogo && !logoAnimatedRef.current) {
      logoAnimatedRef.current = true;
      if (aboutBlock && !showManifesto) {
        gsap.killTweensOf(aboutBlock);
        gsap.set(aboutBlock, { opacity: 1, y: 0, scale: 1 });
      }
      const tl = gsap.timeline({ defaults: { ease: 'expo.out', overwrite: 'auto' } });
      logoTlRef.current = tl;
      tl.fromTo(
        el,
        { opacity: 0, x: -34, scale: 0.94 },
        { opacity: 1, x: 0, scale: 1, duration: 0.95 },
      )
        .fromTo(
          wordEl,
          { opacity: 0, x: -46, skewX: -4, clipPath: 'inset(0 100% 0 0)' },
          {
            opacity: 1,
            x: 0,
            skewX: 0,
            clipPath: 'inset(0 0% 0 0)',
            duration: 1.05,
            clearProps: 'clipPath',
          },
          '-=0.72',
        )
        .fromTo(
          ruleEl,
          { opacity: 0, scaleX: 0 },
          { opacity: 1, scaleX: 1, duration: 0.8 },
          '-=0.58',
        );
    } else if (showSideLogo && logoAnimatedRef.current) {
      gsap.set([el, wordEl], { opacity: 1, x: 0, skewX: 0, clearProps: 'clipPath' });
      gsap.set(ruleEl, { opacity: 1, scaleX: 1 });
    } else if (!showSideLogo) {
      logoAnimatedRef.current = false;
      gsap.set(el, { opacity: 0, x: -34, scale: 0.94 });
      gsap.set(wordEl, { opacity: 0, x: -46, skewX: -4, clipPath: 'inset(0 100% 0 0)' });
      gsap.set(ruleEl, { opacity: 0, scaleX: 0 });
    }
  }, [showSideLogo, showManifesto, reducedMotion]);

  // Dynamic GSAP About Reveal on Left: Welcome headline, discipline tagline & studio story
  useEffect(() => {
    const titleEl = welcomeTitleRef.current;
    const subEl = welcomeSubRef.current;
    const aboutEl = aboutCopyRef.current;
    const discEl = disciplinesRef.current;
    if (!titleEl || !subEl || !aboutEl || !discEl) return;

    welcomeTlRef.current?.kill();
    gsap.killTweensOf([titleEl, subEl, aboutEl, discEl]);

    if (reducedMotion) {
      gsap.set([titleEl, subEl, aboutEl, discEl], { opacity: 1, x: 0, y: 0 });
      welcomeAnimatedRef.current = true;
      return;
    }

    if (showWelcomeCopy && !welcomeAnimatedRef.current) {
      welcomeAnimatedRef.current = true;
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', overwrite: 'auto' } });
      welcomeTlRef.current = tl;
      tl.fromTo(
        titleEl,
        { opacity: 0, x: -24, y: 26 },
        { opacity: 1, x: 0, y: 0, duration: 0.85 },
      )
        .fromTo(
          subEl,
          { opacity: 0, x: -18, y: 20 },
          { opacity: 1, x: 0, y: 0, duration: 0.78 },
          '-=0.55',
        )
        .fromTo(
          aboutEl,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.75 },
          '-=0.5',
        )
        .fromTo(
          discEl,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.65 },
          '-=0.45',
        );
    } else if (showWelcomeCopy && welcomeAnimatedRef.current) {
      gsap.set([titleEl, subEl, aboutEl, discEl], { opacity: 1, x: 0, y: 0 });
    } else if (!showWelcomeCopy) {
      welcomeAnimatedRef.current = false;
      gsap.set([titleEl, subEl, aboutEl, discEl], { opacity: 0, y: 22 });
    }
  }, [showWelcomeCopy, reducedMotion]);

  // Dynamic GSAP CTA entrance on left column
  useEffect(() => {
    const ctaEl = ctaRef.current;
    if (!ctaEl) return;

    gsap.killTweensOf(ctaEl);

    if (reducedMotion) {
      gsap.set(ctaEl, { opacity: 1, y: 0, x: 0 });
      ctaAnimatedRef.current = true;
      return;
    }

    if (showEnterCta && !ctaAnimatedRef.current) {
      ctaAnimatedRef.current = true;
      gsap.fromTo(
        ctaEl,
        { opacity: 0, x: -16, y: 16 },
        { opacity: 1, x: 0, y: 0, duration: 0.7, ease: 'power2.out', overwrite: 'auto' },
      );
    } else if (showEnterCta && ctaAnimatedRef.current) {
      gsap.set(ctaEl, { opacity: 1, x: 0, y: 0 });
    } else if (!showEnterCta) {
      ctaAnimatedRef.current = false;
      gsap.set(ctaEl, { opacity: 0, y: 16 });
    }
  }, [showEnterCta, reducedMotion]);

  // Unique Phase VI Choreography: About copy gracefully recedes, then official VOSCOMO
  // logo sweeps dynamically into the upper slot above the rising 3D manifesto lines.
  useEffect(() => {
    const aboutBlock = aboutBlockRef.current;
    const manifestoBlock = manifestoBlockRef.current;
    const mLogo = manifestoLogoRef.current;
    const rule = manifestoRuleRef.current;
    const eyebrow = manifestoEyebrowRef.current;
    const sub = manifestoSubRef.current;
    const lines = manifestoLineRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
    if (!aboutBlock || !manifestoBlock || !mLogo || !rule || !eyebrow || !sub) return;

    if (reducedMotion) {
      manifestoTlRef.current?.kill();
      gsap.killTweensOf([aboutBlock, manifestoBlock, mLogo, rule, eyebrow, sub, ...lines]);
      gsap.set(aboutBlock, { opacity: 1, y: 0, scale: 1 });
      gsap.set(manifestoBlock, { opacity: 0 });
      aboutRecededRef.current = false;
      manifestoAnimatedRef.current = false;
      manifestoExitedRef.current = false;
      return;
    }

    if (showManifesto && !aboutRecededRef.current) {
      aboutRecededRef.current = true;
      gsap.killTweensOf(aboutBlock);
      gsap.to(aboutBlock, {
        opacity: 0,
        y: -26,
        scale: 0.97,
        duration: 0.65,
        ease: 'power2.inOut',
        overwrite: 'auto',
      });
    } else if (!showManifesto && aboutRecededRef.current) {
      aboutRecededRef.current = false;
      gsap.killTweensOf(aboutBlock);
      gsap.set(aboutBlock, { opacity: 1, y: 0, scale: 1 });
    } else if (!showManifesto) {
      gsap.set(aboutBlock, { opacity: 1, y: 0, scale: 1 });
    }

    if (showManifesto && !manifestoAnimatedRef.current) {
      manifestoAnimatedRef.current = true;
      manifestoExitedRef.current = false;
      manifestoTlRef.current?.kill();
      gsap.killTweensOf([manifestoBlock, mLogo, rule, eyebrow, sub, ...lines]);
      gsap.set(manifestoBlock, { opacity: 1, y: 0 });
      const tl = gsap.timeline({ defaults: { ease: 'expo.out', overwrite: 'auto' } });
      manifestoTlRef.current = tl;
      tl.fromTo(
        mLogo,
        {
          opacity: 0,
          y: -28,
          scale: 0.84,
          rotateY: -18,
          transformPerspective: 800,
          transformOrigin: '0% 50%',
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateY: 0,
          duration: 0.92,
        },
      )
        .fromTo(
          rule,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, duration: 0.68 },
          '-=0.58',
        )
        .fromTo(
          eyebrow,
          { opacity: 0, y: 12, letterSpacing: '0.38em' },
          { opacity: 1, y: 0, letterSpacing: '0.24em', duration: 0.7 },
          '-=0.50',
        )
        .fromTo(
          lines,
          {
            yPercent: 118,
            rotateX: 52,
            opacity: 0,
            letterSpacing: '0.22em',
            transformPerspective: 900,
            transformOrigin: '50% 100%',
          },
          {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            letterSpacing: '0.07em',
            duration: 1.05,
            stagger: 0.16,
          },
          '-=0.42',
        )
        .fromTo(
          sub,
          { opacity: 0, y: 18, letterSpacing: '0.3em' },
          { opacity: 1, y: 0, letterSpacing: '0.16em', duration: 0.8 },
          '-=0.52',
        );
    } else if (!showManifesto) {
      manifestoTlRef.current?.kill();
      manifestoAnimatedRef.current = false;
      manifestoExitedRef.current = false;
      gsap.set(manifestoBlock, { opacity: 0, y: 0 });
      gsap.set(mLogo, { opacity: 0, y: -28, scale: 0.84, rotateY: -18 });
      gsap.set(rule, { scaleY: 0, opacity: 0 });
      gsap.set([eyebrow, sub], { opacity: 0 });
      gsap.set(lines, { yPercent: 118, opacity: 0, rotateX: 52 });
    }

    if (hideManifesto && !manifestoExitedRef.current && manifestoAnimatedRef.current) {
      manifestoExitedRef.current = true;
      gsap.to(manifestoBlock, {
        opacity: 0,
        y: -22,
        duration: 0.6,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    }
  }, [showManifesto, hideManifesto, reducedMotion]);

  // Phase X Choreography: Official VOSCOMO logo performs a refined dynamic center-stage
  // glide over the sculpted Greek marble close-up before smoothly entering the main page.
  useEffect(() => {
    const wrap = finaleLogoWrapRef.current;
    const logo = finaleLogoRef.current;
    const line = finaleLineRef.current;
    if (!wrap || !logo || !line) return;

    if (reducedMotion || !showFinaleLogo) {
      finaleTlRef.current?.kill();
      gsap.killTweensOf([wrap, logo, line]);
      finaleLogoAnimatedRef.current = false;
      gsap.set(wrap, { opacity: 0 });
      gsap.set(logo, { opacity: 0, scale: 0.84, x: -18, y: 16, rotateY: -16 });
      gsap.set(line, { scaleX: 0, opacity: 0 });
      return;
    }

    if (!finaleLogoAnimatedRef.current) {
      finaleLogoAnimatedRef.current = true;
      finaleTlRef.current?.kill();
      gsap.set(wrap, { opacity: 1 });
      const tl = gsap.timeline({ defaults: { overwrite: 'auto' } });
      finaleTlRef.current = tl;
      tl.fromTo(
        logo,
        {
          opacity: 0,
          scale: 0.82,
          x: -22,
          y: 18,
          rotateY: -16,
          transformPerspective: 900,
        },
        {
          opacity: 1,
          scale: 1.03,
          x: 6,
          y: -4,
          rotateY: 5,
          duration: 0.85,
          ease: 'expo.out',
        },
      )
        .fromTo(
          line,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.65, ease: 'power3.out' },
          '-=0.58',
        )
        .to(logo, {
          scale: 1.0,
          x: 0,
          y: -6,
          rotateY: 0,
          duration: 0.72,
          ease: 'power2.inOut',
        });
    }
  }, [showFinaleLogo, reducedMotion]);

  const handleFinish = useCallback(() => {
    // Keep the intro music running seamlessly into the main page for the full 30 seconds
    ensureStartedOnGesture();
    onComplete();
  }, [ensureStartedOnGesture, onComplete]);

  const handleReplay = useCallback(() => {
    killAllIntroTweens();
    logoAnimatedRef.current = false;
    welcomeAnimatedRef.current = false;
    ctaAnimatedRef.current = false;
    aboutRecededRef.current = false;
    manifestoAnimatedRef.current = false;
    manifestoExitedRef.current = false;
    finaleLogoAnimatedRef.current = false;
    elapsedRef.current = 0;
    lastObservedElapsedRef.current = 0;
    lastAdvanceAtRef.current = performance.now();
    if (aboutBlockRef.current) {
      gsap.set(aboutBlockRef.current, { opacity: 1, y: 0, scale: 1 });
    }
    setElapsed(0);
    replayMusic();
  }, [killAllIntroTweens, replayMusic]);

  const handleEnterWithSound = useCallback(() => {
    if (elapsedRef.current < 4) {
      handleReplay();
      return;
    }
    ensureStartedOnGesture();
  }, [ensureStartedOnGesture, handleReplay]);

  // Auto-advance smoothly after intro finishes if visitor watches full sequence
  useEffect(() => {
    if (!reducedMotion && elapsed >= INTRO_AUTO_END_SEC - 0.3) {
      const timeout = window.setTimeout(handleFinish, 350);
      return () => window.clearTimeout(timeout);
    }
  }, [elapsed, reducedMotion, handleFinish]);

  const stageLabel = getIntroStageLabel(elapsed);

  return (
    <section
      className="fixed inset-0 z-50 bg-[#020203] text-white overflow-hidden select-none flex flex-col"
      aria-label="VOSCOMO Classical Gallery Introduction"
      data-testid="statue-intro-overlay"
      data-elapsed={elapsed.toFixed(1)}
      data-logo-visible={showSideLogo ? '1' : '0'}
      data-welcome-visible={showWelcomeCopy ? '1' : '0'}
      data-manifesto-visible={showManifesto && !hideManifesto ? '1' : '0'}
      data-finale-closeup={closeUpProgress.toFixed(2)}
      data-finale-logo-visible={showFinaleLogo ? '1' : '0'}
      data-scene-ready={sceneReady || webglUnsupported || reducedMotion ? '1' : '0'}
      data-lockup-side="left"
      style={{ opacity: Math.max(0, 1 - exitFadeProgress) }}
    >
      {/* 3D WebGL Sculpted Marble Bust Stage (180° asymmetric chiaroscuro reveal -> glides RIGHT) */}
      {webglUnsupported || reducedMotion ? (
        <SceneFallback
          elapsedSec={elapsed}
          reducedMotion={reducedMotion}
          reason={reducedMotion ? 'reduced-motion' : 'webgl-unavailable'}
        />
      ) : (
        <StatueErrorBoundary
          onError={() => {
            setSceneReady(true);
            setWebglUnsupported(true);
          }}
          fallback={
            <SceneFallback
              elapsedSec={elapsed}
              reducedMotion={reducedMotion}
              reason="webgl-unavailable"
            />
          }
        >
          <StatueScene
            elapsedRef={elapsedRef}
            isPausedRef={isPausedRef}
            onWebGLUnsupported={() => {
              setSceneReady(true);
              setWebglUnsupported(true);
            }}
            onSceneReady={handleSceneReady}
          />
        </StatueErrorBoundary>
      )}

      {/* Fast CSS loading indicator while 3D statue textures and WebGL scene initialize */}
      {!webglUnsupported && !reducedMotion && (
        <div
          data-testid="intro-3d-loader"
          aria-live="polite"
          aria-hidden={sceneReady}
          className={`fixed inset-0 z-15 bg-[#020203] flex flex-col items-center justify-center px-6 transition-opacity duration-500 ${
            sceneReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <span className="font-display font-extrabold uppercase text-white tracking-[0.26em] text-lg sm:text-xl">
            VOSCOMO
          </span>
          <div className="mt-5 w-36 sm:w-44 h-[2px] bg-white/15 overflow-hidden">
            <div className="voscomo-loader-bar h-full w-1/2 bg-[#FF4D00]" />
          </div>
          <span className="mt-3 text-[10px] tracking-[0.22em] uppercase text-white/50">
            Preparing 3D Gallery
          </span>
        </div>
      )}

      {/* Seamless obsidian scrim so dynamic typography reads crisply beside the marble bust */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          showSideLogo ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'linear-gradient(90deg, rgba(2,2,3,0.92) 0%, rgba(2,2,3,0.62) 40%, rgba(2,2,3,0) 64%), linear-gradient(0deg, rgba(2,2,3,0.94) 0%, rgba(2,2,3,0.48) 40%, rgba(2,2,3,0) 66%)',
        }}
      />

      {/* Top minimal gallery controls */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-4 sm:px-10 pt-4 sm:pt-6 shrink-0">
        <div className="flex items-center gap-2 sm:gap-4 text-[10px] sm:text-xs tracking-[0.14em] sm:tracking-[0.18em] uppercase text-white/65 tabular-nums whitespace-nowrap min-w-0">
          <span className="truncate max-w-[140px] sm:max-w-none">{stageLabel}</span>
          <span aria-hidden="true" className="hidden sm:inline">/</span>
          <span className="hidden sm:inline">
            {Math.min(Math.ceil(INTRO_AUTO_END_SEC), Math.floor(elapsed)).toString().padStart(2, '0')}s
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            data-audio-toggle="true"
            data-testid="intro-sound-toggle"
            onClick={toggleMute}
            className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 min-h-[40px] text-xs tracking-wider uppercase text-white/80 hover:text-white border border-white/15 hover:border-white/40 transition-colors cursor-pointer whitespace-nowrap"
            aria-label={soundEnabled ? 'Mute intro music' : 'Play intro music'}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#FF4D00]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? 'Sound On' : needsGestureUnlock ? 'Play Sound' : 'Sound Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setReducedMotion((prev) => !prev)}
            className="hidden sm:inline-flex px-3.5 py-2 min-h-[40px] text-xs tracking-wider uppercase text-white/75 hover:text-white border border-white/15 hover:border-white/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            {reducedMotion ? 'Standard Motion' : 'Reduced Motion'}
          </button>

          <button
            type="button"
            onClick={handleFinish}
            data-testid="skip-intro-button"
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] text-xs font-medium tracking-[0.14em] uppercase bg-white text-[#0B0B0B] hover:bg-[#FF4D00] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Skip Intro</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split Stage: LEFT = VOSCOMO Identity -> Unique Manifesto Motion | RIGHT = 3D Bust */}
      <div className="relative z-10 flex-1 flex items-end md:items-center pointer-events-none px-5 sm:px-10 pb-6 md:pb-8">
        <div className="max-w-[1380px] w-full mx-auto grid grid-cols-1 md:grid-cols-12 items-end md:items-center gap-6">
          <div className="md:col-start-1 md:col-span-6 relative">
            {/* Phase V: Identity + About Block */}
            <div ref={aboutBlockRef} className="flex flex-col items-start text-left max-w-xl">
              {/* Emblem + Dynamic Oversized VOSCOMO Wordmark */}
              <div className="flex items-center gap-3 sm:gap-4 max-w-full">
                <div ref={logoSlotRef} className="shrink-0" style={{ opacity: 0 }}>
                  <VoscomoLogo variant="emblem" className="w-12 sm:w-16 md:w-20 aspect-[3/2]" />
                </div>
                <div
                  ref={wordmarkRef}
                  data-testid="intro-side-logo"
                  className="font-display font-extrabold uppercase text-white tracking-[0.1em] sm:tracking-[0.14em] leading-none text-[clamp(1.45rem,4.5vw,3.6rem)] whitespace-nowrap"
                  style={{ opacity: 0 }}
                >
                  VOSCOMO
                </div>
              </div>

              <div
                ref={dividerLineRef}
                aria-hidden="true"
                className="mt-4 mb-5 w-28 sm:w-36 h-[2px] bg-[#FF4D00] origin-left"
                style={{ opacity: 0 }}
              />

              {/* Dynamic Welcome Headline */}
              <h1
                ref={welcomeTitleRef}
                data-testid="intro-welcome-title"
                className="voscomo-headline font-display font-bold uppercase text-white tracking-[0.14em] leading-tight text-[clamp(1.05rem,2.1vw,1.65rem)]"
                style={{ opacity: 0 }}
              >
                Welcome to VOSCOMO Web
              </h1>

              {/* Core Positioning Subtitle */}
              <p
                ref={welcomeSubRef}
                data-testid="intro-welcome-subtitle"
                className="mt-2.5 text-xs sm:text-sm tracking-[0.16em] uppercase text-[#FF4D00] font-semibold"
                style={{ opacity: 0 }}
              >
                The world of photography, videography &amp; digital design.
              </p>

              {/* About VOSCOMO Studio Narrative */}
              <p
                ref={aboutCopyRef}
                data-testid="intro-about-copy"
                className="mt-4 text-sm sm:text-base text-[#EAEAEA]/85 leading-relaxed max-w-lg"
                style={{ opacity: 0 }}
              >
                An independent visual production house sculpting architectural cinema, editorial
                stills, refined video editing, and avant-garde digital flagships built to be
                remembered.
              </p>

              {/* Unboxed Editorial Discipline Index (Zero-Pill Rule) */}
              <div
                ref={disciplinesRef}
                className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs tracking-[0.16em] uppercase text-white/60"
                style={{ opacity: 0 }}
              >
                <span>01 · Motion &amp; Cinema</span>
                <span aria-hidden="true">/</span>
                <span>02 · Still Photography</span>
                <span aria-hidden="true">/</span>
                <span>03 · Digital Design</span>
              </div>

              {/* Enter Studio Action */}
              <div
                ref={ctaRef}
                className={`mt-6 ${
                  showEnterCta && !showManifesto ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
                style={{ opacity: 0 }}
              >
                <button
                  type="button"
                  onClick={handleFinish}
                  className="group inline-flex items-center gap-3 px-6 sm:px-7 py-3 min-h-[44px] bg-[#FF4D00] hover:bg-[#D94E1F] text-white text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Enter the VOSCOMO World</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>

            {/* Phase VI: Official VOSCOMO Logo above Unique 3D Masked Vertical Manifesto Reveal */}
            <div
              ref={manifestoBlockRef}
              data-testid="intro-manifesto-block"
              className="absolute inset-x-0 bottom-0 md:bottom-auto md:top-1/2 md:-translate-y-1/2 flex flex-col items-start gap-5 sm:gap-6 max-w-2xl"
              style={{ opacity: 0 }}
            >
              <div
                ref={manifestoLogoRef}
                data-testid="intro-manifesto-logo"
                className="shrink-0"
                style={{ opacity: 0 }}
              >
                <VoscomoLogo variant="lockup" className="w-32 sm:w-44 md:w-52 aspect-[3/2]" />
              </div>

              <div className="flex items-stretch gap-4 sm:gap-5">
                <div
                  ref={manifestoRuleRef}
                  aria-hidden="true"
                  className="w-[2px] bg-[#FF4D00] origin-top shrink-0"
                  style={{ opacity: 0 }}
                />
                <div className="flex flex-col items-start text-left">
                  <p
                    ref={manifestoEyebrowRef}
                    className="text-[10px] sm:text-xs font-semibold uppercase text-white/65 tracking-[0.24em]"
                    style={{ opacity: 0 }}
                  >
                    {MANIFESTO_EYEBROW}
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    {MANIFESTO_LINES.map((line, index) => (
                      <div key={line} className="overflow-hidden">
                        <span
                          ref={(el) => {
                            manifestoLineRefs.current[index] = el;
                          }}
                          className="block font-display font-extrabold uppercase text-white leading-[1.12] text-[clamp(1.05rem,2.1vw,1.72rem)]"
                          style={{ opacity: 0 }}
                        >
                          {line}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p
                    ref={manifestoSubRef}
                    className="mt-4 text-xs sm:text-sm uppercase text-[#FF4D00] font-semibold tracking-[0.16em]"
                    style={{ opacity: 0 }}
                  >
                    {MANIFESTO_SUBLINE}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Phase X: Center-Stage Dynamic VOSCOMO Logo Sign-Off over Close-Up Marble Bust */}
      <div
        ref={finaleLogoWrapRef}
        data-testid="intro-finale-logo"
        aria-hidden="true"
        className="fixed inset-0 z-20 flex flex-col items-center justify-center pointer-events-none px-6"
        style={{ opacity: 0 }}
      >
        <div ref={finaleLogoRef} style={{ opacity: 0 }}>
          <VoscomoLogo variant="lockup" className="w-52 sm:w-72 md:w-88 aspect-[3/2]" />
        </div>
        <div
          ref={finaleLineRef}
          className="mt-4 w-32 sm:w-44 h-[2px] bg-[#FF4D00] origin-center"
          style={{ opacity: 0 }}
        />
      </div>

      {/* Discreet one-tap sound unlock trigger shown strictly when browser blocks autoplay */}
      {needsGestureUnlock && !isPlaying && !isMuted && (
        <div
          className={`fixed inset-x-0 z-30 flex justify-center px-5 pointer-events-none ${
            showSideLogo ? 'top-16 md:top-auto md:bottom-16' : 'bottom-14 sm:bottom-16'
          }`}
        >
          <button
            type="button"
            data-audio-toggle="true"
            data-testid="enter-with-sound-button"
            onClick={handleEnterWithSound}
            className="group pointer-events-auto inline-flex items-center gap-2.5 px-5 py-2.5 min-h-[42px] bg-[#0B0B0B]/90 hover:bg-[#FF4D00] text-white border border-white/25 hover:border-[#FF4D00] text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#FF4D00] group-hover:text-white shrink-0 transition-colors" />
            <span>Enter with Sound</span>
          </button>
        </div>
      )}

      {/* Bottom timeline progress bar */}
      <div className="relative z-20 px-5 sm:px-10 pb-5 flex items-center justify-between gap-6 shrink-0">
        <div className="flex-1 h-[2px] bg-white/15 overflow-hidden">
          <div
            className="h-full bg-[#FF4D00] transition-all duration-150"
            style={{ width: `${Math.min(100, (elapsed / INTRO_AUTO_END_SEC) * 100)}%` }}
          />
        </div>
        {elapsed >= 8 && (
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-white/60 hover:text-white cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>
        )}
      </div>
    </section>
  );
};
