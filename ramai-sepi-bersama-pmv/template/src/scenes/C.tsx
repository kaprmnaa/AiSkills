import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../lib/fonts";
import { Photo } from "../lib/media";
import { KText } from "../lib/kinetic";
import { Ico, PATH } from "../lib/ui";
import { clamp, eback2, eexp, eio, eo, eq, lerp, noise, prog, rnd, useBeat, useT, W, H } from "../lib/t";

// ───────────────────────── S08 · Kotak pencarian AI: Lewati.. / Curam / banner (14.0–16.9s)
const Bars: React.FC<{ t: number; amp: number }> = ({ t, amp }) => (
  <div style={{ display: "flex", gap: 2, alignItems: "center", height: 16 }}>{[8, 14, 10, 16, 9, 13].map((h, i) => <div key={i} style={{ width: 2, height: Math.max(3, h * (0.35 + 0.65 * Math.abs(Math.sin(t * 13 + i * 1.7))) * amp), background: "#bbb", borderRadius: 1 }} />)}</div>
);
const Banner: React.FC<{ title: string; k: number; y: number; h: number; start: number; dir?: number }> = ({ title, k, y, h, start, dir = 1 }) => {
  const t = useT();
  const px = prog(t, start, start + 1.2);
  return (
    <div style={{ position: "absolute", left: 40 + (1 - eexp(prog(t, start - 0.05, start + 0.45))) * dir * 140, right: 40, top: y, height: h, borderRadius: 8, overflow: "hidden", background: "linear-gradient(90deg,#1F3FD0,#2F66F0)", boxShadow: "0 12px 28px rgba(0,0,0,.5)" }}>
      <Photo k={k} style={{ left: "38%", top: 0, right: 0, bottom: 0, opacity: 0.9 }} zoom={1.25 - 0.18 * px} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "62%", background: "linear-gradient(90deg,#1F3FD0 55%,rgba(31,63,208,0))" }} />
      <div style={{ position: "absolute", left: 20, top: h * 0.08, fontFamily: FONT.script, fontSize: h * 0.4, color: "#fff", lineHeight: 1.1 }}>
        <KText text={title} mode="blur" start={start + 0.12} stagger={0.045} dur={0.45} seed={k} />
      </div>
      <div style={{ position: "absolute", left: 22, top: h * 0.6, width: "40%", fontFamily: FONT.ui, fontSize: 6.5, color: "rgba(255,255,255,.8)", lineHeight: 1.45, opacity: eq(prog(t, start + 0.4, start + 0.8)), transform: `translateY(${(1 - eq(prog(t, start + 0.4, start + 0.8))) * 10}px)` }}>momen-momen yang tidak akan terulang, tapi akan terus kita bawa kemanapun kita pergi.</div>
    </div>
  );
};
export const S08: React.FC = () => {
  const t = useT();
  const bt = useBeat(14.0, 10);
  const bar = eback2(prog(t, 0.0, 0.4));
  const listening = t < 0.55;
  const barScale = lerp(1.15, 0.8, eio(prog(t, 0.9, 1.7))) * (1 + bt * 0.025);
  const barTop = t < 1.1 ? 230 - 30 * prog(t, 0.55, 1.1) : lerp(200, 20, eexp(prog(t, 1.1, 1.8)));
  const fadeOut = 1 - prog(t, 2.45, 2.95);
  const lis = "Listening..";
  const lw = "Lewati..";
  const sub = listening ? lis.slice(0, Math.ceil(lis.length * prog(t, 0.05, 0.45))) : lw.slice(0, Math.ceil(lw.length * prog(t, 0.55, 0.9)));
  const dot = Math.floor(t * 8) % 2;
  return (
    <AbsoluteFill style={{ background: "#000", opacity: fadeOut }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: barTop, display: "flex", justifyContent: "center", transform: `scale(${clamp(barScale * bar, 0, 2)})`, opacity: clamp(bar * 3) }}>
        <div style={{ width: 540, height: 46, borderRadius: 23, background: "#1B1B1D", display: "flex", alignItems: "center", padding: "0 16px", gap: 12, boxShadow: `0 0 0 1px #2A2A2C, 0 0 ${24 * bt + (listening ? 10 : 0)}px rgba(90,140,255,${0.35 + bt * 0.4})` }}>
          <Ico d={PATH.plus} size={20} color="#ddd" />
          <div style={{ fontFamily: FONT.ui, fontSize: 19, color: listening ? "#777" : "#F2F2F2", flex: 1 }}>{sub}{dot ? "|" : ""}</div>
          <Bars t={t} amp={listening ? 1.1 : 0.7} /><div style={{ transform: `scale(${1 + bt * 0.18})` }}><Ico d={PATH.mic} size={18} color="#eee" /></div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 114, top: barTop + 70 * barScale, fontFamily: FONT.ui, fontWeight: 800, color: "#fff", transformOrigin: "left top", transform: `scale(${lerp(1.9, 1, eexp(prog(t, 1.1, 1.8)))})`, fontSize: 32 }}>
        {t > 0.55 && <KText text="Curam" mode="stamp" start={0.55} stagger={0.07} dur={0.28} pulse={bt} beat={0.1} seed={2} />}
      </div>
      <Banner title="Terjalnya" k={28} y={lerp(700, 205, eexp(prog(t, 1.15, 1.75)))} h={96} start={1.2} dir={1} />
      <Banner title="Dunia-" k={29} y={lerp(760, 320, eexp(prog(t, 1.5, 2.15)))} h={96} start={1.55} dir={-1} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S09 · Grid Pinterest miring (17.0–18.5s)
