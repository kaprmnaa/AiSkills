import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../lib/fonts";
import { Clip, Photo } from "../lib/media";
import { KText, WriteOn } from "../lib/kinetic";
import { HANDLE, Ico, PATH, StoryBottom, StoryTop } from "../lib/ui";
import { PMV } from "../pmvConfig";
import { clamp, eback, eback2, eexp, eio, eo, eq, lerp, noise, prog, stepT, useBeat, useT, W, H } from "../lib/t";

const Watermark: React.FC<{ caption?: string; p?: number }> = ({ caption, p = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: -(1 - p) * 52, height: 48, background: "#fff", display: "flex", alignItems: "center", padding: "0 14px", gap: 12 }}>
    <div style={{ fontFamily: FONT.ui, fontWeight: 900, fontSize: 22, color: "#111", letterSpacing: -1, textTransform: "uppercase" }}>{HANDLE()}</div>
    <div style={{ fontFamily: FONT.ui, fontSize: 5.5, color: "#444", lineHeight: 1.35, flex: 1 }}>{caption ?? "“Ramai Sepi Bersama” adalah lagu dari Hindia, dirilis sebagai bagian dari album Lagipula Hidup Akan Berakhir. Video ini adalah dokumentasi kelas kami."}</div>
  </div>
);

// ───────────────────────── S11 · Dua klip bermusik, watermark (22.0–23.0s)
export const S11: React.FC = () => {
  const t = useT();
  const bt = useBeat(22.0, 11);
  const second = t >= 0.5;
  const lt = second ? t - 0.5 : t;
  const sc = lerp(1.22, 1.0, eexp(prog(lt, 0, 0.45))) + bt * 0.025;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 48, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${sc}) rotate(${second ? 1.2 : -1.2}deg) translate(${noise(stepT(t, 24) * 20, 1) * 2}px, ${noise(stepT(t, 24) * 20, 2) * 2}px)` }}>
          <Clip k={second ? 1 : 0} fallbackPhoto={second ? 40 : 39} style={{ left: 0, right: 0, top: 0, bottom: 0 }} />
        </div>
      </div>
      {second && (
        <div style={{ position: "absolute", left: 22, top: 16, fontFamily: FONT.ui, fontSize: 9, fontWeight: 600, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>
          <KText text="Original music: Hindia." mode="rise" start={0.55} stagger={0.022} dur={0.3} />
        </div>
      )}
      <Watermark p={eback2(prog(t, 0.05, 0.45))} />
      <AbsoluteFill style={{ background: "#fff", opacity: second ? Math.exp(-(t - 0.5) * 22) * 0.7 : 0 }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S12 · Foto tooltip (23.0–24.0s)
export const S12: React.FC = () => {
  const t = useT();
  const bt = useBeat(23.0, 10);
  const p = eback2(prog(t, 0.05, 0.45));
  const msg = "Ramai sepi ini milik bersama...";
  const typed = msg.slice(0, Math.ceil(msg.length * eo(prog(t, 0.2, 0.85))));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Photo k={41} style={{ inset: 0 }} zoom={lerp(1.0, 1.16, eexp(prog(t, 0, 1))) + bt * 0.02} />
      <div style={{ position: "absolute", left: W / 2 - 118, top: 230, width: 236, height: 30, borderRadius: 15, background: "#fff", boxShadow: "0 4px 14px rgba(0,0,0,.45)", display: "flex", alignItems: "center", padding: "0 12px", fontFamily: FONT.ui, fontSize: 10.5, color: "#222", justifyContent: "space-between", opacity: clamp(p * 3), transform: `scale(${clamp(p, 0, 1.25)}) translateY(${Math.sin(t * 5) * 1.5}px)` }}>
        <span>{typed}<span style={{ opacity: Math.floor(t * 6) % 2 }}>|</span></span><Ico d={PATH.x} size={11} color="#444" />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S13 · Kartu tempat Maps + tab Photos (24.0–26.5s)
const Tile: React.FC<{ style: React.CSSProperties; k: number; t: number; a: number; from: [number, number]; pos?: string }> = ({ style, k, t, a, from, pos }) => {
  const e = eexp(prog(t, a, a + 0.5));
  return (
    <div style={{ position: "absolute", overflow: "hidden", borderRadius: 14, ...style, transform: `translate(${(1 - e) * from[0]}px, ${(1 - e) * from[1]}px) scale(${lerp(0.92, 1, e)})`, opacity: clamp(e * 3) }}>
      <Photo k={k} style={{ inset: 0 }} pos={pos} zoom={lerp(1.3, 1.0, eexp(prog(t, a, a + 1.0)))} />
    </div>
  );
};
export const S13: React.FC = () => {
  const t = useT();
  const bt = useBeat(24.0);
  const sheet = eback(prog(t, 0.0, 0.6));
  const photosTab = t >= 0.5;
  const title = `${PMV.className}.`;
  const stars = prog(t, 0.2, 0.8);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {!photosTab ? (
        <>
          <Photo k={42} style={{ inset: 0 }} zoom={lerp(1.25, 1.08, eexp(prog(t, 0, 0.5)))} />
          <div style={{ position: "absolute", left: 0, right: 0, top: lerp(560, 74, sheet), bottom: -80, background: "#fff", borderRadius: "22px 22px 0 0", padding: "14px 22px", boxShadow: "0 -6px 20px rgba(0,0,0,.3)" }}>
            <div style={{ width: 36, height: 4, borderRadius: 2, background: "#ccc", margin: "0 auto 12px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 28, color: "#222", lineHeight: 1.1 }}><KText text={title} mode="rise" start={0.28} stagger={0.04} dur={0.4} pulse={bt} beat={0.04} /></div>
              <div style={{ display: "flex", gap: 14 }}>{[PATH.bookmark, PATH.share, PATH.x].map((d, i) => <div key={i} style={{ transform: `scale(${clamp(eback2(prog(t, 0.35 + i * 0.06, 0.65 + i * 0.06)), 0, 1.4)})` }}><Ico d={d} size={17} color="#444" /></div>)}</div>
            </div>
            <div style={{ fontFamily: FONT.ui, fontSize: 11, color: "#555", marginTop: 6 }}>{(4.5 * eexp(stars)).toFixed(1).replace(".", ",")} <span style={{ color: "#F4A300", display: "inline-block", overflow: "hidden", verticalAlign: "bottom", width: `${5 * 9.6 * stars}px`, whiteSpace: "nowrap" }}>★★★★★</span> ({Math.round(56 * eexp(stars))}) · 🚗 1 min</div>
            <div style={{ fontFamily: FONT.ui, fontSize: 11, color: "#555", marginTop: 3 }}>Senior high school</div>
            <div style={{ fontFamily: FONT.ui, fontSize: 11, marginTop: 3 }}><span style={{ color: "#D93025" }}>Closed</span> <span style={{ color: "#555" }}>· Opens 09.00</span></div>
            <div style={{ display: "flex", gap: 7, marginTop: 12, fontFamily: FONT.ui, fontSize: 11, fontWeight: 600 }}>
              {[["◆ Directions", true], ["▲ Start", false], ["✦ Ask", false]].map(([l, f], i) => <div key={String(l)} style={{ background: f ? "#0C7A74" : "transparent", color: f ? "#fff" : "#0C7A74", border: f ? "none" : "1px solid #CCC", borderRadius: 18, padding: "8px 14px", transform: `scale(${clamp(eback2(prog(t, 0.4 + i * 0.07, 0.75 + i * 0.07)), 0, 1.3)})`, transformOrigin: "left center" }}>{l}</div>)}
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
              <div style={{ position: "relative", width: 360, height: 130, borderRadius: 10, overflow: "hidden", transform: `translateX(${(1 - eexp(prog(t, 0.45, 0.9))) * 200}px)` }}><Photo k={43} style={{ inset: 0 }} /></div>
              <div style={{ position: "relative", width: 160, height: 130, borderRadius: 10, overflow: "hidden", transform: `translateX(${(1 - eexp(prog(t, 0.55, 1.0))) * 260}px)` }}><Photo k={44} style={{ inset: 0 }} /></div>
            </div>
          </div>
        </>
      ) : (
        <>
          <Tile t={t} a={0.5} from={[-240, 0]} k={45} pos="40% 40%" style={{ left: 0, top: 0, width: 330 + 20 * eo(prog(t, 0.5, 1.0)), bottom: 62, borderRadius: "0 18px 18px 0" }} />
          <Tile t={t} a={0.62} from={[300, -80]} k={46} style={{ left: 340, right: 0, top: 0, height: 190 }} />
          <Tile t={t} a={0.74} from={[300, 120]} k={47} style={{ left: 340, right: 0, top: 200, bottom: 62 }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: -(1 - eexp(prog(t, 0.5, 0.9))) * 70, height: 62, background: "#fff", borderTop: "1px solid #eee", display: "flex", alignItems: "center", gap: 40, padding: "0 30px", fontFamily: FONT.ui, fontSize: 14, color: "#555" }}>
            {["Overview", "Reviews", "Photos", "Updates", "Ab"].map((l, i) => <div key={l} style={{ color: i === 0 ? "#0C7A74" : "#555", fontWeight: i === 0 ? 700 : 400, borderBottom: i === 0 ? "3px solid #0C7A74" : "none", paddingBottom: 6 }}>{l}</div>)}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── S14 · Story klip + lirik "kita sama” takkan kemana" (26.5–31.0s)
export const S14: React.FC = () => {
  const t = useT();
  const bt = useBeat(26.5, 9);
  const shots: Array<[number, number, number, number]> = [[0, 1.0, 2, 48], [1.0, 1.9, 3, 49], [1.9, 3.3, 4, 50], [3.3, 4.6, 5, 51]];
  const si = Math.max(0, shots.findIndex((x) => t >= x[0] && t < x[1]));
  const s = shots.find((x) => t >= x[0] && t < x[1]) ?? shots[3];
  const sp = prog(t, s[0], s[1]);
  const since = t - s[0];
  const cut = Math.exp(-since * 18);
  const sc = lerp(1.16, 1.0, eexp(prog(since, 0, 0.5))) + sp * 0.04 + bt * 0.012;
  const lyricOut = prog(t, 4.2, 4.5);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", left: 14, right: 14, top: 8, bottom: 8, borderRadius: 30, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${sc}) rotate(${(si % 2 ? 1 : -1) * cut * 2.5}deg)` }}>
          <Clip k={s[2]} fallbackPhoto={s[3]} style={{ inset: 0 }} />
        </div>
        <AbsoluteFill style={{ background: "#fff", opacity: cut * 0.5 }} />
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 8, bottom: 8, borderRadius: 30, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.3),rgba(0,0,0,0) 25%,rgba(0,0,0,0) 62%,rgba(0,0,0,.5))" }} />
        {/* segmen progress story */}
        <div style={{ position: "absolute", left: 14, right: 14, top: 8, display: "flex", gap: 4 }}>
          {shots.map((sh, i) => <div key={i} style={{ flex: 1, height: 2.5, borderRadius: 2, background: "rgba(255,255,255,.35)" }}><div style={{ width: `${prog(t, sh[0], sh[1]) * 100}%`, height: "100%", borderRadius: 2, background: "#fff" }} /></div>)}
        </div>
        <StoryTop />
        {t >= 1.4 && (
          <div style={{ position: "absolute", left: 26, top: 214, fontFamily: FONT.ui, fontWeight: 800, fontSize: 56, lineHeight: 1.0, color: "#fff", letterSpacing: -2.2, textShadow: "0 3px 16px rgba(0,0,0,.5)" }}>
            <KText text={"kita sama”\ntakkan kemana"} by="word" mode="stamp" start={1.45} stagger={0.2} dur={0.3} out="rise" outStart={4.2} outStagger={0.05} outDur={0.3} pulse={bt} beat={0.06} wobble={0.8} seed={11} />
            <div style={{ marginTop: 10, fontSize: 8, letterSpacing: 0.5, fontWeight: 600, background: "rgba(255,255,255,.22)", borderRadius: 6, display: "inline-block", padding: "2px 8px", opacity: eq(prog(t, 2.2, 2.5)) * (1 - lyricOut), transform: `translateX(${(1 - eq(prog(t, 2.2, 2.5))) * -20}px)` }}>{HANDLE().toUpperCase()}</div>
          </div>
        )}
        <StoryBottom />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S17 · Klip menari hitam-putih + timecode (35.0–36.5s)
