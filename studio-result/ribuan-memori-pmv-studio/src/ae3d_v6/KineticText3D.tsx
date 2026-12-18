import React from "react";
import { Img, staticFile } from "remotion";
import { AE_GRAPHS } from "../lib/aeNullRig";
import { clamp01, lerp, prog } from "../lib/motion";
import { WorldItem } from "../components/CameraWorld";

export type KineticMode =
  | "depthFly"     // Per-character 3D Z-fly + optical blur-to-sharp + scale settle (classic AE AMV/PMV typo!)
  | "flip3d"       // Per-character 3D rotateX(-95° -> 0°) flip-up with elastic overshoot
  | "wavePop"      // Per-character elastic spring pop + tilt rotation settling to 0° + gentle living wave
  | "splitGlitch"  // Horizontal split-slice + brief RGB ghost echo snapping together on the beat!
  | "trackBurst"   // Wide kinetic tracking squeeze + luminous glow burst + continuous light sweep
  | "typeGlow";    // Crisp staggered character glow-in with smooth golden shimmer

interface KineticText3DProps {
  text: string;
  t: number;
  start: number;
  /** Duration for each character's entrance animation (default 0.52s) */
  charDur?: number;
  /** Stagger delay between consecutive letters in seconds (default 0.038s) */
  stagger?: number;
  mode: KineticMode;
  fontFamily: string;
  fontSize: number;
  color: string;
  italic?: boolean;
  fontWeight?: number;
  letterSpacing?: string;
  textShadow?: string;
  /** Optional glowing aura color behind letters as they land */
  glowColor?: string;
  /** Optional continuous subtle floating wave AFTER letters land so text is NEVER frozen */
  floatWave?: number;
  /** Optional continuous metallic light glint sweeping across letters */
  shimmer?: boolean;
}

