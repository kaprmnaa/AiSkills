import React from "react";
import { Easing } from "remotion";
import { clamp01, lerp } from "../lib/motion";

// =============================================================================
// V13 SILKY AFTER EFFECTS TEXT ANIMATOR (UNRUSHED, GRACEFUL, READABLE — NEVER TOO FAST!)
// Replaces harsh 4-frame 94% snaps with true 0.75s–0.95s velvety AE Text Animators:
//   - "maskSlideUp":   Classic AE feathered baseline mask glide + soft tilt settle
//   - "blurDrift":     Cinema optical focus-pull (blur 12px->0 + Z-glide + gentle scale)
//   - "liquidWave":    Graceful staggered 3D italic tilt-wave + warm soft bloom
//   - "trackingBloom": Luxury wide-to-tight editorial tracking glide + focus sharpen
//   - "echoReveal":    Outlined wireframe ghost appears smoothly -> fills solid luminous white!
// =============================================================================
export type SilkyTextMode = "maskSlideUp" | "blurDrift" | "liquidWave" | "trackingBloom" | "echoReveal";

const EASE_VELVET_OUT = Easing.bezier(0.22, 1.0, 0.36, 1.0);
const EASE_DREAM_OUT = Easing.bezier(0.18, 0.92, 0.28, 1.0);
const EASE_GLIDE = Easing.bezier(0.32, 0.0, 0.22, 1.0);

interface SilkyKineticTextProps {
  text: string;
  t: number;
  start: number;
  /** Generous smooth per-character entrance duration (default 0.80s = 48 frames!) */
  charDur?: number;
  /** Expressive readable stagger between characters (default 0.048s) */
  stagger?: number;
  mode: SilkyTextMode;
  fontFamily: string;
  fontSize: number;
  color: string;
  italic?: boolean;
  fontWeight?: number;
  letterSpacing?: string;
  textShadow?: string;
  glowColor?: string;
  strokeColor?: string;
  floatAmp?: number;
}

export const SilkyKineticText: React.FC<SilkyKineticTextProps> = ({
  text,
  t,
  start,
  charDur = 0.80,
  stagger = 0.048,
  mode,
  fontFamily,
  fontSize,
  color,
  italic = false,
  fontWeight = 700,
  letterSpacing = "0.03em",
  textShadow = "none",
  glowColor,
  strokeColor = "rgba(255,255,255,0.72)",
  floatAmp = 2.2,
}) => {
  const chars = Array.from(text);
  const dtGlobal = t - start;
  if (dtGlobal < -0.05) return null;

  // Mode: trackingBloom (entire word contracts gracefully from airy tracking + soft blur)
  const trackU = EASE_DREAM_OUT(clamp01(dtGlobal / Math.max(0.85, charDur)));
  const resolvedSpacing =
    mode === "trackingBloom" ? `${lerp(0.26, 0.03, trackU).toFixed(3)}em` : letterSpacing;

  const isMasked = mode === "maskSlideUp";

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        fontFamily,
        fontStyle: italic ? "italic" : "normal",
        fontWeight,
        fontSize,
        letterSpacing: resolvedSpacing,
        lineHeight: 1.05,
        whiteSpace: "nowrap",
        overflow: isMasked ? "hidden" : "visible",
        // Generous descender protection for italic g, j, p, q, y!
        paddingTop: isMasked ? 14 : 4,
        paddingBottom: isMasked ? 28 : 8,
        paddingLeft: 8,
        paddingRight: 16,
      }}
    >
      {chars.map((ch, i) => {
        if (ch === " ") {
          return <span key={i} style={{ display: "inline-block", width: fontSize * 0.28 }} />;
        }

        const cStart = start + i * stagger;
        const rawU = clamp01((t - cStart) / charDur);
        const u = mode === "liquidWave" ? EASE_VELVET_OUT(rawU) : EASE_DREAM_OUT(rawU);
        const opU = EASE_GLIDE(clamp01((t - cStart) / (charDur * 0.62)));

        // Gentle living motion AFTER settling so words feel alive, never frozen
        const settle = clamp01((t - (cStart + charDur * 0.5)) / 0.6);
        const gentleFloat = Math.sin(t * 2.1 + i * 0.55) * floatAmp * settle;

        let tx = 0;
        let ty = gentleFloat;
        let tz = 0;
        let rx = 0;
        let ry = 0;
        let rz = 0;
        let sc = 1;
        let blur = 0;
        let op = opU;

        if (mode === "maskSlideUp") {
          ty = lerp(fontSize * 1.05, 0, u) + gentleFloat;
          rz = lerp(7.5, 0, u);
          sc = lerp(0.94, 1.0, u);
          blur = lerp(4.5, 0, u);
        } else if (mode === "blurDrift") {
          ty = lerp(24, 0, u) + gentleFloat;
          tz = lerp(90, 0, u);
          ry = lerp(i % 2 === 0 ? -24 : 24, 0, u);
          sc = lerp(1.18, 1.0, u);
          blur = lerp(11.5, 0, u);
        } else if (mode === "liquidWave") {
          ty = lerp(46, 0, u) + gentleFloat;
          rx = lerp(-54, 0, u);
          rz = lerp(i % 2 === 0 ? -9 : 9, 0, u);
          sc = lerp(0.84, 1.0, u);
          blur = lerp(5.5, 0, u);
        } else if (mode === "trackingBloom") {
          ty = lerp(18, 0, u) + gentleFloat;
          sc = lerp(1.12, 1.0, u);
          blur = lerp(9.0, 0, u);
        } else if (mode === "echoReveal") {
          ty = lerp(28, 0, u) + gentleFloat;
          sc = lerp(1.10, 1.0, u);
          blur = lerp(6.0, 0, u);
        }

        // Subtle luminous peak glow during entrance landing
        const glowPeak = Math.sin(rawU * Math.PI) * 0.85;
        const resolvedShadow = glowColor
          ? `${textShadow !== "none" ? textShadow + ", " : ""}0 0 ${(18 + glowPeak * 28).toFixed(0)}px ${glowColor}`
          : textShadow;

        // Special echoReveal renders crisp outline first, then fills smoothly with solid color!
        if (mode === "echoReveal") {
          const fillOp = EASE_GLIDE(clamp01((t - (cStart + charDur * 0.24)) / (charDur * 0.65)));
          return (
            <span
              key={i}
              style={{
                position: "relative",
                display: "inline-block",
                opacity: op,
                transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) scale(${sc.toFixed(4)})`,
                filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : "none",
              }}
            >
              {/* Outlined wireframe ghost appears first */}
              <span
                style={{
                  color: "transparent",
                  WebkitTextStroke: `2px ${strokeColor}`,
                  opacity: lerp(1, 0.35, fillOp),
                }}
              >
                {ch}
              </span>
              {/* Solid luminous fill glides smoothly on top */}
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  color,
                  opacity: fillOp,
                  textShadow: resolvedShadow,
                }}
              >
                {ch}
              </span>
            </span>
          );
        }

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              color,
              opacity: op,
              textShadow: resolvedShadow,
              transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${sc.toFixed(4)})`,
              filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : "none",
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
