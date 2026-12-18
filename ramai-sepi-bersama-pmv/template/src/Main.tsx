import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { DURATION, FPS } from "./lib/t";
import { S01, S02, S03, S04, S05 } from "./scenes/A";
import { S06, S07, S15, S16 } from "./scenes/B";
import { S08, S09, S10 } from "./scenes/C";
import { S11, S12, S13, S14, S17, S18 } from "./scenes/D";

// [komponen, mulai(detik), selesai(detik)] — diukur dari video referensi (30fps, 39.93s)
const SCENES: Array<[React.FC, number, number]> = [
  [S01, 0, 1.0],
  [S02, 1.0, 2.9],
  [S03, 2.9, 5.0],
  [S04, 5.0, 8.0],
  [S05, 8.0, 10.0],
  [S06, 10.0, 12.0],
  [S07, 12.0, 14.0],
  [S08, 14.0, 17.0],
  [S09, 17.0, 18.5],
  [S10, 18.5, 22.0],
  [S11, 22.0, 23.0],
  [S12, 23.0, 24.0],
  [S13, 24.0, 26.5],
  [S14, 26.5, 31.0],
  [S15, 31.0, 32.5],
  [S16, 32.5, 35.0],
  [S17, 35.0, 36.5],
  [S18, 36.5, 39.9334],
];

export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map(([C, a, b], i) => {
      const from = Math.round(a * FPS);
      const end = i === SCENES.length - 1 ? DURATION : Math.round(b * FPS);
      return (
        <Sequence key={i} from={from} durationInFrames={end - from}>
          <C />
        </Sequence>
      );
    })}
    <Audio src={staticFile("song.mp3")} />
  </AbsoluteFill>
);
