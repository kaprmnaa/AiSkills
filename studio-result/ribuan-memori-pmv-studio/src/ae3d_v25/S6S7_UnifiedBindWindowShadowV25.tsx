import React from "react";
import { Easing, Img, staticFile, useCurrentFrame } from "remotion";
import { EDITORIAL_FONTS } from "../lib/editorialFonts";
import { AE_OVERLAP_GRAPHS, OverlapNullMove, evaluateOverlapCamera } from "../lib/aeOverlapCamera";
import { BUTTER_GRAPHS, bProg, lerp } from "../lib/butterCamera";
import { CameraWorld, WorldItem } from "../components/CameraWorld";
import { AnimatedInkStroke3D, CinemaVFXLayer } from "../ae3d_v6/KineticText3D";
import { SilkyKineticText } from "../ae3d_v13/SilkyKineticText";
import { PMV_CONFIG } from "./pmvConfig";

// =============================================================================
// WORLD 3 UNIFIED (16.740s – 28.100s) — 100% PARAMETERIZED VIA PMV_CONFIG:
//   - 9 UNIQUE PHOTOS (Darkroom Wall + PEDIH + MENGIKAT + 6 Completely Fresh Gallery Polaroids!)
//   - ZERO CLOTHESPIN CLIPPING/GLITCH: Twine placed cleanly at z = -36 (behind ALL Polaroids),
//     clothespins nested INSIDE real layout paddingTop (no negative overflow outside 3D tile!),
//     and Polaroids #4/#6 symmetrically spaced so BOTH flanking clothespins stay cleanly visible!
// =============================================================================
const BASE_POSE = { x: 0, y: -145, z: 120, rx: 0, ry: 0, rz: 0 };
const PART_B_X = 1450;
const GALLERY_OFFSET = 3880;
const HERO_X = 1260 + GALLERY_OFFSET;

const SILK_ORBIT = Easing.bezier(0.36, 0.0, 0.22, 1.0);
const EASE_THREAD = Easing.bezier(0.28, 0.0, 0.16, 1.0);

const OVERLAP_MOVES: OverlapNullMove[] = [
  { start: 16.74, end: 17.68, dz: 105, dry: 1.2, drz: 0.5, ease: AE_OVERLAP_GRAPHS.dream },
  { start: 17.28, end: 18.44, dy: 155, dz: -40, dry: 1.2, drz: -1.1, ease: AE_OVERLAP_GRAPHS.liquid },
  { start: 17.98, end: 19.10, dy: 120, dz: -25, dry: -1.2, drz: 1.1, ease: AE_OVERLAP_GRAPHS.liquid },
  { start: 18.92, end: 20.02, dx: PART_B_X, dy: -135, dz: -80, dry: -1.2, drz: -1.0, ease: AE_OVERLAP_GRAPHS.velvet },
  { start: 19.68, end: 21.12, dy: 5, dz: 135, dry: 2.0, drz: 1.5, ease: AE_OVERLAP_GRAPHS.dream },
  { start: 21.02, end: 22.08, dx: 1710, dy: -55, dz: 25, drx: 4.5, dry: -19.0, drz: -8.5, ease: SILK_ORBIT },
  { start: 21.75, end: 22.58, dx: 90, dy: 25, dz: -25, drx: -2.0, dry: 6.0, drz: 3.5, ease: SILK_ORBIT },
  { start: 22.12, end: 23.32, dx: 590, dy: 80, dz: -20, drx: -6.5, dry: 26.0, drz: 11.5, ease: SILK_ORBIT },
  { start: 22.92, end: 24.18, dx: 745, dy: -90, dz: -25, drx: 7.5, dry: -28.0, drz: -14.0, ease: SILK_ORBIT },
  { start: 23.84, end: 25.28, dx: 555, dy: 65, dz: -195, drx: -3.5, dry: 13.0, drz: 6.5, ease: SILK_ORBIT },
  { start: 24.55, end: 28.10, dy: 12, dz: -110, ease: AE_OVERLAP_GRAPHS.dream },
];

