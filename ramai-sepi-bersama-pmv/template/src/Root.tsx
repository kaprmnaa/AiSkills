import React from "react";
import { Composition } from "remotion";
import { Main } from "./Main";
import { DURATION, FPS, H, W } from "./lib/t";

export const RemotionRoot: React.FC = () => (
  <Composition id="RamaiSepiBersamaPMV" component={Main} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
);
