import { Easing } from "remotion";
import { CameraPose, clamp01, lerp } from "./motion";

// =============================================================================
// V13 BUTTER-SMOOTH AFTER EFFECTS 3D CAMERA ENGINE
// Fixes every source of stiffness:
//   1. ZERO linear dilution (0% flowBlend) -> ZERO hard velocity kinks at waypoints!
//   2. True AE Graph Editor curves (smooth S-curves with long velvety deceleration tails)
//   3. Separate continuous "Steadicam Drift / Global Arc" layer so camera ALWAYS flows
//      organically like a real AE Camera + Parent Null Rig (never freezes, never jerks!)
//   4. 3-frame smoothed velocity sampling for ultra-clean directional motion blur
// =============================================================================
export const BUTTER_GRAPHS = {
  // Classic silky AE Easy-Ease S-curve (graceful ramp-in, long buttery settle!)
  silk: Easing.bezier(0.64, 0.0, 0.18, 1.0),
  // Expressive smooth AE Speed Graph (fluid mid-sweep, ultra-soft landing!)
  swoop: Easing.bezier(0.74, 0.0, 0.16, 1.0),
  // Gentle continuous sinusoidal-like flow across multi-second arcs
  glide: Easing.bezier(0.45, 0.0, 0.25, 1.0),
  // Ultra-soft exponential deceleration arrival (zero abrupt snap!)
  floatArrive: Easing.bezier(0.20, 0.88, 0.22, 1.0),
  // Graceful acceleration exit into next scene
  floatLaunch: Easing.bezier(0.62, 0.0, 0.88, 0.30),
  // Smooth organic spring ONLY for subtle UI/heart/icon pops (heavily damped, never jittery!)
  softSpring: (t: number): number => {
    const x = clamp01(t);
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return 1 - Math.exp(-5.8 * x) * Math.cos(1.05 * Math.PI * x);
  },
} as const;

export interface ButterKeyframe {
  t: number;
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  ease?: (u: number) => number;
}

/** Smooth continuous global camera motion layered over keyframes (like an AE Parent Null!) */
export interface GlobalNullDrift {
  /** Linear drift per second in X/Y/Z/RX/RY/RZ starting from sceneStart */
  sceneStart: number;
  vx?: number;
  vy?: number;
  vz?: number;
  vrx?: number;
  vry?: number;
  vrz?: number;
}

function catmullSmooth(p0: number, p1: number, p2: number, p3: number, u: number, tension: number): number {
  const m1 = (p2 - p0) * tension;
  const m2 = (p3 - p1) * tension;
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * p1 +
    (u3 - 2 * u2 + u) * m1 +
    (-2 * u3 + 3 * u2) * p2 +
    (u3 - u2) * m2
  );
}

function evalButterPath(t: number, kfs: ButterKeyframe[], tension: number): CameraPose {
  if (t <= kfs[0].t) {
    const k = kfs[0];
    return { x: k.x, y: k.y, z: k.z, rx: k.rx, ry: k.ry, rz: k.rz };
  }
  const last = kfs[kfs.length - 1];
  if (t >= last.t) {
    return { x: last.x, y: last.y, z: last.z, rx: last.rx, ry: last.ry, rz: last.rz };
  }

  let idx = 0;
  for (let i = 0; i < kfs.length - 1; i++) {
    if (t >= kfs[i].t && t <= kfs[i + 1].t) {
      idx = i;
      break;
    }
  }

  const p0 = kfs[Math.max(0, idx - 1)];
  const p1 = kfs[idx];
  const p2 = kfs[idx + 1];
  const p3 = kfs[Math.min(kfs.length - 1, idx + 2)];

  const span = Math.max(1e-4, p2.t - p1.t);
  const rawU = clamp01((t - p1.t) / span);
  const easeFn = p2.ease ?? BUTTER_GRAPHS.silk;
  // PURE 100% BEZIER — ZERO linear dilution, ZERO velocity kinks!
  const u = easeFn(rawU);

  return {
    x: catmullSmooth(p0.x, p1.x, p2.x, p3.x, u, tension),
    y: catmullSmooth(p0.y, p1.y, p2.y, p3.y, u, tension),
    z: catmullSmooth(p0.z, p1.z, p2.z, p3.z, u, tension),
    rx: catmullSmooth(p0.rx, p1.rx, p2.rx, p3.rx, u, tension),
    ry: catmullSmooth(p0.ry, p1.ry, p2.ry, p3.ry, u, tension),
    rz: catmullSmooth(p0.rz, p1.rz, p2.rz, p3.rz, u, tension),
  };
}

