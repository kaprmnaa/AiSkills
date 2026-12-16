import { Easing } from "remotion";
import { CameraPose, clamp01, lerp } from "./motion";
const bezier = Easing.bezier;

// =============================================================================
// TRUE AFTER EFFECTS GRAPH EDITOR SPEED CURVES (90–96% INFLUENCE, ZERO LINEAR DILUTION!)
// Built for snappy, explosive AE 3D whip-pans, 180° orbits, and silky deceleration tails.
// =============================================================================
export const AE_GRAPHS = {
  // Classic pro AE S-curve: slow anticipation -> explosive whip peak -> ultra-long silky settle
  whip92: bezier(0.88, 0.0, 0.08, 1.0),
  // Extra-snappy 94% ease-out: instant beat-locked launch -> long velvety glide
  snapOut94: bezier(0.04, 0.96, 0.12, 1.0),
  // Hard whip-cut LAUNCH (accelerates violently into the exact cut frame!)
  launchCut: bezier(0.76, 0.0, 0.96, 0.20),
  // Hard whip-cut ARRIVAL (catches exact matching peak velocity & glides like butter!)
  arriveCut: bezier(0.04, 0.80, 0.18, 1.0),
  // Smooth cinematic curve for slower orbital drifts
  orbitGlide: bezier(0.45, 0.0, 0.14, 1.0),
  // Crisp typography reveal
  textSnap: bezier(0.10, 0.94, 0.18, 1.0),
  // Subtle elastic rebound (4% overshoot) for bold climax & card pops
  elasticPop: (t: number): number => {
    const x = clamp01(t);
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return 1 - Math.exp(-7.4 * x) * Math.cos(1.16 * Math.PI * x);
  },
} as const;

export interface AECamKeyframe {
  t: number;
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  /** Exact AE Graph curve applied to the segment ENDING at this keyframe */
  ease?: (u: number) => number;
  /** Optional curved arc mid-lift (adds organic 3D arc instead of straight-line travel!) */
  arcX?: number;
  arcY?: number;
  arcZ?: number;
}

// Curated musical impact hits ONLY on genuine rhythmic emphasis points (NO mindless jedag-jedug!)
export const AE_IMPACTS: Array<{ t: number; zPunch: number; rzPunch: number }> = [
  { t: 6.47, zPunch: 110, rzPunch: -2.6 },  // Main chorus drop "Jika ada"
  { t: 8.94, zPunch: 72, rzPunch: 1.8 },    // Golden triptych bloom "menghangatkan"
  { t: 11.47, zPunch: 92, rzPunch: -2.2 },  // Gallery drop "Jaga"
  { t: 11.97, zPunch: 58, rzPunch: 1.8 },   // "apinya"
  { t: 12.55, zPunch: 64, rzPunch: -1.8 },  // "hadapi"
  { t: 16.47, zPunch: 98, rzPunch: 2.2 },   // Darkroom drop "Jika ada"
  { t: 17.34, zPunch: 115, rzPunch: -2.8 }, // Explosive "PEDIH" reveal!
  { t: 21.47, zPunch: 95, rzPunch: -2.4 },  // Golden reversal "Percayalah"
  { t: 23.35, zPunch: 145, rzPunch: 3.0 },  // BIGGEST CLIMAX HIT "TAK SELAMANYA"
];

function evalBasePose(t: number, kfs: AECamKeyframe[]): CameraPose {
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

  const a = kfs[idx];
  const b = kfs[idx + 1];
  const span = Math.max(1e-4, b.t - a.t);
  const rawU = clamp01((t - a.t) / span);
  const easeFn = b.ease ?? AE_GRAPHS.whip92;
  const u = easeFn(rawU);

  // Smooth bell curve peaking at u=0.5 so camera travels along a genuine 3D ARC rather than a flat straight line!
  const arcBell = Math.sin(u * Math.PI);

  return {
    x: lerp(a.x, b.x, u) + (b.arcX ?? 0) * arcBell,
    y: lerp(a.y, b.y, u) + (b.arcY ?? 0) * arcBell,
    z: lerp(a.z, b.z, u) + (b.arcZ ?? 0) * arcBell,
    rx: lerp(a.rx, b.rx, u),
    ry: lerp(a.ry, b.ry, u),
    rz: lerp(a.rz, b.rz, u),
  };
}

