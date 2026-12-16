import React from "react";
import { Easing, Img, staticFile, useCurrentFrame } from "remotion";
import { EDITORIAL_FONTS } from "../lib/editorialFonts";
import { AE_OVERLAP_GRAPHS, OverlapNullMove, evaluateOverlapCamera } from "../lib/aeOverlapCamera";
import { BUTTER_GRAPHS, bProg, lerp } from "../lib/butterCamera";
import { clamp01 } from "../lib/motion";
import { CameraWorld, WorldItem } from "../components/CameraWorld";
import { CinemaVFXLayer, EmberSparks3D } from "../ae3d_v6/KineticText3D";
import { SilkyKineticText } from "../ae3d_v13/SilkyKineticText";
import { PMV_CONFIG } from "./pmvConfig";

// =============================================================================
// WORLD 2 UNIFIED (8.980s – 16.740s) — 100% PARAMETERIZED VIA PMV_CONFIG:
//   1. LYRIC-FOCUSED FLOATING 3D IG FEED ("menghangatkan dirimu."):
//      - Zooms closely & smoothly onto the floating "kopiisia menghangatkan dirimu." lyrics
//        while keeping the upper graduation photos big & clearly visible!
//   2. ZERO DUPLICATE PHOTOS: Unique slides for IG (2), TikTok DM (2), and 13 unique Reels Wall cards!
//   3. DEAD-CENTERED "TERUSLAH kau begitu" LOCKED EXACTLY OVER CENTER REELS CARD #2:
//      - Camera x=0, ry=0 during 14.9s–15.9s so both text & Center Reels Card sit dead-center!
//      - Cartoon shape-explosion splashes + smooth-sliding "kau" -> "kau begitu" + delayed zoom!
// =============================================================================
const EASE_OUT = Easing.bezier(0.22, 1.0, 0.36, 1.0);
const SLOW_CREAM = Easing.bezier(0.36, 0.0, 0.22, 1.0);
const CALM_ELEVATOR = Easing.bezier(0.34, 0.0, 0.18, 1.0);

const KineticShapeSplashes: React.FC<{ t: number }> = ({ t }) => {
  const bursts = [
    { start: 14.08, dur: 0.62, cx: 540, cy: 615, color: "#FFFFFF", accent: "#FDE08D" },
    { start: 14.78, dur: 0.56, cx: 430, cy: 735, color: "#FDE08D", accent: "#FFFFFF" },
    { start: 15.25, dur: 0.64, cx: 645, cy: 735, color: "#FFFFFF", accent: "#FDE08D" },
  ];

  return (
    <svg width="1080" height="1350" viewBox="0 0 1080 1350" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      {bursts.map((b, bi) => {
        const raw = (t - b.start) / b.dur;
        if (raw <= 0 || raw >= 1) return null;
        const p = EASE_OUT(raw);
        const fade = raw < 0.65 ? 1 : clamp01(1 - (raw - 0.65) / 0.35);

        return (
          <g key={bi} opacity={(fade * 0.92).toFixed(3)}>
            <circle cx={b.cx + (bi === 0 ? 185 : bi === 1 ? -145 : 155)} cy={b.cy + (bi === 0 ? -95 : 55)} r={lerp(12, 62, p)} fill="none" stroke={b.color} strokeWidth={lerp(14, 1.5, p)} />
            <circle cx={b.cx + (bi === 0 ? -220 : bi === 1 ? 120 : -160)} cy={b.cy + (bi === 0 ? 70 : -95)} r={lerp(8, 36, p)} fill="none" stroke={b.accent} strokeWidth={lerp(10, 1.2, p)} />
            {Array.from({ length: 8 }).map((_, ri) => {
              const ang = ((ri * 45 + bi * 22) * Math.PI) / 180;
              const r1 = lerp(35, 225, p);
              const r2 = lerp(95, 255, p);
              return (
                <line
                  key={ri}
                  x1={(b.cx + Math.cos(ang) * r1).toFixed(1)}
                  y1={(b.cy + Math.sin(ang) * r1).toFixed(1)}
                  x2={(b.cx + Math.cos(ang) * r2).toFixed(1)}
                  y2={(b.cy + Math.sin(ang) * r2).toFixed(1)}
                  stroke={ri % 2 === 0 ? b.color : b.accent}
                  strokeWidth={lerp(11, 2.5, p)}
                  strokeLinecap="round"
                />
              );
            })}
            {Array.from({ length: 6 }).map((_, di) => {
              const ang = ((di * 60 + 18 + bi * 31) * Math.PI) / 180;
              const dist = lerp(55, 285, p);
              return <circle key={di} cx={(b.cx + Math.cos(ang) * dist).toFixed(1)} cy={(b.cy + Math.sin(ang) * dist).toFixed(1)} r={lerp(10, 2.5, p)} fill={di % 2 === 0 ? b.accent : b.color} />;
            })}
            <g transform={`translate(${(b.cx + (bi === 0 ? -260 : 210)).toFixed(1)} ${(b.cy - 110).toFixed(1)}) rotate(${(p * 75).toFixed(1)}) scale(${lerp(0.2, 1.15, Math.sin(raw * Math.PI)).toFixed(3)})`}>
              <path d="M 0 -24 Q 4 -4 24 0 Q 4 4 0 24 Q -4 4 -24 0 Q -4 -4 0 -24 Z" fill={b.accent} />
            </g>
          </g>
        );
      })}
    </svg>
  );
};

