import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSculptureBustStage } from './SculptureBustStage';
import { computeSculptureQualityProfile } from './qualityProfile';
import {
  computeAsymmetricTurnProgress,
  computeFinaleCloseUp,
  computeFinaleCraneDrop,
  computeFinaleSweepProgress,
  computeIdleBreathWeight,
  computeSideLockupShift,
  FINALE_LOGO_START_SEC,
  INTRO_AUTO_END_SEC,
  smoothstep01,
} from './rotationCurve';
import { VOSCOMO_ASSETS } from '../lib/media';

interface StatueSceneProps {
  elapsedRef: React.MutableRefObject<number>;
  isPausedRef: React.MutableRefObject<boolean>;
  onWebGLUnsupported: () => void;
  onSceneReady?: () => void;
  onTimelineFrame?: (elapsedSec: number) => void;
}

// Reusable scratch vectors (zero GC per frame)
const _camPos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();
const _finalePos = new THREE.Vector3();
const _finaleLookAt = new THREE.Vector3();
const _closePos = new THREE.Vector3();
const _closeLookAt = new THREE.Vector3();

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export const StatueScene: React.FC<StatueSceneProps> = ({
  elapsedRef,
  isPausedRef,
  onWebGLUnsupported,
  onSceneReady,
  onTimelineFrame,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onUnsupportedRef = useRef(onWebGLUnsupported);
  onUnsupportedRef.current = onWebGLUnsupported;
  const onSceneReadyRef = useRef(onSceneReady);
  onSceneReadyRef.current = onSceneReady;
  const onTimelineFrameRef = useRef(onTimelineFrame);
  onTimelineFrameRef.current = onTimelineFrame;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) {
      onUnsupportedRef.current();
      return;
    }

    const initialWidth = container.clientWidth || window.innerWidth;
    const initialHeight = container.clientHeight || window.innerHeight;
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    const deviceMemoryGb = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const qualityProfile = computeSculptureQualityProfile({
      viewportWidth: initialWidth,
      devicePixelRatio: window.devicePixelRatio || 1,
      isSoftwareGl,
      isTouchDevice,
      deviceMemoryGb,
    });

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: qualityProfile.antialias,
        powerPreference: qualityProfile.powerPreference,
        alpha: false,
        stencil: false,
        preserveDrawingBuffer: false,
      });
    } catch {
      onUnsupportedRef.current();
      return;
    }

    // Custom bust shader performs exact linear ACES Filmic tone mapping + sRGB encode; no shadow map pass needed
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = qualityProfile.shadowsEnabled;
    renderer.setPixelRatio(qualityProfile.maxPixelRatio);
    renderer.setSize(initialWidth, initialHeight);
    renderer.setClearColor(0x020203, 1);

    container.appendChild(renderer.domElement);
    container.dataset.renderTier = qualityProfile.tier;
    container.dataset.dpr = String(qualityProfile.maxPixelRatio);
    container.dataset.renderPaused = 'false';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020203);

    const camera = new THREE.PerspectiveCamera(36, initialWidth / initialHeight, 0.1, 30);

    const maxAnisotropy = Math.min(
      qualityProfile.anisotropyCap,
      renderer.capabilities.getMaxAnisotropy(),
    );
    let textureLoaded = false;
    let readyNotified = false;
    const notifyReadyOnce = () => {
      if (readyNotified || disposed) return;
      readyNotified = true;
      onSceneReadyRef.current?.();
    };

    const bustStage = createSculptureBustStage({
      imageUrl: VOSCOMO_ASSETS.statueReference,
      anisotropy: maxAnisotropy,
      profile: qualityProfile,
      onLoaded: () => {
        textureLoaded = true;
        // Render one immediate textured frame before hiding the loading indicator
        renderer.render(scene, camera);
        notifyReadyOnce();
      },
      onError: () => {
        notifyReadyOnce();
        onUnsupportedRef.current();
      },
    });
    scene.add(bustStage.group);

    let disposed = false;
    let inView = true;
    let frameId = 0;
    let lastTimestamp = performance.now();
    let lastRenderAt = 0;
    let viewportWidth = initialWidth;
    let isMobileViewport = viewportWidth < 768;
    bustStage.setViewportAspect(isMobileViewport);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onUnsupportedRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      viewportWidth = w;
      isMobileViewport = w < 768;
      bustStage.setViewportAspect(isMobileViewport);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const syncLoopState = () => {
      if (disposed) return;
      const shouldPause = document.hidden || !inView;
      container.dataset.renderPaused = shouldPause ? 'true' : 'false';
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (!shouldPause) {
        lastTimestamp = performance.now();
        lastRenderAt = 0;
        tick(lastTimestamp);
      }
    };

    const handleVisibilityChange = () => syncLoopState();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          syncLoopState();
        },
        { threshold: 0.01 },
      );
      intersectionObserver.observe(container);
    }

    function afterDraw(cb: () => void): void {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    // Tolerance prevents 60Hz mobile panels (~16.67ms cadence with slight rAF jitter)
    // from skipping every other frame and dropping to 30fps, while capping 120Hz phones near 60fps.
    const minFrameGapMs =
      qualityProfile.frameIntervalMs > 0 ? Math.max(0, qualityProfile.frameIntervalMs - 3.5) : 0;
    const maxDeltaSec = isSoftwareGl ? 0.45 : 0.06;

    function tick(now: number = performance.now()): void {
      if (disposed || document.hidden || !inView) return;
      if (minFrameGapMs > 0 && lastRenderAt > 0 && now - lastRenderAt < minFrameGapMs) {
        frameId = requestAnimationFrame(tick);
        return;
      }
      lastRenderAt = now;
      const dt = Math.min(maxDeltaSec, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      if (textureLoaded && !isPausedRef.current) {
        elapsedRef.current = Math.min(INTRO_AUTO_END_SEC, elapsedRef.current + dt);
      }

      const t = elapsedRef.current;
      onTimelineFrameRef.current?.(t);

      const turnProgress = computeAsymmetricTurnProgress(t);
      const sideShift = computeSideLockupShift(t);
      const camZoom = smoothstep01((t - 0.25) / 6.8);
      const craneDrop = computeFinaleCraneDrop(t);
      const sweepProgress = computeFinaleSweepProgress(t);
      const closeUp = computeFinaleCloseUp(t);
      const logoDim = smoothstep01((t - FINALE_LOGO_START_SEC) / 0.85);
      const breathWeight = computeIdleBreathWeight(sideShift, craneDrop);

      bustStage.update(t, turnProgress, sideShift, {
        craneDrop,
        sweepProgress,
        closeUp,
        logoDim,
        breathWeight,
      });

      // Phase 1-3: gentle orbital sweep -> lock bust heroically on the RIGHT
      const camAzimuth = THREE.MathUtils.lerp(0.20, isMobileViewport ? 0.0 : 0.02, turnProgress);
      const startDist = isMobileViewport ? 6.1 : 5.25;
      const midDist = isMobileViewport ? 5.65 : 4.88;
      const lockDist = isMobileViewport ? 6.6 : 5.02;
      const dist =
        THREE.MathUtils.lerp(startDist, midDist, camZoom) +
        (lockDist - midDist) * sideShift;

      const lateralShift = (isMobileViewport ? 0.0 : -1.24) * sideShift;
      const idleDriftX = Math.sin(t * 0.34) * 0.038 * breathWeight;
      const camY = THREE.MathUtils.lerp(0.14, 0.02, turnProgress);

      _lookAt.set(lateralShift, isMobileViewport ? 0.04 * sideShift : -0.02, 0.06);
      _camPos.set(
        lateralShift + Math.sin(camAzimuth) * dist + idleDriftX,
        camY,
        Math.cos(camAzimuth) * dist,
      );

      // Phase 4: dramatic low-left angled crane swoop -> RIGHT (slow first half, fast second half)
      if (craneDrop > 0) {
        const startX = isMobileViewport ? -1.05 : -1.86;
        const endX = isMobileViewport ? 0.92 : 1.48;
        const startY = isMobileViewport ? -0.84 : -0.96;
        const endY = isMobileViewport ? 0.22 : 0.22;
        const startZ = isMobileViewport ? 5.35 : 4.08;
        const endZ = isMobileViewport ? 4.72 : 3.56;

        // Slight crane arc bowing gently forward mid-sweep for authentic dolly feel
        const arcZ = -Math.sin(sweepProgress * Math.PI) * 0.36;
        _finalePos.set(
          THREE.MathUtils.lerp(startX, endX, sweepProgress),
          THREE.MathUtils.lerp(startY, endY, sweepProgress),
          THREE.MathUtils.lerp(startZ, endZ, sweepProgress) + arcZ,
        );
        _finaleLookAt.set(
          THREE.MathUtils.lerp(-0.18, 0.16, sweepProgress),
          THREE.MathUtils.lerp(0.28, 0.10, sweepProgress),
          0.08,
        );

        _camPos.lerp(_finalePos, craneDrop);
        _lookAt.lerp(_finaleLookAt, craneDrop);
      }

      // Phase 5: smooth dynamic close-up push-in toward the Greek marble face (pure obsidian void)
      if (closeUp > 0) {
        const closeDrift = Math.sin((t - 18.1) * 0.85) * 0.06;
        _closePos.set(
          (isMobileViewport ? 0.16 : 0.22) + closeDrift,
          isMobileViewport ? 0.42 : 0.36,
          isMobileViewport ? 3.22 : 2.38,
        );
        _closeLookAt.set(
          isMobileViewport ? 0.02 : 0.04,
          isMobileViewport ? 0.44 : 0.42,
          0.14,
        );
        _camPos.lerp(_closePos, closeUp);
        _lookAt.lerp(_closeLookAt, closeUp);
      }

      camera.position.copy(_camPos);
      camera.lookAt(_lookAt);

      // Subtle cinema Dutch roll during the low-left angle that levels out cleanly in close-up
      const dutchRoll =
        craneDrop *
        THREE.MathUtils.lerp(0.072, -0.025, sweepProgress) *
        (1 - closeUp * 0.88);
      camera.rotation.z += dutchRoll;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick(performance.now());

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      intersectionObserver?.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      bustStage.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [elapsedRef, isPausedRef]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full bg-[#020203]"
      data-testid="statue-webgl-stage"
      aria-hidden="true"
    />
  );
};