function evalTubuhmuBeatSway(t: number) {
  const hits = [
    { hit: 19.62, strength: 0.74, dir: 1 },
    { hit: 20.24, strength: 0.92, dir: -1 },
    { hit: 20.87, strength: 0.80, dir: 1 },
  ];
  let x = 0;
  let y = 0;
  let z = 0;
  let rz = 0;
  let maxEnv = 0;
  for (const h of hits) {
    const dt = t - h.hit;
    if (dt < 0 || dt > 0.56) continue;
    const env = Math.sin(Math.min(1, dt / 0.055) * (Math.PI / 2)) * Math.exp(-6.4 * dt);
    const wave = Math.sin(dt * 19.0 + 0.35);
    x += wave * 15 * h.strength * h.dir * env;
    y += Math.cos(dt * 16.0) * 8 * h.strength * env;
    z += 34 * h.strength * env;
    rz += (1.75 * h.dir * Math.sin(dt * 16.5 + 0.5)) * h.strength * env;
    if (env * h.strength > maxEnv) maxEnv = env * h.strength;
  }
  return { x, y, z, rz, maxEnv };
}

const WindowShadowOverlaySVG: React.FC<{ t: number; opacity: number }> = ({ t, opacity }) => {
  if (opacity <= 0.01) return null;
  const sunDriftX = Math.sin(t * 0.45) * 18;
  const sunDriftY = Math.cos(t * 0.38) * 10;
  return (
    <svg width="3600" height="2200" viewBox="0 0 3600 2200" style={{ overflow: "visible", mixBlendMode: "multiply", opacity, pointerEvents: "none" }}>
      <defs>
        <filter id="v25-win-blur" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
        <mask id="v25-win-mask">
          <rect x="0" y="0" width="3600" height="2200" fill="white" />
          <g filter="url(#v25-win-blur)" transform={`translate(${sunDriftX.toFixed(1)} ${sunDriftY.toFixed(1)})`}>
            {[740, 2180].map((baseX, wi) => (
              <g key={wi} transform={`translate(${baseX} 1020) rotate(-26) skewX(-10)`}>
                <rect x="-460" y="-660" width="415" height="380" rx="18" fill="black" />
                <rect x="-460" y="-215" width="415" height="380" rx="18" fill="black" />
                <rect x="-460" y="230" width="415" height="395" rx="18" fill="black" />
                <rect x="23" y="-660" width="380" height="380" rx="18" fill="black" />
                <rect x="23" y="-215" width="380" height="380" rx="18" fill="black" />
                <rect x="23" y="230" width="380" height="395" rx="18" fill="black" />
              </g>
            ))}
          </g>
        </mask>
        <linearGradient id="v25-win-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(36, 26, 18, 0.0)" />
          <stop offset="14%" stopColor="rgba(36, 26, 18, 0.34)" />
          <stop offset="86%" stopColor="rgba(36, 26, 18, 0.34)" />
          <stop offset="100%" stopColor="rgba(36, 26, 18, 0.0)" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="3600" height="2200" fill="url(#v25-win-fade)" mask="url(#v25-win-mask)" />
    </svg>
  );
};

const WoodenClothespinSVG: React.FC = () => (
  <svg width="34" height="82" viewBox="0 0 34 82" style={{ filter: "drop-shadow(4px 8px 8px rgba(40,26,12,0.38))", display: "block" }}>
    <rect x="6" y="4" width="22" height="74" rx="5" fill="#C99A63" />
    <rect x="14" y="4" width="14" height="74" rx="4" fill="#B5834B" />
    <rect x="4" y="34" width="26" height="10" rx="2" fill="#8E969E" />
    <line x1="6" y1="39" x2="28" y2="39" stroke="#CBD5E1" strokeWidth="1.6" />
    <line x1="17" y1="46" x2="17" y2="76" stroke="#7A5229" strokeWidth="1.5" />
  </svg>
);

interface HangingPrintSpec {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  baseRot: number;
  phase: number;
  src: string;
  label: string;
  date: string;
  isHero?: boolean;
}

