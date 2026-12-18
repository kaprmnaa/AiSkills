import React from "react";
import { Easing, Img, staticFile, useCurrentFrame } from "remotion";
import { EDITORIAL_FONTS } from "../lib/editorialFonts";
import { AE_OVERLAP_GRAPHS, OverlapNullMove, evalMusicalSoftShake, evaluateOverlapCamera } from "../lib/aeOverlapCamera";
import { BUTTER_GRAPHS, bProg, lerp } from "../lib/butterCamera";
import { clamp01 } from "../lib/motion";
import { CameraWorld, WorldItem } from "../components/CameraWorld";
import { CinemaVFXLayer, ShockwaveRing3D } from "../ae3d_v6/KineticText3D";
import { SilkyKineticText } from "../ae3d_v13/SilkyKineticText";
import { PMV_CONFIG } from "./pmvConfig";

// =============================================================================
// WORLD 1 UNIFIED (0.000s – 9.620s) — 100% PARAMETERIZED VIA PMV_CONFIG:
//   1. WIDE-TO-CLOSE CLASSROOM INTRO (CLEAN WALL — NO LOGO ON WALL) WITH:
//      - Authentic Handwritten Chalk "mengapa ?" (Caveat script + rough dry-chalk SVG texture
//        + left-to-right chalk-writing reveal + drifting chalk dust + hand-drawn SVG "?" stroke!)
//      - 2-Beat Jedag-Jedug Halus ("mengapa" 3.96s + "?" 4.27s)!
//   2. LIVING CUTTING-MAT DESK ("Oh, tak apa-apa") WITH CIRCULAR DIE-CUT CAMPUS LOGO STICKER
//      + 6 COMPLETELY UNIQUE PHOTOS + AIR-GUST PHYSICS!
//   3. VELVET SPOTIFY ("Jika ada ingatan yang terus") VOCAL-SYNCED (+0.16s)!
// =============================================================================
const BASE_POSE = { x: 0, y: 0, z: -620, rx: 0, ry: -2.2, rz: -1.2 };

const DESK_Y = 2980;
const DESK_Z = -1740;
const LAND_TIME = 5.20;
const PHONE_X = 435;
const PHONE_Y = DESK_Y + 340;
const PHONE_Z = DESK_Z + 38; // -1702

const SLOW_CREAM = Easing.bezier(0.38, 0.0, 0.24, 1.0);
const GENTLE_SWOOP = Easing.bezier(0.46, 0.0, 0.22, 1.0);

const OVERLAP_MOVES: OverlapNullMove[] = [
  { start: 0.00, end: 2.00, dz: 680, dry: 2.2, drz: 1.2, ease: AE_OVERLAP_GRAPHS.velvet },
  { start: 1.82, end: 2.66, dz: 520, dy: 8, dry: 1.8, drz: 0.7, ease: SLOW_CREAM },
  { start: 2.48, end: 3.24, dz: 580, dy: -8, dry: -2.8, drz: -1.2, ease: SLOW_CREAM },
  { start: 3.08, end: 3.94, dz: 580, dx: -15, dry: 2.0, drz: 0.7, ease: SLOW_CREAM },
  { start: 3.92, end: 4.56, dx: 55, dz: 85, dry: -1.6, drz: -0.5, ease: SLOW_CREAM },
  { start: 4.42, end: 5.38, dx: -40, dy: DESK_Y, dz: -25, drx: 2.2, dry: 0.6, drz: 0.3, ease: GENTLE_SWOOP },
  { start: 5.05, end: 6.08, dy: -18, dz: -145, drx: -1.4, drz: -1.4, ease: AE_OVERLAP_GRAPHS.velvet },
  { start: 5.98, end: 6.46, dx: PHONE_X, dy: 340 + 18, dz: 850, drx: -0.8, dry: 0, drz: 1.4, ease: GENTLE_SWOOP },
];

const EASE_OUT = Easing.bezier(0.20, 1.0, 0.32, 1.0);
const CHALK_WRITE_EASE = Easing.bezier(0.32, 0.02, 0.28, 1.0);

function evalMicroBeatPunch(t: number, hit: number, strength = 1.0, dir = 1) {
  const dt = t - hit;
  if (dt < 0 || dt > 0.38) return { x: 0, y: 0, z: 0, rz: 0, env: 0 };
  const env = Math.sin(Math.min(1, dt / 0.04) * (Math.PI / 2)) * Math.exp(-9.8 * dt);
  return {
    x: Math.sin(dt * 32) * 11 * strength * dir * env,
    y: Math.cos(dt * 26) * 10 * strength * env,
    z: 48 * strength * env,
    rz: 2.1 * dir * Math.sin(dt * 24 + 0.35) * strength * env,
    env,
  };
}

function evalPhotoDropPhysics(t: number, dropStart: number) {
  const dt = t - dropStart;
  const fallDur = LAND_TIME - dropStart;
  if (dt <= 0) {
    return { visible: false, h: 460, ox: -70, oy: -250, rx: -10, ry: 6, rz: -9, op: 0, sBlur: 60, sOp: 0, sOx: 44, sOy: 84, sSc: 1.15 };
  }
  if (dt < fallDur) {
    const u = dt / fallDur;
    const fallCurve = Math.pow(u, 1.72);
    const h = lerp(460, 0, fallCurve);
    const hNorm = clamp01(h / 460);
    return { visible: true, h, ox: lerp(-70, -6, u) + Math.sin(u * Math.PI) * 28, oy: lerp(-250, -3, fallCurve), rx: lerp(-10, 1.0, Math.pow(u, 1.35)), ry: lerp(6, -0.6, Math.pow(u, 1.25)), rz: lerp(-9, -2.4, u), op: clamp01(u * 4.2), sBlur: lerp(15, 60, hNorm), sOp: lerp(0.84, 0.16, hNorm), sOx: lerp(10, 44, hNorm), sOy: lerp(12, 84, hNorm), sSc: lerp(1.01, 1.15, hNorm) };
  }
  const post = dt - fallDur;
  const bounceH = Math.abs(Math.sin(post * 11.5)) * Math.exp(-post * 8.0) * 10;
  const bNorm = clamp01(bounceH / 10);
  const slideP = clamp01(post / 0.38);
  return { visible: true, h: bounceH, ox: lerp(-6, 0, slideP), oy: lerp(-3, 4, slideP), rx: 0.9 * Math.cos(post * 10.5) * Math.exp(-post * 7.5), ry: -0.6 * Math.cos(post * 9.5) * Math.exp(-post * 7.2), rz: lerp(-2.4, -1.4, slideP), op: 1, sBlur: lerp(14, 21, bNorm), sOp: lerp(0.85, 0.62, bNorm), sOx: lerp(8, 13, bNorm), sOy: lerp(11, 18, bNorm), sSc: lerp(1.0, 1.03, bNorm) };
}

