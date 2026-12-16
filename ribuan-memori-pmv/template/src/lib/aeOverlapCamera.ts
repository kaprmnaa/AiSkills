import { Easing } from "remotion";
import { CameraPose, clamp01 } from "./motion";

// =============================================================================
// V16 TRUE AFTER EFFECTS STACKED OVERLAPPING-NULL CAMERA ENGINE!
// How real After Effects PMV editors achieve 100% liquid-smooth motion:
//   Instead of sequential segments that decelerate to velocity=0 at every keyframe,
//   each camera move lives on its own ADDITIVE PARENT NULL whose time window
//   [start, end] OVERLAPS the previous & next moves by 0.45s–0.75s!
//   Because move N+1 starts accelerating BEFORE move N finishes decelerating,
//   the camera NEVER stops dead or jerks between keyframes — pure C∞ liquid flow!
// =============================================================================
export const AE_OVERLAP_GRAPHS = {
  // Classic liquid AE Easy-Ease S-curve (long velvety entry & tail!)
  liquid: Easing.bezier(0.55, 0.0, 0.15, 1.0),
  // Expressive smooth AE Speed Graph (graceful punch in the middle, buttery tail!)
  aeWhip: Easing.bezier(0.72, 0.0, 0.14, 1.0),
  // Long dreamy glide for continuous drifts & camera pulls
  dream: Easing.bezier(0.42, 0.0, 0.20, 1.0),
  // Smooth soft ease-out arrival
  softOut: Easing.bezier(0.18, 0.90, 0.22, 1.0),
  // Smooth ease-in launch into transitions
  softIn: Easing.bezier(0.60, 0.0, 0.88, 0.30),
  // Ultra-velvety pro AE S-curve for Spotify / IG / slow portal glides
  velvet: Easing.bezier(0.30, 0.0, 0.14, 1.0),
} as const;

/**
 * Silky, musical After Effects soft handheld wiggle synced softly to the song's groove (default 118 BPM).
 * Strictly low-frequency organic waves — ZERO harsh/dizzying jitter!
 */