// ALL 6 HANGING POLAROIDS USE 6 COMPLETELY UNIQUE PHOTOS + SYMMETRIC ±540px SPACING AROUND HERO!
const HANGING_PRINTS: HangingPrintSpec[] = [
  { x: -1340 + GALLERY_OFFSET, y: -35, z: -20, w: 465, h: 450, baseRot: -4.2, phase: 0.4, src: PMV_CONFIG.photos.gal_01, label: `${PMV_CONFIG.shortSchool} • HORIZON`, date: "01" },
  { x: -680  + GALLERY_OFFSET, y: -10, z: -12, w: 470, h: 455, baseRot: 3.1,  phase: 1.5, src: PMV_CONFIG.photos.gal_02, label: "LANGKAH BERSAMA", date: "02" },
  { x: -40   + GALLERY_OFFSET, y: 8,   z: -8,  w: 470, h: 455, baseRot: -2.6, phase: 2.7, src: PMV_CONFIG.photos.gal_03, label: "JEMBATAN SENJA", date: "03" },
  { x: 720   + GALLERY_OFFSET, y: -6,  z: -12, w: 470, h: 455, baseRot: 2.8,  phase: 3.8, src: PMV_CONFIG.photos.gal_04, label: `I ♥ ${PMV_CONFIG.shortSchool}`, date: "04" },
  { x: HERO_X,                 y: -15, z: 10,  w: 650, h: 500, baseRot: 1.2,  phase: 4.5, src: PMV_CONFIG.photos.gal_hero, label: PMV_CONFIG.school.toUpperCase(), date: `CLASS OF ${PMV_CONFIG.className.toUpperCase()}`, isHero: true },
  { x: 1800  + GALLERY_OFFSET, y: -22, z: -12, w: 465, h: 450, baseRot: -3.0, phase: 5.4, src: PMV_CONFIG.photos.gal_06, label: `CLASS OF ${PMV_CONFIG.className.toUpperCase()}`, date: "06" },
];