export const S09: React.FC = () => {
  const t = useT();
  const bt = useBeat(17.0, 10);
  const sc = lerp(0.96, 1.2, eexp(prog(t, 0, 1.5))) * (1 + bt * 0.02);
  const cols = [[30, 31, 32, 39], [33, 34, 35, 40], [36, 37, 38, 41]]; // kolom diperpanjang agar tak ada celah saat scroll cepat
  const hs = [[210, 270, 230, 250], [290, 220, 260, 240], [240, 280, 210, 260]];
  const caps = ["recommendation for you", "about togetherness...", "family..", "moments", "friends", "seragam", "kita", "dulu", "nanti", "bersama", "tiga tahun", "cerita"];
  return (
    <AbsoluteFill style={{ background: "#0E0E0E" }}>
      <div style={{ position: "absolute", left: 18, top: 10, fontFamily: FONT.ui, fontSize: 11, fontWeight: 700, color: "#E60023", opacity: eq(prog(t, 0, 0.3)) }}>Pinterest</div>
      <div style={{ position: "absolute", left: 40, top: -120, width: 760, height: 900, transform: `rotate(${-14 + Math.sin(t * 2) * 1.6 + (1 - eexp(prog(t, 0, 0.5))) * 10}deg) scale(${sc})`, transformOrigin: "50% 50%" }}>
        {cols.map((col, ci) => (
          <div key={ci} style={{ position: "absolute", left: ci * 245, top: -t * (70 + ci * 26) + (ci % 2) * 60, width: 230 }}>
            {col.map((k, ri) => {
              const y = hs[ci].slice(0, ri).reduce((a, b) => a + b + 36, 0);
              const pp = eback2(prog(t, 0.04 * (ci * 3 + ri), 0.04 * (ci * 3 + ri) + 0.5));
              return (
                <div key={ri} style={{ position: "absolute", top: y, width: 230, height: hs[ci][ri], transform: `scale(${clamp(pp, 0, 1.15)})`, opacity: clamp(pp * 3) }}>
                  <Photo k={k} style={{ inset: 0, borderRadius: 20 }} zoom={1.2 - 0.14 * prog(t, 0, 1.5)} />
                  <div style={{ position: "absolute", left: 4, top: hs[ci][ri] + 6, fontFamily: FONT.ui, fontSize: 9, color: "#ccc" }}>{caps[ci * 4 + ri]}</div>
                  <div style={{ position: "absolute", right: 6, top: hs[ci][ri] + 4 }}><Ico d={PATH.dots} size={14} color="#ccc" sw={3} /></div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: 14 - (1 - eback2(prog(t, 0.2, 0.6))) * 70, transform: "translateX(-50%)", display: "flex", gap: 22, padding: "9px 22px", borderRadius: 24, background: "rgba(30,30,30,.9)" }}>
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
const Dot: React.FC<{ x: number; y: number; s: number; c?: string; t: number; delay: number }> = ({ x, y, s, c = "#1A73E8", t, delay }) => {
  const p = eback2(prog(t, delay, delay + 0.5));
  const ring = ((t - delay) * 0.9) % 1;
  return (
    <>
      {t > delay && <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", border: `2px solid ${c}`, opacity: (1 - ring) * 0.6, transform: `scale(${1 + ring * 2.2})` }} />}
      <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", background: c, border: `${Math.max(2, s * 0.06)}px solid #fff`, boxShadow: "0 2px 8px rgba(0,0,0,.3)", transform: `scale(${clamp(p, 0, 1.5)})` }} />
    </>
  );
};
const LABEL_STYLE: React.CSSProperties = { fontFamily: FONT.ui, fontWeight: 800, color: "#44505F", letterSpacing: 0, textShadow: "0 0 3px #fff, 0 0 3px #fff, 0 0 8px #fff, 0 0 12px #fff" };
export const S10: React.FC = () => {
  const t = useT();
  const bt = useBeat(18.5, 9);
  const dark = t < 0.5;
  const punch = (a: number) => (t >= a ? Math.exp(-(t - a) * 7) * 0.09 : 0);
  const zoom = (t < 0.5 ? 1.4 : lerp(1.5, 1.0, eexp(prog(t, 0.5, 1.5)))) + punch(0.5) + punch(1.35) + punch(2.35) + bt * 0.012;
  const cx = lerp(-60, -300, eio(prog(t, 0, 3.5))); const cy = lerp(-40, -150, eio(prog(t, 0, 3.5)));
  const roll = Math.sin(t * 1.3) * 1.4 + (t < 0.5 ? -4 : 0);
  const uiP = eq(prog(t, 0.45, 0.85));
  return (
    <AbsoluteFill style={{ background: "#EEE" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${cx * 0.4}px, ${cy * 0.4}px) rotate(${roll}deg) scale(${zoom})`, transformOrigin: "50% 50%" }}>
        <MapArt dark={dark} />
        <Dot x={520} y={900} s={80} t={t} delay={0.6} /><Dot x={640} y={950} s={70} t={t} delay={0.75} /><Dot x={420} y={1010} s={30} t={t} delay={0.9} />
        <Dot x={1190} y={640} s={14} c="#1A73E8" t={t} delay={1.2} /><Dot x={1340} y={700} s={14} c="#F28B26" t={t} delay={1.35} /><Dot x={1470} y={560} s={14} c="#1A73E8" t={t} delay={1.5} />
      </div>
      {t < 0.5 && (
        <>
          <div style={{ position: "absolute", left: 30, top: 150 + (1 - eexp(prog(t, 0, 0.3))) * 160, fontFamily: FONT.ui, fontWeight: 800, fontSize: 56, color: "#7FE3C4", transform: `rotate(-80deg)`, transformOrigin: "left top", opacity: clamp(t * 12) }}>Apo..</div>
          <div style={{ position: "absolute", left: 120, top: 280, fontFamily: FONT.ui, fontWeight: 800, fontSize: 64, color: "#E6EDF8" }}><KText text="Ramai" mode="slide" start={0.04} stagger={0.045} dur={0.3} seed={7} /></div>
        </>
      )}
      {t >= 0.5 && t < 1.5 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", transform: `rotate(0deg)`, ...LABEL_STYLE, fontSize: 62 }}>
          <KText text="Ramai sepi" mode="blur" start={0.52} stagger={0.03} dur={0.4} out="rise" outStart={1.3} outStagger={0.015} outDur={0.2} align="center" seed={3} />
        </div>
      )}
      {t >= 1.25 && t < 1.6 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 108, display: "flex", justifyContent: "center", fontSize: 30, opacity: eq(prog(t, 1.25, 1.35)) * (1 - prog(t, 1.5, 1.6)), ...LABEL_STYLE }}>Ramai sepi</div>
      )}
      {t >= 1.35 && t < 2.5 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 195, display: "flex", justifyContent: "center", transform: "rotate(-4deg)", ...LABEL_STYLE, fontSize: 60 }}>
          <KText text="Ini milik" by="word" mode="stamp" start={1.4} stagger={0.22} dur={0.26} out="zoom" outStart={2.25} outStagger={0.03} outDur={0.2} align="center" pulse={bt} beat={0.05} seed={5} />
        </div>
      )}
      {t >= 2.35 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 180, display: "flex", justifyContent: "center", transform: `rotate(${-10 + Math.sin(t * 2.4) * 1.2}deg)`, ...LABEL_STYLE, fontSize: 78, color: "#1A5FE0" }}>
          <KText text="Bersama" mode="elastic" start={2.38} stagger={0.06} dur={0.75} align="center" float={0.012} pulse={bt} beat={0.1} seed={9} />
        </div>
      )}
      {/* UI */}
      <div style={{ position: "absolute", left: 14, right: 14, top: 12 - (1 - uiP) * 70, height: 40, borderRadius: 20, background: "#fff", boxShadow: "0 2px 10px rgba(0,0,0,.25)", display: "flex", alignItems: "center", padding: "0 16px", fontFamily: FONT.ui, fontSize: 14, color: "#555" }}>
        <span style={{ flex: 1 }}>Search here</span><Ico d={PATH.x} size={16} color="#333" />
      </div>
      <div style={{ position: "absolute", left: 14, top: 62, display: "flex", gap: 7, fontFamily: FONT.ui, fontSize: 10.5, color: "#333" }}>
        {["Home", "Restaurants", "Coffee", "Hotels"].map((c, i) => { const p = eback2(prog(t, 0.55 + i * 0.07, 0.95 + i * 0.07)); return <div key={c} style={{ background: "#fff", borderRadius: 14, padding: "5px 12px", boxShadow: "0 1px 5px rgba(0,0,0,.2)", transform: `scale(${clamp(p, 0, 1.2)})`, transformOrigin: "left center" }}>{c}</div>; })}
      </div>
      <div style={{ position: "absolute", right: 14, bottom: 110, width: 38, height: 38, borderRadius: 19, background: "#fff", boxShadow: "0 1px 6px rgba(0,0,0,.3)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${clamp(eback2(prog(t, 0.7, 1.1)), 0, 1.3)})` }}><Ico d={PATH.nav} size={16} color="#666" /></div>
      <div style={{ position: "absolute", right: 14, bottom: 62, width: 42, height: 42, borderRadius: 12, background: "#0C7A74", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${clamp(eback2(prog(t, 0.8, 1.2)), 0, 1.3) * (1 + bt * 0.06)})` }}><Ico d={PATH.nav} size={20} color="#fff" /></div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: -(1 - uiP) * 70, height: 62, background: "#fff", display: "flex", justifyContent: "space-around", alignItems: "center", fontFamily: FONT.ui, fontSize: 9.5, color: "#555" }}>
        {[["Explore", PATH.pin], ["You", PATH.bookmark], ["Contribute", PATH.plus]].map(([l, d], i) => (
          <div key={l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <div style={{ background: i === 0 ? "#CDEBE6" : "transparent", borderRadius: 12, padding: "3px 16px" }}><Ico d={d} size={16} color={i === 0 ? "#0C5E58" : "#555"} /></div>{l}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