function evalFlatAirGust(t: number, itemX: number, itemY: number, lightness = 1.0, spinDir = 1) {
  const dt = t - LAND_TIME;
  if (dt <= 0) return { dx: 0, dy: 0, drz: 0 };
  const dist = Math.hypot(itemX, itemY) || 1;
  const ux = itemX / dist;
  const uy = itemY / dist;
  const slideOut = (1 - Math.exp(-6.0 * dt)) * 26 * lightness;
  const flutter = Math.sin(dt * 14.0) * Math.exp(-6.2 * dt) * 5.5 * lightness;
  const spin = (1 - Math.exp(-5.6 * dt)) * 3.4 * spinDir * lightness + Math.sin(dt * 12) * Math.exp(-6.0 * dt) * 1.8 * spinDir * lightness;
  return { dx: ux * (slideOut + flutter), dy: uy * (slideOut + flutter), drz: spin };
}

const SCATTERED_PHOTOS = [
  { x: -430, y: -415, z: -44, rz: -16, w: 335, h: 255, src: PMV_CONFIG.photos.desk_01, light: 1.05, spin: -1 },
  { x: 430,  y: -375, z: -40, rz: 13,  w: 355, h: 262, src: PMV_CONFIG.photos.desk_02, light: 0.95, spin: 1 },
  { x: -465, y: 85,   z: -36, rz: 10,  w: 355, h: 258, src: PMV_CONFIG.photos.desk_03, light: 1.15, spin: -1 },
  { x: 475,  y: 45,   z: -32, rz: -12, w: 345, h: 252, src: PMV_CONFIG.photos.desk_04, light: 1.10, spin: 1 },
  { x: -395, y: 490,  z: -28, rz: -10, w: 340, h: 248, src: PMV_CONFIG.photos.desk_05, light: 1.0, spin: -1 },
];

/** Falling dry chalk dust particles puffing right off the chalk tip while writing on the green board! */
const ChalkDustSparks: React.FC<{ activeX: number; activeY: number; progress: number; seed: number }> = ({
  activeX,
  activeY,
  progress,
  seed,
}) => {
  if (progress <= 0.02 || progress >= 0.99) return null;
  const env = Math.sin(progress * Math.PI);
  return (
    <svg width="700" height="260" viewBox="-350 -130 700 260" style={{ position: "absolute", inset: 0, margin: "auto", overflow: "visible", pointerEvents: "none" }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const hash = ((i * 73 + seed * 31) % 100) / 100;
        const life = (progress * 3.2 + hash) % 1;
        const dx = activeX - life * (22 + hash * 48) + Math.sin(i * 4.1) * 14;
        const dy = activeY + (hash - 0.35) * 42 + life * life * 58;
        const r = lerp(2.8, 0.7, life);
        const op = (1 - life) * env * 0.78;
        return <circle key={i} cx={dx.toFixed(1)} cy={dy.toFixed(1)} r={r.toFixed(1)} fill="rgba(252, 251, 246, 0.92)" opacity={op.toFixed(3)} />;
      })}
    </svg>
  );
};

/** Hand-drawn blackboard chalk Question Mark SVG stroke written right on the beat! */
const ChalkQuestionMarkSVG: React.FC<{ drawP: number; dotP: number }> = ({ drawP, dotP }) => (
  <svg width="165" height="235" viewBox="0 0 165 235" style={{ overflow: "visible", filter: "url(#chalk-real-25)" }}>
    {/* Soft powdery chalk smudge glow under the stroke */}
    <path
      pathLength={1000}
      d="M 42 56 C 48 16, 126 8, 134 52 C 141 90, 82 108, 76 146 L 74 166"
      fill="none"
      stroke="rgba(255, 255, 250, 0.22)"
      strokeWidth="22"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1000"
      strokeDashoffset={(1000 * (1 - drawP)).toFixed(1)}
    />
    {/* Crisp dry white chalk main stroke */}
    <path
      pathLength={1000}
      d="M 42 56 C 48 16, 126 8, 134 52 C 141 90, 82 108, 76 146 L 74 166"
      fill="none"
      stroke="rgba(252, 251, 246, 0.94)"
      strokeWidth="12.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1000"
      strokeDashoffset={(1000 * (1 - drawP)).toFixed(1)}
    />
    {/* Dry chalk double-edge texture pass */}
    <path
      pathLength={1000}
      d="M 44 58 C 52 20, 122 14, 130 54 C 136 88, 84 106, 78 144 L 76 164"
      fill="none"
      stroke="rgba(255, 255, 255, 0.55)"
      strokeWidth="5"
      strokeLinecap="round"
      strokeDasharray="1000"
      strokeDashoffset={(1000 * (1 - drawP)).toFixed(1)}
    />
    {/* Hand-tapped chalk dot right on Beat 2! */}
    {dotP > 0.01 && (
      <g opacity={dotP.toFixed(3)} transform={`translate(73 200) scale(${lerp(0.3, 1.0, dotP).toFixed(3)})`}>
        <circle cx="0" cy="0" r="14" fill="rgba(255, 255, 250, 0.22)" />
        <ellipse cx="0" cy="0" rx="8.5" ry="9.5" transform="rotate(-14)" fill="rgba(252, 251, 246, 0.96)" />
      </g>
    )}
  </svg>
);

