import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadPlusJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadCourierPrime } from "@remotion/google-fonts/CourierPrime";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";

const anton = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const cormorant = loadCormorant("italic", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

const cormorantReg = loadCormorant("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

const jakarta = loadPlusJakarta("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const courier = loadCourierPrime("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

const caveat = loadCaveat("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const EDITORIAL_FONTS = {
  poster: anton.fontFamily,
  serifItalic: cormorant.fontFamily,
  serif: cormorantReg.fontFamily,
  sans: jakarta.fontFamily,
  mono: courier.fontFamily,
  chalk: caveat.fontFamily,
};
