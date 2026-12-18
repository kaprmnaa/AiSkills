import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { DURATION, FPS, H, W, beatAt, clamp, eexp, eio, eq, lerp, prog } from "./lib/t";
import { S01, S02, S03, S04, S05 } from "./scenes/A";
import { S06, S07, S15, S16 } from "./scenes/B";
import { S08, S09, S10 } from "./scenes/C";
import { S11, S12, S13, S14, S17, S18 } from "./scenes/D";

type Trans = "zoom" | "whipL" | "whipR" | "circle" | "flash" | "spin" | "wipeUp";
// [komponen, mulai(detik), selesai(detik), transisi MASUK]
const SCENES: Array<[React.FC, number, number, Trans]> = [
  [S01, 0, 1.0, "zoom"],
  [S02, 1.0, 2.9, "zoom"],
  [S03, 2.9, 5.0, "whipL"],
  [S04, 5.0, 8.0, "circle"],
  [S05, 8.0, 10.0, "flash"],
  [S06, 10.0, 12.0, "spin"],
  [S07, 12.0, 14.0, "whipR"],
  [S08, 14.0, 17.0, "zoom"],
  [S09, 17.0, 18.5, "whipL"],
  [S10, 18.5, 22.0, "circle"],
  [S11, 22.0, 23.0, "flash"],
  [S12, 23.0, 24.0, "zoom"],
  [S13, 24.0, 26.5, "wipeUp"],
  [S14, 26.5, 31.0, "whipR"],
  [S15, 31.0, 32.5, "spin"],
  [S16, 32.5, 35.0, "whipL"],
  [S17, 35.0, 36.5, "flash"],
  [S18, 36.5, 39.9334, "zoom"],
];

const TD = Math.round(0.32 * FPS); // durasi transisi (frame) — scene lama tetap tampil di bawahnya

/** Pembungkus scene: transisi masuk/keluar + kamera (dorongan lambat + denyut beat) */
const SceneFX: React.FC<{ C: React.FC; inT: Trans; outT: Trans | null; dur: number; startSec: number }> = ({ C, inT, outT, dur, startSec }) => {
  const f = useCurrentFrame();
  const gt = startSec + f / FPS;
  const lp = clamp(f / dur);
  // kamera: dorongan pelan + denyut beat
  const beat = beatAt(gt, 10);
  const cam = 1 + 0.035 * lp + 0.011 * beat;

  // masuk
  const pi = startSec === 0 ? 1 : prog(f, 0, TD); // scene pertama: tanpa transisi masuk
  let tr = "", filter = "", clip: string | undefined, op = 1, over: React.ReactNode = null;
  if (pi < 1) {
    const e = eexp(pi);
    switch (inT) {
      case "zoom": tr = `scale(${lerp(1.45, 1, e)})`; filter = `blur(${(1 - e) * 12}px)`; op = clamp(pi * 5); break;
      case "whipL": tr = `translateX(${(1 - e) * W}px) skewX(${(1 - e) * -10}deg)`; filter = `blur(${(1 - e) * 10}px)`; break;
      case "whipR": tr = `translateX(${-(1 - e) * W}px) skewX(${(1 - e) * 10}deg)`; filter = `blur(${(1 - e) * 10}px)`; break;
      case "circle": { const r = eq(pi) * Math.hypot(W, H) * 0.62; clip = `circle(${r}px at 50% 50%)`; tr = `scale(${lerp(1.2, 1, e)})`; break; }
      case "flash": tr = `scale(${lerp(1.1, 1, e)})`; over = <AbsoluteFill style={{ background: "#fff", opacity: (1 - eq(pi)) * 0.95 }} />; break;
      case "spin": tr = `rotate(${(1 - e) * -16}deg) scale(${lerp(1.5, 1, e)})`; filter = `blur(${(1 - e) * 8}px)`; op = clamp(pi * 5); break;
      case "wipeUp": clip = `inset(${(1 - eq(pi)) * 100}% 0 0 0)`; tr = `translateY(${(1 - e) * 60}px)`; break;
    }
  }
  // keluar (scene ini diperpanjang TD frame di bawah scene berikutnya)
  const po = prog(f, dur, dur + TD);
  if (po > 0 && outT) {
    const e = eio(po);
    switch (outT) {
      case "whipL": tr += ` translateX(${-e * W * 0.32}px)`; filter = `blur(${e * 6}px)`; break;
      case "whipR": tr += ` translateX(${e * W * 0.32}px)`; filter = `blur(${e * 6}px)`; break;
      case "zoom": tr += ` scale(${lerp(1, 0.9, e)})`; filter = `blur(${e * 6}px)`; break;
      case "spin": tr += ` rotate(${e * 10}deg) scale(${lerp(1, 0.8, e)})`; break;
      default: tr += ` scale(${lerp(1, 0.95, e)})`; break;
    }
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", clipPath: clip, opacity: op }}>
      <AbsoluteFill style={{ transform: `${tr} scale(${cam})`, filter: filter || undefined, transformOrigin: "50% 50%" }}>
        <C />
      </AbsoluteFill>
      {over}
    </AbsoluteFill>
  );
};

/** Film grain tipis (bergerak tiap 2 frame) — bikin layar UI datar terasa hidup */
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 60;
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.16, pointerEvents: "none" }}>
      <svg width={W} height={H}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map(([C, a, b, tin], i) => {
      const from = Math.round(a * FPS);
      const last = i === SCENES.length - 1;
      const end = last ? DURATION : Math.round(b * FPS);
      const dur = end - from;
      const outT = last ? null : SCENES[i + 1][3];
      return (
        <Sequence key={i} from={from} durationInFrames={dur + (last ? 0 : TD)}>
          <SceneFX C={C} inT={tin} outT={outT} dur={dur} startSec={a} />
        </Sequence>
      );
    })}
    <Grain />
    <Audio src={staticFile("song.mp3")} />
  </AbsoluteFill>
);
