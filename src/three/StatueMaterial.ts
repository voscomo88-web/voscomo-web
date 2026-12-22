import * as THREE from 'three';

export interface StatueMaterialSet {
  marble: THREE.MeshPhysicalMaterial;
  hairMarble: THREE.MeshPhysicalMaterial;
  draperyMarble: THREE.MeshPhysicalMaterial;
  plinthBronze: THREE.MeshStandardMaterial;
  plinthStone: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createCarraraMaps(anisotropy: number): {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;

  // Fine museum stone monochrome tone (rich mid-ivory for deep chiaroscuro highlights)
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;
  ctx.fillStyle = '#c9c5bd';
  ctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 24; i++) {
    const x = ((i * 73) % size);
    const y = ((i * 137) % size);
    const r = 60 + (i % 5) * 28;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(155, 151, 144, 0.30)' : 'rgba(216, 212, 205, 0.32)');
    grad.addColorStop(1, 'rgba(201, 197, 189, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  for (let v = 0; v < 24; v++) {
    ctx.beginPath();
    bCtx.beginPath();
    let x = (v * 47) % size;
    let y = 0;
    ctx.moveTo(x, y);
    bCtx.moveTo(x, y);

    for (let step = 0; step <= 24; step++) {
      y = (step / 24) * size;
      x += Math.sin(step * 0.55 + v * 1.3) * 14 + Math.cos(step * 0.25 + v) * 6;
      ctx.lineTo(x, y);
      bCtx.lineTo(x, y);
    }

    ctx.strokeStyle = v % 3 === 0 ? 'rgba(92, 88, 84, 0.28)' : 'rgba(138, 134, 128, 0.20)';
    ctx.lineWidth = v % 4 === 0 ? 2.2 : 1.1;
    ctx.stroke();

    bCtx.strokeStyle = 'rgba(88, 88, 88, 0.38)';
    bCtx.lineWidth = 1.4;
    bCtx.stroke();
  }

  for (let g = 0; g < 1800; g++) {
    const gx = (g * 97) % size;
    const gy = (g * 53) % size;
    bCtx.fillStyle = g % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    bCtx.fillRect(gx, gy, 2, 1);
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(bumpCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = anisotropy;

  return { albedoMap, bumpMap, roughnessMap };
}

export function createStatueMaterials(anisotropy: number): StatueMaterialSet {
  const { albedoMap, bumpMap, roughnessMap } = createCarraraMaps(anisotropy);

  const marble = new THREE.MeshPhysicalMaterial({
    color: 0xd4d0c8,
    map: albedoMap,
    bumpMap,
    bumpScale: 0.024,
    roughnessMap,
    roughness: 0.50,
    metalness: 0.02,
    clearcoat: 0.02,
    clearcoatRoughness: 0.65,
    sheen: 0.06,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color(0xf2e6d8),
    envMapIntensity: 0.02,
  });

  const hairMarble = new THREE.MeshPhysicalMaterial({
    color: 0xbcb7ae,
    map: albedoMap,
    bumpMap,
    bumpScale: 0.032,
    roughness: 0.72,
    metalness: 0.02,
    envMapIntensity: 0.015,
  });

  const draperyMarble = new THREE.MeshPhysicalMaterial({
    color: 0xc5c1b8,
    map: albedoMap,
    bumpMap,
    bumpScale: 0.026,
    roughness: 0.62,
    metalness: 0.02,
    sheen: 0.08,
    sheenColor: new THREE.Color(0xebd8c3),
    envMapIntensity: 0.02,
  });

  const plinthBronze = new THREE.MeshStandardMaterial({
    color: 0x453d35,
    roughness: 0.28,
    metalness: 0.85,
    envMapIntensity: 0.65,
  });

  const plinthStone = new THREE.MeshStandardMaterial({
    color: 0x101012,
    roughness: 0.86,
    metalness: 0.04,
    bumpMap,
    bumpScale: 0.008,
    envMapIntensity: 0.04,
  });

  return {
    marble,
    hairMarble,
    draperyMarble,
    plinthBronze,
    plinthStone,
    dispose: () => {
      albedoMap.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      marble.dispose();
      hairMarble.dispose();
      draperyMarble.dispose();
      plinthBronze.dispose();
      plinthStone.dispose();
    },
  };
}
