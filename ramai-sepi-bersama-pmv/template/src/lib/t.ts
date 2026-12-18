import { useCurrentFrame } from "remotion";
import { BEATS } from "./beats";

export const FPS = 60;
export const W = 768;
export const H = 576;
export const DURATION = Math.round(39.9334 * FPS); // 39,93 detik → 2396 frame @60fps (1198 @30fps)
export const useT = () => useCurrentFrame() / FPS;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ── easing ─────────────────────────────────────────────
export const eo = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const ei = (x: number) => Math.pow(clamp(x), 3);
export const eio = (x: number) => { const c = clamp(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
export const eback = (x: number) => { const c = clamp(x); const s = 1.70158; return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2); };
/** lebih agresif dari eback: overshoot besar, cocok untuk "pop" */
export const eback2 = (x: number) => { const c = clamp(x); const s = 3.2; return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2); };
export const eq = (x: number) => 1 - Math.pow(1 - clamp(x), 4);
export const eexp = (x: number) => { const c = clamp(x); return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c); };
export const eexpio = (x: number) => { const c = clamp(x); return c === 0 ? 0 : c === 1 ? 1 : c < 0.5 ? Math.pow(2, 20 * c - 10) / 2 : (2 - Math.pow(2, -20 * c + 10)) / 2; };
export const eelastic = (x: number) => { const c = clamp(x); if (c === 0 || c === 1) return c; return Math.pow(2, -10 * c) * Math.sin(((c * 10 - 0.75) * (2 * Math.PI)) / 3) + 1; };
export const ebounce = (x: number) => { let c = clamp(x); const n = 7.5625, d = 2.75; if (c < 1 / d) return n * c * c; if (c < 2 / d) return n * (c -= 1.5 / d) * c + 0.75; if (c < 2.5 / d) return n * (c -= 2.25 / d) * c + 0.9375; return n * (c -= 2.625 / d) * c + 0.984375; };
/** spring kritis-teredam sederhana (0→1 dengan sedikit overshoot) */
export const spring = (x: number, damp = 7, freq = 11) => { const c = Math.max(0, x); return c === 0 ? 0 : 1 - Math.exp(-damp * c) * Math.cos(freq * c); };

// ── noise / random ─────────────────────────────────────
export const rnd = (seed: number) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const hash = (n: number) => rnd(Math.floor(n * 9973) + 7)();
/** noise halus 1D (−1..1), tanpa library */
export const noise = (t: number, seed = 0) => Math.sin(t * 1.7 + seed * 12.9) * 0.55 + Math.sin(t * 3.1 + seed * 7.3) * 0.3 + Math.sin(t * 5.9 + seed * 3.1) * 0.15;
/** waktu "stop-motion" (patah-patah) agar teks/stiker terasa buatan tangan */
export const stepT = (t: number, fps = 12) => Math.floor(t * fps) / fps;

// ── beat (sinkron lagu) ────────────────────────────────
// Waktu lagu global = waktu scene + offset awal scene; scene memanggil useBeat(sceneStart).
/** envelope 0..1: melesat naik pada tiap onset lagu lalu meluruh */
export const beatAt = (gt: number, decay = 9): number => {
  let v = 0;
  for (let i = 0; i < BEATS.length; i++) {
    const [bt, s] = BEATS[i];
    if (bt > gt) break;
    const d = gt - bt;
    if (d < 0.9) v = Math.max(v, s * Math.exp(-d * decay));
  }
  return v;
};
/** hook: envelope beat untuk scene yang mulai di detik `startSec` pada lagu */
export const useBeat = (startSec: number, decay = 9) => beatAt(startSec + useCurrentFrame() / FPS, decay);
export const nextBeat = (gt: number): number => { for (const [bt] of BEATS) if (bt > gt) return bt; return 1e9; };
