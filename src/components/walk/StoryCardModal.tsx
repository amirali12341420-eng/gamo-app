"use client";

import React, { useMemo, useState } from "react";
import {
  formatDecimal,
  formatDuration,
  formatNumber,
  SNEAKER_RARITY_LABELS,
} from "@/lib/economy";
import { useGamo } from "@/store/gamo";
import type { WalkPoint, WalkRecord } from "@/types/gamo";

interface StoryCardModalProps {
  record: WalkRecord;
  onClose: () => void;
}

function normalizePoints(
  points: WalkPoint[],
  width: number,
  height: number,
  padding: number
): Array<{ x: number; y: number }> {
  const source =
    points.length >= 2
      ? points
      : [
          { x: 10, y: 70 },
          { x: 35, y: 55 },
          { x: 60, y: 40 },
          { x: 85, y: 20 },
        ];

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const p of source) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const spanX = Math.max(1e-6, maxX - minX);
  const spanY = Math.max(1e-6, maxY - minY);
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;
  const scale = Math.min(innerW / spanX, innerH / spanY);
  const offsetX = padding + (innerW - spanX * scale) / 2;
  const offsetY = padding + (innerH - spanY * scale) / 2;

  return source.map((p) => ({
    x: offsetX + (p.x - minX) * scale,
    y: offsetY + (p.y - minY) * scale,
  }));
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function StoryCardModal({ record, onClose }: StoryCardModalProps) {
  const { user } = useGamo();
  const [exporting, setExporting] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const displayName = user.fullName || "دونده گامو";
  const displayHandle = `@${user.username || "gamo_runner"}`;
  const initials = displayName.trim().slice(0, 1).toUpperCase();

  const svgPoints = useMemo(
    () => normalizePoints(record.points, 280, 140, 18),
    [record.points]
  );

  const polylineStr = useMemo(
    () => svgPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "),
    [svgPoints]
  );

  const startPt = svgPoints[0];
  const endPt = svgPoints[svgPoints.length - 1];
  const rarityLabel = SNEAKER_RARITY_LABELS[record.sneakerRarity];

  const handleDownloadPng = async () => {
    if (exporting) return;
    setExporting(true);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setExporting(false);
        return;
      }

      // 1. Matte obsidian luxury background
      const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
      bgGrad.addColorStop(0, "#08090C");
      bgGrad.addColorStop(0.55, "#111318");
      bgGrad.addColorStop(1, "#08090C");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1080, 1920);

      // Subtle emerald athletic glow at top-right
      const glow = ctx.createRadialGradient(840, 260, 20, 840, 260, 520);
      glow.addColorStop(0, "rgba(34, 197, 94, 0.14)");
      glow.addColorStop(1, "rgba(34, 197, 94, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1080, 1920);

      // Subtle champagne gold glow at bottom-left
      const goldGlow = ctx.createRadialGradient(220, 1620, 20, 220, 1620, 480);
      goldGlow.addColorStop(0, "rgba(212, 184, 134, 0.12)");
      goldGlow.addColorStop(1, "rgba(212, 184, 134, 0)");
      ctx.fillStyle = goldGlow;
      ctx.fillRect(0, 0, 1080, 1920);

      // Outer architectural frame
      ctx.strokeStyle = "rgba(255, 255, 255, 0.10)";
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 48, 48, 984, 1824, 44);
      ctx.stroke();

      // 2. Top Header: GAMO Wordmark + GAMO CLUB Seal
      ctx.fillStyle = "#F5F5F3";
      ctx.font = "900 64px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("GAMO", 104, 154);

      ctx.fillStyle = "#8A8F9D";
      ctx.font = "500 26px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("GPS VERIFIED RUN", 104, 198);

      // Champagne-gold GAMO CLUB seal pill
      ctx.strokeStyle = "#D4B886";
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, 686, 104, 290, 68, 34);
      ctx.stroke();
      ctx.fillStyle = "rgba(212, 184, 134, 0.12)";
      ctx.fill();

      ctx.fillStyle = "#D4B886";
      ctx.font = "700 26px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("GAMO CLUB", 831, 147);

      // 2.5 User Identity Strip (Avatar + Full Name + @username)
      ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
      drawRoundedRect(ctx, 96, 232, 888, 118, 28);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
      ctx.lineWidth = 2;
      ctx.stroke();

      const avatarCenterX = 162;
      const avatarCenterY = 291;
      const avatarRadius = 40;
      const avatarImg = user.avatarDataUrl
        ? await loadImage(user.avatarDataUrl)
        : null;

      if (avatarImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(avatarCenterX, avatarCenterY, avatarRadius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(
          avatarImg,
          avatarCenterX - avatarRadius,
          avatarCenterY - avatarRadius,
          avatarRadius * 2,
          avatarRadius * 2
        );
        ctx.restore();
        ctx.strokeStyle = "#D4B886";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(avatarCenterX, avatarCenterY, avatarRadius, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(212, 184, 134, 0.18)";
        ctx.beginPath();
        ctx.arc(avatarCenterX, avatarCenterY, avatarRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#D4B886";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = "#D4B886";
        ctx.font = "800 34px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(initials, avatarCenterX, avatarCenterY + 12);
      }

      ctx.textAlign = "left";
      ctx.fillStyle = "#F5F5F3";
      ctx.font = "800 38px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(displayName, 224, 286);

      ctx.fillStyle = "#8A8F9D";
      ctx.font = "600 26px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(`${displayHandle}  •  ${user.city || "تهران"}`, 224, 326);

      // 3. Route Map Panel
      ctx.fillStyle = "rgba(25, 28, 36, 0.72)";
      drawRoundedRect(ctx, 96, 382, 888, 500, 36);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
      ctx.lineWidth = 1.5;
      for (let gx = 196; gx < 960; gx += 120) {
        ctx.beginPath();
        ctx.moveTo(gx, 402);
        ctx.lineTo(gx, 862);
        ctx.stroke();
      }
      for (let gy = 462; gy < 860; gy += 110) {
        ctx.beginPath();
        ctx.moveTo(116, gy);
        ctx.lineTo(964, gy);
        ctx.stroke();
      }

      const canvasRoute = normalizePoints(record.points, 888, 500, 82);
      ctx.save();
      ctx.translate(96, 382);

      ctx.strokeStyle = "rgba(34, 197, 94, 0.28)";
      ctx.lineWidth = 20;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      canvasRoute.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      ctx.strokeStyle = "#22C55E";
      ctx.lineWidth = 8;
      ctx.beginPath();
      canvasRoute.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      const cStart = canvasRoute[0];
      const cEnd = canvasRoute[canvasRoute.length - 1];
      ctx.fillStyle = "#D4B886";
      ctx.beginPath();
      ctx.arc(cStart.x, cStart.y, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#22C55E";
      ctx.beginPath();
      ctx.arc(cEnd.x, cEnd.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#08090C";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      // 4. Hero Distance Telemetry
      ctx.textAlign = "left";
      ctx.fillStyle = "#8A8F9D";
      ctx.font = "600 28px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("DISTANCE", 104, 976);

      ctx.fillStyle = "#F5F5F3";
      ctx.font = "900 152px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(formatDecimal(record.distanceKm, 2), 100, 1118);

      ctx.fillStyle = "#22C55E";
      ctx.font = "800 44px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("KM", 470, 1118);

      // 5. Three Secondary Metrics Grid
      const metrics = [
        { label: "AVG PACE", value: `${formatDecimal(record.avgSpeedKmh, 1)} km/h` },
        { label: "DURATION", value: formatDuration(record.durationSec) },
        { label: "REWARD", value: `+${formatNumber(record.pulseEarned)} PULSE`, highlight: true },
      ];

      metrics.forEach((m, index) => {
        const boxX = 96 + index * 304;
        const boxY = 1196;
        ctx.fillStyle = "rgba(25, 28, 36, 0.85)";
        drawRoundedRect(ctx, boxX, boxY, 280, 206, 28);
        ctx.fill();
        ctx.strokeStyle = m.highlight
          ? "rgba(34, 197, 94, 0.35)"
          : "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#8A8F9D";
        ctx.font = "600 24px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(m.label, boxX + 28, boxY + 60);

        ctx.fillStyle = m.highlight ? "#22C55E" : "#F5F5F3";
        ctx.font = "800 40px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(m.value, boxX + 28, boxY + 142);
      });

      // 6. Active Sneaker Footer Card
      ctx.fillStyle = "rgba(25, 28, 36, 0.72)";
      drawRoundedRect(ctx, 96, 1468, 888, 176, 30);
      ctx.fill();
      ctx.strokeStyle = "rgba(212, 184, 134, 0.32)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#D4B886";
      ctx.font = "700 26px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(`ACTIVE SNEAKER  •  ${record.sneakerRarity.toUpperCase()}`, 136, 1532);

      ctx.fillStyle = "#F5F5F3";
      ctx.font = "700 42px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(record.sneakerName, 136, 1598);

      // 7. Bottom Footer Signature
      ctx.fillStyle = "#8A8F9D";
      ctx.font = "500 26px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`GAMO.RUN  •  ${record.dateLabel}`, 104, 1780);

      ctx.fillStyle = "#D4B886";
      ctx.textAlign = "right";
      ctx.font = "700 26px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("1080 × 1920 STORY EDITION", 976, 1780);

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `gamo-story-${record.id}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2600);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="کارت استوری اینستاگرام گامو"
    >
      <div className="flex max-h-[94dvh] w-full max-w-[390px] flex-col gap-3">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white">
            کارت استوری حرکت
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن کارت استوری"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/15 bg-black/40 text-white transition hover:bg-white/10"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* 9:16 Luxury Glass Story Card Preview */}
        <div
          dir="ltr"
          className="relative mx-auto flex aspect-[9/16] w-full max-w-[320px] flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 bg-[#08090C] p-4 text-[#F5F5F3]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 85% 15%, rgba(34,197,94,0.14), transparent 45%), radial-gradient(circle at 15% 88%, rgba(212,184,134,0.12), transparent 45%)",
          }}
        >
          {/* Card Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div>
              <p className="text-base font-black tracking-widest text-[#F5F5F3]">
                GAMO
              </p>
              <p className="text-[9px] font-medium tracking-wider text-[#8A8F9D]">
                GPS VERIFIED RUN
              </p>
            </div>
            <span className="rounded-full border border-[#D4B886]/60 bg-[#D4B886]/10 px-2.5 py-1 text-[9px] font-bold tracking-wider text-[#D4B886]">
              GAMO CLUB
            </span>
          </div>

          {/* User Identity Row (Avatar + Full Name + @username) */}
          <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2">
            {user.avatarDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarDataUrl}
                alt={displayName}
                className="size-8 shrink-0 rounded-full border border-[#D4B886]/70 object-cover"
              />
            ) : (
              <div className="grid size-8 shrink-0 place-items-center rounded-full border border-[#D4B886]/60 bg-[#D4B886]/15 text-xs font-extrabold text-[#D4B886]">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-xs font-extrabold text-[#F5F5F3]">
                {displayName}
              </p>
              <p className="truncate text-[10px] font-medium text-[#8A8F9D]">
                {displayHandle} · {user.city || "تهران"}
              </p>
            </div>
          </div>

          {/* SVG Route Polyline */}
          <div className="relative my-2 flex flex-1 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-2.5 backdrop-blur-sm">
            <svg
              viewBox="0 0 280 140"
              className="h-full w-full"
              aria-label="مسیر حرکت روی نقشه"
            >
              <polyline
                fill="none"
                stroke="rgba(34, 197, 94, 0.25)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylineStr}
              />
              <polyline
                fill="none"
                stroke="#22C55E"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylineStr}
              />
              {startPt && (
                <circle cx={startPt.x} cy={startPt.y} r="4.5" fill="#D4B886" />
              )}
              {endPt && (
                <circle
                  cx={endPt.x}
                  cy={endPt.y}
                  r="5.5"
                  fill="#22C55E"
                  stroke="#08090C"
                  strokeWidth="2"
                />
              )}
            </svg>
          </div>

          {/* Distance Hero */}
          <div className="mb-1.5">
            <p className="text-[9px] font-semibold tracking-widest text-[#8A8F9D]">
              DISTANCE
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className="tabular-nums text-[38px] font-black leading-none text-[#F5F5F3]">
                {formatDecimal(record.distanceKm, 2)}
              </span>
              <span className="text-xs font-extrabold text-[#22C55E]">KM</span>
            </div>
          </div>

          {/* Telemetry Row */}
          <div className="grid grid-cols-3 gap-1.5">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2">
              <p className="text-[9px] font-semibold text-[#8A8F9D]">PACE</p>
              <p className="tabular-nums mt-0.5 text-[11px] font-extrabold text-[#F5F5F3]">
                {formatDecimal(record.avgSpeedKmh, 1)} km/h
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2">
              <p className="text-[9px] font-semibold text-[#8A8F9D]">TIME</p>
              <p className="tabular-nums mt-0.5 text-[11px] font-extrabold text-[#F5F5F3]">
                {formatDuration(record.durationSec)}
              </p>
            </div>
            <div className="rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-2">
              <p className="text-[9px] font-semibold text-[#22C55E]">PULSE</p>
              <p className="tabular-nums mt-0.5 text-[11px] font-extrabold text-[#22C55E]">
                +{formatNumber(record.pulseEarned)}
              </p>
            </div>
          </div>

          {/* Sneaker Tier Footer */}
          <div
            dir="rtl"
            className="mt-2 flex items-center justify-between rounded-xl border border-[#D4B886]/30 bg-white/[0.03] px-3 py-2"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#F5F5F3]">
                {record.sneakerName}
              </p>
              <p className="text-[10px] text-[#8A8F9D]">{record.dateLabel}</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#D4B886]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#D4B886]">
              {rarityLabel}
            </span>
          </div>
        </div>

        {/* Download CTA */}
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={exporting}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-kinetic)] px-4 text-sm font-extrabold text-[var(--accent-on-kinetic)] transition active:scale-[0.99] disabled:opacity-60"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" x2="12" y1="15" y2="3" />
          </svg>
          <span>
            {downloaded
              ? "تصویر 1080×1920 ذخیره شد ✓"
              : exporting
                ? "در حال ساخت تصویر..."
                : "دانلود کارت استوری (PNG)"}
          </span>
        </button>
      </div>
    </div>
  );
}

export default StoryCardModal;
