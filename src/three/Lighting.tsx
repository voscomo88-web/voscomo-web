import * as THREE from 'three';

export interface GalleryLightingRig {
  keyLight: THREE.DirectionalLight;
  fillLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  backKeyLight: THREE.DirectionalLight;
  crownLight: THREE.PointLight;
  updateForTimeline: (elapsedSec: number) => void;
}

/**
 * Dramatic chiaroscuro museum raking lighting rig engineered for a full 180-degree
 * camera orbit around the classical marble sculpture:
 * - Strong side-raking warm key carves crisp shadows across 6-pack abs, pecs, nose & curls.
 * - Ultra-low obsidian cool fill preserves deep museum shadow contrast in recesses.
 */
export function createGalleryLighting(
  scene: THREE.Scene,
  isSoftwareGl: boolean,
): GalleryLightingRig {
  const keyLight = new THREE.DirectionalLight(0xfff1de, 0);
  keyLight.position.set(3.85, 2.55, 1.35);
  keyLight.target.position.set(0, 1.04, 0);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -1.6;
    keyLight.shadow.camera.right = 1.6;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -0.4;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 10;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);
  scene.add(keyLight.target);

  // Raking posterior light illuminating back spine furrow & calves during slow 0-90 deg sweep
  const backKeyLight = new THREE.DirectionalLight(0xffe7cf, 0);
  backKeyLight.position.set(2.9, 2.35, -3.1);
  backKeyLight.target.position.set(0, 1.08, 0);
  scene.add(backKeyLight);
  scene.add(backKeyLight.target);

  // Ultra-low obsidian cool fill preserves dramatic marble chiaroscuro
  const fillLight = new THREE.HemisphereLight(0x4a5b75, 0x030304, 0);
  scene.add(fillLight);

  // Crisp silhouette edge rim light separating sculpture from dark background
  const rimLight = new THREE.DirectionalLight(0xffe1c4, 0);
  rimLight.position.set(-3.1, 2.4, -2.2);
  scene.add(rimLight);

  const crownLight = new THREE.PointLight(0xfff0db, 0, 5.2, 2.0);
  crownLight.position.set(0.85, 2.55, 0.75);
  scene.add(crownLight);

  function smoothstep(edge0: number, edge1: number, x: number): number {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function updateForTimeline(elapsedSec: number): void {
    const crownIn = smoothstep(0.05, 1.4, elapsedSec);
    const fullIn = smoothstep(0.7, 2.8, elapsedSec);
    const frontOrbitPhase = smoothstep(5.4, 7.6, elapsedSec);
    const sideGalleryPhase = smoothstep(7.4, 9.0, elapsedSec);

    keyLight.intensity = 1.45 * fullIn + 1.85 * frontOrbitPhase;
    keyLight.target.position.y = THREE.MathUtils.lerp(1.36, 1.04, fullIn);
    keyLight.target.updateMatrixWorld();

    // Fade back key right down as camera reaches frontal view so chiaroscuro shadows deepen
    backKeyLight.intensity = 2.0 * crownIn * (1 - 0.86 * frontOrbitPhase);

    crownLight.intensity = 1.15 * crownIn * (1 - 0.25 * sideGalleryPhase);
    fillLight.intensity = 0.048 * fullIn;
    rimLight.intensity = 1.05 * crownIn + 1.35 * sideGalleryPhase;
  }

  return {
    keyLight,
    fillLight,
    rimLight,
    backKeyLight,
    crownLight,
    updateForTimeline,
  };
}
