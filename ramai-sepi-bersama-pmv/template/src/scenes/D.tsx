import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../lib/fonts";
import { Clip, Photo } from "../lib/media";
import { HANDLE, Ico, PATH, StoryBottom, StoryTop } from "../lib/ui";
import { PMV } from "../pmvConfig";
import { clamp, eio, eo, lerp, prog, useT, W, H } from "../lib/t";

const Watermark: React.FC<{ caption?: string }> = ({ caption }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 48, background: "#fff", display: "flex", alignItems: "center", padding: "0 14px", gap: 12 }}>
    <div style={{ fontFamily: FONT.ui, fontWeight: 900, fontSize: 22, color: "#111", letterSpacing: -1, textTransform: "uppercase" }}>{HANDLE()}</div>
    <div style={{ fontFamily: FONT.ui, fontSize: 5.5, color: "#444", lineHeight: 1.35, flex: 1 }}>{caption ?? "“Ramai Sepi Bersama” adalah lagu dari Hindia, dirilis sebagai bagian dari album Lagipula Hidup Akan Berakhir. Video ini adalah dokumentasi kelas kami."}</div>
  </div>
);

// ───────────────────────── S11 · Dua klip bermusik, watermark (22.0–23.0s)
export const S11: React.FC = () => {
  const t = useT();
  const second = t >= 0.5;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Clip k={second ? 1 : 0} fallbackPhoto={second ? 40 : 39} style={{ left: 0, right: 0, top: 0, bottom: 48 }} />
      {second && <div style={{ position: "absolute", left: 22, top: 16, fontFamily: FONT.ui, fontSize: 8, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>Original music: Hindia.</div>}
      <Watermark />
    </AbsoluteFill>
  );
};

// ───────────────────────── S12 · Foto tooltip (23.0–24.0s)
export const S12: React.FC = () => {
  const t = useT();
  const p = eo(prog(t, 0.05, 0.4));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Photo k={41} style={{ inset: 0 }} zoom={lerp(1.02, 1.08, prog(t, 0, 1))} />
      <div style={{ position: "absolute", left: W / 2 - 118, top: 230, width: 236, height: 30, borderRadius: 15, background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,.4)", display: "flex", alignItems: "center", padding: "0 12px", fontFamily: FONT.ui, fontSize: 10.5, color: "#222", justifyContent: "space-between", opacity: p, transform: `scale(${lerp(0.7, 1, p)})` }}>
        <span>Ramai sepi ini milik bersama...</span><Ico d={PATH.x} size={11} color="#444" />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S13 · Kartu tempat Maps + tab Photos (24.0–26.5s)
export const S13: React.FC = () => {
  const t = useT();
  const sheet = eo(prog(t, 0.05, 0.55));
  const photosTab = t >= 0.5;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {!photosTab ? (
        <>
          <Photo k={42} style={{ inset: 0 }} zoom={1.1} />
          <div style={{ position: "absolute", left: 0, right: 0, top: lerp(520, 74, sheet), bottom: 0, background: "#fff", borderRadius: "22px 22px 0 0", padding: "14px 22px", boxShadow: "0 -6px 20px rgba(0,0,0,.3)" }}>
            <div style={{ width: 36, height: 4, borderRadius: 2, background: "#ccc", margin: "0 auto 12px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 22, color: "#222" }}>{PMV.className}.</div>
              <div style={{ display: "flex", gap: 14 }}><Ico d={PATH.bookmark} size={17} color="#444" /><Ico d={PATH.share} size={17} color="#444" /><Ico d={PATH.x} size={17} color="#444" /></div>
            </div>
            <div style={{ fontFamily: FONT.ui, fontSize: 11, color: "#555", marginTop: 6 }}>4,5 <span style={{ color: "#F4A300" }}>★★★★★</span> (56) · 🚗 1 min</div>
            <div style={{ fontFamily: FONT.ui, fontSize: 11, color: "#555", marginTop: 3 }}>Senior high school</div>
            <div style={{ fontFamily: FONT.ui, fontSize: 11, marginTop: 3 }}><span style={{ color: "#D93025" }}>Closed</span> <span style={{ color: "#555" }}>· Opens 09.00</span></div>
            <div style={{ display: "flex", gap: 7, marginTop: 12, fontFamily: FONT.ui, fontSize: 11, fontWeight: 600 }}>
              <div style={{ background: "#0C7A74", color: "#fff", borderRadius: 18, padding: "8px 14px" }}>◆ Directions</div>
              <div style={{ border: "1px solid #CCC", color: "#0C7A74", borderRadius: 18, padding: "8px 14px" }}>▲ Start</div>
              <div style={{ border: "1px solid #CCC", color: "#0C7A74", borderRadius: 18, padding: "8px 14px" }}>✦ Ask</div>
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
              <div style={{ position: "relative", width: 360, height: 130, borderRadius: 10, overflow: "hidden" }}><Photo k={43} style={{ inset: 0 }} /></div>
              <div style={{ position: "relative", width: 160, height: 130, borderRadius: 10, overflow: "hidden" }}><Photo k={44} style={{ inset: 0 }} /></div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, width: 330 + 20 * eo(prog(t, 0.5, 1.0)), bottom: 62, overflow: "hidden", borderRadius: "0 18px 18px 0" }}><Photo k={45} style={{ inset: 0 }} pos="40% 40%" zoom={lerp(1.15, 1.0, eo(prog(t, 0.5, 1.2)))} /></div>
          <div style={{ position: "absolute", left: 340, right: 0, top: 0, height: 190, overflow: "hidden", borderRadius: 14 }}><Photo k={46} style={{ inset: 0 }} /></div>
          <div style={{ position: "absolute", left: 340, right: 0, top: 200, bottom: 62, overflow: "hidden", borderRadius: 14 }}><Photo k={47} style={{ inset: 0 }} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 62, background: "#fff", borderTop: "1px solid #eee", display: "flex", alignItems: "center", gap: 40, padding: "0 30px", fontFamily: FONT.ui, fontSize: 14, color: "#555" }}>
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
  const shots: Array<[number, number, number, number]> = [[0, 1.0, 2, 48], [1.0, 1.9, 3, 49], [1.9, 3.3, 4, 50], [3.3, 4.6, 5, 51]];
  const s = shots.find((x) => t >= x[0] && t < x[1]) ?? shots[3];
  const l1 = "kita sama” ";
  const l2 = "takkan kemana";
  const p1 = prog(t, 1.45, 2.0), p2 = prog(t, 1.9, 2.5);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Clip k={s[2]} fallbackPhoto={s[3]} style={{ left: 14, right: 14, top: 8, bottom: 8, borderRadius: 30 }} />
      <div style={{ position: "absolute", left: 14, right: 14, top: 8, bottom: 8, borderRadius: 30, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.3),rgba(0,0,0,0) 25%,rgba(0,0,0,0) 62%,rgba(0,0,0,.5))" }} />
        <StoryTop />
        {t >= 1.4 && (
          <div style={{ position: "absolute", left: 28, top: 238, fontFamily: FONT.ui, fontWeight: 800, fontSize: 42, lineHeight: 1.0, color: "#fff", letterSpacing: -1.5, textShadow: "0 2px 12px rgba(0,0,0,.4)" }}>
            <div>{l1.slice(0, Math.ceil(l1.length * p1))}</div>
            <div>{l2.slice(0, Math.ceil(l2.length * p2))}</div>
            <div style={{ marginTop: 6, fontSize: 7, letterSpacing: 0.4, fontWeight: 600, background: "rgba(255,255,255,.22)", borderRadius: 6, display: "inline-block", padding: "2px 7px" }}>{HANDLE().toUpperCase()}</div>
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
  const sec = 12 + Math.floor(t * 30) % 60;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Clip k={6} fallbackPhoto={61} gray style={{ inset: 0 }} />
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 90px rgba(0,0,0,.65)" }} />
      <div style={{ position: "absolute", left: 22, top: 14, fontFamily: FONT.ui, fontSize: 8, color: "#ddd", letterSpacing: 1 }}>00:35:{String(sec).padStart(2, "0")}</div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S18 · Credits + logo tanda tangan (36.5–39.93s)
export const S18: React.FC = () => {
  const t = useT();
  const fade = 1 - prog(t, 2.2, 3.35);
  const logoP = eo(prog(t, 0.15, 0.9));
  const rows: Array<[string, string]> = [
    ["produced by:", HANDLE()],
    ["music by:", "Ramai Sepi Bersama - Hindia"],
    ["artist:", "Baskara Putra (vocals, synthesizer), Adnan Satyanugraha (guitar), Dicky Renanda Putra (guitar), Fadli Fikriawan Wibowo (bass), and Adrianus Aristo Haryo (drums)"],
    ["footages used:", `Dokumentasi kelas ${PMV.className}, bersama selama tiga tahun`],
    ["", "Ramai Sepi Bersama - Hindia (Live Record)"],
    ["overlay:", "Google Maps-style UI, Pinterest-style grid, Instagram-style story"],
    ["©", `${PMV.year} by ${HANDLE()}. All Rights Reserved`],
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Photo k={62} style={{ inset: 0, filter: "grayscale(1) brightness(.35) contrast(1.1)" }} zoom={lerp(1.08, 1.0, prog(t, 0, 3.4))} />
      <div style={{ position: "absolute", left: 26, bottom: 50, fontFamily: FONT.script, fontSize: 74, color: "#fff", transform: `rotate(-7deg) translateY(${(1 - logoP) * 16}px)`, opacity: logoP * fade, textShadow: "0 2px 12px rgba(0,0,0,.6)", WebkitMaskImage: `linear-gradient(90deg,#000 ${logoP * 110}%,transparent ${logoP * 110 + 5}%)` }}>Hindia</div>
      <div style={{ position: "absolute", left: 330, right: 36, top: 238, opacity: fade * prog(t, 0.3, 0.8), fontFamily: FONT.ui, fontSize: 6.8, color: "#ddd", lineHeight: 1.5 }}>
        {rows.map(([a, b], i) => (
          <div key={i} style={{ display: "flex", marginBottom: 5 }}><div style={{ width: 70, textAlign: "right", paddingRight: 12, color: "#999" }}>{a}</div><div style={{ flex: 1 }}>{b}</div></div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
