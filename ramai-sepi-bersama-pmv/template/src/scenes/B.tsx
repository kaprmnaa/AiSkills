import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../lib/fonts";
import { Photo } from "../lib/media";
import { eio, eo, lerp, prog, rnd, useT, W, H } from "../lib/t";
import { PMV } from "../pmvConfig";

// poligon "kertas sobek"
const torn = (seed: number, step = 14, amp = 5) => {
  const r = rnd(seed);
  const pts: string[] = [];
  const edge = (fn: (p: number, o: number) => [number, number], n: number) => { for (let i = 0; i < n; i++) { const [x, y] = fn(i / n, (r() - 0.5) * 2 * amp); pts.push(`${x}% ${y}%`); } };
  const nx = Math.round(100 / (step / 4)), ny = Math.round(80 / (step / 4));
  edge((p, o) => [p * 100, 1 + o * 0.3], nx);
  edge((p, o) => [99 + o * 0.3, p * 100], ny);
  edge((p, o) => [100 - p * 100, 99 + o * 0.3], nx);
  edge((p, o) => [1 + o * 0.3, 100 - p * 100], ny);
  return `polygon(${pts.join(",")})`;
};

const Star: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)` }} width={s} height={s} viewBox="0 0 24 24"><path d="M12 1l3 8 8 .5-6.3 5 2.3 8L12 18l-7 4.5 2.3-8L1 9.5 9 9z" fill="#FFD84A" stroke="#1B3DB5" strokeWidth="1.6" strokeLinejoin="round" /></svg>
);

const Sticker: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <div style={{ position: "absolute", ...style }}>{children}</div>;

// ───────────────────────── S06 · Bingkai photobooth biru (10.0–12.0s)
export const S06: React.FC = () => {
  const t = useT();
  const sh = Math.sin(t * 18) * 1.2;
  const second = t > 1.0;
  const z = lerp(1.0, 1.06, prog(t, 0, 2));
  const tc = `00:11:${String(12 + Math.floor(t * 6)).padStart(2, "0")}`;
  return (
    <AbsoluteFill style={{ background: "#0A0A0C" }}>
      <div style={{ position: "absolute", inset: 8, transform: `scale(${z}) rotate(${-2 + t * 0.6}deg) translate(${sh}px, ${sh * 0.6}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: "#1D43C8", clipPath: torn(3) }} />
        <div style={{ position: "absolute", inset: 10, background: "#F5F7FF", backgroundImage: "radial-gradient(#C9D3F5 1.2px, transparent 1.4px)", backgroundSize: "9px 9px", clipPath: torn(8, 12, 4) }} />
        <div style={{ position: "absolute", left: 40, top: 64, right: 34, bottom: 70, background: "#fff", boxShadow: "0 2px 10px rgba(0,0,0,.35)" }}>
          <Photo k={17} style={{ inset: 8 }} pos="50% 35%" />
          <div style={{ position: "absolute", left: "50%", top: 14, width: 130, height: 100, transform: "translateX(-50%) rotate(2deg)", background: "#fff", padding: 5, boxShadow: "0 2px 8px rgba(0,0,0,.45)" }}>
            <Photo k={18} style={{ inset: 5 }} />
          </div>
        </div>
        {!second ? (
          <>
            <Sticker style={{ left: 18, top: 330, fontFamily: FONT.hand, fontWeight: 700, fontSize: 44, color: "#FFE45C", transform: "rotate(-9deg)", textShadow: "0 0 0 #1B3DB5, 2px 2px 0 #1B3DB5, -2px 2px 0 #1B3DB5" }}>Kita<br />hanya.</Sticker>
            <Sticker style={{ left: 140, top: 392, fontFamily: FONT.comic, fontSize: 44, color: "#1B3DB5", WebkitTextStroke: "2px #fff", transform: "rotate(-10deg)" }}>COOL</Sticker>
          </>
        ) : (
          <>
            <Sticker style={{ left: 14, top: 4, fontFamily: FONT.comic, fontSize: 50, color: "#2AA7FF", WebkitTextStroke: "2px #0B2A8F", transform: "rotate(-6deg)" }}>COOL</Sticker>
            <Sticker style={{ right: 14, top: 238, fontFamily: FONT.hand, fontWeight: 700, fontSize: 42, color: "#FFE45C", transform: "rotate(-6deg)", textAlign: "right", lineHeight: 0.95, textShadow: "2px 2px 0 #1B3DB5, -2px 2px 0 #1B3DB5" }}>Punya<br />bersama</Sticker>
          </>
        )}
        <Star x={680} y={14} s={34} rot={12} /><Star x={34} y={500} s={46} rot={-10} /><Star x={640} y={455} s={32} rot={20} />
        <div style={{ position: "absolute", right: 38, top: 34, fontFamily: FONT.ui, fontSize: 9, color: "#777" }}>{tc}</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S07 · Meja hijau: strip foto + koran (12.0–14.0s)
