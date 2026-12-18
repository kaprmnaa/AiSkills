import { Easing } from "remotion";
import audioData from "../audio_60fps.json";

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1350;
export const DURATION_FRAMES = 1686; // 28.10s @ 60fps

// After Effects-grade Speed Graph library
export const GRAPHS = {
  beatSnapOut: Easing.bezier(0.07, 0.94, 0.18, 1.0),
  hyperWhip: Easing.bezier(0.84, 0.0, 0.16, 1.0),
  aeExpoOut: Easing.bezier(0.12, 0.88, 0.22, 1.0),
  melodicGlide: Easing.bezier(0.22, 1.0, 0.36, 1.0),
  smoothFlow: Easing.bezier(0.42, 0.0, 0.2, 1.0),
  anticipation: Easing.bezier(0.68, -0.14, 0.22, 1.03),
  tactilePop: Easing.bezier(0.24, 1.28, 0.52, 1.0),
  easeInWhip: Easing.bezier(0.75, 0.0, 0.95, 0.45),
};

export type GraphFn = (t: number) => number;

export interface CameraPose {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
}

export interface CameraKeyframe extends CameraPose {
  t: number; // seconds (local or global)
  ease?: GraphFn; // easing from previous keyframe into this keyframe
}

export interface BeatHit {
  t: number;
  amp: number; // 0.3..1.0
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, p: number): number {
  return a + (b - a) * p;
}

export function prog(t: number, start: number, end: number, ease: GraphFn = GRAPHS.aeExpoOut): number {
  if (end <= start) return t >= start ? 1 : 0;
  const raw = clamp01((t - start) / (end - start));
  return ease(raw);
}

// Evaluate smooth 3D camera path from ordered keyframes
export function evaluateKeyframes(t: number, kfs: CameraKeyframe[]): CameraPose {
  if (kfs.length === 0) {
    return { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
  }
  if (t <= kfs[0].t) {
    const k = kfs[0];
    return { x: k.x, y: k.y, z: k.z, rx: k.rx, ry: k.ry, rz: k.rz };
  }
  const last = kfs[kfs.length - 1];
  if (t >= last.t) {
    return { x: last.x, y: last.y, z: last.z, rx: last.rx, ry: last.ry, rz: last.rz };
  }

  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (t >= a.t && t <= b.t) {
      const span = Math.max(0.0001, b.t - a.t);
      const raw = (t - a.t) / span;
      const p = (b.ease ?? GRAPHS.melodicGlide)(raw);
      return {
        x: lerp(a.x, b.x, p),
        y: lerp(a.y, b.y, p),
        z: lerp(a.z, b.z, p),
        rx: lerp(a.rx, b.rx, p),
        ry: lerp(a.ry, b.ry, p),
        rz: lerp(a.rz, b.rz, p),
      };
    }
  }
  return { x: last.x, y: last.y, z: last.z, rx: last.rx, ry: last.ry, rz: last.rz };
}

// Organic AE-style continuous handheld wiggle (zero jitter, purely smooth)
export function computeHandheldFloat(t: number, amp = 1.0): CameraPose {
  return {
    x: (Math.sin(t * 1.19) * 9 + Math.sin(t * 2.27 + 1.3) * 3.5) * amp,
    y: (Math.cos(t * 0.91) * 8 + Math.sin(t * 1.83 + 0.7) * 3.0) * amp,
    z: (Math.sin(t * 0.73 + 0.4) * 14) * amp,
    rx: (Math.sin(t * 0.82 + 1.1) * 0.9) * amp,
    ry: (Math.cos(t * 0.69) * 1.55) * amp,
    rz: (Math.sin(t * 0.77 + 2.2) * 0.85) * amp,
  };
}

// Tasteful exponentially damped harmonic beat shake (never chaotic/glitchy)
export function computeBeatShake(t: number, hits: BeatHit[]): CameraPose {
  let x = 0;
  let y = 0;
  let z = 0;
  let rx = 0;
  let ry = 0;
  let rz = 0;
  for (let i = 0; i < hits.length; i++) {
    const dt = t - hits[i].t;
    if (dt < 0 || dt > 0.48) continue;
    const a = hits[i].amp;
    const decay = Math.exp(-9.2 * dt);
    const dir = i % 2 === 0 ? 1 : -1;
    x += dir * a * 9.5 * decay * Math.sin(dt * 30);
    y += a * 7.5 * decay * Math.cos(dt * 26 + 0.5);
    rz += dir * a * 1.25 * decay * Math.sin(dt * 28);
    ry += dir * a * 1.4 * decay * Math.sin(dt * 22);
    rx += a * 0.8 * decay * Math.sin(dt * 24);
    // Subtle weighted bass Z-punch forward then smooth settle
    z += a * 34 * Math.exp(-11 * dt) * Math.sin(Math.min(dt * 22, Math.PI));
  }
  return { x, y, z, rx, ry, rz };
}

