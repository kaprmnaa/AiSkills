import React from "react";
import { Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { PMV } from "../pmvConfig";
import { FPS } from "./t";

const n = () => PMV.photos.length;
export const photoSrc = (k: number): string | null => (n() ? staticFile(`photos/${PMV.photos[((k % n()) + n()) % n()]}`) : null);

// Foto "slot" k (dipakai berulang jika foto kurang dari jumlah slot)
export const Photo: React.FC<{ k: number; style?: React.CSSProperties; pos?: string; zoom?: number }> = ({ k, style, pos, zoom = 1 }) => {
  const src = photoSrc(k);
  return (
    <div style={{ position: "absolute", overflow: "hidden", background: "#444", ...style }}>
      {src ? (
        <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos ?? "50% 42%", transform: `scale(${zoom})` }} />
      ) : (
        <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg, hsl(${(k * 47) % 360} 30% 45%), hsl(${(k * 47 + 40) % 360} 30% 30%))` }} />
      )}
    </div>
  );
};

// Klip video (opsional). Jika tidak ada klip, jatuh ke foto dengan gerak Ken Burns.
export const Clip: React.FC<{ k: number; fallbackPhoto: number; style?: React.CSSProperties; gray?: boolean }> = ({ k, fallbackPhoto, style, gray }) => {
  const f = useCurrentFrame();
  const filter = gray ? "grayscale(1) contrast(1.1)" : undefined;
  if (PMV.clips.length) {
    const name = PMV.clips[k % PMV.clips.length];
    return (
      <div style={{ position: "absolute", overflow: "hidden", background: "#000", ...style }}>
        <OffthreadVideo src={staticFile(`clips/${name}`)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter }} />
      </div>
    );
  }
  const z = 1.05 + (f / FPS) * 0.096; // time-based: sama di 30/60 fps
  return (
    <div style={{ position: "absolute", overflow: "hidden", background: "#000", ...style }}>
      <div style={{ position: "absolute", inset: 0, filter }}>
        <Photo k={fallbackPhoto} style={{ inset: 0 }} zoom={z} />
      </div>
    </div>
  );
};
