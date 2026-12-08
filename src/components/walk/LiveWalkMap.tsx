"use client";

import React, { useMemo, useState } from "react";
import { LocateFixed, Minus, Plus } from "lucide-react";
import type { ThemeMode } from "@/types/gamo";

export interface GeoCoord {
  lat: number;
  lng: number;
}

interface LiveWalkMapProps {
  coords: GeoCoord[];
  theme: ThemeMode;
  demoMode: boolean;
  gpsLabel: string;
}

const TILE_SIZE = 256;

function lngToWorldX(lng: number, zoom: number): number {
  return ((lng + 180) / 360) * Math.pow(2, zoom) * TILE_SIZE;
}

function latToWorldY(lat: number, zoom: number): number {
  const rad = (lat * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    Math.pow(2, zoom) *
    TILE_SIZE
  );
}

export function LiveWalkMap({
  coords,
  theme,
  demoMode,
  gpsLabel,
}: LiveWalkMapProps) {
  const [zoom, setZoom] = useState(16);

  const current = coords[coords.length - 1] ?? { lat: 35.7789, lng: 51.4095 };

  const viewWidth = 360;
  const viewHeight = 200;

  const { tiles, projected } = useMemo(() => {
    const centerWorldX = lngToWorldX(current.lng, zoom);
    const centerWorldY = latToWorldY(current.lat, zoom);
    const centerTileX = Math.floor(centerWorldX / TILE_SIZE);
    const centerTileY = Math.floor(centerWorldY / TILE_SIZE);
    const maxTile = Math.pow(2, zoom);

    const grid: Array<{ key: string; url: string; left: number; top: number }> = [];
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const tx = ((centerTileX + dx) % maxTile + maxTile) % maxTile;
        const ty = centerTileY + dy;
        if (ty < 0 || ty >= maxTile) continue;
        const left = (centerTileX + dx) * TILE_SIZE - centerWorldX + viewWidth / 2;
        const top = (centerTileY + dy) * TILE_SIZE - centerWorldY + viewHeight / 2;
        grid.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`,
          left,
          top,
        });
      }
    }

    const pts = coords.map((c) => ({
      x: lngToWorldX(c.lng, zoom) - centerWorldX + viewWidth / 2,
      y: latToWorldY(c.lat, zoom) - centerWorldY + viewHeight / 2,
    }));

    return { tiles: grid, projected: pts };
  }, [coords, current.lat, current.lng, zoom]);

  const polylineStr = useMemo(
    () => projected.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "),
    [projected]
  );

  const startPt = projected[0];
  const endPt = projected[projected.length - 1];
  const strokeColor = theme === "dark" ? "#22C55E" : "#0D8A4E";

  return (
    <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
      <div className="mb-2 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <LocateFixed size={14} className="text-[var(--accent-kinetic)]" />
          <span className="text-xs font-bold text-[var(--ink-primary)]">
            نقشه زنده مسیر
          </span>
        </div>
        <span className="text-[11px] font-medium text-[var(--ink-muted)]">
          {demoMode ? "پارک ملت تهران (شبیه‌ساز)" : gpsLabel}
        </span>
      </div>

      {/* Slippy Tile Map Viewport */}
      <div
        className="relative h-[200px] w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)]"
        style={{
          backgroundColor: theme === "dark" ? "#14171F" : "#EAEAE5",
        }}
      >
        {/* Subtle fallback grid if offline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              theme === "dark"
                ? "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)"
                : "linear-gradient(to right, rgba(17,19,23,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,19,23,0.07) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Luxury Minimal Map Tiles */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            filter:
              theme === "dark"
                ? "invert(92%) hue-rotate(180deg) saturate(0.25) brightness(0.9)"
                : "grayscale(85%) contrast(0.92) brightness(1.05)",
          }}
        >
          {tiles.map((tile) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={tile.key}
              src={tile.url}
              alt=""
              width={TILE_SIZE}
              height={TILE_SIZE}
              draggable={false}
              className="absolute max-w-none select-none"
              style={{
                left: `${tile.left}px`,
                top: `${tile.top}px`,
                width: `${TILE_SIZE}px`,
                height: `${TILE_SIZE}px`,
              }}
            />
          ))}
        </div>

        {/* Live Route SVG Overlay */}
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-label="مسیر حرکت روی نقشه زنده"
        >
          <polyline
            fill="none"
            stroke={strokeColor}
            strokeOpacity="0.24"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylineStr}
          />
          <polyline
            fill="none"
            stroke={strokeColor}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylineStr}
          />
          {startPt && (
            <circle
              cx={startPt.x}
              cy={startPt.y}
              r="5"
              fill="#9E7332"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          )}
          {endPt && (
            <g>
              <circle
                cx={endPt.x}
                cy={endPt.y}
                r="13"
                fill={strokeColor}
                fillOpacity="0.22"
              />
              <circle
                cx={endPt.x}
                cy={endPt.y}
                r="6.5"
                fill={strokeColor}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
            </g>
          )}
        </svg>

        {/* Zoom Controls */}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(18, z + 1))}
            aria-label="بزرگنمایی نقشه"
            className="grid size-8 place-items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/92 text-[var(--ink-primary)] shadow-xs backdrop-blur-sm transition hover:bg-[var(--bg-surface)]"
          >
            <Plus size={14} />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(14, z - 1))}
            aria-label="کوچک‌نمایی نقشه"
            className="grid size-8 place-items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/92 text-[var(--ink-primary)] shadow-xs backdrop-blur-sm transition hover:bg-[var(--bg-surface)]"
          >
            <Minus size={14} />
          </button>
        </div>

        {/* Live Coordinates Pill */}
        <div
          dir="ltr"
          className="tabular-nums absolute bottom-2 right-2 rounded-lg bg-[var(--bg-surface)]/90 px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)] backdrop-blur-sm"
        >
          {current.lat.toFixed(4)}, {current.lng.toFixed(4)}
        </div>
      </div>
    </div>
  );
}
