import React from "react";
import { CameraPose } from "../lib/motion";

interface CameraWorldProps {
  camera: CameraPose;
  blurX?: number;
  blurY?: number;
  motionBlurPx?: number;
  /** True After Effects RGB Chromatic Aberration pixel shift (applied strictly OUTSIDE perspective!) */
  rgbSplit?: number;
  filterId?: string;
  perspective?: number;
  children: React.ReactNode;
}

export const CameraWorld: React.FC<CameraWorldProps> = ({
  camera,
  blurX = 0,
  blurY = 0,
  motionBlurPx = 0,
  rgbSplit = 0,
  filterId = "ae-dir-blur",
  perspective = 1040,
  children,
}) => {
  const bx = blurX > 0.15 ? blurX : motionBlurPx > 0.15 ? motionBlurPx * 0.65 : 0;
  const by = blurY > 0.15 ? blurY : motionBlurPx > 0.15 ? motionBlurPx * 0.65 : 0;
  const rgb = rgbSplit > 0.35 ? Math.min(14, rgbSplit) : 0;
  const activeFilter = bx > 0.15 || by > 0.15 || rgb > 0.35;

  // CRITICAL CSS 3D RULE:
  // `filter` MUST sit OUTSIDE the `perspective` container (NEVER between `perspective` and `preserve-3d`!),
  // otherwise Chromium flattens `transform-style: preserve-3d` and breaks Z-projection on the exact frame filter toggles!
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {activeFilter && (
        <svg
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
          aria-hidden="true"
        >
          <defs>
            <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
              {bx > 0.15 || by > 0.15 ? (
                <feGaussianBlur in="SourceGraphic" stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} result="blurred" />
              ) : (
                <feOffset in="SourceGraphic" dx="0" dy="0" result="blurred" />
              )}
              {rgb > 0.35 && (
                <>
                  {/* Split R, G, B cleanly and shift R (+dx) and B (-dx) for authentic AE Chromatic Aberration */}
                  <feColorMatrix
                    in="blurred"
                    type="matrix"
                    values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                    result="redOnly"
                  />
                  <feOffset in="redOnly" dx={rgb.toFixed(2)} dy={(rgb * 0.18).toFixed(2)} result="redShift" />
                  <feColorMatrix
                    in="blurred"
                    type="matrix"
                    values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                    result="greenOnly"
                  />
                  <feColorMatrix
                    in="blurred"
                    type="matrix"
                    values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                    result="blueOnly"
                  />
                  <feOffset in="blueOnly" dx={(-rgb).toFixed(2)} dy={(-rgb * 0.18).toFixed(2)} result="blueShift" />
                  <feBlend in="redShift" in2="greenOnly" mode="screen" result="rg" />
                  <feBlend in="rg" in2="blueShift" mode="screen" />
                </>
              )}
            </filter>
          </defs>
        </svg>
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          filter: activeFilter ? `url(#${filterId})` : undefined,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            perspective: `${perspective}px`,
            perspectiveOrigin: "50% 50%",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 0,
              height: 0,
              transformStyle: "preserve-3d",
              transform: `translate3d(0px, 0px, ${camera.z.toFixed(2)}px) rotateZ(${(-camera.rz).toFixed(3)}deg) rotateX(${(-camera.rx).toFixed(3)}deg) rotateY(${(-camera.ry).toFixed(3)}deg) translate3d(${(-camera.x).toFixed(2)}px, ${(-camera.y).toFixed(2)}px, 0px)`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

interface WorldItemProps {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  scale?: number;
  opacity?: number;
  blur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const WorldItem: React.FC<WorldItemProps> = ({
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  scale = 1,
  opacity = 1,
  blur = 0,
  style,
  children,
}) => {
  if (opacity <= 0.004) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transformOrigin: "0 0",
        transformStyle: "preserve-3d",
        transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${scale.toFixed(4)}) translate(-50%, -50%)`,
        opacity,
        filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined,
        willChange: "transform, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