export interface ButterCameraResult {
  pose: CameraPose;
  blurX: number;
  blurY: number;
  rgbSplit: number;
  speedNorm: number;
}

export function evaluateButterCamera(
  t: number,
  kfs: ButterKeyframe[],
  opts?: {
    tension?: number;
    wiggleAmp?: number;
    blurScale?: number;
    bankStrength?: number;
    parentNull?: GlobalNullDrift;
  }
): ButterCameraResult {
  const tension = opts?.tension ?? 0.26;
  const wiggleAmp = opts?.wiggleAmp ?? 0.55;
  const blurScale = opts?.blurScale ?? 0.65;
  const bankStrength = opts?.bankStrength ?? 0.025;
  const pn = opts?.parentNull;

  const sampleAt = (ts: number): CameraPose => {
    const p = evalButterPath(ts, kfs, tension);
    const dtNull = pn ? ts - pn.sceneStart : 0;
    // Ultra-subtle 2.5D Steadicam breathing ONLY in X/Y/Z — ZERO rotational rx/ry/rz wobble!
    const wx = (Math.sin(ts * 0.85) * 3.2 + Math.cos(ts * 0.52) * 2.0) * wiggleAmp;
    const wy = (Math.cos(ts * 0.78) * 2.8 + Math.sin(ts * 0.48) * 1.8) * wiggleAmp;
    const wz = Math.sin(ts * 0.65) * 4.5 * wiggleAmp;

    return {
      x: p.x + wx + (pn?.vx ?? 0) * dtNull,
      y: p.y + wy + (pn?.vy ?? 0) * dtNull,
      z: p.z + wz + (pn?.vz ?? 0) * dtNull,
      rx: p.rx + (pn?.vrx ?? 0) * dtNull,
      ry: p.ry + (pn?.vry ?? 0) * dtNull,
      rz: p.rz + (pn?.vrz ?? 0) * dtNull,
    };
  };

  // Central-difference smoothed velocity (2 frames back & forward) for silky zero-jitter blur
  const dt = 1 / 60;
  const cur = sampleAt(t);
  const pPrev = sampleAt(t - dt * 1.5);
  const pNext = sampleAt(t + dt * 1.5);

  const dx = (pNext.x - pPrev.x) / 3;
  const dy = (pNext.y - pPrev.y) / 3;
  const dz = (pNext.z - pPrev.z) / 3;
  const drx = (pNext.rx - pPrev.rx) / 3;
  const dry = (pNext.ry - pPrev.ry) / 3;
  const drz = (pNext.rz - pPrev.rz) / 3;

  const autoBank = Math.max(-3.5, Math.min(3.5, -dx * bankStrength));
  const pose: CameraPose = { ...cur, rz: cur.rz + autoBank };

  const vx = Math.abs(dx) * 0.68 + Math.abs(dry) * 13 + Math.abs(drz) * 7;
  const vy = Math.abs(dy) * 0.68 + Math.abs(drx) * 13 + Math.abs(drz) * 7;
  const vz = Math.abs(dz) * 0.34;

  const blurX = Math.min(9.5, (Math.max(0, (vx - 14) * 0.13) + Math.max(0, (vz - 16) * 0.08)) * blurScale);
  const blurY = Math.min(9.5, (Math.max(0, (vy - 14) * 0.13) + Math.max(0, (vz - 16) * 0.08)) * blurScale);
  const speedNorm = clamp01((Math.max(vx, vy, vz) - 15) / 80);
  const rgbSplit = speedNorm * 3.2;

  return { pose, blurX, blurY, rgbSplit, speedNorm };
}

/** Convenience smooth progress helper using BUTTER_GRAPHS */
export function bProg(t: number, start: number, end: number, ease: (u: number) => number = BUTTER_GRAPHS.floatArrive): number {
  if (end <= start) return t >= end ? 1 : 0;
  return ease(clamp01((t - start) / (end - start)));
}

export { lerp };
