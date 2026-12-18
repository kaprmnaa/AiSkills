import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../lib/fonts";
import { Photo } from "../lib/media";
import { KText, WriteOn } from "../lib/kinetic";
import { clamp, eback2, eexp, eio, eo, eq, lerp, noise, prog, rnd, stepT, useBeat, useT, W, H } from "../lib/t";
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

/** bintang: pop masuk, berputar pelan, berdenyut pada beat */
const Star: React.FC<{ x: number; y: number; s: number; rot?: number; delay?: number; t?: number; beat?: number }> = ({ x, y, s, rot = 0, delay = 0, t = 99, beat = 0 }) => {
  const p = eback2(prog(t, delay, delay + 0.4));
  return (
    <svg style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot + t * 28}deg) scale(${clamp(p, 0, 1.8) * (1 + beat * 0.25)})` }} width={s} height={s} viewBox="0 0 24 24"><path d="M12 1l3 8 8 .5-6.3 5 2.3 8L12 18l-7 4.5 2.3-8L1 9.5 9 9z" fill="#FFD84A" stroke="#1B3DB5" strokeWidth="1.6" strokeLinejoin="round" /></svg>
  );
};

const Sticker: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <div style={{ position: "absolute", ...style }}>{children}</div>;

// ───────────────────────── S06 · Bingkai photobooth biru (10.0–12.0s)
export const S06: React.FC = () => {
  const t = useT();
  const bt = useBeat(10.0, 10);
  const second = t > 1.0;
  const st = stepT(t, 10); // gerak patah-patah ala stop-motion
  const sh = noise(st * 14, 1) * 2.2, sh2 = noise(st * 14, 2) * 1.6;
  const z = lerp(0.94, 1.03, eexp(prog(t, 0, 2))) + bt * 0.012;
  const flash = Math.exp(-t * 16) * 0.8 + (second ? Math.exp(-(t - 1.0) * 16) * 0.8 : 0);
  const tc = `00:11:${String(12 + Math.floor(t * 6)).padStart(2, "0")}`;
  const mainP = eback2(prog(t, 0.0, 0.45));
  const smallP = eback2(prog(t, 0.2, 0.7));
  const sec = t - 1.0;
  return (
    <AbsoluteFill style={{ background: "#0A0A0C" }}>
      <div style={{ position: "absolute", inset: 8, transform: `scale(${z}) rotate(${-2 + t * 0.9 + noise(st * 8, 5) * 1.2 + (second ? Math.exp(-sec * 12) * 3 : 0)}deg) translate(${sh}px, ${sh2}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: "#1D43C8", clipPath: torn(3) }} />
        <div style={{ position: "absolute", inset: 10, background: "#F5F7FF", backgroundImage: "radial-gradient(#C9D3F5 1.2px, transparent 1.4px)", backgroundSize: "9px 9px", backgroundPosition: `${t * 14}px ${t * 8}px`, clipPath: torn(8, 12, 4) }} />
        <div style={{ position: "absolute", left: 40, top: 64, right: 34, bottom: 70, background: "#fff", boxShadow: "0 2px 10px rgba(0,0,0,.35)", transform: `scale(${clamp(mainP, 0, 1.2)})` }}>
          <Photo k={17} style={{ inset: 8 }} pos="50% 35%" zoom={lerp(1.25, 1.02, eexp(prog(t, 0, 0.7))) + (second ? 0.05 : 0)} />
          <div style={{ position: "absolute", left: "50%", top: 14, width: 130, height: 100, transform: `translateX(-50%) translateY(${(1 - smallP) * -240}px) rotate(${2 + (1 - smallP) * 30}deg)`, background: "#fff", padding: 5, boxShadow: "0 2px 8px rgba(0,0,0,.45)" }}>
            <Photo k={second ? 21 : 18} style={{ inset: 5 }} />
          </div>
        </div>
        {!second ? (
          <>
            <Sticker style={{ left: 18, top: 322, fontFamily: FONT.hand, fontWeight: 700, fontSize: 52, color: "#FFE45C", transform: "rotate(-9deg)", lineHeight: 0.95, textShadow: "2px 2px 0 #1B3DB5, -2px 2px 0 #1B3DB5, 2px -2px 0 #1B3DB5, -2px -2px 0 #1B3DB5" }}>
              <KText text={"Kita\nhanya."} mode="stamp" start={0.15} stagger={0.035} dur={0.25} out="scatter" outStart={0.86} outStagger={0.02} outDur={0.14} wobble={3} seed={4} />
            </Sticker>
            <Sticker style={{ left: 140, top: 392, fontFamily: FONT.comic, fontSize: 52, color: "#1B3DB5", WebkitTextStroke: "2px #fff", transform: "rotate(-10deg)" }}>
              <KText text="COOL" mode="pop" start={0.42} stagger={0.04} dur={0.3} out="zoom" outStart={0.88} outStagger={0.02} outDur={0.14} wobble={4} pulse={bt} beat={0.25} seed={2} />
            </Sticker>
          </>
        ) : (
          <>
            <Sticker style={{ left: 14, top: 4, fontFamily: FONT.comic, fontSize: 58, color: "#2AA7FF", WebkitTextStroke: "2px #0B2A8F", transform: "rotate(-6deg)" }}>
              <KText text="COOL" mode="spin" start={1.02} stagger={0.06} dur={0.45} wobble={4} pulse={bt} beat={0.2} seed={8} />
            </Sticker>
            <Sticker style={{ right: 14, top: 232, fontFamily: FONT.hand, fontWeight: 700, fontSize: 50, color: "#FFE45C", transform: "rotate(-6deg)", lineHeight: 0.92, textShadow: "2px 2px 0 #1B3DB5, -2px 2px 0 #1B3DB5, 2px -2px 0 #1B3DB5, -2px -2px 0 #1B3DB5" }}>
              <KText text={"Punya\nbersama"} align="right" mode="slide" by="char" start={1.1} stagger={0.028} dur={0.3} wobble={3} seed={6} />
            </Sticker>
          </>
        )}
        <Star x={680} y={14} s={34} rot={12} delay={0.3} t={t} beat={bt} /><Star x={34} y={500} s={46} rot={-10} delay={0.42} t={t} beat={bt} /><Star x={640} y={455} s={32} rot={20} delay={0.54} t={t} beat={bt} />
        <Star x={560} y={90} s={24} rot={0} delay={1.1} t={t} beat={bt} /><Star x={90} y={250} s={28} rot={30} delay={1.2} t={t} beat={bt} />
        <div style={{ position: "absolute", right: 38, top: 34, fontFamily: FONT.ui, fontSize: 9, color: "#777" }}>{tc}</div>
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S07 · Meja hijau: strip foto + koran (12.0–14.0s)
const Strip: React.FC<{ x: number; y: number; ks: number[]; rot: number; seed: number; delay: number; bt: number }> = ({ x, y, ks, rot, seed, delay, bt }) => {
  const t = useT();
  const p = eback2(prog(t, delay, delay + 0.6));
  const drop = (1 - clamp(p, 0, 1)) * -620;
  return (
    <div style={{ position: "absolute", left: x, top: y + drop, width: 132, height: 430, transform: `rotate(${rot + (1 - clamp(p, 0, 1)) * (seed % 2 ? 18 : -18) + bt * (seed % 2 ? 1.2 : -1.2)}deg) scale(${1 + bt * 0.012})` }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", clipPath: torn(seed, 14, 3), boxShadow: "0 6px 14px rgba(0,0,0,.35)" }} />
      <div style={{ position: "absolute", inset: 0, border: "5px solid #2342BE", clipPath: torn(seed, 14, 3) }} />
      {ks.map((k, i) => (
        <div key={i} style={{ position: "absolute", left: 14, right: 14, top: 14 + i * 82, height: 74, border: "3px solid #2342BE", background: "#fff", opacity: eq(prog(t, delay + 0.25 + i * 0.07, delay + 0.45 + i * 0.07)) }}><Photo k={k} style={{ inset: 2 }} zoom={1.2 - 0.12 * prog(t, delay, delay + 1.8)} /></div>
      ))}
      <div style={{ position: "absolute", left: 14, right: 14, bottom: 8, height: 26, borderRadius: 13, background: "repeating-linear-gradient(45deg,#2342BE 0 8px,#fff 8px 16px)", backgroundPosition: `${-t * 40}px 0`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.comic, fontSize: 12, color: "#2342BE" }}><span style={{ background: "#FFE45C", padding: "1px 10px", borderRadius: 8 }}>HAPPY TO BE MINE!</span></div>
    </div>
  );
};
export const S07: React.FC = () => {
  const t = useT();
  const bt = useBeat(12.0);
  const pan = (1 - eexp(prog(t, 0.0, 1.0))) * -520 - t * 14;
  const drift = Math.sin(t * 2.2) * 5;
  const newsP = eback2(prog(t, 0.05, 0.55));
  const calP = eback2(prog(t, 0.5, 1.0));
  const noteP = eback2(prog(t, 0.7, 1.2));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${pan}px)` }}>
        <div style={{ position: "absolute", left: -700, right: -700, top: 0, bottom: 0, background: "#2C8A6C", backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(rgba(255,255,255,.22) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.22) 2px, transparent 2px)", backgroundSize: "24px 24px, 24px 24px, 120px 120px, 120px 120px", backgroundPosition: `${-pan * 0.3}px 0` }} />
        {/* koran */}
        <div style={{ position: "absolute", left: 60, top: -40 + drift + (1 - clamp(newsP, 0, 1)) * 400, width: 150, height: 640, background: "#E9E7E0", transform: `rotate(${5 + (1 - clamp(newsP, 0, 1)) * -25}deg)`, boxShadow: "0 5px 14px rgba(0,0,0,.35)", padding: 10, overflow: "hidden" }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, color: "#222" }}><KText text="NEWS" mode="rise" start={0.2} stagger={0.05} dur={0.4} /></div>
          {Array.from({ length: 30 }).map((_, i) => <div key={i} style={{ height: 3, background: "#999", margin: "7px 0", width: `${(70 + ((i * 37) % 30)) * eq(prog(t, 0.2 + i * 0.012, 0.5 + i * 0.012))}%` }} />)}
        </div>
        <Strip x={260} y={70 + drift} ks={[19, 20, 21, 22]} rot={-1.5} seed={5} delay={0.12} bt={bt} />
        <Strip x={400} y={52 - drift} ks={[23, 24, 25, 26]} rot={1.2} seed={9} delay={0.3} bt={bt} />
        {/* kalender 23 */}
        <div style={{ position: "absolute", left: 590, top: 70, width: 150, height: 120, background: "#8B8B8D", transform: `rotate(${-2 + (1 - clamp(calP, 0, 1)) * 40}deg) scale(${clamp(calP, 0, 1.3)})`, boxShadow: "0 5px 14px rgba(0,0,0,.4)" }}>
          <Photo k={27} style={{ left: 8, top: 8, width: 64, height: 40 }} />
          <div style={{ position: "absolute", left: 10, bottom: 8, fontFamily: FONT.ui, fontWeight: 800, fontSize: 40, color: "#fff" }}>{Math.round(23 * eexp(prog(t, 0.6, 1.1)))}</div>
        </div>
        {/* kartu catatan */}
        <div style={{ position: "absolute", left: 590, top: 250, width: 140, height: 110, background: "#F6F2E7", transform: `rotate(${3 + (1 - clamp(noteP, 0, 1)) * -30}deg) scale(${clamp(noteP, 0, 1.2)})`, boxShadow: "0 4px 10px rgba(0,0,0,.35)", padding: 10, fontFamily: FONT.hand, fontSize: 15, color: "#333", lineHeight: 1.1 }}>
          <KText text={"Tiga tahun\nbersama, tak ada\nyang benar-benar\nselesai."} by="word" mode="rise" start={0.95} stagger={0.045} dur={0.35} />
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 60px rgba(0,0,0,.55)" }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S15 · Planner kulit + film strip (31.0–32.5s)
export const S15: React.FC = () => {
  const t = useT();
  const bt = useBeat(31.0);
  const y = lerp(-90, 0, eexp(prog(t, 0, 0.9)));
  const rot = lerp(-4, 0, eexp(prog(t, 0, 0.9))) + Math.sin(t * 1.8) * 0.4;
  const strip = -t * 90; // film strip bergulir
  const nameP = prog(t, 0.55, 0.95);
  const label = `NAME  ${PMV.className.toUpperCase()}`;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, #D6A06A 0%, #8B5A2B 55%, #4A2C12 100%)" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${y}px) rotate(${rot}deg) scale(${1.06 + bt * 0.012})` }}>
        <div style={{ position: "absolute", left: 40, top: -20, width: 500, height: 640, background: "#F3EBDD", boxShadow: "0 6px 20px rgba(0,0,0,.45)", backgroundImage: "repeating-linear-gradient(transparent 0 25px, #CFC7B5 25px 26px)" }} />
        {[70, 180, 290, 400, 510].map((yy, i) => <div key={yy} style={{ position: "absolute", left: 26, top: yy, width: 26, height: 26, borderRadius: 13, background: "radial-gradient(circle at 35% 35%, #eee, #888)", transform: `scale(${clamp(eback2(prog(t, 0.1 + i * 0.07, 0.4 + i * 0.07)), 0, 1.6)})` }} />)}
        <div style={{ position: "absolute", left: 540, top: -20, width: 260, height: 640, background: "#3A2412", boxShadow: "-6px 0 20px rgba(0,0,0,.5)" }} />
        {/* film strip */}
        <div style={{ position: "absolute", left: 135, top: 0, width: 190, height: 640, background: "#121212", transform: `rotate(-1deg)`, boxShadow: "0 6px 16px rgba(0,0,0,.6)", overflow: "hidden" }}>
          {Array.from({ length: 30 }).map((_, i) => { const yy = ((8 + i * 30 + strip) % 900 + 900) % 900 - 30; return (<React.Fragment key={i}><div style={{ position: "absolute", left: 6, top: yy, width: 9, height: 14, background: "#E7DFC9", borderRadius: 2 }} /><div style={{ position: "absolute", right: 6, top: yy, width: 9, height: 14, background: "#E7DFC9", borderRadius: 2 }} /></React.Fragment>); })}
          {[0, 1, 2].map((i) => { const yy = ((28 + i * 205 + strip) % 615 + 615) % 615 - 190; return <div key={i} style={{ position: "absolute", left: 26, right: 26, top: yy, height: 190, overflow: "hidden", filter: "sepia(.55) saturate(1.2)" }}><Photo k={51 + i} style={{ inset: 0 }} /></div>; })}
        </div>
        {/* catatan */}
        <div style={{ position: "absolute", left: 345, top: 60, width: 170, height: 300, transform: "rotate(5deg)", fontFamily: FONT.hand, fontSize: 21, color: "#3B3228", lineHeight: 1.25 }}>
          <KText text={"Tiga tahun\nyang tak akan\npernah kita\nulang lagi,\ntapi selalu\nkita bawa."} by="word" mode="slide" start={0.25} stagger={0.06} dur={0.4} />
        </div>
        <div style={{ position: "absolute", left: 560, top: 70, width: 190, height: 150, background: "#EDE6D6", transform: `rotate(${-2 + (1 - clamp(eback2(prog(t, 0.35, 0.85)), 0, 1)) * 20}deg) scale(${clamp(eback2(prog(t, 0.35, 0.85)), 0, 1.2)})`, boxShadow: "0 4px 10px rgba(0,0,0,.4)", padding: 12, fontFamily: FONT.ui, fontSize: 10, color: "#555" }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>{label.slice(0, Math.ceil(label.length * nameP))}<span style={{ opacity: Math.floor(t * 4) % 2 }}>|</span></div>
          <div style={{ opacity: eq(prog(t, 0.8, 1.0)) }}>YEAR  {PMV.year}</div>
          <WriteOn p={eo(prog(t, 0.95, 1.4))} style={{ marginTop: 14, fontFamily: FONT.hand, fontSize: 18 }}>bersama.</WriteOn>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S16 · Saku jeans + strip stiker (32.5–35.0s)
export const S16: React.FC = () => {
  const t = useT();
  const bt = useBeat(32.5);
  const rise = prog(t, 0.2, 1.1);
  const sway = Math.sin(t * 1.9) * 1.6;
  return (
    <AbsoluteFill style={{ background: "#222" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3A3F46,#1E2228)", backgroundImage: "repeating-linear-gradient(60deg, rgba(255,255,255,.06) 0 2px, transparent 2px 5px), repeating-linear-gradient(-30deg, rgba(0,0,0,.18) 0 2px, transparent 2px 6px)", backgroundPosition: `${t * 6}px 0, 0 ${t * 4}px` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, bottom: 0, background: "#2B3138", borderTop: "3px dashed #C9A15A", boxShadow: "0 -8px 18px rgba(0,0,0,.45)", backgroundImage: "repeating-linear-gradient(60deg, rgba(255,255,255,.07) 0 2px, transparent 2px 5px)" }} />
      <div style={{ position: "absolute", left: 30, top: 24, fontFamily: FONT.comic, fontSize: 46, color: "#2AA7FF", WebkitTextStroke: "1.5px #0B2A8F", transform: "rotate(-8deg)", zIndex: 3, lineHeight: 0.95 }}>
        <KText text={"in the\nbeginning"} mode="stamp" start={0.7} stagger={0.045} dur={0.3} wobble={3.5} pulse={bt} beat={0.12} seed={12} />
      </div>
      {[0, 1].map((c) => {
        const rp = eback2(prog(t, 0.15 + c * 0.18, 1.15 + c * 0.18));
        return (
          <div key={c} style={{ position: "absolute", left: 120 + c * 250, top: lerp(430, 20, rp) + c * 14 + Math.sin(t * 2 + c) * 4, width: 230, height: 520, transform: `rotate(${(c ? 3 : -4) + sway * (c ? -1 : 1) + (1 - clamp(rp, 0, 1)) * (c ? 14 : -14)}deg) scale(${1 + bt * 0.015})`, background: "#fff", border: "6px solid #2342BE", boxShadow: "0 10px 24px rgba(0,0,0,.6)" }}>
            {[0, 1].map((r) => (
              <div key={r} style={{ position: "absolute", left: 12, right: 12, top: 12 + r * 238, height: 220, border: "3px solid #2342BE", background: "#fff" }}>
                <Photo k={53 + c * 2 + r} style={{ inset: 4 }} zoom={1.2 - 0.14 * prog(t, 0.3, 2.4)} />
                <Star x={c ? 160 : -4} y={-6} s={30} rot={r * 20} delay={1.0 + c * 0.15 + r * 0.1} t={t} beat={bt} />
              </div>
            ))}
          </div>
        );
      })}
      <div style={{ position: "absolute", right: 26, bottom: 14, fontFamily: FONT.ui, fontSize: 7, color: "#aaa", zIndex: 4, opacity: eq(prog(t, 1.2, 1.6)) }}>SEP 30 {PMV.year}</div>
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 70px rgba(0,0,0,.6)", zIndex: 5 }} />
    </AbsoluteFill>
  );
};