const TikTokStreakUnlockedModal: React.FC<{ t: number; openP: number; closeP: number }> = ({ t, openP, closeP }) => {
  const vis = openP * (1 - closeP);
  if (vis <= 0.01) return null;

  const flameSpring = bProg(t, 12.02, 12.42, BUTTER_GRAPHS.softSpring);
  const rayRot = (t - 12.00) * 36;
  const pulse = 1 + Math.sin(t * 11.0) * 0.04;
  const textIn = bProg(t, 12.04, 12.34, EASE_OUT);
  const btnIn = bProg(t, 12.10, 12.42, BUTTER_GRAPHS.softSpring);

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 20, background: `rgba(8, 8, 10, ${(vis * 0.85).toFixed(3)})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, opacity: vis, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 155, right: 64, width: 48, height: 48, borderRadius: "50%", border: "2.5px solid rgba(255,255,255,0.45)", display: "flex", alignItems: "center", justifyContent: "center", opacity: textIn }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth="2.5" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>
      </div>
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: textIn, transform: `translateY(${lerp(24, 0, textIn).toFixed(1)}px)` }}>
        <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 800, fontSize: 48, color: "#FFFFFF", letterSpacing: "-0.02em" }}>Streak unlocked!</div>
        <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 500, fontSize: 23, color: "rgba(255,255,255,0.78)", maxWidth: 680, lineHeight: 1.38 }}>
          You and Class of {PMV_CONFIG.className} have been keeping the memories alive for 365 consecutive days.
        </div>
      </div>
      <div style={{ position: "relative", width: 460, height: 420, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="560" height="560" viewBox="0 0 400 400" style={{ position: "absolute", transform: `rotate(${rayRot.toFixed(1)}deg) scale(${lerp(0.45, 1.08, flameSpring).toFixed(3)})`, opacity: flameSpring * 0.90 }}>
          <defs>
            <radialGradient id="ray-fade-25" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFD24C" stopOpacity="0.88" />
              <stop offset="52%" stopColor="#FF9500" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#FF7A00" stopOpacity="0" />
            </radialGradient>
          </defs>
          {Array.from({ length: 16 }).map((_, idx) => {
            const a1 = (idx * 22.5 * Math.PI) / 180;
            const a2 = ((idx * 22.5 + 10.5) * Math.PI) / 180;
            return <polygon key={idx} points={`200,200 ${(200 + Math.cos(a1) * 198).toFixed(1)},${(200 + Math.sin(a1) * 198).toFixed(1)} ${(200 + Math.cos(a2) * 198).toFixed(1)},${(200 + Math.sin(a2) * 198).toFixed(1)}`} fill="url(#ray-fade-25)" />;
          })}
        </svg>
        <svg width="265" height="305" viewBox="0 0 120 140" style={{ position: "relative", zIndex: 2, transform: `scale(${(lerp(0.22, 1.0, flameSpring) * pulse).toFixed(3)})`, filter: "drop-shadow(0 18px 46px rgba(255, 115, 0, 0.76))" }}>
          <defs>
            <radialGradient id="tt-3d-outer-25" cx="46%" cy="62%" r="60%">
              <stop offset="0%" stopColor="#FFD54F" />
              <stop offset="58%" stopColor="#FF9500" />
              <stop offset="100%" stopColor="#FF5500" />
            </radialGradient>
            <radialGradient id="tt-3d-core-25" cx="50%" cy="65%" r="55%">
              <stop offset="0%" stopColor="#FFFDE4" />
              <stop offset="65%" stopColor="#FFE066" />
              <stop offset="100%" stopColor="#FFAA00" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d="M54 6 C61 24, 71 38, 71 54 C71 58, 74 59, 77 54 C82 46, 84 36, 83 28 C98 44, 108 66, 107 88 C106 116, 86 135, 60 135 C34 135, 13 116, 13 88 C13 54, 38 34, 54 6 Z" fill="url(#tt-3d-outer-25)" />
          <path d="M58 58 C68 74, 83 84, 82 104 C81 119, 72 128, 60 128 C48 128, 39 119, 38 104 C37 84, 49 74, 58 58 Z" fill="url(#tt-3d-core-25)" />
        </svg>
        <EmberSparks3D t={t} centerX={230} centerY={210} centerZ={0} color="#FFB800" opacity={flameSpring * 0.78} />
      </div>
      <div style={{ background: "#FE2C55", color: "#FFFFFF", fontFamily: EDITORIAL_FONTS.sans, fontWeight: 800, fontSize: 40, letterSpacing: "-0.01em", padding: "20px 88px", borderRadius: 999, boxShadow: "0 18px 46px rgba(254, 44, 85, 0.50)", transform: `scale(${lerp(0.60, 1.0, btnIn).toFixed(3)})`, opacity: clamp01(btnIn * 2.2) }}>
        apinya
      </div>
    </div>
  );
};

const RealTikTokChatRoom: React.FC<{ t: number; morphReelsP?: number }> = ({ t, morphReelsP = 0 }) => {
  const m1 = bProg(t, 11.56, 11.92, BUTTER_GRAPHS.softSpring);
  const streakOpen = bProg(t, 12.00, 12.28, AE_OVERLAP_GRAPHS.softOut);
  const streakClose = bProg(t, 12.56, 12.82, AE_OVERLAP_GRAPHS.liquid);
  const m3 = bProg(t, 12.66, 13.04, BUTTER_GRAPHS.softSpring);
  const m4 = bProg(t, 13.20, 13.58, BUTTER_GRAPHS.softSpring);
  const headerPulse = 1 + Math.sin(clamp01((t - 12.02) / 0.45) * Math.PI) * 0.25;

  const dmChromeOp = clamp01(1 - morphReelsP * 1.45);
  const reelsChromeOp = clamp01((morphReelsP - 0.14) * 1.35);

  return (
    <div style={{ width: 1080, height: 1350, background: "#121212", position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <Img src={staticFile(t < 12.66 ? PMV_CONFIG.photos.tiktok_bg1 : PMV_CONFIG.photos.tiktok_bg2)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%", filter: `grayscale(${(1 - morphReelsP * 0.85).toFixed(3)}) contrast(1.12) brightness(${lerp(0.28, 0.82, morphReelsP).toFixed(3)})`, transform: `scale(${(1.02 + Math.max(0, t - 11.58) * 0.018).toFixed(4)})` }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, rgba(255,102,0,0.12) 0%, rgba(12,12,14,0.72) 72%)", opacity: dmChromeOp }} />

      <div style={{ position: "relative", zIndex: 4, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "38px 34px 22px 34px", background: "rgba(18, 18, 18, 0.90)", borderBottom: "1px solid rgba(255,255,255,0.08)", opacity: dmChromeOp }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
          <div style={{ width: 56, height: 56, borderRadius: "50%", overflow: "hidden", border: "2px solid rgba(255,255,255,0.22)" }}><Img src={staticFile(PMV_CONFIG.photos.tiktok_bg1)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 25, color: "#FFFFFF" }}>Class of {PMV_CONFIG.className}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255, 115, 0, 0.24)", border: "1.5px solid rgba(255, 155, 0, 0.72)", borderRadius: 999, padding: "4px 13px", fontFamily: EDITORIAL_FONTS.sans, fontWeight: 800, fontSize: 18, color: "#FFA600", transform: `scale(${headerPulse.toFixed(3)})` }}>
                <svg width="16" height="19" viewBox="0 0 24 28"><path d="M11 1 C14 7, 17 11, 17 15 C19 13, 20 10, 20 7 C22 11, 23 15, 22 19 C21 24, 17 27, 12 27 C7 27, 3 24, 2 19 C1 12, 7 7, 11 1 Z" fill="#FF6B00" /><path d="M12 12 C14 16, 17 18, 16 22 C15.5 24.5, 14 25.5, 12 25.5 C10 25.5, 8.5 24.5, 8 22 C7 18, 10 16, 12 12 Z" fill="#FFF066" /></svg>
                365
              </span>
            </div>
            <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontSize: 15, color: "#22C55E", marginTop: 2 }}>Active now</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></svg>
          <div style={{ display: "flex", gap: 5 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#FFFFFF" }} />
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#FFFFFF" }} />
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#FFFFFF" }} />
          </div>
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 3, flex: 1, padding: "48px 46px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 38, opacity: lerp(1, 0.22, morphReelsP) }}>
        <div style={{ textAlign: "center", fontFamily: EDITORIAL_FONTS.sans, fontSize: 16, color: "rgba(255,255,255,0.45)" }}>Today • 00:11</div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: 14, opacity: clamp01(m1 * 2.2), transform: `translateY(${lerp(28, 0, m1).toFixed(1)}px) scale(${lerp(0.84, 1.0, m1).toFixed(3)})`, transformOrigin: "left bottom" }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", overflow: "hidden", flexShrink: 0 }}><Img src={staticFile(PMV_CONFIG.photos.ig_slide2)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
          <div style={{ background: "#262629", color: "#FFFFFF", padding: "24px 44px", borderRadius: "30px 30px 30px 8px", fontFamily: EDITORIAL_FONTS.sans, fontWeight: 800, fontSize: 64, letterSpacing: "-0.02em", boxShadow: "0 16px 38px rgba(0,0,0,0.48)" }}>Jaga</div>
        </div>

        {t >= 12.35 && (
          <div style={{ alignSelf: "center", display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(255,115,0,0.18)", border: "1px solid rgba(255,155,0,0.45)", padding: "10px 24px", borderRadius: 999, opacity: streakClose }}>
            <svg width="20" height="24" viewBox="0 0 24 28"><path d="M11 1 C14 7, 17 11, 17 15 C19 13, 20 10, 20 7 C22 11, 23 15, 22 19 C21 24, 17 27, 12 27 C7 27, 3 24, 2 19 C1 12, 7 7, 11 1 Z" fill="#FF6B00" /><path d="M12 12 C14 16, 17 18, 16 22 C15.5 24.5, 14 25.5, 12 25.5 C10 25.5, 8.5 24.5, 8 22 C7 18, 10 16, 12 12 Z" fill="#FFF066" /></svg>
            <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 20, color: "#FFB800" }}>365 Day Streak unlocked • apinya</span>
          </div>
        )}

        {m3 > 0.01 && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, opacity: clamp01(m3 * 2.2), transform: `translateY(${lerp(28, 0, m3).toFixed(1)}px) scale(${lerp(0.84, 1.0, m3).toFixed(3)})`, transformOrigin: "left bottom" }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", overflow: "hidden", flexShrink: 0 }}><Img src={staticFile(PMV_CONFIG.photos.ig_slide2)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
            <div style={{ background: "#262629", color: "#FFFFFF", padding: "24px 44px", borderRadius: "30px 30px 30px 8px", fontFamily: EDITORIAL_FONTS.sans, fontWeight: 800, fontSize: 64, letterSpacing: "-0.02em", boxShadow: "0 16px 38px rgba(0,0,0,0.48)" }}>hadapi</div>
          </div>
        )}

        {m4 > 0.01 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, opacity: clamp01(m4 * 2.2), transform: `translateY(${lerp(28, 0, m4).toFixed(1)}px) scale(${lerp(0.84, 1.0, m4).toFixed(3)})`, transformOrigin: "right bottom" }}>
            <div style={{ background: "linear-gradient(135deg, #25B6FF 0%, #1F8EFE 100%)", color: "#FFFFFF", padding: "24px 48px", borderRadius: "30px 30px 8px 30px", fontFamily: EDITORIAL_FONTS.sans, fontWeight: 800, fontSize: 66, letterSpacing: "-0.02em", boxShadow: "0 16px 40px rgba(31, 142, 254, 0.38)" }}>hari,</div>
            <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontSize: 16, color: "rgba(255,255,255,0.52)", paddingRight: 8 }}>Seen just now</div>
          </div>
        )}
      </div>

      <div style={{ position: "relative", zIndex: 4, padding: "14px 30px 34px 30px", background: "rgba(18, 18, 18, 0.92)", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", gap: 14, opacity: dmChromeOp }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ background: "#262629", color: "rgba(255,255,255,0.82)", padding: "7px 18px", borderRadius: 999, fontFamily: EDITORIAL_FONTS.sans, fontWeight: 600, fontSize: 16 }}>Nudge</span>
          <span style={{ background: "#262629", color: "rgba(255,255,255,0.82)", padding: "7px 18px", borderRadius: 999, fontFamily: EDITORIAL_FONTS.sans, fontWeight: 600, fontSize: 16 }}>Streak Pet</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#20D5EC", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#121212" strokeWidth="2.4"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>
          </div>
          <div style={{ flex: 1, height: 54, borderRadius: 999, background: "#262629", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontSize: 20, color: "rgba(255,255,255,0.45)" }}>Message...</span>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /></svg>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>
            </div>
          </div>
        </div>
      </div>

      {reelsChromeOp > 0.01 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 12, opacity: reelsChromeOp, pointerEvents: "none" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 30%, transparent 62%, rgba(0,0,0,0.78) 100%)" }} />
          <div style={{ position: "absolute", top: 44, left: 48, right: 48, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 40, color: "rgba(255,255,255,0.94)" }}>Reels</span>
            <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.88)" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="3.5" /></svg>
          </div>
          <div style={{ position: "absolute", right: 40, bottom: 64, display: "flex", flexDirection: "column", alignItems: "center", gap: 38 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <svg width="60" height="60" viewBox="0 0 24 24" fill="#FF3040"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>
              <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 600, fontSize: 30, color: "#FFFFFF" }}>2.4K</span>
            </div>
            <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
            <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
          </div>
          <div style={{ position: "absolute", left: 44, right: 160, bottom: 56, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", overflow: "hidden", border: "3.5px solid #FFFFFF" }}><Img src={staticFile(PMV_CONFIG.photos.ig_slide2)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
              <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 34, color: "#FFFFFF" }}>{PMV_CONFIG.instagram}</span>
            </div>
            <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontSize: 32, color: "rgba(255,255,255,0.90)" }}>jaga apinya hadapi hari</div>
            <div style={{ fontFamily: EDITORIAL_FONTS.mono, fontSize: 26, color: "rgba(255,255,255,0.68)", letterSpacing: "0.06em" }}>♪ Ribuan Memori • Lomba Sihir</div>
          </div>
        </div>
      )}

      <TikTokStreakUnlockedModal t={t} openP={streakOpen} closeP={streakClose} />
    </div>
  );
};

// ================= 13 COMPLETELY UNIQUE REELS PHOTOS (ZERO ADJACENT DUPLICATES!) =================
interface ReelItem { src: string; likes: string; caption: string; }

const SIDE_POOL: ReelItem[] = [
  { src: PMV_CONFIG.photos.reel_01, likes: "1.8K", caption: "langkah bersama selamanya" },
  { src: PMV_CONFIG.photos.reel_02, likes: "2.8K", caption: `I ♥ ${PMV_CONFIG.shortSchool} • ribuan memori` },
  { src: PMV_CONFIG.photos.reel_03, likes: "3.4K", caption: `class of ${PMV_CONFIG.className}!` },
  { src: PMV_CONFIG.photos.reel_04, likes: "2.1K", caption: "senyum di tangga kampus" },
  { src: PMV_CONFIG.photos.reel_05, likes: "2.5K", caption: "golden hour di jembatan" },
  { src: PMV_CONFIG.photos.reel_06, likes: "1.9K", caption: "sore terakhir bersama" },
  { src: PMV_CONFIG.photos.reel_07, likes: "2.4K", caption: "jalan panjang yang hangat" },
  { src: PMV_CONFIG.photos.reel_08, likes: "2.7K", caption: "tawa lepas di lapangan" },
  { src: PMV_CONFIG.photos.reel_09, likes: "2.2K", caption: "cerita di bawah rindang" },
  { src: PMV_CONFIG.photos.reel_10, likes: "3.0K", caption: "sahabat tak terlupakan" },
  { src: PMV_CONFIG.photos.reel_11, likes: "2.6K", caption: "siap melangkah jauh" },
  { src: PMV_CONFIG.photos.reel_12, likes: "3.3K", caption: "satu lingkaran satu cerita" },
];

const HERO_PORTAL_REEL: ReelItem = {
  src: PMV_CONFIG.photos.s6_pedih,
  likes: "4.2K",
  caption: "teruslah kau begitu",
};

const pickIndices = (idxs: number[]): ReelItem[] => idxs.map((k) => SIDE_POOL[k % SIDE_POOL.length]);

// Every visible card across all 5 columns uses distinct non-adjacent photos!
const COL_FAR_LEFT: ReelItem[]  = pickIndices([3, 8, 11, 5, 0, 9, 6]);
const COL_LEFT: ReelItem[]      = pickIndices([4, 9, 10, 6, 3, 11, 7]);
const COL_CENTER: ReelItem[]    = [SIDE_POOL[0], SIDE_POOL[1], HERO_PORTAL_REEL, SIDE_POOL[2], SIDE_POOL[7], SIDE_POOL[4], SIDE_POOL[5]];
const COL_RIGHT: ReelItem[]     = pickIndices([5, 11, 3, 8, 9, 0, 10]);
const COL_FAR_RIGHT: ReelItem[] = pickIndices([6, 10, 7, 4, 11, 8, 3]);

const ReelPhoneCard: React.FC<{ item: ReelItem; width?: number; height?: number; isCenter?: boolean; chromeOpacity?: number; borderRadius?: number }> = ({
  item,
  width = 365,
  height = 540,
  isCenter = false,
  chromeOpacity = 1,
  borderRadius = 28,
}) => (
  <div style={{ width, height, borderRadius, overflow: "hidden", position: "relative", background: "#141416", border: chromeOpacity > 0.05 ? (isCenter ? `2px solid rgba(255,255,255,${(0.28 * chromeOpacity).toFixed(2)})` : "1.5px solid rgba(255,255,255,0.14)") : "none", boxShadow: isCenter ? "0 42px 100px rgba(0,0,0,0.78)" : "0 26px 64px rgba(0,0,0,0.65)", flexShrink: 0 }}>
    <Img src={staticFile(item.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%", filter: isCenter ? `contrast(${lerp(1.0, 1.06, chromeOpacity).toFixed(3)}) brightness(${lerp(1.0, 0.92, chromeOpacity).toFixed(3)})` : "contrast(1.04) brightness(0.76)" }} />
    {chromeOpacity > 0.01 && (
      <div style={{ opacity: chromeOpacity }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.20) 0%, transparent 32%, transparent 62%, rgba(0,0,0,0.76) 100%)" }} />
        <div style={{ position: "absolute", top: 18, left: 20, right: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 16, color: "rgba(255,255,255,0.92)" }}>Reels</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="3.5" /></svg>
        </div>
        <div style={{ position: "absolute", right: 16, bottom: 26, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#FF3040"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>
            <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 600, fontSize: 12, color: "#FFFFFF" }}>{item.likes}</span>
          </div>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
        </div>
        <div style={{ position: "absolute", left: 18, right: 64, bottom: 22, display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 26, height: 26, borderRadius: "50%", overflow: "hidden", border: "1.5px solid #FFFFFF" }}><Img src={staticFile(PMV_CONFIG.photos.ig_slide2)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
            <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 14, color: "#FFFFFF" }}>{PMV_CONFIG.instagram}</span>
          </div>
          <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontSize: 13, color: "rgba(255,255,255,0.88)" }}>{item.caption}</div>
          <div style={{ fontFamily: EDITORIAL_FONTS.mono, fontSize: 11, color: "rgba(255,255,255,0.65)", letterSpacing: "0.06em" }}>♪ Ribuan Memori • Lomba Sihir</div>
        </div>
      </div>
    )}
  </div>
);

// ================= LYRIC-FOCUSED FLOATING 3D IG CAMERA (ZOOM ON LYRICS WHILE PHOTO STAYS CLEARLY VISIBLE!) =================
const IG_3D_BASE = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
const IG_3D_MOVES: OverlapNullMove[] = [
  // 9.05s -> 10.22s: Smoothly zooms onto "kopiisia menghangatkan" with generous left margin while top 50% shows the bridge graduation photo!
  { start: 9.05, end: 10.22, dx: -145, dy: 225, dz: 215, drx: 5.5, dry: -7.5, drz: -2.2, ease: AE_OVERLAP_GRAPHS.velvet },
  // 9.96s -> 10.90s: Glides smoothly to focus on "dirimu." (zero left clipping!) while Slide 2 (I ♥ PCR) stays big & clearly visible above!
  { start: 9.96, end: 10.90, dx: -30, dy: 25, dz: 25, drx: -3.5, dry: 14.5, drz: 4.0, ease: AE_OVERLAP_GRAPHS.velvet },
  // 10.72s -> 11.34s: Levels straight back to (0,0,0,0,0,0) for pixel-exact Slide 3 -> TikTok zoom!
  { start: 10.72, end: 11.34, dx: 175, dy: -250, dz: -240, drx: -2.0, dry: -7.0, drz: -1.8, ease: AE_OVERLAP_GRAPHS.velvet },
];

// ================= CALM TIKTOK DM -> DEAD-CENTERED 3D REELS WALL -> DELAYED PORTAL ZOOM =================
// Cumulative x=0, y=0, ry=0 during 15.0s–15.9s so BOTH "TERUSLAH kau begitu" AND Center Reels Card #2 lock dead-center!
const TIKTOK_TO_REELS_BASE = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
const TIKTOK_TO_REELS_MOVES: OverlapNullMove[] = [
  { start: 11.56, end: 12.24, dx: -45, dy: -90, dz: 210, ease: CALM_ELEVATOR },
  { start: 11.98, end: 12.66, dx: 45, dy: 90, dz: -95, ease: CALM_ELEVATOR },
  { start: 12.56, end: 13.20, dy: 80, dz: 65, ease: CALM_ELEVATOR },
  { start: 13.08, end: 13.68, dx: 95, dy: 85, dz: -25, ease: CALM_ELEVATOR },
  // 13.48 -> 14.68: Returns x & y EXACTLY to (0, 0) while tilting into sleek 3D Reels gallery perspective!
  { start: 13.48, end: 14.68, dx: -95, dy: -165, dz: -115, drx: 14.0, dry: -18.0, drz: -4.0, ease: SLOW_CREAM },
  // 14.24 -> 15.30: Swings cleanly back to dead-center ry=0, rz=0 while pulling out slightly over centered Reels card!
  { start: 14.24, end: 15.30, dx: 0, dy: 0, dz: -135, drx: -10.0, dry: 18.0, drz: 4.0, ease: AE_OVERLAP_GRAPHS.velvet },
  // 14.88 -> 15.92: Settles dead-center (x=0, y=0, rx=0, ry=0, rz=0) right behind "TERUSLAH kau begitu"!
  { start: 14.88, end: 15.92, dx: 0, dy: 0, dz: -25, drx: -4.0, dry: 0, drz: 0, ease: AE_OVERLAP_GRAPHS.dream },
  // 15.86 -> 16.72: Delayed 3D portal fly-in landing pixel-exact at (0, 0, +523, 0, 0, 0)!
  { start: 15.86, end: 16.72, dx: 0, dy: 0, dz: 643, drx: 0, dry: 0, drz: 0, ease: SLOW_CREAM },
];

export const S4S5_3DIGMorphReelsSplashV25: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const appSwipeIn = bProg(t, 8.98, 9.60, SLOW_CREAM);

  const swipe12 = bProg(t, 10.12, 10.50, AE_OVERLAP_GRAPHS.velvet);
  const swipe23 = bProg(t, 10.94, 11.32, AE_OVERLAP_GRAPHS.velvet);
  const totalSwipePx = -(swipe12 * 1080 + swipe23 * 1080);
  const zoomIntoTikTok = bProg(t, 11.24, 11.62, AE_OVERLAP_GRAPHS.velvet);
  const activeSlide = swipe23 > 0.5 ? 3 : swipe12 > 0.5 ? 2 : 1;

  if (zoomIntoTikTok >= 0.999) {
    const portalWiggleFade = 1 - bProg(t, 16.20, 16.70);
    const inTikTokDM = t < 13.65;
    const { pose, blurX, blurY, rgbSplit, speedNorm } = evaluateOverlapCamera(t, TIKTOK_TO_REELS_BASE, TIKTOK_TO_REELS_MOVES, {
      wiggleAmp: 0.14 * portalWiggleFade,
      softShake: (inTikTokDM ? 0.52 : 0.92) * portalWiggleFade,
      softShakeNoRot: inTikTokDM,
      blurScale: 0.36 * portalWiggleFade,
      bankStrength: 0.004 * portalWiggleFade,
    });

    const morphToReels = bProg(t, 13.52, 14.58, SLOW_CREAM);
    const reelsColumnsIn = bProg(t, 13.68, 14.62, AE_OVERLAP_GRAPHS.softOut);

    const rSwipe1 = bProg(t, 14.22, 15.52, AE_OVERLAP_GRAPHS.velvet);
    const centerScrollY = 1136 - rSwipe1 * 568;

    const localR = Math.max(0, t - 13.55);
    const farLeftY = -120 + localR * 170;
    const leftY = -220 + localR * 205;
    const rightY = 240 - localR * 225;
    const farRightY = 140 - localR * 180;

    const tiktokCardFade = 1 - bProg(t, 14.85, 15.35, AE_OVERLAP_GRAPHS.liquid);
    const tiktokScale = lerp(1.0, 432 / 1080, morphToReels);
    const tiktokY = lerp(0, centerScrollY - 2295, morphToReels);
    const tiktokBottom = tiktokY + (1350 * tiktokScale) / 2;
    const reelsStackY = Math.max(centerScrollY, tiktokBottom + 1974 + 32);
    const tiktokZ = lerp(0, 65, morphToReels);
    const tiktokRadius = lerp(0, 70, morphToReels);

    const portalCleanP = bProg(t, 16.00, 16.56, AE_OVERLAP_GRAPHS.liquid);
    const heroTextOp = bProg(t, 14.00, 14.32) * (1 - bProg(t, 15.92, 16.28));
    const kauShiftP = bProg(t, 15.20, 15.66, AE_OVERLAP_GRAPHS.velvet);

    return (
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 44%, #1A1F28 0%, #0C0E12 64%, #060709 100%)", overflow: "hidden" }}>
        <CameraWorld camera={pose} blurX={blurX} blurY={blurY} rgbSplit={rgbSplit * 0.34} filterId="v25-blur-s5" perspective={980}>
          {reelsColumnsIn > 0.01 && (
            <>
              <WorldItem x={lerp(-1220, -885, reelsColumnsIn)} y={farLeftY} z={lerp(-540, -280, reelsColumnsIn)} ry={20} opacity={reelsColumnsIn * 0.72}>
                <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                  {COL_FAR_LEFT.map((item, idx) => <ReelPhoneCard key={idx} item={item} width={350} height={540} />)}
                </div>
              </WorldItem>
              <WorldItem x={lerp(-780, -455, reelsColumnsIn)} y={leftY} z={lerp(-420, -155, reelsColumnsIn)} ry={14} opacity={reelsColumnsIn * 0.88}>
                <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                  {COL_LEFT.map((item, idx) => <ReelPhoneCard key={idx} item={item} width={360} height={540} />)}
                </div>
              </WorldItem>
              <WorldItem x={lerp(780, 455, reelsColumnsIn)} y={rightY} z={lerp(-440, -165, reelsColumnsIn)} ry={-14} opacity={reelsColumnsIn * 0.88}>
                <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                  {COL_RIGHT.map((item, idx) => <ReelPhoneCard key={idx} item={item} width={360} height={540} />)}
                </div>
              </WorldItem>
              <WorldItem x={lerp(1220, 885, reelsColumnsIn)} y={farRightY} z={lerp(-560, -290, reelsColumnsIn)} ry={-20} opacity={reelsColumnsIn * 0.72}>
                <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                  {COL_FAR_RIGHT.map((item, idx) => <ReelPhoneCard key={idx} item={item} width={350} height={540} />)}
                </div>
              </WorldItem>
              <WorldItem x={0} y={reelsStackY} z={65} opacity={reelsColumnsIn}>
                <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                  {COL_CENTER.map((item, idx) => (
                    <ReelPhoneCard
                      key={idx}
                      item={item}
                      width={432}
                      height={540}
                      isCenter={true}
                      chromeOpacity={idx === 2 ? 1 - portalCleanP : 1}
                      borderRadius={idx === 2 ? lerp(28, 0, portalCleanP) : 28}
                    />
                  ))}
                </div>
              </WorldItem>
            </>
          )}

          {tiktokCardFade > 0.01 && (
            <WorldItem x={0} y={tiktokY} z={tiktokZ} scale={tiktokScale} opacity={tiktokCardFade}>
              <div style={{ width: 1080, height: 1350, borderRadius: `${tiktokRadius.toFixed(1)}px`, overflow: "hidden", boxShadow: morphToReels > 0.05 ? "0 48px 110px rgba(0,0,0,0.85)" : "none", border: morphToReels > 0.05 ? "5px solid rgba(255,255,255,0.28)" : "none", boxSizing: "border-box" }}>
                <RealTikTokChatRoom t={t} morphReelsP={morphToReels} />
              </div>
            </WorldItem>
          )}
        </CameraWorld>

        {/* DEAD-CENTERED "TERUSLAH kau begitu" DIRECTLY ALIGNED OVER DEAD-CENTERED REELS CARD #2! */}
        {heroTextOp > 0.01 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none", opacity: heroTextOp }}>
            <div style={{ position: "absolute", width: 820, height: 420, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(8,10,16,0.58) 0%, rgba(8,10,16,0.18) 54%, transparent 76%)" }} />
            <KineticShapeSplashes t={t} />
            <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <SilkyKineticText text="TERUSLAH" t={t} start={14.08} charDur={0.78} stagger={0.042} mode="maskSlideUp" fontFamily={EDITORIAL_FONTS.poster} fontSize={128} color="#FFFFFF" letterSpacing="0.05em" textShadow="0 18px 48px rgba(0,0,0,0.95)" glowColor="rgba(255,255,255,0.44)" floatAmp={1.8} />
              <div style={{ position: "relative", width: 720, height: 148, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ position: "absolute", transform: `translate3d(${lerp(0, -155, kauShiftP).toFixed(1)}px, 0, 0)` }}>
                  <SilkyKineticText text="kau" t={t} start={14.78} charDur={0.72} stagger={0.046} mode="liquidWave" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={120} color="#FDE08D" textShadow="0 16px 42px rgba(0,0,0,0.95)" glowColor="rgba(253,224,141,0.52)" floatAmp={2.0} />
                </div>
                <div style={{ position: "absolute", transform: `translate3d(${lerp(172, 101, kauShiftP).toFixed(1)}px, 0, 0)` }}>
                  <SilkyKineticText text="begitu" t={t} start={15.25} charDur={0.76} stagger={0.044} mode="blurDrift" fontFamily={EDITORIAL_FONTS.serifItalic} italic={true} fontSize={128} color="#FFFFFF" textShadow="0 16px 44px rgba(0,0,0,0.95)" glowColor="rgba(255,255,255,0.45)" floatAmp={2.0} />
                </div>
              </div>
            </div>
          </div>
        )}

        <CinemaVFXLayer t={t} frame={frame} speedNorm={speedNorm * 0.34} impactFlash={0} burnIntensity={0} />
      </div>
    );
  }

  const igShakeEnv = bProg(t, 9.15, 9.55) * (1 - bProg(t, 10.95, 11.30));
  const { pose: igCamRaw, blurX: igBx, blurY: igBy, rgbSplit: igRgb, speedNorm: igSpd } = evaluateOverlapCamera(t, IG_3D_BASE, IG_3D_MOVES, {
    wiggleAmp: 0.12 * igShakeEnv,
    softShake: 0.82 * igShakeEnv,
    blurScale: 0.30 * igShakeEnv,
    bankStrength: 0.004 * igShakeEnv,
  });

  const ig3DEnv = bProg(t, 9.12, 9.65, AE_OVERLAP_GRAPHS.velvet) * (1 - bProg(t, 10.72, 11.20, AE_OVERLAP_GRAPHS.velvet));
  const captionPopZ = ig3DEnv * 58;

  const INNER_SCALE = 730 / 1350;
  const TARGET_ZOOM_Z = 1250 * (1 - INNER_SCALE);
  const igCamera = {
    x: lerp(igCamRaw.x, 0, zoomIntoTikTok),
    y: lerp(igCamRaw.y, 550 - 675, zoomIntoTikTok),
    z: lerp(igCamRaw.z, TARGET_ZOOM_Z, zoomIntoTikTok),
    rx: lerp(igCamRaw.rx, 0, zoomIntoTikTok),
    ry: lerp(igCamRaw.ry, 0, zoomIntoTikTok),
    rz: lerp(igCamRaw.rz, 0, zoomIntoTikTok),
  };

  const tapIn = bProg(t, 9.32, 9.70, BUTTER_GRAPHS.softSpring);
  const tapOut = 1 - bProg(t, 9.84, 10.16, BUTTER_GRAPHS.glide);
  const tapOp = clamp01(tapIn * 2.0) * tapOut;
  const likePop = bProg(t, 9.36, 9.80, BUTTER_GRAPHS.softSpring);
  const wMeng = bProg(t, 9.26, 9.90, EASE_OUT);
  const wDiri = bProg(t, 10.22, 10.86, EASE_OUT);

  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #1C1C22 0%, #09090C 68%, #020203 100%)", overflow: "hidden", transform: `translate3d(0, ${lerp(1350, 0, appSwipeIn).toFixed(1)}px, 0)`, borderRadius: `${lerp(44, 0, appSwipeIn).toFixed(1)}px`, boxShadow: appSwipeIn < 0.98 ? "0 -30px 80px rgba(0,0,0,0.65)" : "none" }}>
      <CameraWorld camera={igCamera} blurX={igBx} blurY={igBy} rgbSplit={igRgb * 0.25} filterId="v25-blur-s4" perspective={1250}>
        <WorldItem x={0} y={0} z={0}>
          <div
            style={{
              width: 1080,
              height: 1350,
              background: "linear-gradient(180deg, #0D0D10 0%, #050507 100%)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
              borderRadius: `${(ig3DEnv * 28).toFixed(1)}px`,
              boxShadow: ig3DEnv > 0.04 ? `0 48px 130px rgba(0,0,0,${(0.88 * ig3DEnv).toFixed(2)}), 0 0 0 2px rgba(255,255,255,${(0.14 * ig3DEnv).toFixed(2)})` : "none",
            }}
          >
            <div style={{ height: 92, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 34px 14px 34px", borderBottom: "1px solid rgba(255,255,255,0.08)", boxSizing: "border-box" }}>
              <div style={{ fontFamily: EDITORIAL_FONTS.serifItalic, fontStyle: "italic", fontWeight: 700, fontSize: 40, color: "#FFFFFF" }}>Instagram</div>
              <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                <svg width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
              </div>
            </div>

            <div style={{ height: 93, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px", boxSizing: "border-box" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%", padding: 2.5, background: "linear-gradient(45deg, #FACC15, #F97316, #EC4899, #8B5CF6)" }}>
                  <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", border: "2.5px solid #000000" }}><Img src={staticFile(PMV_CONFIG.photos.ig_slide2)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 22, color: "#FFFFFF" }}>{PMV_CONFIG.instagram}</span>
                    <svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3897F0" /><polyline points="8 12.5 10.8 15.2 16.5 9.2" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                  <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontSize: 15, color: "rgba(255,255,255,0.62)" }}>{PMV_CONFIG.school} • Lomba Sihir</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 5 }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#FFFFFF" }} />
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#FFFFFF" }} />
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#FFFFFF" }} />
              </div>
            </div>

            <div style={{ width: 1080, height: 730, overflow: "hidden", position: "relative" }}>
              <div style={{ display: "flex", width: 3240, height: 730, transform: `translate3d(${totalSwipePx.toFixed(1)}px, 0, 0)` }}>
                <div style={{ width: 1080, height: 730, position: "relative", overflow: "hidden", flexShrink: 0 }}>
                  <Img src={staticFile(PMV_CONFIG.photos.ig_slide1)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 45%", filter: "sepia(0.10) saturate(1.16) contrast(1.05)", transform: `scale(${(1.02 + Math.max(0, t - 9.0) * 0.022).toFixed(4)})` }} />
                  {tapOp > 0.01 && (
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: tapOp, transform: `scale(${lerp(0.45, 1.05, tapIn).toFixed(3)})` }}>
                      <svg width="136" height="136" viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 16px 36px rgba(0,0,0,0.48))" }}><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="rgba(255,255,255,0.92)" /></svg>
                    </div>
                  )}
                </div>
                <div style={{ width: 1080, height: 730, position: "relative", overflow: "hidden", flexShrink: 0 }}>
                  <Img src={staticFile(PMV_CONFIG.photos.ig_slide2)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 44%", filter: "saturate(1.12) contrast(1.05)", transform: `scale(${(1.02 + Math.max(0, t - 10.10) * 0.024).toFixed(4)})` }} />
                </div>
                <div style={{ width: 1080, height: 730, background: "#101012", position: "relative", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Img src={staticFile(PMV_CONFIG.photos.tiktok_bg1)} style={{ position: "absolute", inset: -20, width: "calc(100% + 40px)", height: "calc(100% + 40px)", objectFit: "cover", filter: "blur(26px) brightness(0.24) saturate(0.75)", opacity: 1 - zoomIntoTikTok }} />
                  <div style={{ width: 1080, height: 1350, transform: `scale(${INNER_SCALE.toFixed(5)})`, transformOrigin: "center center", flexShrink: 0, position: "relative", zIndex: 2, boxShadow: zoomIntoTikTok < 0.95 ? `0 24px 64px rgba(0,0,0,${(0.72 * (1 - zoomIntoTikTok)).toFixed(2)})` : "none", outline: zoomIntoTikTok < 0.95 ? `2px solid rgba(255,255,255,${(0.14 * (1 - zoomIntoTikTok)).toFixed(2)})` : "none" }}>
                    <RealTikTokChatRoom t={t} morphReelsP={0} />
                  </div>
                </div>
              </div>
              <div style={{ position: "absolute", top: 20, right: 22, background: "rgba(0,0,0,0.68)", color: "#FFFFFF", fontFamily: EDITORIAL_FONTS.sans, fontWeight: 600, fontSize: 16, padding: "6px 14px", borderRadius: 999, opacity: 1 - zoomIntoTikTok * 1.4 }}>{activeSlide}/3</div>
            </div>

            <div style={{ padding: "18px 34px 12px 34px", display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
                  <svg width="36" height="36" viewBox="0 0 24 24" style={{ transform: `scale(${lerp(0.76, 1.0, likePop).toFixed(3)})` }}><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#FF3040" /></svg>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                </div>
                <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", display: "flex", gap: 8 }}>
                  <div style={{ width: 9, height: 9, borderRadius: "50%", background: activeSlide === 1 ? "#3897F0" : "rgba(255,255,255,0.32)" }} />
                  <div style={{ width: 9, height: 9, borderRadius: "50%", background: activeSlide === 2 ? "#3897F0" : "rgba(255,255,255,0.32)" }} />
                  <div style={{ width: 9, height: 9, borderRadius: "50%", background: activeSlide === 3 ? "#3897F0" : "rgba(255,255,255,0.32)" }} />
                </div>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
              </div>
              <div style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 700, fontSize: 21, color: "#FFFFFF" }}>{PMV_CONFIG.likesLabel}</div>
            </div>

            <div style={{ height: 78, display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 24px 12px 24px", borderTop: "1px solid rgba(255,255,255,0.10)", boxSizing: "border-box" }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="21" y2="21" /></svg>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2.2"><rect x="3" y="3" width="18" height="18" rx="5" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
              <div style={{ width: 30, height: 30, borderRadius: "50%", overflow: "hidden", border: "1.5px solid #FFFFFF" }}><Img src={staticFile(PMV_CONFIG.photos.ig_slide2)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
            </div>
          </div>
        </WorldItem>

        {/* Forward-Floating 3D Lyric Layer ("kopiisia menghangatkan dirimu.") — focal target of zoom while photo stays clearly visible above! */}
        <WorldItem x={0} y={422} z={captionPopZ} opacity={1 - zoomIntoTikTok * 1.6}>
          <div style={{ width: 1080, padding: "14px 36px 14px 52px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 6, filter: ig3DEnv > 0.05 ? `drop-shadow(0 20px 30px rgba(0, 0, 0, ${(0.85 * ig3DEnv).toFixed(2)}))` : "none" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
              <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontWeight: 800, fontSize: 30, color: "#FFFFFF", textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}>{PMV_CONFIG.instagram}</span>
              <span style={{ fontFamily: EDITORIAL_FONTS.serifItalic, fontStyle: "italic", fontWeight: 700, fontSize: 64, color: `rgba(253, 224, 141, ${lerp(0.18, 1.0, wMeng).toFixed(2)})`, textShadow: wMeng > 0.25 ? "0 6px 28px rgba(245, 158, 11, 0.56), 0 4px 14px rgba(0,0,0,0.9)" : "none", transform: `translateY(${lerp(12, 0, wMeng).toFixed(1)}px)`, display: "inline-block" }}>menghangatkan</span>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
              <span style={{ fontFamily: EDITORIAL_FONTS.serifItalic, fontStyle: "italic", fontWeight: 700, fontSize: 72, color: `rgba(255, 255, 255, ${lerp(0.12, 1.0, wDiri).toFixed(2)})`, textShadow: wDiri > 0.25 ? "0 6px 32px rgba(245, 158, 11, 0.52), 0 4px 14px rgba(0,0,0,0.9)" : "none", transform: `translateY(${lerp(12, 0, wDiri).toFixed(1)}px)`, display: "inline-block" }}>dirimu.</span>
              <span style={{ fontFamily: EDITORIAL_FONTS.sans, fontSize: 17, color: "rgba(255,255,255,0.48)" }}>View all 48 comments</span>
            </div>
          </div>
        </WorldItem>
      </CameraWorld>

      <CinemaVFXLayer t={t} frame={frame} speedNorm={Math.max(zoomIntoTikTok, 1 - appSwipeIn, igSpd * 0.5) * 0.30} impactFlash={0} burnIntensity={0} />
    </div>
  );
};