export interface EvaluatedCamera {
  pose: CameraPose;
  motionBlurPx: number;
  speed: number;
}

export function evaluateCameraRig(
  t: number,
  kfs: CameraKeyframe[],
  hits: BeatHit[],
  wiggleAmp = 1.0
): EvaluatedCamera {
  const dt = 1 / FPS;
  const curBase = evaluateKeyframes(t, kfs);
  const prevBase = evaluateKeyframes(Math.max(0, t - dt), kfs);

  const floatPose = computeHandheldFloat(t, wiggleAmp);
  const shakePose = computeBeatShake(t, hits);

  const pose: CameraPose = {
    x: curBase.x + floatPose.x + shakePose.x,
    y: curBase.y + floatPose.y + shakePose.y,
    z: curBase.z + floatPose.z + shakePose.z,
    rx: curBase.rx + floatPose.rx + shakePose.rx,
    ry: curBase.ry + floatPose.ry + shakePose.ry,
    rz: curBase.rz + floatPose.rz + shakePose.rz,
  };

  // Instantaneous camera velocity from keyframe path -> authentic AE shutter motion blur
  const speed = Math.hypot(
    (curBase.x - prevBase.x) * 0.95,
    (curBase.y - prevBase.y) * 0.95,
    (curBase.z - prevBase.z) * 0.42,
    (curBase.rz - prevBase.rz) * 18,
    (curBase.ry - prevBase.ry) * 14,
    (curBase.rx - prevBase.rx) * 14
  );
  const motionBlurPx = Math.min(6.5, Math.max(0, (speed - 14) * 0.085));

  return { pose, motionBlurPx, speed };
}

// Smoothed 4-band audio energy from pre-analyzed audio_60fps.json
const framesArr = audioData.frames as number[][];

export function getAudioEnergy(frame: number) {
  const clampIdx = (i: number) => Math.max(0, Math.min(framesArr.length - 1, i));
  let full = 0;
  let bass = 0;
  let vocal = 0;
  let hi = 0;
  // 5-frame smooth window for silky audio reactivity (zero flicker)
  const weights = [0.1, 0.2, 0.4, 0.2, 0.1];
  for (let k = -2; k <= 2; k++) {
    const row = framesArr[clampIdx(frame + k)] || [0, 0, 0, 0];
    const w = weights[k + 2];
    full += row[0] * w;
    bass += row[1] * w;
    vocal += row[2] * w;
    hi += row[3] * w;
  }
  return { full, bass, vocal, hi };
}

// Curated musical beat hits synced to the detected kicks & strong onsets of "Ribuan Memori"
export const SONG_BEAT_HITS: BeatHit[] = [
  // Intro snare buildup
  { t: 0.22, amp: 0.42 },
  { t: 1.78, amp: 0.45 },
  { t: 2.41, amp: 0.45 },
  { t: 3.03, amp: 0.52 },
  { t: 3.35, amp: 0.58 },
  { t: 3.66, amp: 0.62 },
  { t: 3.97, amp: 0.72 },
  { t: 4.28, amp: 0.55 },
  // Breakdown gentle accent
  { t: 4.75, amp: 0.42 },
  { t: 6.18, amp: 0.50 },
  // CHORUS 1 DROP
  { t: 6.47, amp: 0.95 },
  { t: 7.10, amp: 0.45 },
  { t: 7.72, amp: 0.55 },
  { t: 8.35, amp: 0.68 },
  { t: 8.97, amp: 0.62 },
  { t: 9.60, amp: 0.52 },
  { t: 10.22, amp: 0.50 },
  { t: 10.85, amp: 0.58 },
  // CHORUS 2
  { t: 11.47, amp: 0.90 },
  { t: 12.10, amp: 0.78 },
  { t: 12.72, amp: 0.55 },
  { t: 13.35, amp: 0.68 },
  { t: 13.97, amp: 0.58 },
  { t: 14.60, amp: 0.70 },
  { t: 15.22, amp: 0.56 },
  { t: 15.85, amp: 0.78 },
  // CHORUS 3 DARK ECHO
  { t: 16.47, amp: 0.92 },
  { t: 17.10, amp: 0.48 },
  { t: 17.72, amp: 0.58 },
  { t: 18.35, amp: 0.68 },
  { t: 18.97, amp: 0.56 },
  { t: 19.60, amp: 0.72 },
  { t: 20.22, amp: 0.58 },
  { t: 20.85, amp: 0.58 },
  // CHORUS 4 ANTHEM FINALE
  { t: 21.47, amp: 0.90 },
  { t: 22.10, amp: 0.55 },
  { t: 22.72, amp: 0.58 },
  { t: 23.35, amp: 1.00 }, // BIGGEST HIT IN THE SONG!
  { t: 23.97, amp: 0.58 },
  { t: 24.60, amp: 0.65 },
  { t: 25.22, amp: 0.62 },
  { t: 25.85, amp: 0.52 },
  { t: 26.47, amp: 0.45 },
];
