import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../lib/fonts";
import { Photo } from "../lib/media";
import { Folder, GridBg, HANDLE, Ico, PATH, StoryBottom, StoryTop } from "../lib/ui";
import { clamp, eback, ei, eio, eo, lerp, prog, useT, W, H } from "../lib/t";

// ───────────────────────── S01 · Story pembuka (0.0–1.0s)
export const S01: React.FC = () => {
  const t = useT();
  const title = "Ramai sepi bersama";
  const chars = Math.floor(title.length * eo(prog(t, 0.08, 0.5)));
  const fade = 1 - prog(t, 0.62, 0.9);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Photo k={0} style={{ inset: 0 }} zoom={1.06 - 0.05 * prog(t, 0, 1)} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.28), rgba(0,0,0,0) 22%, rgba(0,0,0,0) 65%, rgba(0,0,0,.45))" }} />
      <StoryTop />
      <div style={{ position: "absolute", left: 50, top: 258, opacity: fade, fontFamily: FONT.ui, fontWeight: 800, fontSize: 44, color: "#fff", letterSpacing: -1, textShadow: "0 2px 10px rgba(0,0,0,.45)" }}>
        {title.slice(0, chars)}
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0, marginTop: 8, background: "rgba(0,0,0,.4)", display: "table", padding: "3px 8px", borderRadius: 8 }}>@{HANDLE()}</div>
      </div>
      <StoryBottom />
    </AbsoluteFill>
  );
};

