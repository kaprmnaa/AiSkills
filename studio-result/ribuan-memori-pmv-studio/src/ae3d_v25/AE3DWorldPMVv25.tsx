import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PMV_CONFIG } from "./pmvConfig";
import { S1S2S3_ClassroomDeskSpotifyV25 } from "./S1S2S3_ClassroomDeskSpotifyV25";
import { S4S5_3DIGMorphReelsSplashV25 } from "./S4S5_3DIGMorphReelsSplashV25";
import { S6S7_UnifiedBindWindowShadowV25 } from "./S6S7_UnifiedBindWindowShadowV25";

// =============================================================================
// RIBUAN MEMORI — PARAMETERIZED AE 3D WORLD PMV v25 (EXACT SHAREABLE SKILL ENGINE!)
// =============================================================================
export const AE3DWorldPMVv25: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0B0E", overflow: "hidden" }}>
      <Audio src={staticFile(PMV_CONFIG.audioPath)} />

      {t < 9.62 && <S1S2S3_ClassroomDeskSpotifyV25 t={t} />}
      {t >= 8.98 && t < 16.74 && <S4S5_3DIGMorphReelsSplashV25 t={t} />}
      {t >= 16.74 && <S6S7_UnifiedBindWindowShadowV25 t={t} />}
    </AbsoluteFill>
  );
};