export const KineticText3D: React.FC<KineticText3DProps> = ({
  text,
  t,
  start,
  charDur = 0.52,
  stagger = 0.038,
  mode,
  fontFamily,
  fontSize,
  color,
  italic = false,
  fontWeight = 700,
  letterSpacing = "0.04em",
  textShadow = "0 18px 46px rgba(0,0,0,0.88)",
  glowColor,
  floatWave = 4.5,
  shimmer = true,
}) => {
  const chars = Array.from(text);
  const dtGlobal = t - start;

  // Special mode: splitGlitch (top & bottom horizontal halves + brief chromatic ghost snap!)
  if (mode === "splitGlitch") {
    const p = prog(t, start, start + Math.max(0.45, charDur), AE_GRAPHS.snapOut94);
    const shift = lerp(160, 0, p);
    const rgbGhost = (1 - p) * 14;
    const settlePulse = 1 + Math.sin(clamp01(dtGlobal / 0.35) * Math.PI) * 0.06 * (1 - p);
    const baseStyle: React.CSSProperties = {
      fontFamily,
      fontStyle: italic ? "italic" : "normal",
      fontWeight,
      fontSize,
      letterSpacing,
      lineHeight: 1.02,
      whiteSpace: "nowrap",
    };

    return (
      <div
        style={{
          position: "relative",
          display: "inline-block",
          padding: "14px 28px",
          transform: `scale(${settlePulse.toFixed(4)})`,
          opacity: clamp01(p * 3.0),
        }}
      >
        {/* Invisible spacer for exact layout bounding box */}
        <span style={{ ...baseStyle, opacity: 0 }}>{text}</span>

        {/* Brief cyan/red chromatic echo strictly during snap-in */}
        {rgbGhost > 0.5 && (
          <>
            <span
              style={{
                ...baseStyle,
                position: "absolute",
                left: 28 - rgbGhost,
                top: 14,
                color: "#F87171",
                opacity: (1 - p) * 0.55,
                mixBlendMode: "screen",
              }}
            >
              {text}
            </span>
            <span
              style={{
                ...baseStyle,
                position: "absolute",
                left: 28 + rgbGhost,
                top: 14,
                color: "#60A5FA",
                opacity: (1 - p) * 0.55,
                mixBlendMode: "screen",
              }}
            >
              {text}
            </span>
          </>
        )}

        {/* Top half sliding from left */}
        <span
          style={{
            ...baseStyle,
            position: "absolute",
            left: 28,
            top: 14,
            color,
            textShadow,
            clipPath: "inset(0 0 49% 0)",
            transform: `translateX(${(-shift).toFixed(1)}px)`,
          }}
        >
          {text}
        </span>

        {/* Bottom half sliding from right */}
        <span
          style={{
            ...baseStyle,
            position: "absolute",
            left: 28,
            top: 14,
            color,
            textShadow,
            clipPath: "inset(50% 0 0 0)",
            transform: `translateX(${shift.toFixed(1)}px)`,
          }}
        >
          {text}
        </span>
      </div>
    );
  }

  // Special mode: trackBurst (dynamic letter-spacing contraction + scale glow burst + per-char rise)
  const trackP = mode === "trackBurst" ? prog(t, start, start + 0.68, AE_GRAPHS.snapOut94) : 1;
  const dynamicSpacing =
    mode === "trackBurst" ? `${lerp(0.32, 0.04, trackP).toFixed(3)}em` : letterSpacing;

  // Shimmer wave position cycling cleanly across the word after landing
  const shimmerCenter = ((dtGlobal * 1.15) % 2.4) - 0.5;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        justifyContent: "center",
        whiteSpace: "pre",
        letterSpacing: dynamicSpacing,
        transformStyle: "preserve-3d",
        padding: "14px 20px 26px 20px",
      }}
    >
      {chars.map((ch, i) => {
        if (ch === " ") {
          return (
            <span key={i} style={{ display: "inline-block", width: `${(fontSize * 0.28).toFixed(1)}px` }}>
              &nbsp;
            </span>
          );
        }

        const cStart = start + i * stagger;
        const raw = clamp01((t - cStart) / charDur);
        const pop = AE_GRAPHS.elasticPop(raw);
        const snap = AE_GRAPHS.snapOut94(raw);

        // Continuous living micro-wave after character lands so words feel organically alive!
        const liveWaveY = floatWave > 0 ? Math.sin(t * 3.1 - i * 0.55) * floatWave * snap : 0;

        // Subtle shimmer brightness boost sweeping letter by letter
        const charNorm = chars.length > 1 ? i / (chars.length - 1) : 0.5;
        const glint = shimmer && raw > 0.7 ? Math.exp(-Math.pow((charNorm - shimmerCenter) * 4.5, 2)) : 0;

        let tx = 0;
        let ty = liveWaveY;
        let tz = 0;
        let rx = 0;
        let ry = 0;
        let rz = 0;
        let sc = 1;
        let blur = 0;
        let op = clamp01(raw * 3.2);

        if (mode === "depthFly") {
          // Classic AE AMV/PMV 3D depth fly-in: letters rush in from foreground/depth blur and lock crisp!
          tz = lerp(220, 0, snap);
          ty += lerp(36, 0, pop);
          ry = lerp(i % 2 === 0 ? -38 : 38, 0, snap);
          sc = lerp(1.48, 1.0, pop);
          blur = (1 - snap) * 14;
          op = clamp01(raw * 2.8);
        } else if (mode === "flip3d") {
          rx = lerp(-96, 0, pop);
          ty += lerp(58, 0, pop);
          sc = lerp(0.76, 1.0, pop);
          blur = (1 - snap) * 6;
        } else if (mode === "wavePop") {
          ty += lerp(88, 0, pop);
          rz = lerp(i % 2 === 0 ? -14 : 14, 0, pop);
          sc = lerp(0.55, 1.0, pop);
          blur = (1 - snap) * 7;
        } else if (mode === "trackBurst") {
          ty += lerp(44, 0, pop);
          sc = lerp(1.36, 1.0, pop);
          blur = (1 - snap) * 11;
          op = clamp01(raw * 3.2);
        } else if (mode === "typeGlow") {
          tx = lerp(-24, 0, snap);
          sc = lerp(1.24, 1.0, pop);
          blur = (1 - snap) * 9;
          op = clamp01(raw * 3.6);
        }

        const landFlash = Math.sin(raw * Math.PI) * 0.85;
        const activeShadow = glowColor
          ? `${textShadow}, 0 0 ${(18 + landFlash * 28 + glint * 24).toFixed(1)}px ${glowColor}`
          : glint > 0.15
          ? `${textShadow}, 0 0 ${(glint * 24).toFixed(1)}px rgba(255, 240, 200, 0.72)`
          : textShadow;

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontFamily,
              fontStyle: italic ? "italic" : "normal",
              fontWeight,
              fontSize,
              color,
              lineHeight: 1.0,
              textShadow: activeShadow,
              opacity: op,
              transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${sc.toFixed(4)})`,
              filter: blur > 0.35 ? `blur(${blur.toFixed(1)}px)` : glint > 0.18 ? `brightness(${(1 + glint * 0.28).toFixed(2)})` : undefined,
              willChange: "transform, opacity",
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

// =============================================================================
// CINEMATIC AFTER EFFECTS VFX SUITE (ZERO AI SLOP!)
// =============================================================================

/** Expanding thin 3D shockwave ring firing cleanly on major musical drops */
export const ShockwaveRing3D: React.FC<{
  t: number;
  hitTime: number;
  x?: number;
  y?: number;
  z?: number;
  ry?: number;
  color?: string;
  maxSize?: number;
}> = ({ t, hitTime, x = 0, y = 0, z = 20, ry = 0, color = "#F6C468", maxSize = 1100 }) => {
  const dt = t - hitTime;
  if (dt < 0 || dt > 0.85) return null;
  const p = AE_GRAPHS.snapOut94(clamp01(dt / 0.82));
  const size = lerp(120, maxSize, p);
  const op = Math.pow(1 - p, 1.5) * 0.72;
  return (
    <WorldItem x={x} y={y} z={z} ry={ry} opacity={op}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          border: `${lerp(5, 1, p).toFixed(1)}px solid ${color}`,
          boxShadow: `0 0 32px ${color}, inset 0 0 24px ${color}`,
        }}
      />
    </WorldItem>
  );
};

/** Hand-drawn animated SVG ink accent stroke (underline / swoop) drawn with stroke-dashoffset */
export const AnimatedInkStroke3D: React.FC<{
  t: number;
  start: number;
  x: number;
  y: number;
  z: number;
  rx?: number;
  ry?: number;
  rz?: number;
  width?: number;
  color?: string;
}> = ({ t, start, x, y, z, rx = 0, ry = 0, rz = 0, width = 460, color = "#E8A855" }) => {
  const p = prog(t, start, start + 0.55, AE_GRAPHS.snapOut94);
  if (p <= 0.01) return null;
  const len = 520;
  return (
    <WorldItem x={x} y={y} z={z} rx={rx} ry={ry} rz={rz} opacity={0.92}>
      <svg width={width} height={38} viewBox="0 0 500 38" style={{ overflow: "visible" }}>
        <path
          d="M 10 26 Q 140 6 260 18 T 490 14"
          fill="none"
          stroke={color}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={(len * (1 - p)).toFixed(1)}
          style={{ filter: `drop-shadow(0 0 10px ${color})` }}
        />
      </svg>
    </WorldItem>
  );
};

/** Rising warm ember sparks in 3D space (perfect for "JAGA apinya" & climax!) */
const EMBER_SEEDS = Array.from({ length: 18 }, (_, i) => {
  const r1 = Math.abs(Math.sin(i * 41.3 + 2.1));
  const r2 = Math.abs(Math.cos(i * 19.7 + 5.4));
  const r3 = Math.abs(Math.sin(i * 73.1 + 1.3));
  return { x: (r1 - 0.5) * 1600, y0: (r2 - 0.5) * 900, z: (r3 - 0.5) * 350, speed: 140 + (i % 5) * 55, size: 5 + (i % 4) * 3 };
});

export const EmberSparks3D: React.FC<{
  t: number;
  centerX: number;
  centerY: number;
  centerZ?: number;
  color?: string;
  opacity?: number;
}> = ({ t, centerX, centerY, centerZ = 90, color = "#F59E0B", opacity = 0.85 }) => (
  <>
    {EMBER_SEEDS.map((e, i) => {
      const cycle = ((t * e.speed + i * 95) % 900);
      const life = Math.sin((cycle / 900) * Math.PI);
      const sway = Math.sin(t * 2.6 + i) * 38;
      return (
        <WorldItem
          key={i}
          x={centerX + e.x + sway}
          y={centerY + 420 - cycle}
          z={centerZ + e.z}
          opacity={opacity * life}
        >
          <div
            style={{
              width: e.size,
              height: e.size,
              borderRadius: "50%",
              background: "#FFFBEB",
              boxShadow: `0 0 ${e.size * 3.5}px ${color}, 0 0 ${e.size * 1.4}px #FFFFFF`,
            }}
          />
        </WorldItem>
      );
    })}
  </>
);

