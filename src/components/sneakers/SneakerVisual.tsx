"use client";

import { useEffect, useState } from "react";
import { useGamo } from "@/store/gamo";
import type { Sneaker } from "@/types/gamo";

interface SneakerVisualProps {
  sneaker: Sneaker;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  framed?: boolean;
}

const SIZE_CLASSES = {
  sm: "h-16 w-20",
  md: "h-24 w-32",
  lg: "h-44 w-60",
  xl: "h-52 w-68",
};

function Sculpted3DFallback({ sneaker }: { sneaker: Sneaker }) {
  const accent = sneaker.accentHex;
  const secondary = sneaker.secondaryHex ?? "#1A1D24";
  const uid = sneaker.id.replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <svg
      viewBox="0 0 260 170"
      className="h-full w-full drop-shadow-[0_18px_22px_rgba(17,19,23,0.18)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`shadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#111317" stopOpacity="0.28" />
          <stop offset="68%" stopColor="#111317" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#111317" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#ECEBE6" />
          <stop offset="100%" stopColor="#D4D2CB" />
        </linearGradient>
        <linearGradient id={`accent-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor={secondary} />
        </linearGradient>
        <linearGradient id={`sole-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DDDBD4" />
        </linearGradient>
        <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1DCAC" />
          <stop offset="50%" stopColor="#C49A52" />
          <stop offset="100%" stopColor="#8E6728" />
        </linearGradient>
      </defs>

      {/* Volumetric Studio Ground Shadow */}
      <ellipse cx="132" cy="148" rx="94" ry="11" fill={`url(#shadow-${uid})`} />

      {sneaker.type === "walker" && (
        <g>
          {/* AJ1 High-Top 3D Sculpted Upper */}
          <path
            d="M32 114 C34 94, 52 84, 78 78 L124 34 C136 22, 156 18, 178 24 L204 32 L212 94 C214 108, 206 118, 192 120 L42 120 C32 120, 30 117, 32 114 Z"
            fill={`url(#body-${uid})`}
          />
          {/* Ankle Collar + Heel Overlay */}
          <path d="M148 22 L202 32 L208 62 L156 56 Z" fill={`url(#accent-${uid})`} />
          <path d="M174 80 L211 70 L213 114 L176 116 Z" fill={`url(#accent-${uid})`} />
          {/* Toe Mudguard & Eyestay */}
          <path d="M32 114 C36 96, 60 88, 90 88 L102 116 L34 118 Z" fill={secondary} />
          <path d="M90 88 L138 34 L154 42 L110 94 Z" fill={secondary} />
          {/* Specular Highlight */}
          <path d="M126 42 L162 32" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
          {/* Metallic Gold NFC Lace Tag */}
          <rect x="82" y="84" width="18" height="7" rx="2.5" fill={`url(#gold-${uid})`} />
          {/* Sculpted Cupsole */}
          <path d="M30 118 L216 114 C219 124, 213 132, 200 134 L38 136 C28 136, 26 126, 30 118 Z" fill={`url(#sole-${uid})`} />
          <path d="M32 132 L212 128 L208 137 L38 140 Z" fill={accent} />
        </g>
      )}

      {sneaker.type === "runner" && (
        <g>
          {/* Aerodynamic Carbon Racer */}
          <path
            d="M24 108 C36 86, 68 72, 106 62 L158 42 C174 36, 190 48, 206 70 L232 90 C236 98, 228 108, 214 110 L34 114 C24 114, 21 111, 24 108 Z"
            fill={`url(#accent-${uid})`}
          />
          <path d="M76 84 L164 58 L194 80 L96 100 Z" fill="#FFFFFF" fillOpacity="0.18" />
          {/* Chunky Sculpted ZoomX-style Foam */}
          <path
            d="M22 112 L222 96 L242 106 L218 128 L146 132 L132 122 L38 128 C24 128, 19 120, 22 112 Z"
            fill={`url(#sole-${uid})`}
          />
          {/* Carbon Plate */}
          <path d="M62 122 L168 110 L220 98 L216 106 L164 118 L66 127 Z" fill="#181B22" />
          <rect x="108" y="64" width="16" height="6" rx="2" fill={`url(#gold-${uid})`} />
        </g>
      )}

      {sneaker.type === "trainer" && (
        <g>
          {/* Muscular Mid-Top Luxury Trainer */}
          <path
            d="M28 112 C34 88, 52 76, 82 70 L128 32 C142 24, 162 34, 184 42 L208 50 L216 104 C218 114, 210 120, 196 120 L38 120 C28 120, 26 116, 28 112 Z"
            fill={secondary}
          />
          <path d="M116 66 L180 54 L200 96 L130 100 Z" fill={`url(#accent-${uid})`} />
          <rect x="76" y="78" width="19" height="7" rx="2.5" fill={`url(#gold-${uid})`} />
          <path d="M26 118 L218 114 C222 124, 216 134, 200 135 L36 135 C26 135, 24 126, 26 118 Z" fill="#232732" />
          <path d="M30 132 L214 128 C212 137, 204 140, 192 140 L40 140 C30 140, 28 136, 30 132 Z" fill="#B8D8EE" fillOpacity="0.88" />
        </g>
      )}

      {sneaker.type === "jogger" && (
        <g>
          {/* Layered Retro-Tech Jogger */}
          <path
            d="M26 106 C32 84, 52 72, 82 66 L134 44 C150 38, 170 50, 194 56 L216 78 C222 92, 220 108, 206 110 L36 112 C26 112, 24 109, 26 106 Z"
            fill={`url(#body-${uid})`}
          />
          <path d="M88 104 C110 82, 152 68, 200 64" fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" />
          <path d="M104 106 C126 88, 162 76, 202 74" fill="none" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" opacity="0.72" />
          <rect x="86" y="68" width="16" height="6" rx="2" fill={`url(#gold-${uid})`} />
          <path
            d="M24 110 L220 104 C226 116, 220 130, 204 132 L154 132 L134 124 L40 132 C26 132, 20 120, 24 110 Z"
            fill={`url(#sole-${uid})`}
          />
          <path d="M28 129 L216 123 L210 134 L36 137 Z" fill={accent} />
        </g>
      )}
    </svg>
  );
}

