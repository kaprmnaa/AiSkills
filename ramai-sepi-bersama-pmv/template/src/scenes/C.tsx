import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../lib/fonts";
import { Photo } from "../lib/media";
import { Ico, PATH } from "../lib/ui";
import { clamp, eio, eo, lerp, prog, rnd, useT, W, H } from "../lib/t";

// ───────────────────────── S08 · Kotak pencarian AI: Lewati.. / Curam / banner (14.0–16.9s)
const Bars: React.FC = () => (
  <div style={{ display: "flex", gap: 2, alignItems: "center", height: 16 }}>{[8, 14, 10, 16, 9, 13].map((h, i) => <div key={i} style={{ width: 2, height: h, background: "#bbb", borderRadius: 1 }} />)}</div>
);
const Banner: React.FC<{ title: string; k: number; y: number; h: number }> = ({ title, k, y, h }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: y, height: h, borderRadius: 8, overflow: "hidden", background: "linear-gradient(90deg,#1F3FD0,#2F66F0)" }}>
    <Photo k={k} style={{ left: "38%", top: 0, right: 0, bottom: 0, opacity: 0.9 }} />
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "62%", background: "linear-gradient(90deg,#1F3FD0 55%,rgba(31,63,208,0))" }} />
    <div style={{ position: "absolute", left: 20, top: h * 0.12, fontFamily: FONT.script, fontSize: h * 0.34, color: "#fff" }}>{title}</div>
    <div style={{ position: "absolute", left: 22, top: h * 0.56, width: "40%", fontFamily: FONT.ui, fontSize: 6.5, color: "rgba(255,255,255,.8)", lineHeight: 1.45 }}>momen-momen yang tidak akan terulang, tapi akan terus kita bawa kemanapun kita pergi.</div>
  </div>
);
export const S08: React.FC = () => {
  const t = useT();
  const bar = eo(prog(t, 0.05, 0.5));
  const listening = t < 0.55;
  const barY = lerp(255, 36, eio(prog(t, 1.1, 1.8))) * (t > 1.1 ? 1 : 1);
  const barScale = lerp(1.15, 0.8, eio(prog(t, 0.9, 1.7)));
  const barTop = t < 1.1 ? 230 - 30 * prog(t, 0.55, 1.1) : lerp(200, 20, eio(prog(t, 1.1, 1.8)));
  const curam = "Curam";
  const ch = Math.floor(curam.length * prog(t, 0.55, 1.0));
  const fadeOut = 1 - prog(t, 2.45, 2.9);
  return (
    <AbsoluteFill style={{ background: "#000", opacity: fadeOut }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: barTop, display: "flex", justifyContent: "center", transform: `scale(${barScale})`, opacity: bar }}>
        <div style={{ width: 540, height: 46, borderRadius: 23, background: "#1B1B1D", display: "flex", alignItems: "center", padding: "0 16px", gap: 12, boxShadow: "0 0 0 1px #2A2A2C" }}>
          <Ico d={PATH.plus} size={20} color="#ddd" />
          <div style={{ fontFamily: FONT.ui, fontSize: 19, color: listening ? "#777" : "#F2F2F2", flex: 1 }}>{listening ? "Listening.." : "Lewati.."}</div>
          <Bars /><Ico d={PATH.mic} size={18} color="#eee" />
        </div>
      </div>
      <div style={{ position: "absolute", left: 114, top: barTop + 70 * barScale, fontFamily: FONT.ui, fontWeight: 800, fontSize: 30, color: "#fff", opacity: t > 0.55 ? 1 : 0, transform: `scale(${lerp(1.5, 1, eio(prog(t, 1.1, 1.8)))})`, transformOrigin: "left top" }}>
        {curam.slice(0, ch)}
      </div>
      <Banner title="Terjalnya" k={28} y={lerp(640, 205, eo(prog(t, 1.15, 1.7)))} h={96} />
      <Banner title="Dunia-" k={29} y={lerp(700, 320, eo(prog(t, 1.5, 2.1)))} h={96} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S09 · Grid Pinterest miring (17.0–18.5s)
export const S09: React.FC = () => {
  const t = useT();
  const sc = lerp(1.0, 1.12, prog(t, 0, 1.5));
  const cols = [[30, 31, 32], [33, 34, 35], [36, 37, 38]];
  const hs = [[210, 270, 230], [290, 220, 260], [240, 280, 210]];
  const caps = ["recommendation for you", "about togetherness...", "family..", "moments", "friends", "seragam", "kita", "dulu", "nanti"];
  return (
    <AbsoluteFill style={{ background: "#0E0E0E" }}>
      <div style={{ position: "absolute", left: 18, top: 10, fontFamily: FONT.ui, fontSize: 11, fontWeight: 700, color: "#E60023" }}>Pinterest</div>
      <div style={{ position: "absolute", left: 40, top: -120, width: 760, height: 900, transform: `rotate(-14deg) scale(${sc})`, transformOrigin: "50% 50%" }}>
        {cols.map((col, ci) => (
          <div key={ci} style={{ position: "absolute", left: ci * 245, top: -t * (30 + ci * 14) + (ci % 2) * 60, width: 230 }}>
            {col.map((k, ri) => {
              const y = hs[ci].slice(0, ri).reduce((a, b) => a + b + 36, 0);
              return (
                <div key={ri} style={{ position: "absolute", top: y, width: 230, height: hs[ci][ri] }}>
                  <Photo k={k} style={{ inset: 0, borderRadius: 20 }} />
                  <div style={{ position: "absolute", left: 4, top: hs[ci][ri] + 6, fontFamily: FONT.ui, fontSize: 9, color: "#ccc" }}>{caps[ci * 3 + ri]}</div>
                  <div style={{ position: "absolute", right: 6, top: hs[ci][ri] + 4 }}><Ico d={PATH.dots} size={14} color="#ccc" sw={3} /></div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: 14, transform: "translateX(-50%)", display: "flex", gap: 22, padding: "9px 22px", borderRadius: 24, background: "rgba(30,30,30,.9)" }}>
        <Ico d={PATH.home} size={16} /><Ico d={PATH.search} size={16} /><Ico d={PATH.plus} size={16} /><Ico d={PATH.minus} size={16} /><div style={{ width: 16, height: 16, borderRadius: 8, background: "#777" }} />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S10 · Google Maps: Ramai sepi / Ini milik / Bersama (18.5–22.0s)
const MapArt: React.FC<{ dark: boolean }> = ({ dark }) => {
  const r = rnd(42);
  const blocks = Array.from({ length: 70 }).map((_, i) => ({ x: (i % 10) * 190 + r() * 40, y: Math.floor(i / 10) * 170 + r() * 30, w: 90 + r() * 70, h: 80 + r() * 60, rot: (r() - 0.5) * 8 }));
  return (
    <svg width={2200} height={1500} style={{ position: "absolute", left: -700, top: -450 }}>
      <rect width="2200" height="1500" fill={dark ? "#0F1630" : "#F3F0E4"} />
      {blocks.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill={dark ? "#1A2A52" : "#EDE5C8"} stroke={dark ? "#2A4276" : "#D8D2BA"} strokeWidth="2" transform={`rotate(${b.rot} ${b.x} ${b.y})`} />)}
      <path d="M-50 640 C 500 560, 900 760, 1500 600 S 2100 560, 2300 640" stroke={dark ? "#10224A" : "#fff"} strokeWidth="46" fill="none" />
      <path d="M-50 640 C 500 560, 900 760, 1500 600 S 2100 560, 2300 640" stroke={dark ? "#2A4C8C" : "#E5DFC8"} strokeWidth="2" fill="none" transform="translate(0,-23)" />
      <path d="M900 -50 C 1000 400, 860 900, 1000 1550" stroke={dark ? "#10224A" : "#fff"} strokeWidth="38" fill="none" />
      <path d="M200 -50 C 400 500, 300 1000, 520 1550" stroke={dark ? "#10224A" : "#fff"} strokeWidth="26" fill="none" />
      <path d="M-50 1100 C 600 1000, 1200 1180, 2300 1020" stroke={dark ? "#0F2B5A" : "#C6E3F5"} strokeWidth="60" fill="none" />
    </svg>
  );
};
const Dot: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#1A73E8" }) => <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", background: c, border: `${Math.max(2, s * 0.06)}px solid #fff`, boxShadow: "0 2px 8px rgba(0,0,0,.3)" }} />;
export const S10: React.FC = () => {
  const t = useT();
  const dark = t < 0.5;
  const zoom = t < 0.5 ? 1.4 : lerp(1.5, 1.0, eo(prog(t, 0.5, 1.4)));
  const cx = lerp(-60, -300, prog(t, 0, 3.5)); const cy = lerp(-40, -150, prog(t, 0, 3.5));
  const label = (txt: string, a: number, b: number, size: number, rot: number, x: number, y: number) => {
    const o = prog(t, a, a + 0.18) * (1 - prog(t, b - 0.18, b));
    return o > 0 ? <div style={{ position: "absolute", left: x, top: y, width: 700, textAlign: "center", marginLeft: -350, opacity: o, transform: `rotate(${rot}deg) scale(${lerp(1.06, 1, o)})`, fontFamily: FONT.ui, fontWeight: 700, fontSize: size, color: "#556070", letterSpacing: 1, textShadow: "0 0 3px #fff, 0 0 3px #fff, 0 0 6px #fff" }}>{txt}</div> : null;
  };
  return (
    <AbsoluteFill style={{ background: "#EEE" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${cx * 0.4}px, ${cy * 0.4}px) scale(${zoom})`, transformOrigin: "50% 50%" }}>
        <MapArt dark={dark} />
        <Dot x={520} y={900} s={80} /><Dot x={640} y={950} s={70} /><Dot x={420} y={1010} s={30} />
        <Dot x={1190} y={640} s={14} c="#1A73E8" /><Dot x={1340} y={700} s={14} c="#F28B26" /><Dot x={1470} y={560} s={14} c="#1A73E8" />
      </div>
      {t < 0.5 ? (
        <div style={{ position: "absolute", left: 30, top: 120, fontFamily: FONT.ui, fontWeight: 800, fontSize: 52, color: "#7FE3C4", transform: "rotate(-80deg)", transformOrigin: "left top" }}>Apo..</div>
      ) : null}
      {t < 0.5 && <div style={{ position: "absolute", left: 120, top: 300, fontFamily: FONT.ui, fontWeight: 800, fontSize: 60, color: "#E6EDF8" }}>Ramai</div>}
      {label("Ramai sepi", 0.5, 1.45, 56, 0, W / 2 - 40, 200)}
      {label("Ramai sepi", 1.3, 1.6, 36, 0, W / 2, 110)}
      {label("Ini milik", 1.35, 2.35, 54, -4, W / 2 - 20, 210)}
      {label("Bersama", 2.35, 3.5, 56, -10, W / 2, 200)}
      {/* UI */}
      <div style={{ position: "absolute", left: 14, right: 14, top: 12, height: 40, borderRadius: 20, background: "#fff", boxShadow: "0 2px 10px rgba(0,0,0,.25)", display: "flex", alignItems: "center", padding: "0 16px", fontFamily: FONT.ui, fontSize: 14, color: "#555" }}>
        <span style={{ flex: 1 }}>Search here</span><Ico d={PATH.x} size={16} color="#333" />
      </div>
      <div style={{ position: "absolute", left: 14, top: 62, display: "flex", gap: 7, fontFamily: FONT.ui, fontSize: 10.5, color: "#333" }}>
        {["Home", "Restaurants", "Coffee", "Hotels"].map((c) => <div key={c} style={{ background: "#fff", borderRadius: 14, padding: "5px 12px", boxShadow: "0 1px 5px rgba(0,0,0,.2)" }}>{c}</div>)}
      </div>
      <div style={{ position: "absolute", right: 14, bottom: 110, width: 38, height: 38, borderRadius: 19, background: "#fff", boxShadow: "0 1px 6px rgba(0,0,0,.3)", display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={PATH.nav} size={16} color="#666" /></div>
      <div style={{ position: "absolute", right: 14, bottom: 62, width: 42, height: 42, borderRadius: 12, background: "#0C7A74", display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={PATH.nav} size={20} color="#fff" /></div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 62, background: "#fff", display: "flex", justifyContent: "space-around", alignItems: "center", fontFamily: FONT.ui, fontSize: 9.5, color: "#555" }}>
        {[["Explore", PATH.pin], ["You", PATH.bookmark], ["Contribute", PATH.plus]].map(([l, d], i) => (
          <div key={l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <div style={{ background: i === 0 ? "#CDEBE6" : "transparent", borderRadius: 12, padding: "3px 16px" }}><Ico d={d} size={16} color={i === 0 ? "#0C5E58" : "#555"} /></div>{l}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
