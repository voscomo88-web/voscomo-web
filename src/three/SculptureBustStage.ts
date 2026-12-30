import * as THREE from 'three';
import type { SculptureQualityProfile } from './qualityProfile';

export interface FinaleMotionState {
  craneDrop: number;
  sweepProgress: number;
  closeUp: number;
  logoDim: number;
  breathWeight?: number;
}

export interface SculptureBustHandle {
  group: THREE.Group;
  update: (
    elapsedSec: number,
    turnProgress: number,
    sideShift: number,
    finale?: FinaleMotionState,
  ) => void;
  setViewportAspect: (isMobile: boolean) => void;
  dispose: () => void;
}

const VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform sampler2D uMaskMap;
  uniform float uDepthScale;
  uniform float uCurveAmount;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;
  varying vec3 vSurfNormal;
  varying float vDepth;
  varying float vEdgeCurveSlope;

  void main() {
    vUv = uv;

    // Sample macro-smoothed sculpted depth (0 = void, 1 = nearest marble plane)
    float depth = texture2D(uDepthMap, uv).r;
    float mask = texture2D(uMaskMap, uv).r;

    // Subtle cylindrical bust wrap so bare shoulder & draped cloak curve naturally back
    float xCentered = uv.x * 2.0 - 1.0;
    float wrapZ = -(xCentered * xCentered) * uCurveAmount;

    // Analytical slope of wrap curve for rock-solid tangent frame without derivative noise
    vEdgeCurveSlope = -2.0 * xCentered * uCurveAmount;

    vec3 pos = position;
    pos.z += depth * uDepthScale * mask + wrapZ;

    // Very gentle vertical head/chest sculptural pitch curvature
    float yCentered = uv.y - 0.52;
    pos.z -= (yCentered * yCentered) * (uCurveAmount * 0.18);

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    vec3 localNormal = normalize(vec3(-vEdgeCurveSlope * 0.72, yCentered * 0.12, 1.0));
    vSurfNormal = normalize(mat3(modelMatrix) * localNormal);
    vDepth = depth;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAlbedoMap;
  uniform sampler2D uNormalMap;
  uniform sampler2D uMaskMap;
  uniform sampler2D uDepthMap;
  uniform float uElapsed;
  uniform float uTurnProgress;
  uniform float uKeyAzimuth;
  uniform float uKeyElevation;
  uniform float uRevealAmount;
  uniform float uRimBoost;
  uniform float uSideShift;
  uniform float uExposure;
  uniform float uLogoDim;
  uniform float uEnableGrain;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;
  varying vec3 vSurfNormal;
  varying float vDepth;
  varying float vEdgeCurveSlope;

  // ACES Filmic tone mapping (Narkowicz fitted curve)
  vec3 acesToneMap(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  // Subtle hash grain for medium-format film texture and dark-gradient dither
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec3 texSrgb = texture2D(uAlbedoMap, vUv).rgb;
    float mask = texture2D(uMaskMap, vUv).r;
    float depth = texture2D(uDepthMap, vUv).r;

    // Gentle bottom feather so the sculpted chest & cloak emerge seamlessly from obsidian void
    float bottomFeather = smoothstep(0.0, 0.085, vUv.y);
    float topFeather = smoothstep(1.0, 0.955, vUv.y);
    float leftFeather = smoothstep(0.0, 0.025, vUv.x);
    float rightFeather = smoothstep(0.0, 0.025, 1.0 - vUv.x);
    float edgeMask = bottomFeather * topFeather * leftFeather * rightFeather;

    // Linearize sRGB input plate for physically accurate color science
    vec3 plateLinear = pow(max(texSrgb, vec3(0.0)), vec3(2.2));
    float luma = dot(plateLinear, vec3(0.2126, 0.7152, 0.0715));

    // Gentle, dry-stone sculpted normal perturbation (prevents wet/plastic shiny creases)
    vec3 mapN = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;
    vec3 N = normalize(vSurfNormal + vec3(mapN.x * 0.56, mapN.y * 0.56, 0.0));
    vec3 V = normalize(vViewDir);

    // Sweeping 180-degree directional key light vector
    float az = uKeyAzimuth;
    float el = uKeyElevation;
    vec3 keyDir = normalize(vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el)));

    // Opposing delicate cool-silver rim light separating curls & shoulder from obsidian void
    vec3 rimDir = normalize(vec3(-0.72, 0.45, -0.52));

    // Soft wrap-diffuse marble scatter (authentic Carrara stone luminosity)
    float ndlKey = dot(N, keyDir);
    float wrapKey = max(0.0, (ndlKey + 0.52) / 1.52);

    // Dry satin marble specular — chained multiplies avoid pow() cost on mobile GPUs
    vec3 H = normalize(keyDir + V);
    float ndh = max(0.0, dot(N, H));
    float ndh2 = ndh * ndh;
    float ndh4 = ndh2 * ndh2;
    float ndh8 = ndh4 * ndh4;
    float spec = (ndh8 * ndh4 * ndh2) * smoothstep(0.08, 0.55, luma) * 0.14;

    // Controlled razor-fine rim strictly on raised hair curls & stone edge (no foggy halo)
    float ndv = max(0.0, dot(N, V));
    float invV = max(0.0, 1.0 - ndv);
    float fresnel = invV * invV * invV * sqrt(invV);
    float rimMask = smoothstep(0.04, 0.25, luma);
    float rimLight = fresnel * rimMask * (0.35 + 0.65 * max(0.0, dot(N, rimDir) + 0.25));

    // Asymmetric 180° sweeping reveal light envelope across the sculpture x-axis
    // During 0°->90° slow: emerges from right-rim profile across curls, face & chest
    // During 90°->180° fast: whips decisively open to full heroic chiaroscuro illumination
    float sweepCenter = mix(1.04, -0.20, smoothstep(0.0, 1.0, uTurnProgress));
    float sweepWidth = mix(0.46, 1.75, smoothstep(0.12, 0.90, uTurnProgress));
    float sweepMask = 1.0 - smoothstep(0.0, sweepWidth, abs(vUv.x - sweepCenter) * 0.80);
    float openMask = smoothstep(0.36, 0.95, uTurnProgress);
    float directionalExposure = mix(
      0.26 + 0.74 * max(sweepMask, rimLight * 0.65),
      1.0,
      openMask
    );

    // Museum-grade monochrome Carrara marble color science:
    // - True pitch-black obsidian crevices (matches #020203 background)
    // - Neutral cool-silver stone midtones (faithful to the reference photograph)
    // - Subtle warm-ivory sheen on brightest highlights with smooth rolloff
    vec3 coolShadowTint = vec3(0.95, 0.965, 0.99);
    vec3 warmHighlightTint = vec3(1.015, 0.995, 0.97);
    vec3 stoneTint = mix(coolShadowTint, warmHighlightTint, smoothstep(0.06, 0.55, luma));

    // Neutralized plate preserving authentic mineral variation & velvety silver-gray midtones
    vec3 calibratedBase = mix(vec3(luma), plateLinear, 0.10) * stoneTint;
    calibratedBase = mix(calibratedBase, pow(max(calibratedBase, vec3(0.0001)), vec3(0.86)), 0.42);

    // Balanced gallery gain keeping facial planes, SCM tendon, pectorals, abs & cloak folds luminous
    float litGain = mix(0.62, 1.38, smoothstep(0.0, 0.85, uTurnProgress));
    float keyMod = mix(0.72, 1.08, wrapKey);

    vec3 color =
      calibratedBase * litGain * keyMod * directionalExposure * uRevealAmount;

    // Subtle matte highlight lift in upper midtones matching real studio key exposure
    color += warmHighlightTint * spec * (0.30 + 0.70 * uRevealAmount) * directionalExposure;
    color += vec3(0.84, 0.87, 0.92) * rimLight * uRimBoost * 0.34;

    // Gentle clarity boost when locked beside left-side typography
    color *= mix(1.0, 1.08, uSideShift) * uExposure * edgeMask * mask;

    // Gentle museum dim settle only behind the closing center VOSCOMO logo (no white blast)
    float dimFactor = mix(1.0, 0.34, clamp(uLogoDim, 0.0, 1.0));
    color *= dimFactor;

    // Alpha cleanly eliminates pure black rectangular edges while preserving interior shadows
    float alpha = clamp(mask * edgeMask * smoothstep(0.002, 0.05, luma + 0.028), 0.0, 1.0);

    // ACES Filmic tone mapping + calibrated exposure + linear -> sRGB encode
    vec3 mapped = acesToneMap(color * 1.82);
    vec3 srgb = pow(max(mapped, vec3(0.0)), vec3(1.0 / 2.2));

    // Subtle organic medium-format grain & anti-banding dither (skipped on mobile GPUs for speed)
    if (uEnableGrain > 0.5) {
      float grain = (hash12(gl_FragCoord.xy + fract(uElapsed * 0.17) * 97.0) - 0.5) * 0.012;
      srgb = clamp(srgb + grain * smoothstep(0.03, 0.22, alpha * max(srgb.r, srgb.b)), 0.0, 1.0);
    }

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(srgb, alpha);
  }