const WoodenPencilSVG: React.FC = () => (
  <svg width="365" height="40" viewBox="0 0 390 44" style={{ filter: "drop-shadow(8px 12px 10px rgba(0,0,0,0.48))" }}>
    <rect x="6" y="10" width="28" height="24" rx="5" fill="#E89A9A" />
    <rect x="30" y="9" width="26" height="26" fill="#D4AF37" />
    <line x1="36" y1="9" x2="36" y2="35" stroke="#9A7B1C" strokeWidth="2" />
    <line x1="43" y1="9" x2="43" y2="35" stroke="#9A7B1C" strokeWidth="2" />
    <line x1="50" y1="9" x2="50" y2="35" stroke="#9A7B1C" strokeWidth="2" />
    <rect x="56" y="9" width="264" height="8" fill="#F4C430" />
    <rect x="56" y="17" width="264" height="10" fill="#E3AD1E" />
    <rect x="56" y="27" width="264" height="8" fill="#C28D0E" />
    <text x="175" y="25" fontSize="9" fontFamily="monospace" fill="#5A4205" letterSpacing="2">HB • 2B</text>
    <polygon points="320,9 368,22 320,35" fill="#E8C99B" />
    <polygon points="320,22 368,22 320,35" fill="#D2AC77" />
    <polygon points="354,18 374,22 354,26" fill="#2A2A2A" />
  </svg>
);

const VinylEraserSVG: React.FC = () => (
  <svg width="122" height="54" viewBox="0 0 136 62" style={{ filter: "drop-shadow(6px 10px 10px rgba(0,0,0,0.45))" }}>
    <rect x="4" y="6" width="128" height="50" rx="6" fill="#F5F3EC" />
    <rect x="44" y="6" width="88" height="50" rx="4" fill="#1D4E89" />
    <rect x="52" y="6" width="12" height="50" fill="#F4C430" />
    <text x="74" y="36" fontSize="13" fontFamily="monospace" fontWeight="700" fill="#FFFFFF" letterSpacing="2">MONO</text>
  </svg>
);

const PaperclipSVG: React.FC = () => (
  <svg width="78" height="32" viewBox="0 0 84 34" style={{ filter: "drop-shadow(3px 5px 5px rgba(0,0,0,0.42))" }}>
    <path d="M 16 24 L 62 24 C 72 24, 76 18, 76 13 C 76 7, 70 4, 62 4 L 22 4 C 12 4, 6 9, 6 16 C 6 23, 12 29, 24 29 L 66 29" fill="none" stroke="#E2E8F0" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

const ClassroomClockSVG: React.FC<{ t: number }> = ({ t }) => (
  <svg width="190" height="190" viewBox="0 0 180 180" style={{ filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.34))" }}>
    <circle cx="90" cy="90" r="82" fill="#2E241C" />
    <circle cx="90" cy="90" r="73" fill="#FAF6EE" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      const r1 = i % 3 === 0 ? 55 : 60;
      const r2 = 66;
      return <line key={i} x1={90 + Math.sin(a) * r1} y1={90 - Math.cos(a) * r1} x2={90 + Math.sin(a) * r2} y2={90 - Math.cos(a) * r2} stroke="#2E241C" strokeWidth={i % 3 === 0 ? 4 : 2} strokeLinecap="round" />;
    })}
    <line x1="90" y1="90" x2="58" y2="70" stroke="#1E1B18" strokeWidth="5.5" strokeLinecap="round" />
    <line x1="90" y1="90" x2="122" y2="128" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
    <g transform={`rotate(${(t * 6 + 42).toFixed(1)} 90 90)`}>
      <line x1="90" y1="104" x2="90" y2="30" stroke="#C84B31" strokeWidth="2.2" strokeLinecap="round" />
    </g>
    <circle cx="90" cy="90" r="5.5" fill="#C84B31" />
  </svg>
);