function evalImpactOffset(t: number, amp: number) {
  if (amp <= 0.001) return { z: 0, rz: 0, flash: 0 };
  let z = 0;
  let rz = 0;
  let flash = 0;
  for (const hit of AE_IMPACTS) {
    const dt = t - hit.t;
    if (dt >= 0 && dt < 0.42) {
      // Smooth 0-derivative attack + crisp exponential decay (zero 1-frame snap glitch!)
      const env = Math.pow(Math.sin(Math.min(1, dt / 0.075) * (Math.PI / 2)), 2) * Math.exp(-7.8 * dt);
      z += hit.zPunch * env * amp;
      rz += hit.rzPunch * env * amp;
      flash += env * amp;
    }
  }
  return { z, rz, flash: Math.min(1, flash) };
}

export interface AENullRigResult {
  pose: CameraPose;
  blurX: number;
  blurY: number;
  speedNorm: number; // 0..1 instantaneous camera velocity for RGB split & lens flare!
  impactFlash: number;
}

export function evaluateAENullCamera(
  t: number,
  kfs: AECamKeyframe[],
  opts?: {
    driftAmp?: number;
    impactAmp?: number;
    blurScale?: number;
    /** Optional continuous forward/orbital drift vector so camera NEVER feels frozen during long tails */
    continuousDrift?: Partial<CameraPose>;
    tStart?: number;
  }
): AENullRigResult {
  const driftAmp = opts?.driftAmp ?? 1.0;
  const impactAmp = opts?.impactAmp ?? 0.9;
  const blurScale = opts?.blurScale ?? 1.0;
  const t0 = opts?.tStart ?? kfs[0].t;
  const cd = opts?.continuousDrift;

  const sampleAt = (ts: number): CameraPose => {
    const p = evalBasePose(ts, kfs);
    const imp = evalImpactOffset(ts, impactAmp);
    const rel = ts - t0;

    // Organic AE Null handheld camera breathing (irrational frequencies so it never loops mechanically)
    const fx = (Math.sin(ts * 1.47) * 9 + Math.cos(ts * 0.89) * 6) * driftAmp;
    const fy = (Math.cos(ts * 1.31) * 8 + Math.sin(ts * 0.77) * 5) * driftAmp;
    const fz = (Math.sin(ts * 1.13) * 14) * driftAmp;
    const fry = (Math.sin(ts * 1.05) * 1.4) * driftAmp;
    const frz = (Math.cos(ts * 1.19) * 0.85) * driftAmp;

    return {
      x: p.x + fx + (cd?.x ?? 0) * rel,
      y: p.y + fy + (cd?.y ?? 0) * rel,
      z: p.z + fz + imp.z + (cd?.z ?? 0) * rel,
      rx: p.rx + (cd?.rx ?? 0) * rel,
      ry: p.ry + fry + (cd?.ry ?? 0) * rel,
      rz: p.rz + frz + imp.rz + (cd?.rz ?? 0) * rel,
    };
  };

  const dt = 1 / 60;
  const cur = sampleAt(t);
  const prev = sampleAt(t - dt);

  // Instantaneous per-frame camera velocity -> REAL After Effects 220° Shutter Motion Blur!
  const dx = Math.abs(cur.x - prev.x);
  const dy = Math.abs(cur.y - prev.y);
  const dz = Math.abs(cur.z - prev.z);
  const drx = Math.abs(cur.rx - prev.rx);
  const dry = Math.abs(cur.ry - prev.ry);
  const drz = Math.abs(cur.rz - prev.rz);

  const vx = dx * 0.95 + dry * 22 + drz * 11;
  const vy = dy * 0.95 + drx * 22 + drz * 11;
  const vz = dz * 0.55;

  // Heavy authentic whip blur ONLY when moving fast; strictly 0 when slow/calm!
  const blurX = Math.min(26, (Math.max(0, (vx - 14) * 0.24) + Math.max(0, (vz - 16) * 0.14)) * blurScale);
  const blurY = Math.min(26, (Math.max(0, (vy - 14) * 0.24) + Math.max(0, (vz - 16) * 0.14)) * blurScale);
  const speedNorm = clamp01((Math.max(vx, vy, vz) - 18) / 95);

  const imp = evalImpactOffset(t, impactAmp);

  return { pose: cur, blurX, blurY, speedNorm, impactFlash: imp.flash };
}