// ───────────────────────── S02 · Kartu foto berputar di layar hitam (1.0–2.9s)
const Squircle: React.FC<{ k: number; w: number; h: number; x: number; y: number; rot: number; blur?: number; r?: number; op?: number }> = ({ k, w, h, x, y, rot, blur = 0, r = 36, op = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, borderRadius: r, overflow: "hidden", filter: `blur(${blur}px)`, opacity: op, boxShadow: "0 10px 40px rgba(0,0,0,.6)" }}>
    <Photo k={k} style={{ inset: 0 }} />
  </div>
);
export const S02: React.FC = () => {
  const t = useT();
  const a = prog(t, 0, 0.45);
  const b = eio(prog(t, 0.42, 0.95));
  const swap = t > 0.95 ? (t > 1.5 ? 4 : 3) : 3;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {t < 0.5 && (
        <>
          <Squircle k={1} w={300} h={230} x={lerp(330, 360, a)} y={lerp(170, 190, a)} rot={lerp(-6, 4, a)} r={30} blur={prog(t, 0.3, 0.5) * 6} />
          <Squircle k={2} w={300} h={230} x={lerp(520, 420, eo(a))} y={lerp(330, 270, eo(a))} rot={lerp(22, -14, eo(a))} r={30} blur={lerp(0, 8, a)} />
        </>
      )}
      {t >= 0.4 && t < 0.95 && <Squircle k={3} w={lerp(380, W + 40, b)} h={lerp(300, H + 40, b)} x={W / 2} y={H / 2} rot={lerp(-14, 0, b)} r={lerp(50, 70, b)} blur={lerp(10, 0, b)} />}
      {t >= 0.95 && <Squircle k={swap} w={W - 30} h={H - 30} x={W / 2} y={H / 2} rot={0} r={70} />}
      <div style={{ position: "absolute", right: 22, top: 18, display: "flex", gap: 16 }}><Ico d={PATH.grid} size={18} /><Ico d={PATH.camera} size={18} /></div>
      <div style={{ position: "absolute", left: 18, top: 16 }}><Ico d={PATH.x} size={20} /></div>
      {t < 0.5 && (
        <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14 }}>
          {["😊", "❤️", "➕"].map((e, i) => <div key={i} style={{ width: 28, height: 28, borderRadius: 14, background: "rgba(255,255,255,.9)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{e}</div>)}
        </div>
      )}
      {t >= 0.95 && (
        <div style={{ position: "absolute", right: 28, bottom: 28, display: "flex", gap: 8, alignItems: "center", fontFamily: FONT.ui, fontSize: 11, color: "#fff", fontWeight: 600 }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: "#999", border: "1.5px solid #fff" }} />{HANDLE()} · 2h
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── S03 · Desktop Finder: "Malam Nanti" (2.9–5.0s)
const FileThumb: React.FC<{ k: number; x: number; y: number; w: number; h: number; label: string; delay: number; rot?: number }> = ({ k, x, y, w, h, label, delay, rot = 0 }) => {
  const t = useT();
  const p = eback(prog(t, delay, delay + 0.4));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${p}) rotate(${rot}deg)`, opacity: clamp(p * 2) }}>
      <div style={{ position: "relative", width: w, height: h, borderRadius: 3, overflow: "hidden", boxShadow: "0 3px 10px rgba(0,0,0,.25)", border: "2px solid #fff" }}><Photo k={k} style={{ inset: 0 }} /></div>
      <div style={{ fontFamily: FONT.ui, fontSize: 8, color: "#555", textAlign: "center", marginTop: 3 }}>{label}</div>
    </div>
  );
};
export const S03: React.FC = () => {
  const t = useT();
  const big = 1 - eio(prog(t, 0.42, 0.75));
  const boxP = eo(prog(t, 0.55, 0.9));
  const drift = Math.sin(t * 2) * 3;
  return (
    <AbsoluteFill>
      <GridBg dx={-t * 6} dy={-t * 3} />
      <Folder w={86} label="memories" style={{ right: 26 + drift, top: 40 }} />
      <Folder w={110} label="moments" style={{ left: 40, bottom: 70 - drift }} />
      <Folder w={150} style={{ left: 250, bottom: -30 }} />
      <FileThumb k={5} x={66} y={78} w={160} h={105} label="teachers day.jpeg" delay={0.35} />
      <FileThumb k={6} x={340} y={32} w={78} h={104} label="ceremony.jpeg" delay={0.5} />
      <FileThumb k={7} x={500} y={160} w={150} h={96} label="farewell.jpeg" delay={0.6} />
      <FileThumb k={8} x={176} y={340} w={84} h={92} label="class.jpeg" delay={0.7} />
      <FileThumb k={9} x={540} y={420} w={150} h={100} label="" delay={0.85} rot={-4} />
      {/* teks kinetik */}
      <div style={{ position: "absolute", left: 0, right: 0, top: lerp(250, 262, 1 - big), textAlign: "center", fontFamily: FONT.ui, fontWeight: 600, color: "#222", transform: `scale(${lerp(0.52, 1, big)})`, lineHeight: 1.05 }}>
        <div style={{ fontSize: 66 }}>
          Mal<span style={{ opacity: 0.4 + 0.6 * prog(t, 0.15, 0.4) }}>a</span><span style={{ opacity: prog(t, 0.2, 0.45) * 0.55 }}>m</span>
        </div>
        <div style={{ fontSize: 60, marginTop: 20 }}>Nan<span style={{ opacity: 0.5 * prog(t, 0.25, 0.5) }}>ti</span></div>
      </div>
      {boxP > 0 && (
        <div style={{ position: "absolute", left: W / 2 - 52, top: 262, width: 104, height: 78, border: "1px solid #333", opacity: boxP * (1 - prog(t, 1.8, 2.0) * 0) }}>
          {[[-3, -3], [97, -3], [-3, 71], [97, 71]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 6, height: 6, background: "#fff", border: "1px solid #333" }} />)}
        </div>
      )}
      <div style={{ position: "absolute", left: 420 + drift * 3, top: 340, opacity: boxP }}><Ico d="M5 3l14 8-6 2-2 6z" size={16} color="#111" fill="#fff" sw={1.5} /></div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S04 · Panel Peta/Foto dengan badge (5.0–8.0s)
const side = ["Library", "Collections", "", "Pinned", "Favorites", "Recently Saved", "Map", "Videos", "Screenshots", "People & Pets", "Recently Deleted", "", "Albums", "Sharing", "Utilities", "Projects"];
export const S04: React.FC = () => {
  const t = useT();
  // jadwal kartu: [mulai, selesai, foto, badge]
  const cards: Array<[number, number, number, string]> = [[0, 0.95, 10, "657"], [0.95, 1.55, 11, "15"], [1.45, 2.05, 12, "3"], [1.95, 3.0, 13, "4 977"]];
  return (
    <AbsoluteFill>
      <GridBg bg="#F2F1EC" line="#E2E1DA" dx={-t * 10} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 24, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", background: "#E7E6E2", borderRadius: 7, padding: 2, fontFamily: FONT.ui, fontSize: 9, color: "#333" }}>
          {["Map", "Satellite", "Grid"].map((l, i) => <div key={l} style={{ padding: "3px 14px", borderRadius: 5, background: i === 0 ? "#fff" : "transparent", boxShadow: i === 0 ? "0 1px 2px rgba(0,0,0,.2)" : "none" }}>{l}</div>)}
        </div>
      </div>
      {cards.map(([a, b, k, badge], i) => {
        const inP = eo(prog(t, a, a + 0.35));
        const outP = ei(prog(t, b - 0.25, b));
        if (t < a || t > b) return null;
        const y = lerp(i % 2 ? 560 : -360, 92, inP) + outP * (i % 2 ? -520 : 560);
        const x = lerp(i === 3 ? 400 : 280, i === 3 ? 330 : 300, inP) + (i === 1 ? 20 : 0);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 330, height: i === 2 ? 200 : 340, transform: `rotate(${(i - 1.5) * 0.8}deg)` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 22, border: "4px solid #fff", overflow: "hidden", boxShadow: "0 8px 30px rgba(0,0,0,.28)" }}><Photo k={k} style={{ inset: 0 }} /></div>
            <div style={{ position: "absolute", right: -12, top: -14, minWidth: 34, height: 28, borderRadius: 14, background: "#1F6BFF", color: "#fff", fontFamily: FONT.ui, fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 10px", boxShadow: "0 3px 8px rgba(31,107,255,.45)" }}>{badge}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 22, top: 80, width: 170, height: 430, borderRadius: 14, background: "rgba(255,255,255,.62)", backdropFilter: "blur(10px)", boxShadow: "0 4px 22px rgba(0,0,0,.12)", padding: "12px 12px", fontFamily: FONT.ui, fontSize: 9.5, color: "#333" }}>
        <div style={{ display: "flex", gap: 5, marginBottom: 12 }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 8, height: 8, borderRadius: 4, background: c }} />)}</div>
        {side.map((s, i) => (s ? <div key={i} style={{ padding: "5px 2px", color: ["Pinned", "Albums", "Sharing", "Utilities", "Projects"].includes(s) ? "#888" : "#333", fontWeight: ["Pinned", "Albums"].includes(s) ? 600 : 400, fontSize: ["Pinned", "Albums"].includes(s) ? 8.5 : 9.5 }}>{s}</div> : <div key={i} style={{ height: 8 }} />))}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S05 · Zoom hitam-putih sinematik (8.0–10.0s)
export const S05: React.FC = () => {
  const t = useT();
  const shots = [{ a: 0, b: 0.55, k: 14, band: 0.06 }, { a: 0.55, b: 1.2, k: 15, band: 0.22 }, { a: 1.2, b: 2.0, k: 16, band: 0.3 }];
  const s = shots.find((x) => t >= x.a && t < x.b) ?? shots[2];
  const lp = prog(t, s.a, s.b);
  const blur = lp < 0.45 ? lerp(16, 0.5, eo(lp / 0.45)) : lerp(0.5, 12, eio((lp - 0.45) / 0.55));
  const bar = (H * (0.5 - (0.5 - s.band) * 0.0)) * s.band * 2;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: bar, bottom: bar, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: -40, filter: `grayscale(1) contrast(1.15) blur(${blur}px)`, transform: `scale(${lerp(1.5, 1.12, eo(lp))}) rotate(${lerp(-1.5, 0, lp)}deg)` }}>
          <Photo k={s.k} style={{ inset: 0 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