export function SneakerVisual({
  sneaker,
  size = "md",
  className = "",
  framed = false,
}: SneakerVisualProps) {
  const { theme } = useGamo();
  const basePath = process.env.NODE_ENV === "production" ? "/gamo-app" : "";
  const candidates = sneaker.imageUrl
    ? [sneaker.imageUrl]
    : [
        `${basePath}/sneakers/${sneaker.type}.jpg`,
        `${basePath}/sneakers/${sneaker.type}.png`,
        `${basePath}/sneakers/${sneaker.type}.webp`,
      ];

  const [candidateIdx, setCandidateIdx] = useState(0);

  useEffect(() => {
    setCandidateIdx(0);
  }, [sneaker.type, sneaker.imageUrl]);

  const activeSrc = candidateIdx < candidates.length ? candidates[candidateIdx] : null;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${SIZE_CLASSES[size]} ${
        framed
          ? theme === "light"
            ? "rounded-2xl bg-[#F3F2EE] p-2 ring-1 ring-black/[0.04]"
            : "rounded-2xl bg-[#161922] p-2 ring-1 ring-white/[0.06]"
          : ""
      } ${className}`}
    >
      {activeSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={activeSrc}
          alt={sneaker.name}
          onError={() => setCandidateIdx((i) => i + 1)}
          className={`h-full w-full object-contain transition-transform duration-300 ${
            theme === "light"
              ? "mix-blend-multiply drop-shadow-[0_10px_14px_rgba(17,19,23,0.12)]"
              : "rounded-xl drop-shadow-[0_14px_20px_rgba(0,0,0,0.45)]"
          }`}
        />
      ) : (
        <Sculpted3DFallback sneaker={sneaker} />
      )}
    </div>
  );
}