/** Global Cinema Finishing Overlay: Anamorphic Lens Flare + Real Bahan Edit Film-Burn Light Leaks + Organic 35mm Grain */
export const CinemaVFXLayer: React.FC<{
  t: number;
  frame: number;
  speedNorm: number;
  impactFlash: number;
  /** Optional film burn intensity (0..1) from user's Bahan Edit textures! */
  burnIntensity?: number;
  anamorphicColor?: string;
}> = ({
  t,
  frame,
  speedNorm,
  impactFlash,
  burnIntensity = 0,
  anamorphicColor = "rgba(255, 206, 128, 0.85)",
}) => {
  const flareOp = clamp01(impactFlash * 0.72 + speedNorm * 0.32);
  // Subtle 15fps film-dust jitter for authentic 35mm analog texture
  const dustStep = Math.floor(frame / 4);
  const dustFlipX = dustStep % 2 === 0 ? 1 : -1;
  const dustFlipY = Math.floor(dustStep / 2) % 2 === 0 ? 1 : -1;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {/* 1. Real Analog Film-Burn Gold Light Leak (contrast-crushed so darks stay jet black under screen blend!) */}
      {burnIntensity > 0.015 && (
        <Img
          src={staticFile("textures/film_burn_gold.jpg")}
          style={{
            position: "absolute",
            inset: -40,
            width: "calc(100% + 80px)",
            height: "calc(100% + 80px)",
            objectFit: "cover",
            mixBlendMode: "screen",
            filter: "contrast(1.75) brightness(0.72) saturate(1.25)",
            opacity: Math.min(0.68, burnIntensity),
            transform: `scale(${(1.06 + Math.sin(t * 1.8) * 0.04).toFixed(3)})`,
          }}
        />
      )}

      {/* 2. Authentic Anamorphic Horizontal Lens Flare Streak firing on beat drops & whip peaks! */}
      {flareOp > 0.03 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: `${lerp(900, 1500, flareOp).toFixed(0)}px`,
            height: 6,
            transform: "translate(-50%, -50%)",
            background: `linear-gradient(90deg, transparent 0%, ${anamorphicColor} 35%, #FFFFFF 50%, ${anamorphicColor} 65%, transparent 100%)`,
            filter: "blur(5px)",
            opacity: flareOp * 0.68,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* 3. Subtle 35mm White Film Dust & Micro-Texture (animated at 15fps like real film stock!) */}
      <Img
        src={staticFile("textures/dust_white.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          mixBlendMode: "screen",
          opacity: 0.14,
          transform: `scaleX(${dustFlipX}) scaleY(${dustFlipY})`,
        }}
      />

      {/* 4. Subtle Cinema Optical Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(8, 7, 6, 0.42) 100%)",
        }}
      />
    </div>
  );
};