export function evalMusicalSoftShake(t: number, amp = 1.0, bpm = 118, includeRotXY = true) {
  if (amp <= 0.001) return { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
  const beatHz = bpm / 60;
  const bRad = t * Math.PI * beatHz;
  const x = (Math.sin(t * 2.18) * 10.5 + Math.cos(t * 3.85 + 0.9) * 3.6 + Math.sin(bRad * 0.5) * 4.2) * amp;
  const y = (Math.cos(t * 1.84 + 0.6) * 9.5 + Math.sin(t * 3.42 + 1.7) * 3.4 + Math.cos(bRad) * 3.0) * amp;
  const z = (Math.sin(t * 1.42 + 0.3) * 10.0 + Math.sin(bRad * 0.5) * 5.0) * amp;
  const rz = (Math.sin(t * 1.56 + 0.5) * 0.72 + Math.cos(t * 2.95 + 1.3) * 0.24 + Math.sin(bRad * 0.5) * 0.22) * amp;
  const rx = includeRotXY ? (Math.sin(t * 1.34 + 1.1) * 0.30 + Math.cos(t * 2.62) * 0.12) * amp : 0;
  const ry = includeRotXY ? (Math.cos(t * 1.62 + 2.2) * 0.36 + Math.sin(t * 2.84) * 0.14) * amp : 0;
  return { x, y, z, rx, ry, rz };
}

export interface OverlapNullMove {
  /** Start time of this additive Null move (intentionally overlaps previous move's tail!) */
  start: number;
  /** End time of this additive Null move */
  end: number;
  dx?: number;
  dy?: number;
  dz?: number;
  drx?: number;
  dry?: number;
  drz?: number;
  ease?: (u: number) => number;
}

export interface OverlapCameraResult {
  pose: CameraPose;
  blurX: number;
  blurY: number;
  rgbSplit: number;
  speedNorm: number;
}

/**
 * Evaluates a base camera pose + an arbitrary stack of overlapping additive AE Null moves!
 */
export function evaluateOverlapCamera(
  t: number,
  base: CameraPose,
  moves: OverlapNullMove[],
  opts?: {
    wiggleAmp?: number;
    softShake?: number;
    softShakeFlat?: boolean;
    softShakeNoRot?: boolean;
    blurScale?: number;
    bankStrength?: number;
    drift?: { sceneStart: number; vx?: number; vy?: number; vz?: number; vry?: number };
  }
): OverlapCameraResult {
  const wiggleAmp = opts?.wiggleAmp ?? 0.22;
  const softShake = opts?.softShake ?? 0;
  const softShakeFlat = opts?.softShakeFlat ?? false;
  const softShakeNoRot = opts?.softShakeNoRot ?? false;
  const blurScale = opts?.blurScale ?? 0.46;
  const bankStrength = opts?.bankStrength ?? 0.008;
  const dr = opts?.drift;

  const sampleAt = (ts: number): CameraPose => {
    let x = base.x;
    let y = base.y;
    let z = base.z;
    let rx = base.rx;
    let ry = base.ry;
    let rz = base.rz;

    for (const m of moves) {
      if (ts <= m.start) continue;
      const span = Math.max(1e-4, m.end - m.start);
      const raw = clamp01((ts - m.start) / span);
      const u = raw >= 1 ? 1 : (m.ease ?? AE_OVERLAP_GRAPHS.liquid)(raw);
      if (m.dx) x += m.dx * u;
      if (m.dy) y += m.dy * u;
      if (m.dz) z += m.dz * u;
      if (m.drx) rx += m.drx * u;
      if (m.dry) ry += m.dry * u;
      if (m.drz) rz += m.drz * u;
    }

    if (dr) {
      const dtDr = ts - dr.sceneStart;
      x += (dr.vx ?? 0) * dtDr;
      y += (dr.vy ?? 0) * dtDr;
      z += (dr.vz ?? 0) * dtDr;
      ry += (dr.vry ?? 0) * dtDr;
    }

    // Ultra-subtle translucent breathing + optional musical AE soft shake!
    const wx = (Math.sin(ts * 0.84) * 3.0 + Math.cos(ts * 0.51) * 1.8) * wiggleAmp;
    const wy = (Math.cos(ts * 0.76) * 2.6 + Math.sin(ts * 0.47) * 1.6) * wiggleAmp;
    const wz = Math.sin(ts * 0.62) * 4.0 * wiggleAmp;
    const sh = evalMusicalSoftShake(ts, softShake, 118, !softShakeFlat && !softShakeNoRot);

    return {
      x: x + wx + sh.x,
      y: y + wy + sh.y,
      z: z + wz + sh.z,
      rx: rx + sh.rx,
      ry: ry + sh.ry,
      rz: rz + (softShakeNoRot ? 0 : sh.rz),
    };
  };

  // Central-difference 3-frame smoothed velocity for clean zero-jitter directional motion blur
  const dt = 1 / 60;
  const cur = sampleAt(t);
  const prev = sampleAt(t - dt * 1.5);
  const next = sampleAt(t + dt * 1.5);

  const dx = (next.x - prev.x) / 3;
  const dy = (next.y - prev.y) / 3;
  const dz = (next.z - prev.z) / 3;
  const drx = (next.rx - prev.rx) / 3;
  const dry = (next.ry - prev.ry) / 3;
  const drz = (next.rz - prev.rz) / 3;

  const autoBank = Math.max(-3.0, Math.min(3.0, -dx * bankStrength));
  const pose: CameraPose = { ...cur, rz: cur.rz + autoBank };

  const vx = Math.abs(dx) * 0.65 + Math.abs(dry) * 12 + Math.abs(drz) * 6;
  const vy = Math.abs(dy) * 0.65 + Math.abs(drx) * 12 + Math.abs(drz) * 6;
  const vz = Math.abs(dz) * 0.30;

  const blurX = Math.min(8.5, (Math.max(0, (vx - 15) * 0.12) + Math.max(0, (vz - 18) * 0.07)) * blurScale);
  const blurY = Math.min(8.5, (Math.max(0, (vy - 15) * 0.12) + Math.max(0, (vz - 18) * 0.07)) * blurScale);
  const speedNorm = clamp01((Math.max(vx, vy, vz) - 16) / 82);
  const rgbSplit = speedNorm * 2.8;

  return { pose, blurX, blurY, rgbSplit, speedNorm };
}