export const S17: React.FC = () => {
  const t = useT();
  const bt = useBeat(35.0, 12);
  const st = stepT(t, 30);
  const sec = 12 + (Math.floor(t * 60) % 60);
  const sc = 1.06 + t * 0.07 + bt * 0.07;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${sc}) rotate(${noise(st * 6, 9) * 1.6}deg) translate(${noise(st * 18, 1) * 3 * (1 + bt * 2)}px, ${noise(st * 18, 2) * 3 * (1 + bt * 2)}px)` }}>
        <Clip k={6} fallbackPhoto={61} gray style={{ inset: 0 }} />
      </div>
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 90px rgba(0,0,0,.65)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: bt * 0.14 }} />
      <div style={{ position: "absolute", left: 22, top: 14, fontFamily: FONT.ui, fontSize: 9, color: "#ddd", letterSpacing: 1, display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 6, height: 6, borderRadius: 3, background: "#ff3b30", opacity: Math.floor(t * 3) % 2 }} />00:35:{String(sec).padStart(2, "0")}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S18 · Credits + logo tanda tangan (36.5–39.93s)
export const S18: React.FC = () => {
  const t = useT();
  const bt = useBeat(36.5, 8);
  const fade = 1 - prog(t, 2.55, 3.35);
  const logoP = eio(prog(t, 0.1, 1.0));
  const rows: Array<[string, string]> = [
    ["produced by:", HANDLE()],
    ["music by:", "Ramai Sepi Bersama - Hindia"],
    ["artist:", "Baskara Putra (vocals, synthesizer), Adnan Satyanugraha (guitar), Dicky Renanda Putra (guitar), Fadli Fikriawan Wibowo (bass), and Adrianus Aristo Haryo (drums)"],
    ["footages used:", `Dokumentasi kelas ${PMV.className}, bersama selama tiga tahun`],
    ["", "Ramai Sepi Bersama - Hindia (Live Record)"],
    ["overlay:", "Google Maps-style UI, Pinterest-style grid, Instagram-style story"],
    ["©", `${PMV.year} by ${HANDLE()}. All Rights Reserved`],
  ];
  const bars = eexp(prog(t, 0, 0.5)) * 34;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Photo k={62} style={{ inset: 0, filter: "grayscale(1) brightness(.35) contrast(1.1)" }} zoom={lerp(1.25, 1.0, eexp(prog(t, 0, 3.4))) + bt * 0.01} />
      <div style={{ position: "absolute", left: 26, bottom: 50, fontFamily: FONT.script, fontSize: 82, color: "#fff", transform: `rotate(-7deg) translateY(${(1 - logoP) * 22}px) scale(${1 + bt * 0.02})`, opacity: clamp(logoP * 3) * fade, textShadow: "0 2px 12px rgba(0,0,0,.6)", WebkitMaskImage: `linear-gradient(90deg,#000 ${logoP * 112}%,transparent ${logoP * 112 + 6}%)` }}>Hindia</div>
      <div style={{ position: "absolute", left: 330, right: 36, top: 238, opacity: fade, fontFamily: FONT.ui, fontSize: 6.8, color: "#ddd", lineHeight: 1.5 }}>
        {rows.map(([a, b], i) => {
          const p = eexp(prog(t, 0.35 + i * 0.12, 0.85 + i * 0.12));
          return (
            <div key={i} style={{ display: "flex", marginBottom: 5, opacity: clamp(p * 2), transform: `translateX(${(1 - p) * 60}px)`, filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined }}>
              <div style={{ width: 70, textAlign: "right", paddingRight: 12, color: "#999" }}>{a}</div><div style={{ flex: 1 }}>{b}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bars, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bars, background: "#000" }} />
      <AbsoluteFill style={{ background: "#000", opacity: prog(t, 3.0, 3.4) }} />
    </AbsoluteFill>
  );
};