/** DELAYED +0.16s FOR EXACT SINGER VOCAL SYNC + ULTRA-VELVET FLOATING SPOTIFY (6.46s – 9.60s) */
const LiveSpotifyScreenV25: React.FC<{ t: number; isPlaying: boolean; tapRipple: number }> = ({
  t,
  isPlaying,
  tapRipple,
}) => {
  const m1 = bProg(t, 6.58, 7.50, AE_OVERLAP_GRAPHS.velvet);
  const m2 = bProg(t, 7.12, 8.12, AE_OVERLAP_GRAPHS.velvet);
  const m3 = bProg(t, 7.72, 8.66, AE_OVERLAP_GRAPHS.velvet);
  const m4 = bProg(t, 8.28, 9.12, AE_OVERLAP_GRAPHS.velvet);

  const floatEnv = bProg(t, 6.48, 6.88, AE_OVERLAP_GRAPHS.softOut);
  const sh = evalMusicalSoftShake(t, 0.90 * floatEnv, 118, false);

  const continuousDriftX = -Math.max(0, Math.min(2.6, t - 6.56)) * 42;
  const camPanX = 720 - m1 * 215 - m2 * 380 - m3 * 345 - m4 * 430 + continuousDriftX + sh.x * 1.15;
  const camPanY = -12 + Math.sin(clamp01((t - 6.56) / 2.55) * Math.PI * 2.0) * 18 + sh.y * 1.1;
  const camScale = 1.06 + Math.sin(clamp01((t - 6.56) / 2.55) * Math.PI * 1.5) * 0.055 + m4 * 0.02 + sh.z * 0.0012;
  const camRot = -3.8 + m1 * 5.8 - m2 * 4.2 + m3 * 4.4 - m4 * 2.0 + sh.rz * 1.15;

  const wJika = bProg(t, 6.58, 6.86, EASE_OUT);
  const wAda = bProg(t, 7.00, 7.30, EASE_OUT);
  const wIngatan = bProg(t, 7.40, 7.82, EASE_OUT);
  const wYang = bProg(t, 8.08, 8.42, EASE_OUT);
  const wTerus = bProg(t, 8.64, 8.98, EASE_OUT);

  const playProg = isPlaying ? clamp01((Math.max(6.40, t) - 6.40) / 21.7 + 0.23) : 0.23;
  const remainingSec = Math.max(0, Math.round(28 - Math.max(6.40, t)));
  const screenGlow = isPlaying ? 1.0 : 0.84;

  const wordColor = (act: number): string => {
    const r = Math.round(lerp(24, 255, act));
    const g = Math.round(lerp(10, 255, act));
    const b = Math.round(lerp(8, 255, act));
    const a = lerp(0.42, 1.0, act);
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
  };

  const wordStyle = (act: number): React.CSSProperties => ({
    color: wordColor(act),
    transform: `scale(${lerp(0.95, 1.04, act).toFixed(3)}) translateY(${lerp(8, 0, act).toFixed(1)}px)`,
    textShadow: act > 0.35 ? "0 10px 32px rgba(255, 255, 255, 0.34)" : "none",
    display: "inline-block",
    willChange: "transform",
  });

  return (
    <div style={{ width: 1080, height: 1350, background: "linear-gradient(180deg, #A93F2C 0%, #973524 58%, #7B281B 100%)", position: "relative", overflow: "hidden", filter: `brightness(${screenGlow.toFixed(2)})` }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 48%, rgba(255, 225, 200, 0.14) 0%, transparent 60%, rgba(45, 12, 8, 0.32) 100%)", pointerEvents: "none" }} />

      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", maskImage: "linear-gradient(180deg, transparent 10%, black 22%, black 78%, transparent 90%)", WebkitMaskImage: "linear-gradient(180deg, transparent 10%, black 22%, black 78%, transparent 90%)" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 44, whiteSpace: "nowrap", fontFamily: EDITORIAL_FONTS.sans, fontWeight: 800, letterSpacing: "-0.028em", lineHeight: 1.05, transform: `translate3d(${camPanX.toFixed(1)}px, ${camPanY.toFixed(1)}px, 0) scale(${camScale.toFixed(4)}) rotate(${camRot.toFixed(2)}deg)`, willChange: "transform" }}>
          <div style={{ fontSize: 64, color: "rgba(255, 255, 255, 0.48)", filter: "blur(1.5px)", transform: `translateX(${((m2 + m3) * 85).toFixed(1)}px)` }}>
            Pilihanmu, kawan, tidak mengapa &nbsp;•&nbsp; Oh, tak apa-apa
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 36, fontSize: 128 }}>
            <span style={wordStyle(wJika)}>Jika</span>
            <span style={wordStyle(wAda)}>ada</span>
            <span style={wordStyle(wIngatan)}>ingatan</span>
            <span style={wordStyle(wYang)}>yang</span>
            <span style={wordStyle(wTerus)}>terus</span>
          </div>
          <div style={{ fontSize: 78, color: "rgba(22, 8, 6, 0.42)", filter: "blur(1.6px)", transform: `translateX(${(-(m1 + m2) * 85).toFixed(1)}px)` }}>
            menghangatkan dirimu &nbsp;&nbsp; Jaga apinya hadapi hari
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", top: 52, left: 52, right: 52, display: "flex", alignItems: "center", justifyContent: "space-between", pointerEvents: "none" }}>
        <div style={{ width: 50, height: 50, borderRadius: "50%", background: "rgba(0, 0, 0, 0.24)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 24, color: "#FFFFFF" }}>Ribuan Memori</div>
          <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 500, fontSize: 18, color: "rgba(255,255,255,0.80)", marginTop: 2 }}>Lomba Sihir</div>
        </div>
        <svg width="40" height="40" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="19" fill="rgba(0,0,0,0.24)" />
          <path d="M11 16.5 Q20 13.5 29 17" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M12.5 21.5 Q20 19 27.5 22" fill="none" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M14.5 26.2 Q20 24.5 25.5 26.8" fill="none" stroke="#FFFFFF" strokeWidth="2.0" strokeLinecap="round" />
        </svg>
      </div>

      <div style={{ position: "absolute", bottom: 54, left: 52, right: 52, display: "flex", flexDirection: "column", gap: 18, pointerEvents: "none" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ width: "100%", height: 6, borderRadius: 4, background: "rgba(255, 255, 255, 0.28)", position: "relative" }}>
            <div style={{ width: `${(playProg * 100).toFixed(2)}%`, height: "100%", borderRadius: 4, background: "#FFFFFF" }} />
            <div style={{ position: "absolute", left: `${(playProg * 100).toFixed(2)}%`, top: "50%", width: 16, height: 16, borderRadius: "50%", background: "#FFFFFF", transform: "translate(-50%, -50%)" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: EDITORIAL_FONTS.sans, fontWeight: 500, fontSize: 16, color: "rgba(255,255,255,0.82)" }}>
            <span>0:{Math.floor(Math.max(6, t)).toString().padStart(2, "0")}</span>
            <span>-0:{remainingSec.toString().padStart(2, "0")}</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(0,0,0,0.22)", padding: "10px 18px", borderRadius: 999 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /></svg>
            <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 15, color: "#FFFFFF" }}>Sing</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 38, position: "relative" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="#FFFFFF"><rect x="4" y="5" width="3" height="14" rx="1" /><polygon points="19,5 9,12 19,19" /></svg>
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {tapRipple > 0.01 && tapRipple < 0.99 && (
                <div style={{ position: "absolute", width: lerp(70, 210, tapRipple), height: lerp(70, 210, tapRipple), borderRadius: "50%", border: "5px solid rgba(255,255,255,0.92)", opacity: (1 - tapRipple) * 0.95 }} />
              )}
              <div style={{ width: 78, height: 78, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 26px rgba(0,0,0,0.26)", transform: `scale(${(1 - Math.sin(tapRipple * Math.PI) * 0.14).toFixed(3)})` }}>
                {isPlaying ? (
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="#8A2E1E"><rect x="5" y="4" width="5" height="16" rx="1.5" /><rect x="14" y="4" width="5" height="16" rx="1.5" /></svg>
                ) : (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="#8A2E1E"><polygon points="7,4 20,12 7,20" /></svg>
                )}
              </div>
            </div>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="#FFFFFF"><polygon points="5,5 15,12 5,19" /><rect x="17" y="5" width="3" height="14" rx="1" /></svg>
          </div>
          <div style={{ width: 50, height: 50, borderRadius: "50%", background: "rgba(0,0,0,0.22)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export const S1S2S3_ClassroomDeskSpotifyV25: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const phoneLockFade = 1 - bProg(t, 6.10, 6.44);
  const { pose: basePose, blurX, blurY, rgbSplit, speedNorm } = evaluateOverlapCamera(t, BASE_POSE, OVERLAP_MOVES, {
    wiggleAmp: 0.14 * phoneLockFade,
    softShake: 0.92 * phoneLockFade,
    blurScale: 0.36 * phoneLockFade,
    bankStrength: 0.005 * phoneLockFade,
  });

  // 2-BEAT CRISP SMOOTH JEDAG-JEDUG HALUS: Beat 1 on "mengapa" (3.96s) + Beat 2 on "?" (4.27s)!
  const beatMengapa = evalMicroBeatPunch(t, 3.96, 0.92, -1);
  const beatQuestion = evalMicroBeatPunch(t, 4.27, 1.00, 1);
  const beatEnv = Math.max(beatMengapa.env, beatQuestion.env);
  const pose = {
    x: basePose.x + beatMengapa.x + beatQuestion.x,
    y: basePose.y + beatMengapa.y + beatQuestion.y,
    z: basePose.z + beatMengapa.z + beatQuestion.z,
    rx: basePose.rx,
    ry: basePose.ry,
    rz: basePose.rz + beatMengapa.rz + beatQuestion.rz,
  };

  const w1Fade = 1 - bProg(t, 2.02, 2.34, SLOW_CREAM);
  const w2Fade = bProg(t, 1.98, 2.24) * (1 - bProg(t, 2.68, 2.98, SLOW_CREAM));
  const w3Fade = bProg(t, 2.64, 2.90) * (1 - bProg(t, 3.24, 3.54, SLOW_CREAM));
  const w4Fade = bProg(t, 3.22, 3.38);

  // Authentic hand-writing chalk reveal timelines!
  const chalkWriteP = bProg(t, 3.30, 3.98, CHALK_WRITE_EASE);
  const chalkUnderlineP = bProg(t, 3.68, 4.14, EASE_OUT);
  const qDrawP = bProg(t, 4.12, 4.38, CHALK_WRITE_EASE);
  const qDotP = bProg(t, 4.26, 4.44, BUTTER_GRAPHS.softSpring);

  const qBeatDt = t - 4.27;
  const qBeatPulse =
    qBeatDt >= 0 && qBeatDt < 0.45
      ? Math.sin(Math.min(1, qBeatDt / 0.08) * (Math.PI / 2)) * Math.exp(-5.8 * qBeatDt)
      : 0;

  const drop = evalPhotoDropPhysics(t, 4.68);
  const padGust = evalFlatAirGust(t, -295, -485, 1.35, -1);
  const logoStickerGust = evalFlatAirGust(t, 128, -385, 0.72, 1);
  const clip1Gust = evalFlatAirGust(t, -110, -515, 1.42, 1);
  const clip2Gust = evalFlatAirGust(t, -25, 465, 1.38, -1);
  const pencilGust = evalFlatAirGust(t, -215, 515, 0.30, 1);

  const tapRipple = bProg(t, 6.14, 6.48, EASE_OUT);
  const isSpotifyPlaying = t >= 6.26;
  const appSwipeOut = bProg(t, 8.98, 9.60, SLOW_CREAM);

  if (t >= 6.46) {
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", transform: `translate3d(0, ${(-appSwipeOut * 1350).toFixed(1)}px, 0) scale(${lerp(1.0, 0.90, appSwipeOut).toFixed(4)})`, borderRadius: `${(appSwipeOut * 44).toFixed(1)}px`, willChange: "transform" }}>
        <LiveSpotifyScreenV25 t={t} isPlaying={true} tapRipple={tapRipple} />
        <CinemaVFXLayer t={t} frame={frame} speedNorm={appSwipeOut * 0.36} impactFlash={0} burnIntensity={0} />
      </div>
    );
  }

  // Smooth feathered left-to-right hand-writing mask for "mengapa"
  const revealPct = chalkWriteP * 108;
  const chalkRevealMask = `linear-gradient(90deg, black 0%, black ${Math.max(0, revealPct - 8).toFixed(1)}%, transparent ${Math.min(108, revealPct + 1).toFixed(1)}%)`;

  return (
    <div style={{ position: "absolute", inset: 0, background: "#1B2923", overflow: "hidden" }}>
      {/* Multi-stage authentic dry blackboard chalk texture filter (rough edge + powdery grain speckles!) */}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="chalk-real-25" x="-14%" y="-18%" width="128%" height="136%">
            {/* Fine porous dry-chalk surface grain */}
            <feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="4" seed="7" result="grain" />
            {/* Organic chalk-on-slate rough edges */}
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="4.4" xChannelSelector="R" yChannelSelector="G" result="rough" />
            {/* Subtle dry chalk porosity cutout */}
            <feColorMatrix
              in="grain"
              type="matrix"
              values="0 0 0 0 1   0 0 0 0 1   0 0 0 0 1   0 0 0 0.42 0.68"
              result="grainAlpha"
            />
            <feComposite in="rough" in2="grainAlpha" operator="in" result="porous" />
            {/* Soft powdery chalk smudge aura */}
            <feGaussianBlur in="rough" stdDeviation="2.4" result="dustHalo" />
            <feComponentTransfer in="dustHalo" result="dustSoft">
              <feFuncA type="linear" slope="0.28" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="dustSoft" />
              <feMergeNode in="porous" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <CameraWorld camera={pose} blurX={blurX + beatEnv * 1.4} blurY={blurY + beatEnv * 1.4} rgbSplit={rgbSplit * 0.28 + beatEnv * 1.4} filterId="v25-blur-s123" perspective={1060}>
        {/* 1. CLASSROOM FRONT WALL WITH GREEN CHALKBOARD (NO LOGO ON INTRO WALL — CLEAN CLASSROOM!) */}
        <WorldItem x={0} y={-250} z={DESK_Z - 70}>
          <div style={{ width: 6600, height: 5600, background: "linear-gradient(180deg, #CFC7B6 0%, #DFD8C8 46%, #C4BAA6 78%, #A89C86 100%)", position: "relative", overflow: "hidden" }}>
            <Img src={staticFile("bahan/grunge_overlay.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.16, mixBlendMode: "multiply" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(255, 248, 224, 0.36) 0%, rgba(255, 245, 210, 0.12) 34%, transparent 56%, rgba(25, 22, 18, 0.24) 100%)" }} />
            <div style={{ position: "absolute", left: 6600 / 2 - 1340, top: 3050 - 780, width: 2680, height: 1520, background: "radial-gradient(ellipse at 48% 45%, #244F3E 0%, #1B3E30 58%, #132E23 100%)", border: "34px solid #6E4B2E", borderRadius: 10, boxShadow: "0 38px 90px rgba(24, 18, 12, 0.52), inset 0 0 110px rgba(0, 0, 0, 0.42)", boxSizing: "border-box", overflow: "hidden" }}>
              <Img src={staticFile("bahan/grunge_overlay.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.14, mixBlendMode: "screen" }} />
              <div style={{ position: "absolute", top: 54, left: 68, fontFamily: EDITORIAL_FONTS.serifItalic, fontStyle: "italic", fontSize: 34, color: "rgba(255,255,255,0.22)", letterSpacing: "0.06em" }}>Class of {PMV_CONFIG.className} — {PMV_CONFIG.school}</div>
              <div style={{ position: "absolute", top: 58, right: 72, fontFamily: EDITORIAL_FONTS.mono, fontSize: 24, color: "rgba(255,255,255,0.20)", letterSpacing: "0.22em" }}>LAST BELL • {PMV_CONFIG.year}</div>
              <div style={{ position: "absolute", bottom: 72, left: 90, right: 90, height: 2, background: "rgba(255,255,255,0.08)" }} />
            </div>
            <div style={{ position: "absolute", left: 6600 / 2 - 1370, top: 3050 + 725, width: 2740, height: 44, background: "linear-gradient(180deg, #8B603C 0%, #593B22 100%)", borderRadius: 6, boxShadow: "0 20px 36px rgba(18, 12, 8, 0.45)" }}>
              <div style={{ position: "absolute", left: 740, top: -32, width: 150, height: 34, background: "#4A311D", borderBottom: "10px solid #262626", borderRadius: 4, boxShadow: "0 6px 14px rgba(0,0,0,0.35)" }} />
              <div style={{ position: "absolute", left: 930, top: -14, width: 96, height: 14, background: "#FAF8F3", borderRadius: 4, transform: "rotate(-2deg)" }} />
              <div style={{ position: "absolute", left: 1050, top: -13, width: 78, height: 13, background: "#FDE08D", borderRadius: 4, transform: "rotate(1.5deg)" }} />
            </div>
            <div style={{ position: "absolute", left: 6600 / 2 + 860, top: 3050 - 1030 }}><ClassroomClockSVG t={t} /></div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1020, background: "linear-gradient(180deg, #8E633D 0%, #744E2D 18%, #5D3E23 100%)", borderTop: "14px solid #A87B50", boxShadow: "0 -18px 44px rgba(24, 16, 10, 0.35)" }}>
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(90deg, rgba(0,0,0,0.12) 2px, transparent 2px)", backgroundSize: "140px 100%" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 42, background: "linear-gradient(180deg, transparent 0%, rgba(16, 10, 6, 0.72) 100%)" }} />
            </div>
          </div>
        </WorldItem>

        {/* 2. CLASSROOM WOODEN DESK WITH GREEN CUTTING MAT */}
        <WorldItem x={0} y={DESK_Y} z={DESK_Z - 68}>
          <div style={{ width: 3800, height: 2100, background: "linear-gradient(180deg, #8A603B 0%, #9E7249 35%, #7D5432 100%)", position: "relative", overflow: "hidden", borderTop: "12px solid #4A301B" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(45,25,10,0.06) 0px, rgba(45,25,10,0.06) 3px, transparent 3px, transparent 28px)" }} />
            <div style={{ position: "absolute", left: 3800 / 2 - 760, top: 2100 / 2 - 680, width: 1520, height: 1360, borderRadius: 16, backgroundColor: "#194737", backgroundImage: ["linear-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px)", "linear-gradient(90deg, rgba(255, 255, 255, 0.16) 1px, transparent 1px)", "linear-gradient(rgba(255, 255, 255, 0.36) 2px, transparent 2px)", "linear-gradient(90deg, rgba(255, 255, 255, 0.36) 2px, transparent 2px)"].join(", "), backgroundSize: "60px 60px, 60px 60px, 240px 240px, 240px 240px", boxShadow: "0 18px 48px rgba(18, 12, 8, 0.55)", overflow: "hidden" }}>
              <Img src={staticFile("bahan/grunge_overlay.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.14, mixBlendMode: "multiply" }} />
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 48%, rgba(255, 248, 224, 0.14) 0%, transparent 58%, rgba(6, 22, 16, 0.52) 100%)" }} />
              <div style={{ position: "absolute", left: 260, top: 120, width: 1000, height: 1120, border: "2px solid rgba(255,255,255,0.44)", pointerEvents: "none" }}>
                <div style={{ position: "absolute", top: -24, left: 20, fontFamily: EDITORIAL_FONTS.mono, fontSize: 15, color: "rgba(255,255,255,0.65)", letterSpacing: "0.45em" }}>10 20 30 40 50 60 70 CM</div>
                <div style={{ position: "absolute", bottom: -26, left: 20, fontFamily: EDITORIAL_FONTS.mono, fontSize: 15, color: "rgba(255,255,255,0.65)", letterSpacing: "0.45em" }}>A2 CUTTING MAT • 10 20 30 40 50 CM</div>
              </div>
            </div>
          </div>
        </WorldItem>

        {w1Fade > 0.01 && (() => {
          const boxScaleIn = bProg(t, 0.14, 0.74, AE_OVERLAP_GRAPHS.softOut);
          const subIn = bProg(t, 0.24, 0.72, AE_OVERLAP_GRAPHS.softOut);
          return (
            <WorldItem x={0} y={0} z={0} opacity={w1Fade}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    fontFamily: EDITORIAL_FONTS.mono,
                    fontSize: 16,
                    color: "rgba(246, 241, 231, 0.72)",
                    letterSpacing: "0.32em",
                    opacity: subIn,
                    transform: `translateY(${lerp(12, 0, subIn).toFixed(1)}px)`,
                    whiteSpace: "nowrap",
                  }}
                >
                  + {PMV_CONFIG.year} — RIBUAN MEMORI
                </div>
                <div
                  style={{
                    minWidth: 680,
                    minHeight: 168,
                    border: "1.6px solid rgba(246, 241, 231, 0.48)",
                    padding: "12px 34px",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxSizing: "border-box",
                    opacity: clamp01(boxScaleIn * 2.2),
                    transform: `scale(${lerp(0.24, 1.0, boxScaleIn).toFixed(4)})`,
                  }}
                >
                  <div style={{ position: "absolute", top: -4.5, left: -4.5, width: 8, height: 8, background: "#FDE08D" }} />
                  <div style={{ position: "absolute", top: -4.5, right: -4.5, width: 8, height: 8, background: "#FDE08D" }} />
                  <div style={{ position: "absolute", bottom: -4.5, left: -4.5, width: 8, height: 8, background: "#FDE08D" }} />
                  <div style={{ position: "absolute", bottom: -4.5, right: -4.5, width: 8, height: 8, background: "#FDE08D" }} />
                  <SilkyKineticText text="PILIHANMU" t={t} start={0.42} charDur={0.78} stagger={0.130} mode="maskSlideUp" fontFamily={EDITORIAL_FONTS.poster} fontSize={132} color="#FAF8F3" letterSpacing="0.04em" textShadow="0 16px 40px rgba(8, 16, 13, 0.65)" floatAmp={1.6} />
                </div>
              </div>
            </WorldItem>
          );
        })()}

        {w2Fade > 0.01 && (
          <WorldItem x={0} y={10} z={-580} opacity={w2Fade}>
            <SilkyKineticText text="kawan," t={t} start={2.16} charDur={0.62} stagger={0.042} mode="liquidWave" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={154} color="#FDE08D" textShadow="0 18px 44px rgba(8, 16, 13, 0.65)" glowColor="rgba(253, 224, 141, 0.45)" floatAmp={2.0} />
          </WorldItem>
        )}

        {w3Fade > 0.01 && (
          <WorldItem x={0} y={0} z={-1160} rz={-2.5} opacity={w3Fade}>
            <div style={{ background: "#FAF8F3", padding: "8px 42px", borderRadius: 6, boxShadow: "0 24px 56px rgba(6, 14, 11, 0.58)" }}>
              <SilkyKineticText text="TIDAK" t={t} start={2.78} charDur={0.56} stagger={0.036} mode="maskSlideUp" fontFamily={EDITORIAL_FONTS.poster} fontSize={124} color="#1B3E30" letterSpacing="0.06em" floatAmp={0} />
            </div>
          </WorldItem>
        )}

        {/* AUTHENTIC BLACKBOARD HANDWRITTEN CHALK "mengapa ?" WITH CHALK-WRITING ANIMATION + DUST + 2-BEAT PUNCH! */}
        {w4Fade > 0.01 && (
          <>
            <ShockwaveRing3D t={t} hitTime={3.96} x={-55} y={-8} z={-1732} color="rgba(250,249,245,0.68)" maxSize={480} />
            <WorldItem x={-55} y={-10} z={-1740 + beatMengapa.env * 22} rz={-2.2} scale={1 + beatMengapa.env * 0.05} opacity={w4Fade}>
              <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
                {/* Subtle chalk-dust smudge behind handwritten word */}
                <div style={{ position: "absolute", width: 520, height: 140, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(255,255,248,0.09) 0%, transparent 72%)", opacity: chalkWriteP, pointerEvents: "none" }} />
                {/* Handwritten Caveat script revealed smoothly left-to-right like real chalk writing on slate! */}
                <div
                  style={{
                    padding: "10px 36px",
                    filter: "url(#chalk-real-25)",
                    maskImage: chalkRevealMask,
                    WebkitMaskImage: chalkRevealMask,
                  }}
                >
                  <div
                    style={{
                      fontFamily: EDITORIAL_FONTS.chalk,
                      fontWeight: 700,
                      fontSize: 204,
                      lineHeight: 0.92,
                      letterSpacing: "0.01em",
                      color: "rgba(251, 250, 245, 0.94)",
                      textShadow: "0 0 10px rgba(255, 255, 248, 0.24), 2px 2px 1px rgba(255, 255, 255, 0.12)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    mengapa
                  </div>
                </div>
                {/* Falling dry chalk dust sparks trailing right behind the moving chalk tip! */}
                <ChalkDustSparks activeX={lerp(-235, 235, chalkWriteP)} activeY={-4} progress={chalkWriteP} seed={11} />
                {/* Hand-drawn rough double chalk underline */}
                <svg width="540" height="40" viewBox="0 0 540 40" style={{ marginTop: -6, filter: "url(#chalk-real-25)", overflow: "visible" }}>
                  <path pathLength={1000} d="M 16 24 C 150 12, 370 10, 524 20" fill="none" stroke="rgba(251, 250, 245, 0.86)" strokeWidth="7.5" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={(1000 * (1 - chalkUnderlineP)).toFixed(1)} />
                  <path pathLength={1000} d="M 42 32 C 185 24, 345 22, 488 28" fill="none" stroke="rgba(251, 250, 245, 0.44)" strokeWidth="3.6" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={(1000 * (1 - chalkUnderlineP)).toFixed(1)} />
                </svg>
              </div>
            </WorldItem>

            {qDrawP > 0.01 && (
              <>
                <ShockwaveRing3D t={t} hitTime={4.27} x={290} y={-10} z={-1730} color="rgba(250,249,245,0.88)" maxSize={520} />
                <WorldItem x={290} y={-14} z={-1725 + qBeatPulse * 28} rz={4 - qBeatPulse * 8} scale={1 + qBeatPulse * 0.14} opacity={w4Fade}>
                  <div style={{ position: "relative" }}>
                    <ChalkQuestionMarkSVG drawP={qDrawP} dotP={qDotP} />
                    <ChalkDustSparks activeX={lerp(-20, 12, qDrawP)} activeY={lerp(-70, 82, qDrawP)} progress={qDrawP} seed={29} />
                  </div>
                </WorldItem>
              </>
            )}
          </>
        )}

        {/* SCENE 2 STRICT Z-SEPARATED DESK PROPS (6 UNIQUE PHOTOS + CIRCULAR MASKED CAMPUS LOGO STICKER!) */}
        <WorldItem x={445} y={DESK_Y - 500} z={DESK_Z - 58} rz={14}><Img src={staticFile("bahan/polaroid_cam.png")} style={{ width: 245, height: "auto", filter: "drop-shadow(14px 22px 24px rgba(0,0,0,0.55))" }} /></WorldItem>
        <WorldItem x={-295 + padGust.dx} y={DESK_Y - 485 + padGust.dy} z={DESK_Z - 54} rz={-12 + padGust.drz}><Img src={staticFile("bahan/torn_notepad.png")} style={{ width: 315, height: "auto", filter: "drop-shadow(10px 18px 20px rgba(0,0,0,0.45))" }} /></WorldItem>

        {SCATTERED_PHOTOS.map((p, i) => {
          const g = evalFlatAirGust(t, p.x, p.y, p.light, p.spin);
          return (
            <WorldItem key={i} x={p.x + g.dx} y={DESK_Y + p.y + g.dy} z={DESK_Z + p.z} rz={p.rz + g.drz}>
              <div style={{ width: p.w, height: p.h, background: "#FAF6EE", padding: "12px 12px 34px 12px", boxShadow: "0 16px 36px rgba(0,0,0,0.55)" }}>
                <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
                  <Img src={staticFile(p.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%", filter: "contrast(1.04) brightness(0.92)" }} />
                </div>
              </div>
            </WorldItem>
          );
        })}

        {/* Circular Masked Die-Cut Campus Logo Emblem ONLY on the "Oh, tak apa-apa" Desk! */}
        {PMV_CONFIG.hasLogo && (
          <WorldItem
            x={128 + logoStickerGust.dx}
            y={DESK_Y - 385 + logoStickerGust.dy}
            z={DESK_Z - 18}
            rz={7 + logoStickerGust.drz * 0.65}
          >
            <div
              style={{
                width: 162,
                height: 162,
                borderRadius: "50%",
                padding: 4,
                background: "#FAF6EE",
                boxShadow: "0 14px 28px rgba(0, 0, 0, 0.54), 0 0 0 1px rgba(255,255,255,0.22)",
                boxSizing: "border-box",
                overflow: "hidden",
              }}
            >
              <Img
                src={staticFile(PMV_CONFIG.logoPath)}
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", display: "block" }}
              />
            </div>
          </WorldItem>
        )}

        <WorldItem x={-215 + pencilGust.dx} y={DESK_Y + 515 + pencilGust.dy} z={DESK_Z - 22} rz={-10 + pencilGust.drz * 0.4}><WoodenPencilSVG /></WorldItem>
        <WorldItem x={105} y={DESK_Y + 510} z={DESK_Z - 22} rz={16}><VinylEraserSVG /></WorldItem>
        <WorldItem x={-110 + clip1Gust.dx} y={DESK_Y - 515 + clip1Gust.dy} z={DESK_Z - 22} rz={34 + clip1Gust.drz * 1.4}><PaperclipSVG /></WorldItem>
        <WorldItem x={-25 + clip2Gust.dx} y={DESK_Y + 465 + clip2Gust.dy} z={DESK_Z - 22} rz={-36 + clip2Gust.drz * 1.4}><PaperclipSVG /></WorldItem>

        {drop.visible && (
          <>
            <WorldItem x={drop.ox + drop.sOx} y={DESK_Y - 15 + drop.oy + drop.sOy} z={DESK_Z - 14} rz={drop.rz} scale={drop.sSc} opacity={drop.sOp}>
              <div style={{ width: 635, height: 475, background: "rgba(4, 14, 10, 0.86)", borderRadius: 4, filter: `blur(${drop.sBlur.toFixed(1)}px)` }} />
            </WorldItem>
            <WorldItem x={drop.ox} y={DESK_Y - 15 + drop.oy} z={DESK_Z + 28 + drop.h} rx={drop.rx} ry={drop.ry} rz={drop.rz} opacity={drop.op}>
              <div style={{ width: 655, height: 490, background: "#FAF6EE", padding: "18px 18px 54px 18px", boxShadow: "0 16px 38px rgba(0,0,0,0.52)", position: "relative" }}>
                <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
                  <Img src={staticFile(PMV_CONFIG.photos.desk_hero)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%", filter: "grayscale(1) contrast(1.12)" }} />
                </div>
                <div style={{ position: "absolute", bottom: 16, left: 20, right: 20, display: "flex", justifyContent: "space-between", fontFamily: EDITORIAL_FONTS.mono, fontSize: 14, color: "#57534E", letterSpacing: "0.2em" }}>
                  <span>FRAME 01A — {PMV_CONFIG.shortSchool}</span>
                  <span>{PMV_CONFIG.year}</span>
                </div>
              </div>
            </WorldItem>
          </>
        )}

        <WorldItem x={PHONE_X} y={PHONE_Y} z={PHONE_Z} rz={lerp(7.0, 0, bProg(t, 5.98, 6.28, AE_OVERLAP_GRAPHS.liquid))}>
          <div style={{ width: 286, height: 356, borderRadius: 34, background: "linear-gradient(145deg, #27272A 0%, #09090B 60%, #18181B 100%)", padding: 12, boxShadow: "0 26px 58px rgba(0, 0, 0, 0.72), inset 0 0 0 2px rgba(255, 255, 255, 0.16)", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
            <div style={{ position: "absolute", top: 15 - bProg(t, 6.28, 6.44, EASE_OUT) * 26, left: "50%", transform: "translateX(-50%)", width: 60, height: 10, borderRadius: 99, background: "#000000", zIndex: 10, opacity: 1 - bProg(t, 6.30, 6.44, EASE_OUT) }} />
            <div style={{ position: "absolute", right: -4, top: 88, width: 4, height: 48, borderRadius: 2, background: "#3F3F46" }} />
            <div style={{ position: "absolute", left: -4, top: 76, width: 4, height: 34, borderRadius: 2, background: "#3F3F46" }} />
            <div style={{ width: 262, height: 328, borderRadius: 24, overflow: "hidden", position: "relative", background: "#973524" }}>
              <div style={{ width: 1080, height: 1350, transform: `scale(${(262 / 1080).toFixed(5)})`, transformOrigin: "0 0" }}>
                <LiveSpotifyScreenV25 t={t} isPlaying={isSpotifyPlaying} tapRipple={tapRipple} />
              </div>
            </div>
          </div>
        </WorldItem>

        <WorldItem x={-135} y={DESK_Y - 325} z={DESK_Z + 115}>
          <SilkyKineticText text="Oh," t={t} start={4.78} charDur={0.68} stagger={0.050} mode="blurDrift" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={106} color="#FFFFFF" glowColor="rgba(255,255,255,0.42)" floatAmp={2.0} />
        </WorldItem>
        <WorldItem x={-45} y={DESK_Y + 305} z={DESK_Z + 125}>
          <SilkyKineticText text="tak apa-apa" t={t} start={5.22} charDur={0.76} stagger={0.044} mode="liquidWave" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={94} color="#FDE08D" glowColor="rgba(253,224,141,0.50)" floatAmp={2.0} />
        </WorldItem>
      </CameraWorld>

      <CinemaVFXLayer t={t} frame={frame} speedNorm={speedNorm * 0.34} impactFlash={beatEnv * 0.14} burnIntensity={0} />
    </div>
  );
};
