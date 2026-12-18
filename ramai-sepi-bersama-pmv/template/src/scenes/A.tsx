import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../lib/fonts";
import { Photo } from "../lib/media";
import { KText, countText } from "../lib/kinetic";
import { Folder, GridBg, HANDLE, Ico, PATH, StoryBottom, StoryTop } from "../lib/ui";
import { clamp, eback2, eexp, eio, eo, eq, lerp, noise, prog, spring, useBeat, useT, W, H } from "../lib/t";

// ───────────────────────── S01 · Story pembuka (0.0–1.0s)
export const S01: React.FC = () => {
  const t = useT();
  const b = useBeat(0);
  const pbar = prog(t, 0, 1.0);
  const handleP = eq(prog(t, 0.62, 0.85));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Photo k={0} style={{ inset: 0 }} zoom={lerp(1.2, 1.04, eexp(prog(t, 0, 1.0))) + b * 0.02} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.28), rgba(0,0,0,0) 22%, rgba(0,0,0,0) 65%, rgba(0,0,0,.45))" }} />
      {/* progress bar story */}
      <div style={{ position: "absolute", left: 12, right: 12, top: 6, height: 2.5, borderRadius: 2, background: "rgba(255,255,255,.35)" }}>
        <div style={{ width: `${pbar * 100}%`, height: "100%", borderRadius: 2, background: "#fff" }} />
      </div>
      <StoryTop opacity={eq(prog(t, 0.05, 0.3))} />
      <div style={{ position: "absolute", left: 46, top: 236, textShadow: "0 2px 12px rgba(0,0,0,.5)", fontFamily: FONT.ui, fontWeight: 800, fontSize: 58, color: "#fff", letterSpacing: -2 }}>
        <KText text="Ramai sepi bersama" by="word" mode="stamp" start={0.1} stagger={0.26} dur={0.24} out="scatter" outStart={0.8} outStagger={0.015} outDur={0.2} pulse={b} beat={0.07} seed={3} />
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0, marginTop: 10, background: "rgba(0,0,0,.45)", display: "table", padding: "4px 10px", borderRadius: 9, opacity: handleP * (1 - prog(t, 0.82, 0.96)), transform: `translateX(${(1 - handleP) * -30}px)` }}>@{HANDLE()}</div>
      </div>
      <StoryBottom y={(1 - eq(prog(t, 0.1, 0.4))) * -60} opacity={eq(prog(t, 0.1, 0.4))} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S02 · Kartu foto berputar di layar hitam (1.0–2.9s)
