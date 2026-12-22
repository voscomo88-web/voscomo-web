import * as THREE from 'three';
import type { StatueMaterialSet } from './StatueMaterial';

interface SliceFrame {
  y: number;
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  mod?: (theta: number) => { r: number; dz?: number; dx?: number };
}

function gauss(x: number, center: number, width: number): number {
  const d = (x - center) / width;
  return Math.exp(-d * d);
}

/**
 * Generates an organic closed tubular BufferGeometry along vertical cross-sections
 * with sculpted radial harmonics, directional vertex offsets, smooth normals, and UVs.
 */
function createLoftedAnatomy(
  slices: SliceFrame[],
  radialSegs: number,
  capBottom = true,
  capTop = true,
): THREE.BufferGeometry {
  const rows = slices.length;
  const cols = radialSegs + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < rows; r++) {
    const s = slices[r];
    const v = r / Math.max(1, rows - 1);
    for (let c = 0; c < cols; c++) {
      const u = c / radialSegs;
      const theta = u * Math.PI * 2;
      const m = s.mod ? s.mod(theta) : { r: 1.0 };
      const x = s.cx + Math.sin(theta) * s.rx * m.r + (m.dx || 0);
      const z = s.cz + Math.cos(theta) * s.rz * m.r + (m.dz || 0);
      positions.push(x, s.y, z);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < radialSegs; c++) {
      const a = r * cols + c;
      const b = (r + 1) * cols + c;
      const d = (r + 1) * cols + (c + 1);
      const e = r * cols + (c + 1);
      indices.push(a, e, b);
      indices.push(b, e, d);
    }
  }

  if (capBottom && rows > 0) {
    const s0 = slices[0];
    const centerIdx = positions.length / 3;
    positions.push(s0.cx, s0.y, s0.cz);
    uvs.push(0.5, 0);
    for (let c = 0; c < radialSegs; c++) {
      indices.push(centerIdx, c, c + 1);
    }
  }

  if (capTop && rows > 0) {
    const sN = slices[rows - 1];
    const centerIdx = positions.length / 3;
    positions.push(sN.cx, sN.y, sN.cz);
    uvs.push(0.5, 1);
    const base = (rows - 1) * cols;
    for (let c = 0; c < radialSegs; c++) {
      indices.push(centerIdx, base + c + 1, base + c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an anatomical limb loft following a 3D spline with sculpted muscle relief.
 */
function createLoftedLimb(
  path: THREE.CatmullRomCurve3,
  segments: number,
  radialSegs: number,
  profile: (t: number, theta: number) => { rx: number; rz: number },
): THREE.BufferGeometry {
  const frames = path.computeFrenetFrames(segments, false);
  const cols = radialSegs + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    path.getPointAt(t, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    for (let c = 0; c < cols; c++) {
      const u = c / radialSegs;
      const theta = u * Math.PI * 2;
      const { rx, rz } = profile(t, theta);
      const cos = Math.cos(theta) * rx;
      const sin = Math.sin(theta) * rz;

      positions.push(
        p.x + cos * N.x + sin * B.x,
        p.y + cos * N.y + sin * B.y,
        p.z + cos * N.z + sin * B.z,
      );
      uvs.push(u, t * 2);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let c = 0; c < radialSegs; c++) {
      const a = i * cols + c;
      const b = (i + 1) * cols + c;
      const d = (i + 1) * cols + (c + 1);
      const e = i * cols + (c + 1);
      indices.push(a, b, e);
      indices.push(b, d, e);
    }
  }

  const startCenter = positions.length / 3;
  path.getPointAt(0, p);
  positions.push(p.x, p.y, p.z);
  uvs.push(0.5, 0);
  for (let c = 0; c < radialSegs; c++) {
    indices.push(startCenter, c + 1, c);
  }

  const endCenter = positions.length / 3;
  path.getPointAt(1, p);
  positions.push(p.x, p.y, p.z);
  uvs.push(0.5, 1);
  const base = segments * cols;
  for (let c = 0; c < radialSegs; c++) {
    indices.push(endCenter, base + c, base + c + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds high-resolution sculpted torso + rounded classical pelvis taper +
 * 6-pack abs + Adonis iliac crest + serratus ribs + broad pectoral shelves +
 * spinal furrow + scapulae + trapezius + clavicles + sternocleidomastoid neck tendons.
 */
function createTorsoGeometry(): THREE.BufferGeometry {
  const slices: SliceFrame[] = [];
  const totalSlices = 76;

  for (let i = 0; i <= totalSlices; i++) {
    const t = i / totalSlices; // 0 (tapered pelvis cup y=0.84) -> 1 (upper neck y=1.685)
    const y = THREE.MathUtils.lerp(0.84, 1.685, t);

    const hipSwayX = -0.022 * Math.sin(t * Math.PI * 1.15);
    const spineZ =
      0.018 * Math.sin(t * Math.PI * 1.78) - (t > 0.78 ? (t - 0.78) * 0.085 : 0);

    let rx = 0.175;
    let rz = 0.125;

    if (t < 0.10) {
      // Smooth rounded pelvic taper meeting upper thighs with zero flat shelf
      const u = t / 0.10;
      const bowl = Math.sin(u * Math.PI * 0.5);
      rx = THREE.MathUtils.lerp(0.055, 0.165, bowl);
      rz = THREE.MathUtils.lerp(0.052, 0.114, bowl);
    } else if (t < 0.21) {
      const u = (t - 0.10) / 0.11;
      rx = THREE.MathUtils.lerp(0.165, 0.176, u);
      rz = THREE.MathUtils.lerp(0.114, 0.126, u);
    } else if (t < 0.38) {
      const u = (t - 0.21) / 0.17;
      rx = THREE.MathUtils.lerp(0.176, 0.151, Math.sin(u * Math.PI * 0.5));
      rz = THREE.MathUtils.lerp(0.126, 0.111, Math.sin(u * Math.PI * 0.5));
    } else if (t < 0.74) {
      const u = (t - 0.38) / 0.36;
      const ease = u * u * (3 - 2 * u);
      rx = THREE.MathUtils.lerp(0.151, 0.244, ease);
      rz = THREE.MathUtils.lerp(0.111, 0.140, Math.sin(u * Math.PI * 0.62));
    } else if (t < 0.86) {
      const u = (t - 0.74) / 0.12;
      const ease = u * u * (3 - 2 * u);
      rx = THREE.MathUtils.lerp(0.244, 0.068, ease);
      rz = THREE.MathUtils.lerp(0.134, 0.069, ease);
    } else {
      const u = (t - 0.86) / 0.14;
      rx = THREE.MathUtils.lerp(0.068, 0.061, u);
      rz = THREE.MathUtils.lerp(0.069, 0.064, u);
    }

    slices.push({
      y,
      cx: hipSwayX,
      cz: spineZ,
      rx,
      rz,
      mod: (theta: number) => {
        const front = Math.max(0, Math.cos(theta));
        const back = Math.max(0, -Math.cos(theta));
        const side = Math.abs(Math.sin(theta));
        let r = 1.0;

        // 1. Deep central linea alba, navel dimple & sternum crease
        if (t > 0.14 && t < 0.76) {
          const centerDip = Math.exp(-Math.pow(Math.sin(theta) / 0.14, 2)) * front;
          r -= 0.095 * centerDip;
          const navelDip = gauss(t, 0.285, 0.015) * Math.exp(-Math.pow(side / 0.075, 2)) * front;
          r -= 0.070 * navelDip;
        }

        // 2. Crisp 6-pack Rectus Abdominis, linea semilunaris & Apollo oblique V-cut
        if (t >= 0.16 && t <= 0.56) {
          const abBand =
            gauss(t, 0.26, 0.032) + gauss(t, 0.36, 0.032) + gauss(t, 0.46, 0.032);
          const abTrough =
            gauss(t, 0.31, 0.014) + gauss(t, 0.41, 0.014) + gauss(t, 0.51, 0.014);
          const pairBell =
            Math.exp(-Math.pow((Math.abs(Math.sin(theta)) - 0.26) / 0.16, 2)) * front;
          r += (0.096 * abBand - 0.045 * abTrough) * pairBell;

          const semiDip = Math.exp(-Math.pow((side - 0.46) / 0.09, 2)) * front * gauss(t, 0.36, 0.14);
          r -= 0.048 * semiDip;

          // Deep iliac oblique V-ridge
          const obliqueBand = gauss(t, 0.20, 0.055);
          const obliqueSide = Math.exp(-Math.pow((side - 0.65) / 0.17, 2)) * front;
          r += 0.078 * obliqueBand * obliqueSide;
        }

        // 3. Serratus anterior ribcage digits
        if (t >= 0.43 && t <= 0.64) {
          const serr =
            (gauss(t, 0.47, 0.016) + gauss(t, 0.53, 0.016) + gauss(t, 0.59, 0.016)) *
            Math.exp(-Math.pow((side - 0.77) / 0.14, 2)) *
            (0.45 + 0.55 * front);
          r += 0.046 * serr;
        }

        // 4. Broad sculpted Pectoral chest shelves, deltopectoral groove & sharp undercut
        if (t >= 0.53 && t <= 0.75) {
          const pecBell = gauss(t, 0.65, 0.068);
          const pecHoriz =
            Math.exp(-Math.pow((Math.abs(Math.sin(theta)) - 0.37) / 0.24, 2)) * front;
          r += 0.150 * pecBell * pecHoriz;

          const pecUndercut = gauss(t, 0.545, 0.019) * front * (0.4 + 0.6 * side);
          r -= 0.058 * pecUndercut;

          const deltoPecDip =
            gauss(t, 0.70, 0.04) *
            Math.exp(-Math.pow((side - 0.74) / 0.10, 2)) *
            front;
          r -= 0.052 * deltoPecDip;
        }

        // 5. Crisp Clavicle collarbones & sternal notch
        if (t >= 0.71 && t <= 0.81) {
          const clavRidge = gauss(t, 0.76, 0.020);
          const clavSpan = Math.exp(-Math.pow((side - 0.44) / 0.30, 2)) * front;
          r += 0.082 * clavRidge * clavSpan;
          const notchDip = gauss(t, 0.76, 0.026) * Math.exp(-Math.pow(side / 0.15, 2)) * front;
          r -= 0.125 * notchDip;
        }

        // 6. Trapezius upper back & Strong Sternocleidomastoid V-neck tendons
        if (t >= 0.75) {
          const neckU = (t - 0.75) / 0.25;
          const targetSide = THREE.MathUtils.lerp(0.15, 0.72, neckU);
          const tendonRidge = Math.exp(-Math.pow((side - targetSide) / 0.12, 2));
          r += 0.095 * tendonRidge * (0.35 + 0.65 * front);

          const trapSweep = gauss(t, 0.80, 0.055) * Math.exp(-Math.pow((side - 0.42) / 0.28, 2)) * back;
          r += 0.105 * trapSweep;
        }

        // 7. Deep Posterior Spinal Furrow, Erector Spinae, Latissimus Dorsi & Scapulae
        if (t > 0.14 && t < 0.83) {
          const spineGroove = Math.exp(-Math.pow(Math.sin(theta) / 0.13, 2)) * back;
          r -= 0.105 * spineGroove;

          const erectorRidge =
            Math.exp(-Math.pow((side - 0.28) / 0.16, 2)) * back * (t < 0.67 ? 1 : 0.78);
          r += 0.080 * erectorRidge;

          if (t > 0.45 && t < 0.78) {
            const scap = gauss(t, 0.66, 0.085);
            const scapSide = Math.exp(-Math.pow((side - 0.54) / 0.21, 2)) * back;
            r += 0.098 * scap * scapSide;

            const lat = gauss(t, 0.58, 0.10) * Math.exp(-Math.pow((side - 0.85) / 0.16, 2));
            r += 0.070 * lat;
          }
        }

        // 8. Gluteal musculature + posterior iliac dimples
        if (t > 0.05 && t < 0.24) {
          const gluteHeight = gauss(t, 0.115, 0.065);
          const glutePair = Math.exp(-Math.pow((side - 0.35) / 0.24, 2)) * back;
          const gluteCleft = Math.exp(-Math.pow(Math.sin(theta) / 0.11, 2)) * back;
          r += 0.165 * gluteHeight * glutePair - 0.080 * gluteHeight * gluteCleft;

          const sacralDimple =
            gauss(t, 0.20, 0.024) *
            Math.exp(-Math.pow((side - 0.26) / 0.09, 2)) *
            back;
          r -= 0.048 * sacralDimple;
        }

        return { r };
      },
    });
  }

  return createLoftedAnatomy(slices, 64, true, false);
}

/**
 * High-resolution Classical Greek Head & Face:
 * Contemplative furrowed brow, recessed orbital sockets, carved eyelids,
 * straight classical nose ridge + nostrils + philtrum, Cupid's bow mouth + parted lips +
 * chin cleft, zygomatic cheekbones, gonial jaw, occipital skull.
 */
function createSculptedClassicalHeadGeometry(): THREE.BufferGeometry {
  const slices: SliceFrame[] = [];
  const totalSlices = 58;

  for (let i = 0; i <= totalSlices; i++) {
    const t = i / totalSlices;
    const y = THREE.MathUtils.lerp(-0.122, 0.128, t);

    const oval = Math.sin(Math.pow(t, 0.85) * Math.PI);
    const rx = 0.028 + 0.068 * Math.pow(oval, 0.62);
    const rz = 0.032 + 0.076 * Math.pow(oval, 0.65);

    const cz = t > 0.48 ? -0.009 * Math.sin((t - 0.48) * Math.PI) : 0.012 * (1 - t / 0.48);

    slices.push({
      y,
      cx: 0,
      cz,
      rx,
      rz,
      mod: (theta: number) => {
        const front = Math.max(0, Math.cos(theta));
        const sinAbs = Math.abs(Math.sin(theta));
        const faceMask = Math.exp(-Math.pow(Math.sin(theta) / 0.62, 2)) * (front > 0 ? 1 : 0);
        let r = 1.0;
        let dz = 0;

        if (t < 0.36) {
          const jawU = t / 0.36;
          r *= THREE.MathUtils.lerp(0.75, 0.98, jawU);
          const chinTip = gauss(t, 0.165, 0.060) * Math.exp(-Math.pow(sinAbs / 0.21, 2)) * front;
          const mentalDip = gauss(t, 0.21, 0.018) * Math.exp(-Math.pow(sinAbs / 0.16, 2)) * front;
          dz += 0.025 * chinTip - 0.007 * mentalDip;

          const gonial = gauss(t, 0.26, 0.075) * Math.exp(-Math.pow((sinAbs - 0.82) / 0.17, 2));
          r += 0.118 * gonial;
        }

        if (t >= 0.20 && t <= 0.37 && front > 0) {
          const mouthSpan = Math.exp(-Math.pow(sinAbs / 0.20, 2)) * front;
          const lowerLip = gauss(t, 0.242, 0.020);
          const lipCleft = gauss(t, 0.274, 0.009);
          const upperLip = gauss(t, 0.302, 0.020);
          dz += (0.017 * lowerLip - 0.010 * lipCleft + 0.018 * upperLip) * mouthSpan;

          const philtrum =
            gauss(t, 0.335, 0.022) * Math.exp(-Math.pow(sinAbs / 0.055, 2)) * front;
          dz -= 0.006 * philtrum;
        }

        if (t >= 0.32 && t <= 0.58) {
          const cheek = gauss(t, 0.475, 0.065) * Math.exp(-Math.pow((sinAbs - 0.52) / 0.21, 2)) * front;
          const buccalHollow =
            gauss(t, 0.355, 0.045) * Math.exp(-Math.pow((sinAbs - 0.44) / 0.16, 2)) * front;
          r += 0.09 * cheek - 0.036 * buccalHollow;
        }

        if (t >= 0.35 && t <= 0.68 && front > 0) {
          const noseWidth = THREE.MathUtils.lerp(0.12, 0.072, (t - 0.35) / 0.33);
          const noseRidge = Math.exp(-Math.pow(Math.sin(theta) / noseWidth, 2)) * front;
          const tipHeight = t <= 0.40
            ? gauss(t, 0.39, 0.030)
            : THREE.MathUtils.lerp(1.0, 0.38, (t - 0.40) / 0.28);
          dz += 0.033 * noseRidge * tipHeight;

          const nostril =
            gauss(t, 0.395, 0.020) *
            Math.exp(-Math.pow((sinAbs - 0.16) / 0.055, 2)) *
            front;
          dz += 0.012 * nostril;
        }

        if (t >= 0.47 && t <= 0.74 && faceMask > 0) {
          const socketHole =
            gauss(t, 0.555, 0.048) *
            Math.exp(-Math.pow((sinAbs - 0.29) / 0.13, 2)) *
            front;
          dz -= 0.019 * socketHole;

          const upperLid =
            gauss(t, 0.582, 0.014) *
            Math.exp(-Math.pow((sinAbs - 0.285) / 0.10, 2)) *
            front;
          dz += 0.008 * upperLid;

          const browRidge =
            gauss(t, 0.635, 0.030) *
            Math.exp(-Math.pow(sinAbs / 0.48, 2)) *
            front;
          const glabellaFurrow =
            gauss(t, 0.642, 0.025) *
            Math.exp(-Math.pow(sinAbs / 0.06, 2)) *
            front;
          dz += 0.016 * browRidge - 0.008 * glabellaFurrow;
        }

        if (t >= 0.52 && t <= 0.82) {
          const templeFlat = Math.exp(-Math.pow((sinAbs - 0.94) / 0.16, 2));
          r -= 0.054 * templeFlat;
        }

        return { r, dz };
      },
    });
  }

  return createLoftedAnatomy(slices, 64, true, true);
}

/**
 * Sculpted anatomical leg blending seamlessly into pelvic hip sockets.
 */
function createLegGeometry(
  curve: THREE.CatmullRomCurve3,
  isWeightBearing: boolean,
): THREE.BufferGeometry {
  return createLoftedLimb(curve, 38, 32, (t, theta) => {
    const front = Math.max(0, Math.cos(theta));
    const back = Math.max(0, -Math.cos(theta));
    const side = Math.abs(Math.sin(theta));

    let r = 0.090;
    if (t < 0.07) {
      // Smooth hip-socket transition inside pelvis with zero pinch or gap
      r = THREE.MathUtils.lerp(0.088, 0.104, t / 0.07);
    } else if (t < 0.44) {
      const u = (t - 0.07) / 0.37;
      r = THREE.MathUtils.lerp(0.104, 0.065, Math.pow(u, 1.28));
      r *= 1 + 0.11 * front * gauss(t, 0.25, 0.14);
      r *= 1 + 0.08 * front * gauss(t, 0.37, 0.06);
      r *= 1 + 0.09 * back * gauss(t, 0.18, 0.12);
    } else if (t < 0.56) {
      const u = (t - 0.44) / 0.12;
      r = THREE.MathUtils.lerp(0.065, 0.057, Math.sin(u * Math.PI * 0.5));
      r *= 1 + 0.14 * front * gauss(t, 0.495, 0.036);
      r *= 1 - 0.06 * back * gauss(t, 0.50, 0.035);
    } else if (t < 0.85) {
      const calfPeak = gauss(t, 0.665, 0.105) * (isWeightBearing ? 1.08 : 0.99);
      r = THREE.MathUtils.lerp(0.057, 0.042, (t - 0.56) / 0.29) + 0.026 * calfPeak;
      const calfSplit = Math.exp(-Math.pow((side - 0.32) / 0.24, 2)) * back;
      r *= 1 + 0.17 * calfSplit * calfPeak + 0.06 * front * Math.exp(-Math.pow(side / 0.22, 2));
    } else {
      const u = (t - 0.85) / 0.15;
      r = THREE.MathUtils.lerp(0.044, 0.036, u);
      const achilles = Math.exp(-Math.pow(side / 0.24, 2)) * back;
      const malleolus = gauss(t, 0.92, 0.04) * Math.exp(-Math.pow((side - 0.92) / 0.18, 2));
      r *= 1 + 0.13 * achilles + 0.14 * malleolus;
    }

    return { rx: r * 0.94, rz: r * 1.05 };
  });
}

/**
 * Sculpted anatomical arm with deltoid, bicep, tricep, elbow, forearm & wrist.
 */
function createArmGeometry(curve: THREE.CatmullRomCurve3): THREE.BufferGeometry {
  return createLoftedLimb(curve, 32, 28, (t, theta) => {
    const front = Math.max(0, Math.cos(theta));
    const back = Math.max(0, -Math.cos(theta));
    const side = Math.abs(Math.sin(theta));

    let r = 0.055;
    if (t < 0.07) {
      r = THREE.MathUtils.lerp(0.046, 0.066, t / 0.07);
    } else if (t < 0.24) {
      const deltoid = gauss(t, 0.12, 0.09);
      r = 0.053 + 0.018 * deltoid * (0.7 + 0.3 * side);
    } else if (t < 0.48) {
      const u = (t - 0.24) / 0.24;
      const bi = gauss(t, 0.34, 0.095);
      const tri = gauss(t, 0.33, 0.09) * Math.exp(-Math.pow((side - 0.35) / 0.3, 2));
      r =
        THREE.MathUtils.lerp(0.056, 0.042, u) +
        0.012 * bi * front +
        0.011 * tri * back;
    } else if (t < 0.55) {
      r = 0.043 + 0.005 * back * gauss(t, 0.51, 0.03);
    } else if (t < 0.80) {
      const fore = gauss(t, 0.61, 0.11);
      const u = (t - 0.55) / 0.25;
      r = THREE.MathUtils.lerp(0.043, 0.031, u) + 0.013 * fore * (0.7 + 0.3 * front);
    } else {
      const u = (t - 0.80) / 0.20;
      r = THREE.MathUtils.lerp(0.031, 0.024, u);
    }

    return { rx: r, rz: r * 1.06 };
  });
}

function createSculptedFoot(
  material: THREE.Material,
  castShadows: boolean,
  mirrored = false,
): THREE.Group {
  const foot = new THREE.Group();

  const solePoints = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.036, 0.012),
    new THREE.Vector2(0.040, 0.048),
    new THREE.Vector2(0.032, 0.108),
    new THREE.Vector2(0.045, 0.172),
    new THREE.Vector2(0.038, 0.200),
    new THREE.Vector2(0.001, 0.208),
  ];
  const bodyGeo = new THREE.LatheGeometry(solePoints, 20);
  bodyGeo.rotateX(Math.PI / 2);
  bodyGeo.scale(0.96, 0.66, 1.0);
  const bodyMesh = new THREE.Mesh(bodyGeo, material);
  bodyMesh.position.set(0, 0.025, -0.055);
  bodyMesh.castShadow = castShadows;
  bodyMesh.receiveShadow = castShadows;
  foot.add(bodyMesh);

  const dir = mirrored ? -1 : 1;
  for (let i = 0; i < 5; i++) {
    const isHallux = i === 0;
    const radius = isHallux ? 0.0108 : 0.0076 - (i - 1) * 0.0008;
    const len = isHallux ? 0.024 : 0.022 - (i - 1) * 0.003;
    const toeGeo = new THREE.CapsuleGeometry(radius, len, 5, 10);
    toeGeo.rotateX(Math.PI / 2);
    const toe = new THREE.Mesh(toeGeo, material);
    const xOffset = dir * (0.026 - i * 0.0135);
    const zOffset = 0.150 - (isHallux ? 0 : (i - 0.6) * 0.0055);
    toe.position.set(xOffset, 0.013, zOffset);
    toe.castShadow = castShadows;
    foot.add(toe);
  }

  return foot;
}

function createSculptedHand(
  material: THREE.Material,
  castShadows: boolean,
  poisedGrip: boolean,
  isLeft = false,
): THREE.Group {
  const hand = new THREE.Group();

  const wristGeo = new THREE.CylinderGeometry(0.022, 0.025, 0.032, 14);
  const wrist = new THREE.Mesh(wristGeo, material);
  wrist.position.y = 0.026;
  hand.add(wrist);

  const palmGeo = new THREE.SphereGeometry(0.033, 16, 14);
  palmGeo.scale(0.94, 1.24, 0.50);
  const palm = new THREE.Mesh(palmGeo, material);
  palm.castShadow = castShadows;
  hand.add(palm);

  const fingerCurl = poisedGrip ? 0.58 : 0.24;
  for (let i = 0; i < 4; i++) {
    const fingerGroup = new THREE.Group();
    const len1 = 0.024 - Math.abs(i - 1.2) * 0.003;
    const len2 = 0.020 - Math.abs(i - 1.2) * 0.003;

    const proxGeo = new THREE.CapsuleGeometry(0.0066, len1, 4, 8);
    const prox = new THREE.Mesh(proxGeo, material);
    prox.position.y = -len1 * 0.55;
    prox.rotation.x = fingerCurl + i * 0.04;

    const distGeo = new THREE.CapsuleGeometry(0.0055, len2, 4, 8);
    const dist = new THREE.Mesh(distGeo, material);
    dist.position.set(0, -len1 * 0.95, Math.sin(fingerCurl) * 0.014);
    dist.rotation.x = fingerCurl * 1.45 + i * 0.05;

    const xSign = isLeft ? -1 : 1;
    fingerGroup.position.set(xSign * (-0.021 + i * 0.0135), -0.026, 0.004);
    fingerGroup.add(prox);
    fingerGroup.add(dist);
    hand.add(fingerGroup);
  }

  const thumbGeo = new THREE.CapsuleGeometry(0.0078, 0.033, 5, 10);
  const thumb = new THREE.Mesh(thumbGeo, material);
  const thumbX = isLeft ? -0.025 : 0.025;
  thumb.position.set(poisedGrip ? thumbX : -thumbX, -0.008, 0.015);
  thumb.rotation.set(0.35, 0, poisedGrip ? (isLeft ? 0.55 : -0.55) : -0.45);
  hand.add(thumb);

  return hand;
}


function createSpiralCurlGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.015, 0.012, 0.011),
    new THREE.Vector3(0.019, 0.002, 0.019),
    new THREE.Vector3(0.010, -0.010, 0.016),
    new THREE.Vector3(0.002, -0.008, 0.006),
  ]);
  return new THREE.TubeGeometry(curve, 12, 0.0118, 8, false);
}

