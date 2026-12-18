import React from "react";
import { clamp, eback2, ebounce, eelastic, eexp, eio, eo, eq, hash, lerp, noise, prog, rnd, spring, stepT, useT } from "./t";

export type InMode = "rise" | "pop" | "drop" | "flip" | "blur" | "slide" | "spin" | "stamp" | "elastic" | "type";
export type OutMode = "none" | "rise" | "scatter" | "zoom" | "fade" | "fall";

type KProps = {
  text: string;
  t?: number;           // waktu lokal scene (detik); default: otomatis dari frame saat ini
  start: number;        // mulai masuk
  mode?: InMode;
  by?: "char" | "word";
  stagger?: number;     // jeda antar huruf/kata (detik)
  dur?: number;         // durasi masuk per huruf/kata
  out?: OutMode;
  outStart?: number;
  outStagger?: number;
  outDur?: number;
  align?: "left" | "center" | "right";
  float?: number;       // amplitudo melayang (em)
  wobble?: number;      // derajat goyang stop-motion
  beat?: number;        // 0..1 kekuatan denyut beat (pakai prop `pulse`)
  pulse?: number;       // envelope beat saat ini
  seed?: number;
  style?: React.CSSProperties;
  unitStyle?: (i: number, total: number) => React.CSSProperties;
};

/** Kinetic typography: tiap huruf/kata punya animasi masuk, idle, dan keluar sendiri. */
export const KText: React.FC<KProps> = ({
  text, t: tProp, start, mode = "rise", by = "char", stagger = 0.035, dur = 0.5,
  out = "none", outStart = 99, outStagger = 0.02, outDur = 0.35,
  align = "left", float = 0, wobble = 0, beat = 0, pulse = 0, seed = 1, style, unitStyle,
}) => {
  const ft = useT();
  const t = tProp ?? ft;
  const lines = text.split("\n");
  let gi = 0;
  const total = lines.reduce((a, l) => a + (by === "word" ? l.split(" ").length : l.length), 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start", ...style }}>
      {lines.map((line, li) => {
        const units = by === "word" ? line.split(" ") : line.split("");
        return (
          <div key={li} style={{ display: "flex", flexWrap: "nowrap", whiteSpace: "pre" }}>
            {units.map((u, ui) => {
              const i = gi++;
              const r = rnd(seed * 131 + i * 17);
              const r1 = r(), r2 = r(), r3 = r();
              const a = start + i * stagger;
              const p = prog(t, a, a + dur);
              const q = prog(t, outStart + i * outStagger, outStart + i * outStagger + outDur);
              let tx = 0, ty = 0, sc = 1, rot = 0, op = 1, bl = 0, rx = 0;
              let clip = false;
              switch (mode) {
                case "rise": { const e = eq(p); ty = (1 - e) * 115; clip = true; op = p > 0 ? 1 : 0; break; }
                case "pop": { const e = eback2(p); sc = e; op = clamp(p * 6); rot = (1 - eo(p)) * (r1 - 0.5) * 40; break; }
                case "drop": { const e = ebounce(p); ty = (e - 1) * 160; op = clamp(p * 8); rot = (1 - e) * (r1 - 0.5) * 30; break; }
                case "flip": { const e = eo(p); rx = (1 - e) * -95; ty = (1 - e) * 20; op = clamp(p * 4); break; }
                case "blur": { const e = eexp(p); sc = lerp(1.9, 1, e); bl = (1 - e) * 16; op = clamp(p * 3); break; }
                case "slide": { const e = eexp(p); tx = (1 - e) * (ui % 2 ? 160 : -160); bl = (1 - e) * 8; op = clamp(p * 5); break; }
                case "spin": { const e = eback2(p); rot = (1 - e) * -200; sc = clamp(e); op = clamp(p * 5); break; }
                case "stamp": { const e = eq(p); sc = lerp(3, 1, e); op = clamp(p * 8); rot = (1 - e) * (r1 - 0.5) * 24; bl = (1 - e) * 6; break; }
                case "elastic": { const e = eelastic(p); sc = clamp(e, 0, 1.6); ty = (1 - e) * 40; op = clamp(p * 6); break; }
                case "type": { op = t >= a ? 1 : 0; break; }
              }
              // keluar
              if (out !== "none" && q > 0) {
                const e = ei3(q);
                if (out === "rise") { ty -= e * 115; clip = true; }
                if (out === "fall") { ty += e * 140; rot += (r1 - 0.5) * 50 * e; op *= 1 - clamp((q - 0.4) / 0.6); }
                if (out === "scatter") { tx += (r1 - 0.5) * 420 * e; ty += (r2 - 0.5) * 320 * e; rot += (r3 - 0.5) * 160 * e; op *= 1 - e; bl += e * 10; }
                if (out === "zoom") { sc *= lerp(1, 2.6, e); op *= 1 - e; bl += e * 14; }
                if (out === "fade") { op *= 1 - e; }
              }
              // idle
              if (float) ty += Math.sin(t * 3.2 + i * 0.7 + seed) * float * 100;
              if (wobble) { const st = stepT(t, 12); rot += noise(st * 9 + i, seed) * wobble; ty += noise(st * 7 + i * 2, seed + 1) * wobble * 0.5; }
              if (pulse && beat) sc *= 1 + pulse * beat;
              const isSpace = u === " ";
              const inner: React.CSSProperties = {
                display: "inline-block",
                transform: `translate(${tx}px, ${clip ? 0 : ty}px) scale(${sc}) rotate(${rot}deg) ${rx ? `perspective(500px) rotateX(${rx}deg)` : ""}`,
                transformOrigin: mode === "flip" ? "50% 100%" : "50% 60%",
                opacity: op,
                filter: bl > 0.2 ? `blur(${bl}px)` : undefined,
                willChange: "transform",
                ...(unitStyle ? unitStyle(i, total) : {}),
              };
              if (clip) {
                return (
                  <span key={ui} style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.22em", marginBottom: "-0.22em", paddingTop: "0.06em", marginTop: "-0.06em", paddingRight: by === "char" ? "0.02em" : 0 }}>
                    <span style={{ ...inner, transform: `translateY(${ty}%) scale(${sc}) rotate(${rot}deg)` }}>{isSpace ? "\u00A0" : u}{by === "word" && ui < units.length - 1 ? "\u00A0" : ""}</span>
                  </span>
                );
              }
              return <span key={ui} style={inner}>{isSpace ? "\u00A0" : u}{by === "word" && ui < units.length - 1 ? "\u00A0" : ""}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
};
const ei3 = (x: number) => Math.pow(clamp(x), 2.2);

/** Angka berputar naik, mis. 4 977 */
export const countText = (target: number, p: number, sep = " "): string => {
  const v = Math.round(target * eexp(p));
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
};

/** Pembungkus: denyut + goyang kamera kecil */
export const Punch: React.FC<{ s?: number; shake?: number; t: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ s = 1, shake = 0, t, children, style }) => (
  <div style={{ position: "absolute", inset: 0, transform: `translate(${noise(t * 30, 1) * shake}px, ${noise(t * 30, 2) * shake}px) scale(${s})`, ...style }}>{children}</div>
);

/** Garis tinta yang "digambar" (wipe kiri→kanan) untuk teks tulisan tangan */
export const WriteOn: React.FC<{ p: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ p, children, style }) => (
  <div style={{ ...style, WebkitMaskImage: `linear-gradient(90deg,#000 ${p * 112}%,transparent ${p * 112 + 6}%)`, maskImage: `linear-gradient(90deg,#000 ${p * 112}%,transparent ${p * 112 + 6}%)` }}>{children}</div>
);

export { hash, spring, eio };
