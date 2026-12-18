import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadYellowtail } from "@remotion/google-fonts/Yellowtail";
import { loadFont as loadBangers } from "@remotion/google-fonts/Bangers";

export const FONT = {
  ui: loadInter("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] }).fontFamily,
  hand: loadCaveat("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
  script: loadYellowtail("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
  comic: loadBangers("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};
