import React from "react";
import { Composition } from "remotion";
import { AE3DWorldPMVv25 } from "./ae3d_v25/AE3DWorldPMVv25";
import { DURATION_FRAMES, FPS, HEIGHT, WIDTH } from "./lib/motion";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="RibuanMemoriPMV"
      component={AE3DWorldPMVv25}
      durationInFrames={DURATION_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