`;

// Precomputed sRGB -> linear LUT eliminates millions of Math.pow calls on startup
const SRGB_TO_LINEAR_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  SRGB_TO_LINEAR_LUT[i] = Math.pow(i / 255, 2.2);
}

function separableBoxBlur(
  src: Float32Array,
  width: number,
  height: number,
  radius: number,
  temp: Float32Array,
): Float32Array {
  const dst = new Float32Array(src.length);
  const inv = 1 / (radius * 2 + 1);

  for (let y = 0; y < height; y++) {
    const row = y * width;
    let sum = 0;
    for (let dx = -radius; dx <= radius; dx++) {
      const x = Math.max(0, Math.min(width - 1, dx));
      sum += src[row + x];
    }
    for (let x = 0; x < width; x++) {
      temp[row + x] = sum * inv;
      const xRemove = Math.max(0, x - radius);
      const xAdd = Math.min(width - 1, x + radius + 1);
      sum += src[row + xAdd] - src[row + xRemove];
    }
  }

  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let dy = -radius; dy <= radius; dy++) {
      const y = Math.max(0, Math.min(height - 1, dy));
      sum += temp[y * width + x];
    }
    for (let y = 0; y < height; y++) {
      dst[y * width + x] = sum * inv;
      const yRemove = Math.max(0, y - radius);
      const yAdd = Math.min(height - 1, y + radius + 1);
      sum += temp[yAdd * width + x] - temp[yRemove * width + x];
    }
  }

  return dst;
}

/**
 * Generates an anatomical crop, smoothed marble depth map, crisp interior silhouette mask,
 * and tangent-space Sobel normal map directly from the supplied chiaroscuro bust plate.
 */
function buildSculptureMaps(
  img: HTMLImageElement,
  anisotropy: number,
  profile: SculptureQualityProfile,
): {
  albedoMap: THREE.CanvasTexture;
  depthMap: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  maskMap: THREE.DataTexture;
  aspect: number;
} {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;

  // Measure real statue bounds on a lightweight scan canvas so we crop empty top headroom
  // without ever distorting the true anatomical aspect ratio.
  const scanW = 160;
  const scanH = Math.round((scanW * natH) / natW);
  const scanCanvas = document.createElement('canvas');
  scanCanvas.width = scanW;
  scanCanvas.height = scanH;
  const scanCtx = scanCanvas.getContext('2d')!;
  scanCtx.drawImage(img, 0, 0, scanW, scanH);
  const scanPixels = scanCtx.getImageData(0, 0, scanW, scanH).data;

  let topRow = Math.round(scanH * 0.34);
  for (let y = 0; y < scanH; y++) {
    let brightCount = 0;
    for (let x = 0; x < scanW; x++) {
      const idx = (y * scanW + x) * 4;
      const luma =
        0.2126 * scanPixels[idx] +
        0.7152 * scanPixels[idx + 1] +
        0.0722 * scanPixels[idx + 2];
      if (luma > 22) brightCount++;
    }
    if (brightCount >= 4) {
      topRow = Math.max(0, y - Math.round(scanH * 0.055));
      break;
    }
  }

  const cropY = Math.round((topRow / scanH) * natH);
  const cropH = Math.max(1, natH - cropY);
  const aspect = natW / cropH;

  // Build cropped albedo canvas sized to device quality tier (dramatically faster on mobile)
  const albedoW = Math.min(profile.albedoWidth, natW);
  const albedoH = Math.round(albedoW / aspect);
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = albedoW;
  albedoCanvas.height = albedoH;
  const aCtx = albedoCanvas.getContext('2d')!;
  aCtx.drawImage(img, 0, cropY, natW, cropH, 0, 0, albedoW, albedoH);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = anisotropy;
  albedoMap.minFilter = profile.tier === 'mobile' ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
  albedoMap.magFilter = THREE.LinearFilter;
  albedoMap.generateMipmaps = profile.tier !== 'mobile';
  albedoMap.wrapS = THREE.ClampToEdgeWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;

  // Process linear luminance for depth, mask, and Sobel normal maps
  const procW = Math.min(profile.procWidth, natW);
  const procH = Math.round(procW / aspect);
  const procCanvas = document.createElement('canvas');
  procCanvas.width = procW;
  procCanvas.height = procH;
  const pCtx = procCanvas.getContext('2d')!;
  pCtx.drawImage(img, 0, cropY, natW, cropH, 0, 0, procW, procH);
  const imgData = pCtx.getImageData(0, 0, procW, procH).data;

  const count = procW * procH;
  const lumaRaw = new Float32Array(count);
  const maskRaw = new Float32Array(count);
  const blurTemp = new Float32Array(count);
  // Precompute perceptual threshold in linear space (0.032^2.2 ≈ 0.00051)
  const maskThreshLinear = Math.pow(0.032, 2.2);

  for (let i = 0; i < count; i++) {
    const p = i * 4;
    const r = SRGB_TO_LINEAR_LUT[imgData[p]];
    const g = SRGB_TO_LINEAR_LUT[imgData[p + 1]];
    const b = SRGB_TO_LINEAR_LUT[imgData[p + 2]];
    const l = Math.min(1, 0.2126 * r + 0.7152 * g + 0.0722 * b);
    lumaRaw[i] = l;
    // Perceptual silhouette threshold (keeps deep sculpted stone hollows opaque)
    maskRaw[i] = l > maskThreshLinear ? 1 : Math.pow(l, 1 / 2.2) / 0.032;
  }

  // Dilate + soften mask so dark eyes, nostrils & cloak folds stay completely solid marble
  const scaleRadius = (r: number) => Math.max(1, Math.round(r * profile.blurScale));
  let maskBlur = separableBoxBlur(maskRaw, procW, procH, scaleRadius(5), blurTemp);
  maskBlur = separableBoxBlur(maskBlur, procW, procH, scaleRadius(3), blurTemp);
  const maskData = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) {
    const solid = Math.min(1, Math.max(0, Math.max(maskRaw[i], maskBlur[i] * 1.45)));
    const v = Math.round(solid * 255);
    const o = i * 4;
    maskData[o] = v;
    maskData[o + 1] = v;
    maskData[o + 2] = v;
    maskData[o + 3] = 255;
  }

  // Multi-scale anatomical depth field (smooth macro volume + preserved micro relief)
  const macro1 = separableBoxBlur(lumaRaw, procW, procH, scaleRadius(14), blurTemp);
  const macro2 = separableBoxBlur(macro1, procW, procH, scaleRadius(10), blurTemp);
  const midBlur = separableBoxBlur(lumaRaw, procW, procH, scaleRadius(3), blurTemp);

  const depthData = new Uint8Array(count * 4);
  const normalHeight = new Float32Array(count);

  for (let y = 0; y < procH; y++) {
    const vNorm = 1 - y / Math.max(1, procH - 1); // 0 = bottom, 1 = top
    for (let x = 0; x < procW; x++) {
      const i = y * procW + x;
      const uNorm = x / Math.max(1, procW - 1);
      // Gentle anatomical dome lifting center torso/head plane subtly forward
      const dx = (uNorm - 0.50) * 1.85;
      const dy = (vNorm - 0.48) * 1.65;
      const dome = Math.max(0, 1 - (dx * dx * 0.48 + dy * dy * 0.36));

      const relief = Math.min(1, macro2[i] * 0.68 + midBlur[i] * 0.32);
      const sculptDepth = Math.min(1, (0.34 * dome + 0.66 * Math.sqrt(relief)) * (maskData[i * 4] / 255));

      const o = i * 4;
      const dv = Math.round(sculptDepth * 255);
      depthData[o] = dv;
      depthData[o + 1] = dv;
      depthData[o + 2] = dv;
      depthData[o + 3] = 255;

      // Crisp fine-detail height map for tangent-space Sobel normal generation
      normalHeight[i] = 0.58 * Math.sqrt(lumaRaw[i]) + 0.42 * midBlur[i];
    }
  }

  // Sobel tangent-space normal map capturing delicate marble carving without glossy creases
  const normalData = new Uint8Array(count * 4);
  const normalStrength = 1.35;
  const sampleH = (x: number, y: number): number => {
    const cx = Math.max(0, Math.min(procW - 1, x));
    const cy = Math.max(0, Math.min(procH - 1, y));
    return normalHeight[cy * procW + cx];
  };

  for (let y = 0; y < procH; y++) {
    for (let x = 0; x < procW; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      // Invert Y derivative because canvas Y grows downward while UV.y grows upward
      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * normalStrength;
      const dY = -(bl + 2 * b + br - (tl + 2 * t + tr)) * normalStrength;
      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);

      const o = (y * procW + x) * 4;
      normalData[o] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      normalData[o + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      normalData[o + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      normalData[o + 3] = 255;
    }
  }

  const depthMap = new THREE.DataTexture(depthData, procW, procH, THREE.RGBAFormat);
  depthMap.colorSpace = THREE.NoColorSpace;
  depthMap.minFilter = THREE.LinearFilter;
  depthMap.magFilter = THREE.LinearFilter;
  depthMap.wrapS = THREE.ClampToEdgeWrapping;
  depthMap.wrapT = THREE.ClampToEdgeWrapping;
  depthMap.flipY = true;
  depthMap.needsUpdate = true;

  const normalMap = new THREE.DataTexture(normalData, procW, procH, THREE.RGBAFormat);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.minFilter = THREE.LinearFilter;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.wrapS = THREE.ClampToEdgeWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;
  normalMap.flipY = true;
  normalMap.needsUpdate = true;

  const maskMap = new THREE.DataTexture(maskData, procW, procH, THREE.RGBAFormat);
  maskMap.colorSpace = THREE.NoColorSpace;
  maskMap.minFilter = THREE.LinearFilter;
  maskMap.magFilter = THREE.LinearFilter;
  maskMap.wrapS = THREE.ClampToEdgeWrapping;
  maskMap.wrapT = THREE.ClampToEdgeWrapping;
  maskMap.flipY = true;
  maskMap.needsUpdate = true;

  return { albedoMap, depthMap, normalMap, maskMap, aspect };
}

function createPlaceholderTexture(r: number, g: number, b: number): THREE.DataTexture {
  const data = new Uint8Array([r, g, b, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Creates a true 3D volumetric marble bust relief using the supplied high-res chiaroscuro
 * sculpture photograph, paired with obsidian depth dust motes and linear/ACES color science.
 */
export function createSculptureBustStage(options: {
  imageUrl: string;
  anisotropy: number;
  profile: SculptureQualityProfile;
  onLoaded?: () => void;
  onError?: () => void;
}): SculptureBustHandle {
  const group = new THREE.Group();
  group.name = 'voscomo_chiaroscuro_bust_stage';

  const placeholderBlack = createPlaceholderTexture(0, 0, 0);
  const placeholderFlatNormal = createPlaceholderTexture(128, 128, 255);

  const bustHeight = 2.65;
  const defaultAspect = 0.82;
  const { segX, segY, moteCount } = options.profile;
  const geometry = new THREE.PlaneGeometry(bustHeight * defaultAspect, bustHeight, segX, segY);

  const uniforms = {
    uAlbedoMap: { value: placeholderBlack as THREE.Texture },
    uNormalMap: { value: placeholderFlatNormal as THREE.Texture },
    uMaskMap: { value: placeholderBlack as THREE.Texture },
    uDepthMap: { value: placeholderBlack as THREE.Texture },
    uDepthScale: { value: 0.22 },
    uCurveAmount: { value: 0.20 },
    uElapsed: { value: 0 },
    uTurnProgress: { value: 0 },
    uKeyAzimuth: { value: 1.9 },
    uKeyElevation: { value: 0.48 },
    uRevealAmount: { value: 0 },
    uRimBoost: { value: 0.55 },
    uSideShift: { value: 0 },
    uExposure: { value: 1.12 },
    uLogoDim: { value: 0 },
    uEnableGrain: { value: options.profile.enableGrain ? 1 : 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: true,
    side: THREE.FrontSide,
  });

  const bustMesh = new THREE.Mesh(geometry, material);
  bustMesh.position.set(0, 0.02, 0);
  group.add(bustMesh);

  // Subtle volumetric dark-silver obsidian gallery motes for authentic 3D orbital depth
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    // Deterministic seeded scatter around sculpture volume
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233) * 43758.5453;
    const s3 = Math.sin(i * 45.164) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const r2 = s2 - Math.floor(s2);
    const r3 = s3 - Math.floor(s3);
    const angle = r1 * Math.PI * 2;
    const radius = 1.15 + r2 * 2.85;
    motePositions[i * 3] = Math.cos(angle) * radius;
    motePositions[i * 3 + 1] = (r3 - 0.5) * 3.1;
    motePositions[i * 3 + 2] = Math.sin(angle) * radius * 0.72 - 0.2;
  }

  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xd8dce4,
    size: 0.014,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  let disposed = false;
  let loadedTextures: THREE.Texture[] = [];

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.onload = () => {
    if (disposed) return;
    const maps = buildSculptureMaps(img, options.anisotropy, options.profile);
    loadedTextures = [maps.albedoMap, maps.depthMap, maps.normalMap, maps.maskMap];

    uniforms.uAlbedoMap.value = maps.albedoMap;
    uniforms.uDepthMap.value = maps.depthMap;
    uniforms.uNormalMap.value = maps.normalMap;
    uniforms.uMaskMap.value = maps.maskMap;

    // Match mesh X scale precisely to cropped bust aspect ratio (zero distortion!)
    bustMesh.scale.x = maps.aspect / defaultAspect;
    options.onLoaded?.();
  };
  img.onerror = () => {
    if (disposed) return;
    options.onError?.();
  };
  img.src = options.imageUrl;

  let isMobileLayout = false;

  function setViewportAspect(isMobile: boolean): void {
    isMobileLayout = isMobile;
  }

  function update(
    elapsedSec: number,
    turnProgress: number,
    sideShift: number,
    finale?: FinaleMotionState,
  ): void {
    const craneDrop = finale?.craneDrop ?? 0;
    const sweepProgress = finale?.sweepProgress ?? 0;
    const closeUp = finale?.closeUp ?? 0;
    const logoDim = finale?.logoDim ?? 0;

    uniforms.uElapsed.value = elapsedSec;
    uniforms.uTurnProgress.value = turnProgress;
    uniforms.uSideShift.value = sideShift;
    uniforms.uLogoDim.value = logoDim;

    // Smooth emergence from pitch-black obsidian void
    const reveal = smoothstep(0.05, 1.85, elapsedSec);
    uniforms.uRevealAmount.value = 0.24 + 0.76 * reveal;

    const breathWeight =
      finale?.breathWeight ?? (sideShift > 0.5 && craneDrop < 0.1 ? 1 : 0);

    // 180-degree asymmetric sculptural key-light orbit followed by finale low-left -> right light arc
    const idleBreath = Math.sin(elapsedSec * 0.55) * 0.08 * breathWeight;
    const baseAz = THREE.MathUtils.lerp(2.45, 0.42, turnProgress) + idleBreath;
    const baseEl =
      THREE.MathUtils.lerp(0.56, 0.42, turnProgress) +
      Math.cos(elapsedSec * 0.42) * 0.03 * breathWeight;

    const finaleAz = THREE.MathUtils.lerp(-0.72, 0.52, sweepProgress);
    const finaleEl = THREE.MathUtils.lerp(0.10, 0.48, sweepProgress);

    uniforms.uKeyAzimuth.value = THREE.MathUtils.lerp(
      baseAz,
      THREE.MathUtils.lerp(finaleAz, 0.34, closeUp),
      craneDrop,
    );
    uniforms.uKeyElevation.value = THREE.MathUtils.lerp(
      baseEl,
      THREE.MathUtils.lerp(finaleEl, 0.44, closeUp),
      craneDrop,
    );

    // Subtle crisp exposure keeping facial sculpture richly legible in close-up (zero whiteout)
    uniforms.uExposure.value =
      1.12 + craneDrop * (0.14 + 0.12 * sweepProgress) + closeUp * 0.06;

    // Rim highlight peaks gently during sweep then settles to sculptural contour in close-up
    const finaleRimPeak = Math.sin(sweepProgress * Math.PI) * 0.44;
    uniforms.uRimBoost.value =
      THREE.MathUtils.lerp(1.05, 0.38, smoothstep(0.35, 1.0, turnProgress)) +
      0.10 * sideShift +
      finaleRimPeak * craneDrop * (1 - closeUp * 0.45);

    // Gentle sculptural 3D turn (preserves exact classical anatomy with zero side pinch)
    const startYaw = -0.34;
    const endYaw = isMobileLayout ? 0.0 : -0.05;
    const yawBreath = Math.sin(elapsedSec * 0.38) * 0.025 * breathWeight;
    const baseYaw = THREE.MathUtils.lerp(startYaw, endYaw, turnProgress) + yawBreath;
    const finaleYaw = THREE.MathUtils.lerp(-0.13, 0.06, sweepProgress);
    bustMesh.rotation.y = THREE.MathUtils.lerp(
      baseYaw,
      THREE.MathUtils.lerp(finaleYaw, -0.04, closeUp),
      craneDrop,
    );

    const basePitch = THREE.MathUtils.lerp(0.035, -0.015, turnProgress);
    const finalePitch = THREE.MathUtils.lerp(-0.045, 0.015, sweepProgress);
    bustMesh.rotation.x = THREE.MathUtils.lerp(
      basePitch,
      THREE.MathUtils.lerp(finalePitch, 0.0, closeUp),
      craneDrop,
    );

    // Balanced vertical framing keeping sculpted chest, abs & cloak clearly visible
    const baseY = isMobileLayout
      ? THREE.MathUtils.lerp(0.06, 0.62, sideShift)
      : THREE.MathUtils.lerp(0.02, -0.01, sideShift);
    bustMesh.position.y = THREE.MathUtils.lerp(baseY, 0.04, craneDrop);

    // Drift dust motes slowly in 3D depth
    motes.rotation.y = elapsedSec * 0.035 + turnProgress * 0.45 + sweepProgress * 0.72 + closeUp * 0.35;
    moteMat.opacity = 0.22 * (1 - logoDim * 0.45);
  }

  function dispose(): void {
    disposed = true;
    img.onload = null;
    img.onerror = null;
    geometry.dispose();
    material.dispose();
    moteGeo.dispose();
    moteMat.dispose();
    placeholderBlack.dispose();
    placeholderFlatNormal.dispose();
    loadedTextures.forEach((t) => t.dispose());
  }

  return {
    group,
    update,
    setViewportAspect,
    dispose,
  };
}