const Squircle: React.FC<{ k: number; w: number; h: number; x: number; y: number; rot: number; blur?: number; r?: number; op?: number; zoom?: number }> = ({ k, w, h, x, y, rot, blur = 0, r = 36, op = 1, zoom = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, borderRadius: r, overflow: "hidden", filter: `blur(${blur}px)`, opacity: op, boxShadow: "0 10px 40px rgba(0,0,0,.6)" }}>
    <Photo k={k} style={{ inset: 0 }} zoom={zoom} />
  </div>
);
export const S02: React.FC = () => {
  const t = useT();
  const bt = useBeat(1.0, 11);
  const a = prog(t, 0, 0.45);
  const b = eexp(prog(t, 0.42, 0.95));
  const swap = t > 0.95 ? (t > 1.5 ? 4 : 3) : 3;
  const since = t > 1.5 ? t - 1.5 : t - 0.95; // dentak tiap ganti foto
  const hit = t >= 0.95 ? Math.exp(-since * 14) : 0;
  const sway = Math.sin(t * 2.4) * 1.1;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {t < 0.5 && (
        <>
          <Squircle k={1} w={300} h={230} x={lerp(300, 380, eexp(a))} y={lerp(150, 195, eexp(a))} rot={lerp(-12, 6, eexp(a))} r={30} blur={prog(t, 0.3, 0.5) * 8} />
          <Squircle k={2} w={300} h={230} x={lerp(640, 420, eexp(a))} y={lerp(430, 275, eexp(a))} rot={lerp(34, -16, eexp(a))} r={30} blur={lerp(0, 10, a)} />
        </>
      )}
      {t >= 0.4 && t < 0.95 && <Squircle k={3} w={lerp(380, W + 40, b)} h={lerp(300, H + 40, b)} x={W / 2} y={H / 2} rot={lerp(-20, 0, b)} r={lerp(50, 70, b)} blur={lerp(14, 0, b)} />}
      {t >= 0.95 && <Squircle k={swap} w={W - 30 + hit * 28} h={H - 30 + hit * 22} x={W / 2} y={H / 2} rot={sway + hit * (swap === 4 ? 2.5 : -2.5)} r={70} zoom={1.0 + (t - 0.95) * 0.05} />}
      <div style={{ position: "absolute", right: 22, top: 18, display: "flex", gap: 16, opacity: eq(prog(t, 0.1, 0.4)), transform: `translateY(${(1 - eq(prog(t, 0.1, 0.4))) * -20}px)` }}><Ico d={PATH.grid} size={18} /><Ico d={PATH.camera} size={18} /></div>
      <div style={{ position: "absolute", left: 18, top: 16, opacity: eq(prog(t, 0.1, 0.4)) }}><Ico d={PATH.x} size={20} /></div>
      {t < 0.5 && (
        <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14 }}>
          {["😊", "❤️", "➕"].map((e, i) => { const p = eback2(prog(t, 0.05 + i * 0.07, 0.3 + i * 0.07)); return <div key={i} style={{ width: 28, height: 28, borderRadius: 14, background: "rgba(255,255,255,.9)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, transform: `scale(${p})` }}>{e}</div>; })}
        </div>
      )}
      {t >= 0.95 && (
        <div style={{ position: "absolute", right: 28, bottom: 28, display: "flex", gap: 8, alignItems: "center", fontFamily: FONT.ui, fontSize: 11, color: "#fff", fontWeight: 600, transform: `translateX(${(1 - eq(prog(t, 1.0, 1.3))) * 60}px)`, opacity: eq(prog(t, 1.0, 1.3)) }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: "#999", border: "1.5px solid #fff" }} />{HANDLE()} · 2h
        </div>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: bt * 0.08 }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S03 · Desktop Finder: "Malam Nanti" (2.9–5.0s)
const FileThumb: React.FC<{ k: number; x: number; y: number; w: number; h: number; label: string; delay: number; rot?: number; from?: [number, number]; seed?: number }> = ({ k, x, y, w, h, label, delay, rot = 0, from = [0, -300], seed = 1 }) => {
  const t = useT();
  const p = prog(t, delay, delay + 0.55);
  const e = eback2(p);
  const fl = Math.sin(t * 2.2 + seed * 1.7) * 4;
  const r0 = (seed % 2 ? 1 : -1) * 28;
  return (
    <div style={{ position: "absolute", left: x + (1 - eexp(p)) * from[0], top: y + (1 - eexp(p)) * from[1] + fl, width: w, transform: `scale(${clamp(e, 0, 1.5)}) rotate(${rot + (1 - eo(p)) * r0 + Math.sin(t * 1.4 + seed) * 1.2}deg)`, opacity: clamp(p * 4) }}>
      <div style={{ position: "relative", width: w, height: h, borderRadius: 3, overflow: "hidden", boxShadow: "0 8px 18px rgba(0,0,0,.28)", border: "2px solid #fff" }}><Photo k={k} style={{ inset: 0 }} zoom={1.12 - 0.08 * prog(t, delay, delay + 1.5)} /></div>
      <div style={{ fontFamily: FONT.ui, fontSize: 8, color: "#555", textAlign: "center", marginTop: 3 }}>{label}</div>
    </div>
  );
};
export const S03: React.FC = () => {
  const t = useT();
  const bt = useBeat(2.9);
  const big = 1 - eio(prog(t, 0.55, 0.95));
  const boxP = eq(prog(t, 0.7, 1.0));
  const drift = Math.sin(t * 2) * 3;
  const cur = prog(t, 0.8, 1.5);
  return (
    <AbsoluteFill>
      <GridBg dx={-t * 22} dy={-t * 11} />
      <Folder w={86} label="memories" style={{ right: 26 + drift, top: 40 + Math.sin(t * 2.6) * 5 }} />
      <Folder w={110} label="moments" style={{ left: 40, bottom: 70 - drift + Math.cos(t * 2.1) * 4 }} />
      <Folder w={150} style={{ left: 250, bottom: -30 + Math.sin(t * 1.8) * 6 }} />
      <FileThumb k={5} x={66} y={78} w={160} h={105} label="teachers day.jpeg" delay={0.4} from={[-260, -200]} seed={1} />
      <FileThumb k={6} x={340} y={32} w={78} h={104} label="ceremony.jpeg" delay={0.55} from={[0, -300]} seed={2} />
      <FileThumb k={7} x={500} y={160} w={150} h={96} label="farewell.jpeg" delay={0.68} from={[300, -100]} seed={3} />
      <FileThumb k={8} x={176} y={340} w={84} h={92} label="class.jpeg" delay={0.8} from={[-200, 300]} seed={4} />
      <FileThumb k={9} x={540} y={420} w={150} h={100} label="" delay={0.95} rot={-4} from={[300, 300]} seed={5} />
      {/* teks kinetik */}
      <div style={{ position: "absolute", left: 0, right: 0, top: lerp(262, 242, big), display: "flex", justifyContent: "center", transform: `scale(${lerp(0.52, 1.0, big) * (1 + bt * 0.03)})`, transformOrigin: "50% 50%", fontFamily: FONT.ui, fontWeight: 700, color: "#222", lineHeight: 1.05 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontSize: 76 }}><KText text="Malam" mode="drop" start={0.0} stagger={0.05} dur={0.55} align="center" seed={5} /></div>
          <div style={{ fontSize: 68, marginTop: 14 }}><KText text="Nanti" mode="elastic" start={0.32} stagger={0.06} dur={0.7} align="center" seed={9} /></div>
        </div>
      </div>
      {boxP > 0 && (
        <div style={{ position: "absolute", left: W / 2 - 52 - (1 - boxP) * 40, top: 262 - (1 - boxP) * 30, width: 104 + (1 - boxP) * 80, height: 78 + (1 - boxP) * 60, border: "1px solid #333", opacity: boxP }}>
          {[[-3, -3], [97, -3], [-3, 71], [97, 71]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x + (x > 0 ? (1 - boxP) * 80 : 0), top: y + (y > 0 ? (1 - boxP) * 60 : 0), width: 6, height: 6, background: "#fff", border: "1px solid #333" }} />)}
        </div>
      )}
      <div style={{ position: "absolute", left: lerp(760, 420, eexp(cur)) + drift * 3, top: lerp(500, 340, eexp(cur)), opacity: clamp(cur * 5) }}><Ico d="M5 3l14 8-6 2-2 6z" size={16} color="#111" fill="#fff" sw={1.5} /></div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S04 · Panel Peta/Foto dengan badge (5.0–8.0s)
const side = ["Library", "Collections", "", "Pinned", "Favorites", "Recently Saved", "Map", "Videos", "Screenshots", "People & Pets", "Recently Deleted", "", "Albums", "Sharing", "Utilities", "Projects"];
export const S04: React.FC = () => {
  const t = useT();
  const bt = useBeat(5.0);
  // jadwal kartu: [mulai, selesai, foto, badge angka]
  const cards: Array<[number, number, number, number]> = [[0, 0.95, 10, 657], [0.95, 1.55, 11, 15], [1.45, 2.05, 12, 3], [1.95, 3.0, 13, 4977]];
  return (
    <AbsoluteFill>
      <GridBg bg="#F2F1EC" line="#E2E1DA" dx={-t * 40} dy={Math.sin(t * 1.6) * 14} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 24 + (1 - eq(prog(t, 0, 0.35))) * -50, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", background: "#E7E6E2", borderRadius: 7, padding: 2, fontFamily: FONT.ui, fontSize: 9, color: "#333" }}>
          {["Map", "Satellite", "Grid"].map((l, i) => <div key={l} style={{ padding: "3px 14px", borderRadius: 5, background: i === 0 ? "#fff" : "transparent", boxShadow: i === 0 ? "0 1px 2px rgba(0,0,0,.2)" : "none" }}>{l}</div>)}
        </div>
      </div>
      {cards.map(([a, b, k, num], i) => {
        if (t < a || t > b + 0.05) return null;
        const inP = prog(t, a, a + 0.5);
        const outP = ei(prog(t, b - 0.3, b));
        const dir = i % 2 ? 1 : -1;
        const y = lerp(dir > 0 ? 620 : -420, 92, eback2(inP)) + outP * (dir > 0 ? -560 : 600);
        const x = lerp(i === 3 ? 480 : 160, i === 3 ? 330 : 300, eexp(inP)) + (i === 1 ? 20 : 0) + Math.sin(t * 2 + i) * 4;
        const rot = (i - 1.5) * 0.8 + (1 - eexp(inP)) * dir * 14 + outP * dir * -8;
        const bp = prog(t, a + 0.22, a + 0.62);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 330, height: i === 2 ? 200 : 340, transform: `rotate(${rot}deg)` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 22, border: "4px solid #fff", overflow: "hidden", boxShadow: "0 14px 36px rgba(0,0,0,.34)" }}><Photo k={k} style={{ inset: 0 }} zoom={1.18 - 0.14 * prog(t, a, b)} /></div>
            <div style={{ position: "absolute", right: -12, top: -14, minWidth: 34, height: 28, borderRadius: 14, background: "#1F6BFF", color: "#fff", fontFamily: FONT.ui, fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 10px", boxShadow: "0 3px 8px rgba(31,107,255,.45)", transform: `scale(${clamp(eback2(bp), 0, 1.8)}) rotate(${(1 - bp) * -40}deg)` }}>{countText(num, prog(t, a + 0.25, a + 0.9))}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 22 - (1 - eexp(prog(t, 0, 0.5))) * 220, top: 80, width: 170, height: 430, borderRadius: 14, background: "rgba(255,255,255,.62)", backdropFilter: "blur(10px)", boxShadow: "0 4px 22px rgba(0,0,0,.12)", padding: "12px 12px", fontFamily: FONT.ui, fontSize: 9.5, color: "#333" }}>
        <div style={{ display: "flex", gap: 5, marginBottom: 12 }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 8, height: 8, borderRadius: 4, background: c }} />)}</div>
        {side.map((s, i) => { const sp = eq(prog(t, 0.15 + i * 0.03, 0.55 + i * 0.03)); return s ? <div key={i} style={{ padding: "5px 2px", color: ["Pinned", "Albums", "Sharing", "Utilities", "Projects"].includes(s) ? "#888" : "#333", fontWeight: ["Pinned", "Albums"].includes(s) ? 600 : 400, fontSize: ["Pinned", "Albums"].includes(s) ? 8.5 : 9.5, opacity: sp, transform: `translateX(${(1 - sp) * -24}px)`, background: s === "Map" && t > 0.8 ? "rgba(31,107,255,.14)" : undefined, borderRadius: 4 }}>{s}</div> : <div key={i} style={{ height: 8 }} />; })}
      </div>
      <AbsoluteFill style={{ background: "#1F6BFF", opacity: bt * 0.04 }} />
    </AbsoluteFill>
  );
};
const ei = (x: number) => Math.pow(clamp(x), 3);

// ───────────────────────── S05 · Zoom hitam-putih sinematik (8.0–10.0s)
export const S05: React.FC = () => {
  const t = useT();
  const bt = useBeat(8.0, 11);
  const shots = [{ a: 0, b: 0.55, k: 14, band: 0.06 }, { a: 0.55, b: 1.2, k: 15, band: 0.22 }, { a: 1.2, b: 2.0, k: 16, band: 0.3 }];
  const s = shots.find((x) => t >= x.a && t < x.b) ?? shots[2];
  const idx = shots.indexOf(s);
  const prevBand = idx === 0 ? 0.0 : shots[idx - 1].band;
  const lp = prog(t, s.a, s.b);
  const blur = lp < 0.45 ? lerp(18, 0.5, eexp(lp / 0.45)) : lerp(0.5, 14, eio((lp - 0.45) / 0.55));
  const band = lerp(prevBand, s.band, eexp(prog(t, s.a, s.a + 0.22)));
  const bar = H * band;
  const sx = noise(t * 26, 3) * (1.5 + bt * 5), sy = noise(t * 26, 4) * (1.5 + bt * 5);
  const sc = lerp(1.75, 1.1, eexp(lp)) * (1 + bt * 0.025);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: bar, bottom: bar, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: -40, filter: `grayscale(1) contrast(1.2) blur(${blur}px)`, transform: `translate(${sx}px, ${sy}px) scale(${sc}) rotate(${lerp(idx % 2 ? 3 : -3, 0, eexp(lp))}deg)` }}>
          <Photo k={s.k} style={{ inset: 0 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: bar, bottom: bar, boxShadow: "inset 0 0 120px rgba(0,0,0,.7)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: Math.exp(-(t - s.a) * 22) * 0.55 }} />
    </AbsoluteFill>
  );
};