const TogaCapSVG: React.FC<{ t: number; phase: number; size?: number }> = ({ t, phase, size = 185 }) => {
  const sway = Math.sin(t * 7.5 + phase) * 18;
  return (
    <svg width={size} height={Math.round(size * 0.72)} viewBox="0 0 220 158" style={{ filter: "drop-shadow(0 18px 26px rgba(15, 14, 12, 0.42))", overflow: "visible" }}>
      <defs>
        <linearGradient id={`toga-board-25-${phase}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#353945" />
          <stop offset="45%" stopColor="#1A1D24" />
          <stop offset="100%" stopColor="#0D0F14" />
        </linearGradient>
        <linearGradient id={`toga-dome-25-${phase}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E212B" />
          <stop offset="100%" stopColor="#0B0C10" />
        </linearGradient>
      </defs>
      <path d="M 60 66 L 60 104 C 60 124, 160 124, 160 104 L 160 66 Z" fill={`url(#toga-dome-25-${phase})`} stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
      <polygon points="110,14 212,56 110,96 8,56" fill={`url(#toga-board-25-${phase})`} stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="8,56 110,96 212,56 212,62 110,102 8,62" fill="#0A0B0E" />
      <circle cx="110" cy="54" r="5.5" fill="#FDE08D" />
      <g transform={`rotate(${sway.toFixed(1)} 110 54)`}>
        <path d="M 110 54 Q 152 60, 178 92 Q 186 105, 184 126" fill="none" stroke="#10B981" strokeWidth="4.2" strokeLinecap="round" />
        <ellipse cx="184" cy="126" rx="4.5" ry="4" fill="#FDE08D" />
        <path d="M 179 128 L 174 152 L 194 152 L 189 128 Z" fill="#10B981" />
        <line x1="184" y1="128" x2="184" y2="152" stroke="#34D399" strokeWidth="1.8" />
      </g>
    </svg>
  );
};

const TOGA_LAUNCHES = [
  { start: 25.08, startX: HERO_X - 145, endX: HERO_X - 385, startY: -35, peakY: -495, z: -172, rotStart: -30, rotEnd: -16, size: 226, phase: 1 },
  { start: 25.14, startX: HERO_X - 38,  endX: HERO_X - 102, startY: -35, peakY: -538, z: -182, rotStart: 20,  rotEnd: -9,  size: 192, phase: 2 },
  { start: 25.12, startX: HERO_X + 125, endX: HERO_X + 375, startY: -35, peakY: -490, z: -168, rotStart: 32,  rotEnd: 17,  size: 232, phase: 3 },
  { start: 25.22, startX: HERO_X + 60,  endX: HERO_X + 180, startY: -35, peakY: -522, z: -186, rotStart: -24, rotEnd: 12,  size: 178, phase: 4 },
];

export const S6S7_UnifiedBindWindowShadowV25: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const entryShakeIn = bProg(t, 16.76, 17.24);
  const { pose: basePose, blurX, blurY, rgbSplit, speedNorm } = evaluateOverlapCamera(t, BASE_POSE, OVERLAP_MOVES, {
    wiggleAmp: 0.14 * entryShakeIn,
    softShake: 0.92 * entryShakeIn,
    blurScale: 0.38 * entryShakeIn,
    bankStrength: 0.006 * entryShakeIn,
  });

  const sway = evalTubuhmuBeatSway(t);
  const pose = {
    x: basePose.x + sway.x,
    y: basePose.y + sway.y,
    z: basePose.z + sway.z,
    rx: basePose.rx,
    ry: basePose.ry,
    rz: basePose.rz + sway.rz,
  };

  const effectGrade = bProg(t, 16.78, 17.34, AE_OVERLAP_GRAPHS.liquid);
  const photoGray = effectGrade * 0.88;
  const photoBright = lerp(1.0, 0.44, effectGrade);
  const photoContrast = lerp(1.0, 1.18, effectGrade);
  const photoBlur = lerp(0, 2.0, effectGrade);

  const jikaIn = bProg(t, 16.80, 17.24, BUTTER_GRAPHS.floatArrive);
  const pedihRip = bProg(t, 17.42, 17.96, BUTTER_GRAPHS.silk);
  const yangIn = bProg(t, 18.02, 18.58, BUTTER_GRAPHS.floatArrive);

  const fullRibbon1P = bProg(t, 18.42, 20.28, EASE_THREAD);
  const fullRibbon2P = bProg(t, 18.56, 20.42, EASE_THREAD);
  const fullRibbon3P = bProg(t, 18.70, 20.56, EASE_THREAD);
  const diagAccentP = bProg(t, 20.02, 20.82, EASE_THREAD);
  const tightenScale = lerp(1.035, 0.982, bProg(t, 19.50, 20.80, BUTTER_GRAPHS.silk));

  const windowShadowIn = bProg(t, 22.40, 24.40, AE_OVERLAP_GRAPHS.dream);
  const creditsIn = bProg(t, 24.42, 25.08, AE_OVERLAP_GRAPHS.softOut);
  const outroFade = 1 - bProg(t, 27.50, 28.10, BUTTER_GRAPHS.glide);

  return (
    <div style={{ position: "absolute", inset: 0, background: t < 21.3 ? "#111014" : "#E8DFCE", overflow: "hidden" }}>
      <CameraWorld camera={pose} blurX={blurX + sway.maxEnv * 0.9} blurY={blurY + sway.maxEnv * 0.7} rgbSplit={rgbSplit * 0.32 + sway.maxEnv * 0.9} filterId="v25-blur-s67" perspective={1060}>
        <WorldItem x={2800} y={20} z={-260}>
          <div style={{ width: 9600, height: 3600, background: "linear-gradient(90deg, #141218 0%, #16131A 34%, #241F22 40%, #7C6958 45%, #DECDB6 50%, #F4ECE0 62%, #E8DCC8 84%, #D7C5AA 100%)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 4200, height: "100%", maskImage: "linear-gradient(90deg, black 0%, black 72%, transparent 100%)", WebkitMaskImage: "linear-gradient(90deg, black 0%, black 72%, transparent 100%)" }}>
              <Img src={staticFile(PMV_CONFIG.photos.s6_wall_bg)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.22 * effectGrade, filter: "grayscale(1) contrast(1.16) blur(3px)" }} />
              <Img src={staticFile("bahan/newspaper.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.08 * effectGrade, mixBlendMode: "overlay" }} />
              <Img src={staticFile("bahan/film_decay.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.16 * effectGrade, mixBlendMode: "screen" }} />
            </div>

            <div style={{ position: "absolute", left: 3700, right: 0, top: 0, bottom: 0, maskImage: "linear-gradient(90deg, transparent 0%, black 18%, black 100%)", WebkitMaskImage: "linear-gradient(90deg, transparent 0%, black 18%, black 100%)" }}>
              <Img src={staticFile("bahan/grunge_overlay.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.14, mixBlendMode: "multiply" }} />
              <Img src={staticFile("bahan/newspaper.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.035, mixBlendMode: "multiply" }} />
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(90deg, rgba(95, 72, 48, 0.05) 2px, transparent 2px)", backgroundSize: "380px 100%" }} />
              <div style={{ position: "absolute", inset: -400, transform: "rotate(-22deg)", backgroundImage: "repeating-linear-gradient(0deg, rgba(255, 245, 214, 0.24) 0px, rgba(255, 245, 214, 0.24) 110px, rgba(140, 96, 52, 0.05) 110px, rgba(140, 96, 52, 0.05) 240px)", filter: "blur(16px)", opacity: 0.72 }} />
            </div>
          </div>
        </WorldItem>

        <WorldItem x={0} y={-145} z={-120}>
          <div style={{ width: 1080, height: 1350, position: "relative", overflow: "hidden", maskImage: `linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 56%, rgba(0,0,0,${(1 - effectGrade).toFixed(3)}) 98%)`, WebkitMaskImage: `linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 56%, rgba(0,0,0,${(1 - effectGrade).toFixed(3)}) 98%)` }}>
            <Img src={staticFile(PMV_CONFIG.photos.s6_pedih)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%", filter: `grayscale(${photoGray.toFixed(3)}) brightness(${photoBright.toFixed(3)}) contrast(${photoContrast.toFixed(3)}) blur(${photoBlur.toFixed(2)}px)` }} />
            <Img src={staticFile("bahan/grunge_overlay.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.24 * effectGrade, mixBlendMode: "multiply" }} />
            <Img src={staticFile("bahan/newspaper.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.09 * effectGrade, mixBlendMode: "overlay" }} />
            <Img src={staticFile("bahan/film_decay.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.18 * effectGrade, mixBlendMode: "screen" }} />
            <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 45%, rgba(20, 14, 18, ${(0.16 * effectGrade).toFixed(3)}) 0%, rgba(16, 14, 20, ${(0.56 * effectGrade).toFixed(3)}) 100%)` }} />
          </div>
        </WorldItem>

        {jikaIn > 0.01 && (
          <WorldItem x={0} y={-145} z={20} opacity={jikaIn}>
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.34)", borderBottom: "1px solid rgba(255,255,255,0.34)", padding: "12px 44px" }}>
              <SilkyKineticText text="Jika ada" t={t} start={16.80} charDur={0.72} stagger={0.044} mode="blurDrift" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={106} color="#FAF6EE" textShadow="0 8px 28px rgba(0,0,0,0.65)" floatAmp={1.6} />
            </div>
          </WorldItem>
        )}

        {pedihRip > 0.01 && (
          <>
            <WorldItem x={0} y={18} z={10} opacity={pedihRip}>
              <div style={{ width: 820, height: 190, background: "linear-gradient(90deg, rgba(153,27,27,0.92) 0%, rgba(220,38,38,0.88) 50%, rgba(153,27,27,0.92) 100%)", clipPath: `inset(0 ${((1 - pedihRip) * 100).toFixed(1)}% 0 0)`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 64px rgba(153, 27, 27, 0.45)", position: "relative" }}>
                <Img src={staticFile("bahan/paper_edges.png")} style={{ position: "absolute", top: -28, width: "100%", height: "auto", opacity: 0.28 }} />
              </div>
            </WorldItem>
            <WorldItem x={0} y={18} z={40}>
              <SilkyKineticText text="PEDIH" t={t} start={17.44} charDur={0.76} stagger={0.046} mode="maskSlideUp" fontFamily={EDITORIAL_FONTS.poster} fontSize={154} color="#FFFFFF" letterSpacing="0.08em" textShadow="0 10px 34px rgba(0,0,0,0.45)" floatAmp={1.8} />
            </WorldItem>
          </>
        )}

        {yangIn > 0.01 && (
          <WorldItem x={0} y={168} z={35}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 22, width: 550, justifyContent: "center", transform: "translateX(6px)" }}>
              <div style={{ width: 180, display: "flex", justifyContent: "flex-end", flexShrink: 0 }}>
                <SilkyKineticText text="yang" t={t} start={18.04} charDur={0.72} stagger={0.046} mode="blurDrift" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={86} color="#D4D4D8" floatAmp={1.5} />
              </div>
              <div style={{ width: 348, display: "flex", justifyContent: "flex-start", flexShrink: 0 }}>
                <SilkyKineticText text="panjang" t={t} start={18.52} charDur={0.82} stagger={0.046} mode="trackingBloom" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={114} color="#FAF6EE" floatAmp={1.8} />
              </div>
            </div>
          </WorldItem>
        )}

        <WorldItem x={PART_B_X} y={0} z={20} rz={-0.6} scale={tightenScale}>
          <div style={{ width: 820, height: 675, background: "#ECE6DA", padding: 14, boxShadow: "0 44px 110px rgba(0,0,0,0.86)", position: "relative" }}>
            <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
              <Img src={staticFile(PMV_CONFIG.photos.s6_mengikat)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%", filter: "grayscale(1) contrast(1.14) brightness(0.92)" }} />
            </div>
          </div>
        </WorldItem>

        <WorldItem x={PART_B_X} y={-28} z={62}>
          <SilkyKineticText text="MENGIKAT" t={t} start={19.18} charDur={0.82} stagger={0.044} mode="maskSlideUp" fontFamily={EDITORIAL_FONTS.poster} fontSize={148} color="#FFFFFF" letterSpacing="0.06em" textShadow="0 16px 42px rgba(0,0,0,0.85)" floatAmp={1.6} />
        </WorldItem>

        <WorldItem x={PART_B_X} y={96} z={68}>
          <SilkyKineticText text="tubuhmu" t={t} start={19.96} charDur={0.84} stagger={0.046} mode="blurDrift" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={114} color="#FCEAEA" textShadow="0 12px 34px rgba(153,27,27,0.68)" glowColor="rgba(239,68,68,0.42)" floatAmp={2.0} />
        </WorldItem>

        {fullRibbon1P > 0.005 && (
          <WorldItem x={850} y={70} z={82}>
            <svg width="2400" height="900" viewBox="0 0 2400 900" style={{ overflow: "visible", filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.68))" }}>
              <defs>
                <linearGradient id="silk-crimson-25" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#EF4444" />
                  <stop offset="55%" stopColor="#DC2626" />
                  <stop offset="82%" stopColor="#EF4444" />
                  <stop offset="100%" stopColor="#991B1B" />
                </linearGradient>
                <linearGradient id="silk-ivory-25" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#F5EFE6" />
                  <stop offset="70%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#D6CFC2" />
                </linearGradient>
              </defs>
              {/* Ribbons wrap cleanly ONLY up to the right edge of the "MENGIKAT tubuhmu" portrait (svg_x = 2206 -> world_x = 1856) — NEVER extending into the next scene! */}
              <path pathLength={1000} d="M 110 615 C 480 595, 760 585, 1040 445 S 1380 265, 1660 272 S 1980 315, 2206 278" fill="none" stroke="url(#silk-crimson-25)" strokeWidth="6.4" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={(1000 * (1 - fullRibbon1P)).toFixed(1)} />
              <path pathLength={1000} d="M 145 628 C 520 638, 820 570, 1100 495 S 1430 438, 1700 448 S 1990 402, 2204 422" fill="none" stroke="url(#silk-ivory-25)" strokeWidth="3.8" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={(1000 * (1 - fullRibbon2P)).toFixed(1)} />
              <path pathLength={1000} d="M 125 642 C 510 672, 840 648, 1120 595 S 1440 562, 1715 588 S 1985 572, 2202 604" fill="none" stroke="url(#silk-crimson-25)" strokeWidth="5.8" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={(1000 * (1 - fullRibbon3P)).toFixed(1)} />
              {diagAccentP > 0.005 && (
                <path pathLength={1000} d="M 1410 148 C 1690 272, 1950 535, 2198 648" fill="none" stroke="rgba(248, 113, 113, 0.72)" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={(1000 * (1 - diagAccentP)).toFixed(1)} />
              )}
            </svg>
          </WorldItem>
        )}

        {/* HANGING TWINE AT z = -36 — starts cleanly in the sunlit gallery (world_x = 2440) and NEVER touches the darkroom portrait! */}
        <WorldItem x={660 + GALLERY_OFFSET} y={-260} z={-36}>
          <svg width="4200" height="180" viewBox="0 0 4200 180" style={{ overflow: "visible", filter: "drop-shadow(0 18px 14px rgba(55, 38, 18, 0.25))" }}>
            <path d="M 0 58 Q 2100 128, 4200 38" fill="none" stroke="#8C6B43" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M 0 58 Q 2100 128, 4200 38" fill="none" stroke="#B69162" strokeWidth="3.2" strokeDasharray="12 10" strokeLinecap="round" />
          </svg>
        </WorldItem>

        {TOGA_LAUNCHES.map((cap, i) => {
          const dt = t - cap.start;
          if (dt <= 0) return null;
          const rise = bProg(t, cap.start, cap.start + 1.38, AE_OVERLAP_GRAPHS.softOut);
          const drift = Math.max(0, dt - 1.0);
          const gentleFall = Math.pow(drift, 1.85) * 18;
          const x = lerp(cap.startX, cap.endX, rise) + Math.sin(dt * 1.8 + cap.phase) * 14;
          const y = lerp(cap.startY, cap.peakY, rise) + gentleFall;
          const rz = lerp(cap.rotStart, cap.rotEnd, rise) + Math.sin(dt * 2.4 + cap.phase) * 6;
          const rx = lerp(-20, 8, rise) + Math.cos(dt * 2.0 + cap.phase) * 7;
          const ry = lerp(18 * (i % 2 === 0 ? 1 : -1), 0, rise) + Math.sin(dt * 2.2 + cap.phase) * 10;
          const sc = lerp(0.62, 1.0, rise);
          return (
            <WorldItem key={i} x={x} y={y} z={cap.z} rx={rx} ry={ry} rz={rz} scale={sc} opacity={1}>
              <TogaCapSVG t={t} phase={cap.phase} size={cap.size} />
            </WorldItem>
          );
        })}

        {/* ALL 6 HANGING POLAROIDS — Clothespin nested INSIDE paddingTop: 64 layout box (ZERO negative-top tile clipping/flicker!) */}
        {HANGING_PRINTS.map((p, i) => {
          const breezeRot = p.baseRot + Math.sin(t * 2.0 + p.phase) * (p.isHero ? 1.0 : 1.6);
          return (
            <WorldItem key={i} x={p.x} y={p.y - 32} z={p.z} rz={breezeRot}>
              <div style={{ position: "relative", paddingTop: 64, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ position: "absolute", top: 10, zIndex: 5 }}><WoodenClothespinSVG /></div>
                <div style={{ width: p.w, height: p.h, background: "#FCF9F2", padding: "18px 18px 62px 18px", boxShadow: p.isHero ? "0 38px 92px rgba(42, 28, 14, 0.42), 0 0 0 1px rgba(80,60,40,0.08)" : "0 28px 66px rgba(48, 34, 18, 0.34), 0 0 0 1px rgba(80,60,40,0.08)", position: "relative", boxSizing: "border-box" }}>
                  <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
                    <Img src={staticFile(p.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%", filter: p.isHero ? "saturate(1.12) contrast(1.05)" : "saturate(1.08) contrast(1.04)", transform: p.isHero ? `scale(${(1.02 + Math.max(0, t - 24.4) * 0.015).toFixed(4)})` : undefined }} />
                  </div>
                  <div style={{ position: "absolute", bottom: 18, left: 22, right: 22, display: "flex", justifyContent: "space-between", fontFamily: EDITORIAL_FONTS.mono, fontSize: p.isHero ? 15 : 14, color: "#78716C", letterSpacing: "0.18em" }}>
                    <span>{p.label}</span>
                    <span>{p.isHero ? p.date : `#${p.date}`}</span>
                  </div>
                </div>
              </div>
            </WorldItem>
          );
        })}

        {windowShadowIn > 0.01 && (
          <WorldItem x={HERO_X - 420} y={-10} z={42}>
            <WindowShadowOverlaySVG t={t} opacity={windowShadowIn} />
          </WorldItem>
        )}

        <WorldItem x={-660 + GALLERY_OFFSET} y={-350} z={48}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div style={{ fontFamily: EDITORIAL_FONTS.mono, fontSize: 14, color: "#7C644B", letterSpacing: "0.26em" }}>MEMORI • 02</div>
            <SilkyKineticText text="Percayalah" t={t} start={21.68} charDur={0.82} stagger={0.044} mode="blurDrift" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={108} color="#261C15" textShadow="0 8px 24px rgba(255,248,236,0.65)" floatAmp={1.6} />
          </div>
        </WorldItem>

        <WorldItem x={-30 + GALLERY_OFFSET} y={325} z={55}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 42, height: 2.5, background: "#C84B31" }} />
            <SilkyKineticText text="DUNIA" t={t} start={22.50} charDur={0.82} stagger={0.048} mode="trackingBloom" fontFamily={EDITORIAL_FONTS.poster} fontSize={128} color="#C84B31" letterSpacing="0.08em" floatAmp={1.8} />
            <div style={{ width: 42, height: 2.5, background: "#C84B31" }} />
          </div>
        </WorldItem>

        <WorldItem x={720 + GALLERY_OFFSET} y={-355} z={55} opacity={1 - bProg(t, 24.18, 24.68, AE_OVERLAP_GRAPHS.liquid)}>
          <SilkyKineticText text="tak selamanya" t={t} start={23.22} charDur={0.84} stagger={0.040} mode="maskSlideUp" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={96} color="#261C15" textShadow="0 8px 24px rgba(255,248,236,0.65)" floatAmp={1.6} />
        </WorldItem>

        {creditsIn > 0.01 && (
          <>
            <WorldItem x={HERO_X} y={345} z={68} opacity={creditsIn}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                  <SilkyKineticText text="HARUS" t={t} start={24.52} charDur={0.88} stagger={0.050} mode="trackingBloom" fontFamily={EDITORIAL_FONTS.poster} fontSize={106} color="#261C15" floatAmp={1.4} />
                  <SilkyKineticText text="begitu." t={t} start={25.08} charDur={0.90} stagger={0.050} mode="liquidWave" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={122} color="#C84B31" floatAmp={1.8} />
                </div>
                <div style={{ marginTop: 4 }}>
                  <SilkyKineticText text={`RIBUAN MEMORI • ${PMV_CONFIG.year}`} t={t} start={25.55} charDur={0.78} stagger={0.032} mode="blurDrift" fontFamily={EDITORIAL_FONTS.mono} fontSize={20} color="#6B5A48" letterSpacing="0.28em" floatAmp={0} />
                </div>
              </div>
            </WorldItem>
            <AnimatedInkStroke3D t={t} start={25.40} x={HERO_X} y={396} z={69} width={440} color="#261C15" />
          </>
        )}
      </CameraWorld>

      <CinemaVFXLayer t={t} frame={frame} speedNorm={speedNorm * 0.34} impactFlash={0} burnIntensity={0} />

      {outroFade < 0.999 && (
        <div style={{ position: "absolute", inset: 0, background: "#0B0A09", opacity: 1 - outroFade, pointerEvents: "none" }} />
      )}
    </div>
  );
};