/**
 * Builds the complete realistic full-body classical Greek male sculpture
 * grounded bottom-center at y = 0, total height ~2.0m.
 */
export function buildFullBodyClassicalStatue(
  materials: StatueMaterialSet,
  castShadows: boolean,
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'voscomo_fullbody_greek_statue';

  // 1. Museum Architectural Marble & Aged Bronze Plinth
  const plinthPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.46, 0),
    new THREE.Vector2(0.46, 0.06),
    new THREE.Vector2(0.41, 0.088),
    new THREE.Vector2(0.385, 0.138),
    new THREE.Vector2(0, 0.138),
  ];
  const plinthGeo = new THREE.LatheGeometry(plinthPoints, 48);
  const plinthMesh = new THREE.Mesh(plinthGeo, materials.plinthStone);
  plinthMesh.receiveShadow = castShadows;
  root.add(plinthMesh);

  const trimGeo = new THREE.TorusGeometry(0.388, 0.007, 12, 64);
  trimGeo.rotateX(Math.PI / 2);
  const trimMesh = new THREE.Mesh(trimGeo, materials.plinthBronze);
  trimMesh.position.y = 0.137;
  root.add(trimMesh);

  // Classical fluted marble broken-pillar support (behind right ankle/calf)
  const strutGeo = new THREE.CylinderGeometry(0.042, 0.060, 0.42, 16);
  const strutMesh = new THREE.Mesh(strutGeo, materials.draperyMarble);
  strutMesh.position.set(-0.185, 0.345, -0.068);
  strutMesh.rotation.z = -0.04;
  strutMesh.castShadow = castShadows;
  strutMesh.receiveShadow = castShadows;
  root.add(strutMesh);

  // 2. Sculpted Contrapposto Legs & 5-Toed Feet
  const rightLegCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.082, 1.00, -0.002),
    new THREE.Vector3(-0.102, 0.78, 0.018),
    new THREE.Vector3(-0.108, 0.56, 0.012),
    new THREE.Vector3(-0.114, 0.36, -0.012),
    new THREE.Vector3(-0.116, 0.165, -0.015),
  ]);
  const rightLegMesh = new THREE.Mesh(createLegGeometry(rightLegCurve, true), materials.marble);
  rightLegMesh.castShadow = castShadows;
  rightLegMesh.receiveShadow = castShadows;
  root.add(rightLegMesh);

  const rightFoot = createSculptedFoot(materials.marble, castShadows, false);
  rightFoot.position.set(-0.116, 0.138, 0.015);
  rightFoot.rotation.y = -0.14;
  root.add(rightFoot);

  const leftLegCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.082, 0.99, 0.004),
    new THREE.Vector3(0.115, 0.78, 0.042),
    new THREE.Vector3(0.132, 0.56, 0.072),
    new THREE.Vector3(0.138, 0.37, 0.016),
    new THREE.Vector3(0.142, 0.182, -0.024),
  ]);
  const leftLegMesh = new THREE.Mesh(createLegGeometry(leftLegCurve, false), materials.marble);
  leftLegMesh.castShadow = castShadows;
  leftLegMesh.receiveShadow = castShadows;
  root.add(leftLegMesh);

  const leftFoot = createSculptedFoot(materials.marble, castShadows, true);
  leftFoot.position.set(0.142, 0.15, -0.005);
  leftFoot.rotation.set(0.18, 0.22, 0);
  root.add(leftFoot);

  // 3. Continuous High-Res Torso, Pelvis, 6-Pack Abs, Pectorals, Spine & Neck Tendons
  const torsoMesh = new THREE.Mesh(createTorsoGeometry(), materials.marble);
  torsoMesh.castShadow = castShadows;
  torsoMesh.receiveShadow = castShadows;
  root.add(torsoMesh);

  // Sculpted seamless deltoid-to-trapezius transition nestled cleanly inside shoulder
  for (let side = -1; side <= 1; side += 2) {
    const deltGeo = new THREE.SphereGeometry(0.062, 22, 18);
    deltGeo.scale(1.02, 1.12, 0.90);
    const delt = new THREE.Mesh(deltGeo, materials.marble);
    delt.position.set(side * 0.195, 1.445, -0.008);
    delt.rotation.z = side * -0.52;
    delt.castShadow = castShadows;
    delt.receiveShadow = castShadows;
    root.add(delt);
  }

  // 4. Sculpted Articulated Arms & 5-Fingered Hands
  const rightArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.180, 1.452, -0.006),
    new THREE.Vector3(-0.236, 1.385, -0.010),
    new THREE.Vector3(-0.268, 1.215, -0.020),
    new THREE.Vector3(-0.260, 1.020, 0.004),
    new THREE.Vector3(-0.244, 0.895, 0.028),
  ]);
  const rightArmMesh = new THREE.Mesh(createArmGeometry(rightArmCurve), materials.marble);
  rightArmMesh.castShadow = castShadows;
  rightArmMesh.receiveShadow = castShadows;
  root.add(rightArmMesh);

  const rightHand = createSculptedHand(materials.marble, castShadows, false, false);
  rightHand.position.set(-0.240, 0.865, 0.032);
  rightHand.rotation.set(0.12, -0.2, -0.15);
  root.add(rightHand);

  // Left arm with wide smooth elbow arc rising gracefully to chest mantle clasp
  const leftArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.180, 1.452, -0.006),
    new THREE.Vector3(0.242, 1.378, 0.006),
    new THREE.Vector3(0.270, 1.235, 0.035),
    new THREE.Vector3(0.258, 1.185, 0.075),
    new THREE.Vector3(0.218, 1.295, 0.128),
    new THREE.Vector3(0.130, 1.472, 0.150),
  ]);
  const leftArmMesh = new THREE.Mesh(createArmGeometry(leftArmCurve), materials.marble);
  leftArmMesh.castShadow = castShadows;
  leftArmMesh.receiveShadow = castShadows;
  root.add(leftArmMesh);

  const leftHand = createSculptedHand(materials.marble, castShadows, true, true);
  leftHand.position.set(0.114, 1.486, 0.154);
  leftHand.rotation.set(-0.42, 0.35, 1.15);
  root.add(leftHand);

  // 5. Classical Draped Chlamys Mantle & Sculpted Ribbed Chest-Hip Sash (zero overlapping strips!)
  const mantleGroup = new THREE.Group();

  // Unified sculpted rear/shoulder cape body with carved continuous marble pleats (no self-intersecting ribs)
  const mantleCoreCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.115, 1.455, 0.145),
    new THREE.Vector3(0.182, 1.498, 0.068),
    new THREE.Vector3(0.214, 1.472, -0.095),
    new THREE.Vector3(0.208, 1.245, -0.174),
    new THREE.Vector3(0.148, 0.985, -0.186),
    new THREE.Vector3(0.110, 0.745, -0.160),
  ]);
  const mantleCoreGeo = createLoftedLimb(mantleCoreCurve, 40, 28, (t, theta) => {
    const hemTaper = t > 0.78 ? THREE.MathUtils.lerp(1, 0.38, (t - 0.78) / 0.22) : 1;
    const pleatRelief = 1 + 0.18 * Math.cos(theta * 5);
    return { rx: 0.096 * hemTaper * pleatRelief, rz: 0.022 * (1 + 0.28 * Math.sin(theta * 5)) };
  });
  const mantleCoreMesh = new THREE.Mesh(mantleCoreGeo, materials.draperyMarble);
  mantleCoreMesh.castShadow = castShadows;
  mantleCoreMesh.receiveShadow = castShadows;
  mantleGroup.add(mantleCoreMesh);

  // Unified ribbed diagonal shoulder-to-hip marble sash cleanly clear of torso/pelvis skin
  const chestCoreCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.168, 1.492, 0.092),
    new THREE.Vector3(0.088, 1.340, 0.172),
    new THREE.Vector3(-0.048, 1.135, 0.168),
    new THREE.Vector3(-0.162, 0.962, 0.125),
    new THREE.Vector3(-0.015, 0.892, 0.158),
    new THREE.Vector3(0.168, 0.945, -0.042),
  ]);
  const chestCoreGeo = createLoftedLimb(chestCoreCurve, 44, 24, (t, theta) => {
    const envelope = 0.42 + 0.58 * Math.sin(t * Math.PI);
    const pleats = 1 + 0.14 * Math.cos(theta * 4);
    return {
      rx: 0.062 * envelope * pleats,
      rz: 0.017 * (1 + 0.26 * Math.sin(theta * 4)),
    };
  });
  const chestCoreMesh = new THREE.Mesh(chestCoreGeo, materials.draperyMarble);
  chestCoreMesh.castShadow = castShadows;
  chestCoreMesh.receiveShadow = castShadows;
  mantleGroup.add(chestCoreMesh);

  root.add(mantleGroup);

  // 6. Sculpted Classical Greek Head, Facial Anatomy & David Curly Hair Crown
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.765, 0.015);
  headGroup.rotation.set(-0.03, 0.14, -0.03);

  const sculptedHeadMesh = new THREE.Mesh(createSculptedClassicalHeadGeometry(), materials.marble);
  sculptedHeadMesh.castShadow = castShadows;
  sculptedHeadMesh.receiveShadow = castShadows;
  headGroup.add(sculptedHeadMesh);

  // Subtle carved marble eyeballs + tonal Carrara stone iris relief (authentic sculpture stone!)
  for (let side = -1; side <= 1; side += 2) {
    const eyeGeo = new THREE.SphereGeometry(0.0112, 16, 14);
    eyeGeo.scale(1.05, 0.72, 0.75);
    const eye = new THREE.Mesh(eyeGeo, materials.marble);
    eye.position.set(side * 0.026, 0.014, 0.083);
    headGroup.add(eye);

    const irisGeo = new THREE.RingGeometry(0.0020, 0.0040, 16);
    const iris = new THREE.Mesh(irisGeo, materials.hairMarble);
    iris.position.set(side * 0.026, 0.014, 0.0916);
    headGroup.add(iris);
  }

  // Carved ears tucked beside temporal planes
  for (let side = -1; side <= 1; side += 2) {
    const earGeo = new THREE.TorusGeometry(0.016, 0.0052, 8, 16);
    earGeo.scale(0.62, 1.2, 0.7);
    const ear = new THREE.Mesh(earGeo, materials.marble);
    ear.position.set(side * 0.086, -0.004, -0.008);
    ear.rotation.y = side * 0.45;
    headGroup.add(ear);
  }

  // Dense Chiseled Curly Hair Crown & Nape (InstancedMesh = 1 draw call)
  const curlGeo = createSpiralCurlGeometry();
  const curlPlacements: Array<{ pos: THREE.Vector3; rot: THREE.Euler; scale: number }> = [];

  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const radius = 0.086;
    curlPlacements.push({
      pos: new THREE.Vector3(
        Math.sin(angle) * radius * 0.88,
        0.072 + (i % 3) * 0.012,
        Math.cos(angle) * radius * 0.94,
      ),
      rot: new THREE.Euler(0.3 + i * 0.7, angle + 0.5, i * 0.4),
      scale: 0.92 + (i % 4) * 0.12,
    });
  }
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 0.048;
    curlPlacements.push({
      pos: new THREE.Vector3(
        Math.sin(angle) * radius * 0.85,
        0.100 + (i % 2) * 0.011,
        Math.cos(angle) * radius * 0.94,
      ),
      rot: new THREE.Euler(0.6 + i * 0.5, angle, 0.2 + i * 0.3),
      scale: 0.96 + (i % 3) * 0.10,
    });
  }
  for (let row = 0; row < 4; row++) {
    const count = 10;
    for (let j = 0; j < count; j++) {
      const frac = j / (count - 1);
      const backAngle = Math.PI * (0.36 + frac * 1.28);
      const yPos = 0.050 - row * 0.034;
      const rad = 0.090 - row * 0.004;
      curlPlacements.push({
        pos: new THREE.Vector3(
          Math.sin(backAngle) * rad * 0.86,
          yPos,
          Math.cos(backAngle) * rad * 0.96 - 0.010,
        ),
        rot: new THREE.Euler(row * 0.5 + j, backAngle, 0.4 * row),
        scale: 1.0 - row * 0.05 + (j % 2) * 0.10,
      });
    }
  }

  const curlsInstanced = new THREE.InstancedMesh(
    curlGeo,
    materials.hairMarble,
    curlPlacements.length,
  );
  const dummy = new THREE.Object3D();
  curlPlacements.forEach((c, idx) => {
    dummy.position.copy(c.pos);
    dummy.rotation.copy(c.rot);
    dummy.scale.setScalar(c.scale);
    dummy.updateMatrix();
    curlsInstanced.setMatrixAt(idx, dummy.matrix);
  });
  curlsInstanced.instanceMatrix.needsUpdate = true;
  curlsInstanced.computeBoundingSphere();
  curlsInstanced.castShadow = castShadows;
  curlsInstanced.receiveShadow = castShadows;
  headGroup.add(curlsInstanced);

  root.add(headGroup);

  return root;
}
