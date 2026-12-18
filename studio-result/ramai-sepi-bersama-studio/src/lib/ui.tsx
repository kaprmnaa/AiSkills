import React from "react";
import { FONT } from "./fonts";
import { PMV } from "../pmvConfig";

export const Ico: React.FC<{ d: string; size?: number; color?: string; fill?: string; sw?: number }> = ({ d, size = 18, color = "#fff", fill = "none", sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
export const PATH = {
  x: "M6 6l12 12M18 6L6 18",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5",
  home: "M4 11l8-7 8 7v9H4z",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  bookmark: "M7 4h10v16l-5-4-5 4z",
  heart: "M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z",
  music: "M9 18V6l10-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z",
  spark: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
  sticker: "M5 4h14v10l-6 6H5zM13 20v-6h6",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  arrow: "M5 12h14M13 6l6 6-6 6",
  mic: "M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4",
  nav: "M3 11l18-8-8 18-2-8z",
  pin: "M12 21s-6-6-6-11a6 6 0 0112 0c0 5-6 11-6 11z",
  share: "M4 12v7h16v-7M12 3v12M7 8l5-5 5 5",
  camera: "M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
};

// ---- Pola kertas grid (Finder / Photos) ----
export const GridBg: React.FC<{ bg?: string; line?: string; size?: number; dx?: number; dy?: number }> = ({ bg = "#EEEEEA", line = "#DCDCD6", size = 34, dx = 0, dy = 0 }) => (
  <div style={{ position: "absolute", inset: 0, background: bg, backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`, backgroundSize: `${size}px ${size}px`, backgroundPosition: `${dx}px ${dy}px` }} />
);

export const Folder: React.FC<{ w?: number; label?: string; style?: React.CSSProperties }> = ({ w = 90, label, style }) => (
  <div style={{ position: "absolute", width: w, ...style }}>
    <svg viewBox="0 0 100 78" width={w} height={(w * 78) / 100}>
      <defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4BA3F8" /><stop offset="1" stopColor="#1F7BEA" /></linearGradient></defs>
      <path d="M4 12a6 6 0 016-6h24l8 8h48a6 6 0 016 6v48a6 6 0 01-6 6H10a6 6 0 01-6-6z" fill="#2B86F0" />
      <rect x="4" y="22" width="92" height="50" rx="6" fill="url(#fg)" />
    </svg>
    {label && <div style={{ fontFamily: FONT.ui, fontSize: 10, color: "#444", textAlign: "center", marginTop: 4 }}>{label}</div>}
  </div>
);

// ---- Chrome IG story: ikon atas + bar bawah ----
export const StoryTop: React.FC<{ icons?: boolean; opacity?: number }> = ({ icons = true, opacity = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 14, top: 12 }}><Ico d={PATH.x} size={22} /></div>
    {icons && (
      <div style={{ position: "absolute", right: 12, top: 10, display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, color: "#fff", fontSize: 15 }}>Aa</div>
        <Ico d={PATH.sticker} size={19} /><Ico d={PATH.music} size={19} /><Ico d={PATH.spark} size={19} />
      </div>
    )}
  </div>
);
export const StoryBottom: React.FC<{ opacity?: number; y?: number }> = ({ opacity = 1, y = 0 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 22 + y, display: "flex", justifyContent: "center", gap: 8, alignItems: "center", opacity }}>
    <div style={{ background: "rgba(30,30,30,.82)", borderRadius: 22, padding: "7px 16px 7px 8px", display: "flex", gap: 8, alignItems: "center", fontFamily: FONT.ui, fontWeight: 600, fontSize: 11, color: "#fff" }}>
      <div style={{ width: 18, height: 18, borderRadius: 9, background: "#777", border: "1.5px solid #ddd" }} />Your Story
    </div>
    <div style={{ background: "rgba(30,30,30,.82)", borderRadius: 22, padding: "7px 16px 7px 8px", display: "flex", gap: 8, alignItems: "center", fontFamily: FONT.ui, fontWeight: 600, fontSize: 11, color: "#fff" }}>
      <div style={{ width: 18, height: 18, borderRadius: 9, background: "#2EBD59", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 6, height: 6, borderRadius: 3, background: "#fff" }} /></div>Close Friend
    </div>
    <div style={{ width: 32, height: 32, borderRadius: 16, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={PATH.arrow} size={18} color="#000" /></div>
  </div>
);

export const HANDLE = () => PMV.instagram.replace(/^@/, "");