const Strip: React.FC<{ x: number; y: number; ks: number[]; rot: number; seed: number }> = ({ x, y, ks, rot, seed }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 132, height: 430, transform: `rotate(${rot}deg)` }}>
    <div style={{ position: "absolute", inset: 0, background: "#fff", clipPath: torn(seed, 14, 3), boxShadow: "0 6px 14px rgba(0,0,0,.35)" }} />
    <div style={{ position: "absolute", inset: 0, border: "5px solid #2342BE", clipPath: torn(seed, 14, 3) }} />
    {ks.map((k, i) => (
      <div key={i} style={{ position: "absolute", left: 14, right: 14, top: 14 + i * 82, height: 74, border: "3px solid #2342BE", background: "#fff" }}><Photo k={k} style={{ inset: 2 }} /></div>
    ))}
    <div style={{ position: "absolute", left: 14, right: 14, bottom: 8, height: 26, borderRadius: 13, background: "repeating-linear-gradient(45deg,#2342BE 0 8px,#fff 8px 16px)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.comic, fontSize: 12, color: "#2342BE" }}><span style={{ background: "#FFE45C", padding: "1px 10px", borderRadius: 8 }}>HAPPY TO BE MINE!</span></div>
  </div>
);
export const S07: React.FC = () => {
  const t = useT();
  const pan = (1 - eo(prog(t, 0.1, 0.95))) * -430;
  const drift = Math.sin(t * 1.5) * 4;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${pan}px)` }}>
        <div style={{ position: "absolute", left: -700, right: -700, top: 0, bottom: 0, background: "#2C8A6C", backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(rgba(255,255,255,.22) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.22) 2px, transparent 2px)", backgroundSize: "24px 24px, 24px 24px, 120px 120px, 120px 120px" }} />
        {/* koran */}
        <div style={{ position: "absolute", left: 60, top: -40 + drift, width: 150, height: 640, background: "#E9E7E0", transform: "rotate(5deg)", boxShadow: "0 5px 14px rgba(0,0,0,.35)", padding: 10, overflow: "hidden" }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, color: "#222" }}>NEWS</div>
          {Array.from({ length: 30 }).map((_, i) => <div key={i} style={{ height: 3, background: "#999", margin: "7px 0", width: `${70 + ((i * 37) % 30)}%` }} />)}
        </div>
        <Strip x={260} y={70 + drift} ks={[19, 20, 21, 22]} rot={-1.5} seed={5} />
        <Strip x={400} y={52 - drift} ks={[23, 24, 25, 26]} rot={1.2} seed={9} />
        {/* kalender 23 */}
        <div style={{ position: "absolute", left: 590, top: 70, width: 150, height: 120, background: "#8B8B8D", transform: "rotate(-2deg)", boxShadow: "0 5px 14px rgba(0,0,0,.4)" }}>
          <Photo k={27} style={{ left: 8, top: 8, width: 64, height: 40 }} />
          <div style={{ position: "absolute", left: 10, bottom: 8, fontFamily: FONT.ui, fontWeight: 800, fontSize: 40, color: "#fff" }}>23</div>
        </div>
        {/* kartu catatan */}
        <div style={{ position: "absolute", left: 590, top: 250, width: 140, height: 110, background: "#F6F2E7", transform: "rotate(3deg)", boxShadow: "0 4px 10px rgba(0,0,0,.35)", padding: 10, fontFamily: FONT.hand, fontSize: 15, color: "#333", lineHeight: 1.1 }}>
          Tiga tahun<br />bersama, tak ada<br />yang benar-benar<br />selesai.
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 60px rgba(0,0,0,.55)" }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S15 · Planner kulit + film strip (31.0–32.5s)
export const S15: React.FC = () => {
  const t = useT();
  const y = lerp(-26, 0, eo(prog(t, 0, 1.2)));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, #D6A06A 0%, #8B5A2B 55%, #4A2C12 100%)" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${y}px) scale(1.04)` }}>
        <div style={{ position: "absolute", left: 40, top: -20, width: 500, height: 640, background: "#F3EBDD", boxShadow: "0 6px 20px rgba(0,0,0,.45)", backgroundImage: "repeating-linear-gradient(transparent 0 25px, #CFC7B5 25px 26px)" }} />
        {[70, 180, 290, 400, 510].map((yy) => <div key={yy} style={{ position: "absolute", left: 26, top: yy, width: 26, height: 26, borderRadius: 13, background: "radial-gradient(circle at 35% 35%, #eee, #888)" }} />)}
        <div style={{ position: "absolute", left: 540, top: -20, width: 260, height: 640, background: "#3A2412", boxShadow: "-6px 0 20px rgba(0,0,0,.5)" }} />
        {/* film strip */}
        <div style={{ position: "absolute", left: 135, top: 0, width: 190, height: 640, background: "#121212", transform: "rotate(-1deg)", boxShadow: "0 6px 16px rgba(0,0,0,.6)" }}>
          {Array.from({ length: 22 }).map((_, i) => (<React.Fragment key={i}><div style={{ position: "absolute", left: 6, top: 8 + i * 30, width: 9, height: 14, background: "#E7DFC9", borderRadius: 2 }} /><div style={{ position: "absolute", right: 6, top: 8 + i * 30, width: 9, height: 14, background: "#E7DFC9", borderRadius: 2 }} /></React.Fragment>))}
          {[28, 28 + 205].map((yy, i) => <div key={i} style={{ position: "absolute", left: 26, right: 26, top: yy, height: 190, overflow: "hidden", filter: "sepia(.55) saturate(1.2)" }}><Photo k={51 + i} style={{ inset: 0 }} /></div>)}
        </div>
        {/* catatan */}
        <div style={{ position: "absolute", left: 345, top: 60, width: 170, height: 300, transform: "rotate(5deg)", fontFamily: FONT.hand, fontSize: 19, color: "#3B3228", lineHeight: 1.25 }}>
          Tiga tahun<br />yang tak akan<br />pernah kita<br />ulang lagi,<br />tapi selalu<br />kita bawa.
        </div>
        <div style={{ position: "absolute", left: 560, top: 70, width: 190, height: 150, background: "#EDE6D6", transform: "rotate(-2deg)", boxShadow: "0 4px 10px rgba(0,0,0,.4)", padding: 12, fontFamily: FONT.ui, fontSize: 10, color: "#555" }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>NAME  {PMV.className.toUpperCase()}</div>
          <div>YEAR  {PMV.year}</div><div style={{ marginTop: 14, fontFamily: FONT.hand, fontSize: 16 }}>bersama.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S16 · Saku jeans + strip stiker (32.5–35.0s)
export const S16: React.FC = () => {
  const t = useT();
  const rise = eo(prog(t, 0.45, 1.1));
  const sway = Math.sin(t * 1.6) * 1.2;
  return (
    <AbsoluteFill style={{ background: "#222" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3A3F46,#1E2228)", backgroundImage: "repeating-linear-gradient(60deg, rgba(255,255,255,.06) 0 2px, transparent 2px 5px), repeating-linear-gradient(-30deg, rgba(0,0,0,.18) 0 2px, transparent 2px 6px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, bottom: 0, background: "#2B3138", borderTop: "3px dashed #C9A15A", boxShadow: "0 -8px 18px rgba(0,0,0,.45)", backgroundImage: "repeating-linear-gradient(60deg, rgba(255,255,255,.07) 0 2px, transparent 2px 5px)" }} />
      <div style={{ position: "absolute", left: 30, top: 24, fontFamily: FONT.comic, fontSize: 40, color: "#2AA7FF", WebkitTextStroke: "1.5px #0B2A8F", transform: "rotate(-8deg)", zIndex: 3, opacity: rise }}>in the<br />beginning</div>
      {[0, 1].map((c) => (
        <div key={c} style={{ position: "absolute", left: 120 + c * 250, top: lerp(380, 20, rise) + c * 14, width: 230, height: 520, transform: `rotate(${(c ? 3 : -4) + sway}deg)`, background: "#fff", border: "6px solid #2342BE", boxShadow: "0 10px 24px rgba(0,0,0,.6)" }}>
          {[0, 1].map((r) => (
            <div key={r} style={{ position: "absolute", left: 12, right: 12, top: 12 + r * 238, height: 220, border: "3px solid #2342BE", background: "#fff" }}>
              <Photo k={53 + c * 2 + r} style={{ inset: 4 }} />
              <Star x={c ? 160 : -4} y={-6} s={30} rot={r * 20} />
            </div>
          ))}
        </div>
      ))}
      <div style={{ position: "absolute", right: 26, bottom: 14, fontFamily: FONT.ui, fontSize: 7, color: "#aaa" }}>SEP 30 {PMV.year}</div>
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 70px rgba(0,0,0,.6)" }} />
    </AbsoluteFill>
  );
};
