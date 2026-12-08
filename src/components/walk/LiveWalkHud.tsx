"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { LiveWalkMap, type GeoCoord } from "@/components/walk/LiveWalkMap";
import {
  calculateWalkPulseReward,
  formatDecimal,
  formatDuration,
  formatNumber,
} from "@/lib/economy";
import { useGamo } from "@/store/gamo";
import type { WalkPoint, WalkRecord } from "@/types/gamo";

interface LiveWalkHudProps {
  onClose: () => void;
  onComplete: (record: WalkRecord) => void;
}

const MELLAT_PARK_START: GeoCoord = { lat: 35.7789, lng: 51.4095 };

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function LiveWalkHud({ onClose, onComplete }: LiveWalkHudProps) {
  const {
    theme,
    activeSneaker,
    energyCurrent,
    streakDays,
    turingScore,
    completeWalkSession,
  } = useGamo();

  const optimalMidSpeed = useMemo(
    () =>
      Number(
        ((activeSneaker.minSpeedKmh + activeSneaker.maxSpeedKmh) / 2).toFixed(1)
      ),
    [activeSneaker.minSpeedKmh, activeSneaker.maxSpeedKmh]
  );

  const [demoMode, setDemoMode] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [currentSpeedKmh, setCurrentSpeedKmh] = useState(optimalMidSpeed);
  const [demoTargetSpeed, setDemoTargetSpeed] = useState(optimalMidSpeed);
  const [gpsStatus, setGpsStatus] = useState<string>("شبیه‌ساز GPS فعال");
  const [coords, setCoords] = useState<GeoCoord[]>([MELLAT_PARK_START]);
  const [points, setPoints] = useState<WalkPoint[]>([
    { x: 50, y: 70, lat: MELLAT_PARK_START.lat, lng: MELLAT_PARK_START.lng },
  ]);

  const demoAngleRef = useRef(0.35);
  const lastGeoRef = useRef<{
    lat: number;
    lon: number;
    time: number;
  } | null>(null);
  const originGeoRef = useRef<{ lat: number; lon: number } | null>(null);

  // Timer + Demo simulation tick
  useEffect(() => {
    if (isPaused) return;

    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);

      if (demoMode) {
        demoAngleRef.current += 0.14;
        const jitter = Math.sin(demoAngleRef.current * 1.7) * 0.25;
        const nextSpeed = Math.max(
          1.2,
          Number((demoTargetSpeed + jitter).toFixed(1))
        );
        setCurrentSpeedKmh(nextSpeed);

        const stepKm = nextSpeed / 3600;
        setDistanceKm((prev) => prev + stepKm);

        // Move along a smooth scenic path in Mellat Park (scaled slightly for clear visual trail)
        const visualDegStep = Math.max(0.000045, stepKm / 24);
        const dLat = Math.sin(demoAngleRef.current * 0.65) * visualDegStep;
        const dLng = Math.cos(demoAngleRef.current * 0.55) * visualDegStep * 1.15;

        setCoords((prev) => {
          const last = prev[prev.length - 1] ?? MELLAT_PARK_START;
          const nextCoord = {
            lat: last.lat + dLat,
            lng: last.lng + dLng,
          };
          return [...prev.slice(-180), nextCoord];
        });

        setPoints((prev) => {
          const last = prev[prev.length - 1] ?? {
            x: 50,
            y: 70,
            lat: MELLAT_PARK_START.lat,
            lng: MELLAT_PARK_START.lng,
          };
          const nextLat = (last.lat ?? MELLAT_PARK_START.lat) + dLat;
          const nextLng = (last.lng ?? MELLAT_PARK_START.lng) + dLng;
          return [
            ...prev.slice(-180),
            {
              x: 50 + (nextLng - MELLAT_PARK_START.lng) * 18000,
              y: 70 - (nextLat - MELLAT_PARK_START.lat) * 18000,
              lat: nextLat,
              lng: nextLng,
            },
          ];
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPaused, demoMode, demoTargetSpeed]);

  // Real GPS watcher when demoMode === false
  useEffect(() => {
    if (demoMode || isPaused) return;

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsStatus("GPS در این مرورگر پشتیبانی نمی‌شود");
      return;
    }

    setGpsStatus("در حال قفل GPS...");
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed } = pos.coords;
        const now = pos.timestamp || Date.now();
        setGpsStatus(`GPS متصل (±${Math.round(accuracy)}m)`);

        if (!originGeoRef.current) {
          originGeoRef.current = { lat: latitude, lon: longitude };
          setCoords([{ lat: latitude, lng: longitude }]);
        } else {
          setCoords((prev) => [...prev.slice(-180), { lat: latitude, lng: longitude }]);
        }

        if (lastGeoRef.current) {
          const deltaKm = haversineKm(
            lastGeoRef.current.lat,
            lastGeoRef.current.lon,
            latitude,
            longitude
          );
          const deltaHours = Math.max(
            (now - lastGeoRef.current.time) / 3600000,
            1 / 3600
          );
          if (deltaKm >= 0.002 && deltaKm < 0.25) {
            setDistanceKm((prev) => prev + deltaKm);
          }
          const derivedSpeed =
            typeof speed === "number" && speed >= 0
              ? speed * 3.6
              : deltaKm / deltaHours;
          setCurrentSpeedKmh(Number(Math.min(25, derivedSpeed).toFixed(1)));
        }

        lastGeoRef.current = { lat: latitude, lon: longitude, time: now };

        const relX =
          50 + (longitude - originGeoRef.current.lon) * 18000;
        const relY =
          70 - (latitude - originGeoRef.current.lat) * 18000;
        setPoints((prev) => [
          ...prev.slice(-180),
          { x: relX, y: relY, lat: latitude, lng: longitude },
        ]);
      },
      (err) => {
        setGpsStatus(
          err.code === 1
            ? "دسترسی مکان مسدود است — از شبیه‌ساز استفاده کنید"
            : "سیگنال GPS ضعیف است"
        );
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1500,
        timeout: 10000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [demoMode, isPaused]);

  // Derived metrics
  const avgSpeedKmh = useMemo(() => {
    if (elapsedSec <= 0) return currentSpeedKmh;
    const avg = distanceKm / (elapsedSec / 3600);
    return avg > 0.1 ? Number(avg.toFixed(1)) : currentSpeedKmh;
  }, [distanceKm, elapsedSec, currentSpeedKmh]);

  // Burn ~0.2 energy per minute of active walk (capped at available energy)
  const energyBurned = useMemo(() => {
    const raw = (elapsedSec / 60) * 0.2;
    return Number(Math.min(energyCurrent, raw).toFixed(2));
  }, [elapsedSec, energyCurrent]);

  const livePulse = useMemo(() => {
    if (elapsedSec < 2) return 0;
    return calculateWalkPulseReward({
      energySpent: energyBurned > 0 ? energyBurned : 0.25,
      sneaker: activeSneaker,
      avgSpeedKmh,
      streakDays,
    });
  }, [elapsedSec, energyBurned, activeSneaker, avgSpeedKmh, streakDays]);

  const inOptimalZone =
    currentSpeedKmh >= activeSneaker.minSpeedKmh &&
    currentSpeedKmh <= activeSneaker.maxSpeedKmh;

  const gaugeMax = Math.max(16, activeSneaker.maxSpeedKmh + 4);
  const zoneLeftPct = (activeSneaker.minSpeedKmh / gaugeMax) * 100;
  const zoneWidthPct =
    ((activeSneaker.maxSpeedKmh - activeSneaker.minSpeedKmh) / gaugeMax) * 100;
  const markerLeftPct = Math.min(98, Math.max(2, (currentSpeedKmh / gaugeMax) * 100));
  const smacHealthy = turingScore >= 81;

  const handleFinishWalk = () => {
    const record = completeWalkSession({
      distanceKm: Math.max(0.02, Number(distanceKm.toFixed(2))),
      durationSec: Math.max(5, elapsedSec),
      avgSpeedKmh,
      energySpent: energyBurned > 0 ? Number(energyBurned.toFixed(2)) : 0,
      points,
    });
    onComplete(record);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
      role="dialog"
      aria-modal="true"
      aria-label="صفحه حرکت زنده"
    >
      <div className="mx-auto flex h-full w-full max-w-[430px] flex-col justify-between overflow-y-auto px-4 pb-6 pt-4">
        {/* Top Status Bar */}
        <header className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2">
              <span
                className="h-2.5 w-2.5 rounded-full bg-[var(--accent-kinetic)]"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold text-[var(--ink-primary)]">
                {demoMode ? "شبیه‌ساز GPS" : gpsStatus}
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: smacHealthy
                    ? "var(--accent-kinetic)"
                    : "var(--accent-danger)",
                }}
                aria-hidden="true"
              />
              <span className="tabular-nums text-xs font-bold text-[var(--ink-secondary)]">
                SMAC {formatNumber(turingScore)}/120
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setDemoMode((prev) => !prev);
                lastGeoRef.current = null;
                originGeoRef.current = null;
              }}
              className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--ink-secondary)] transition hover:bg-[var(--bg-elevated)]"
            >
              <span className="text-[var(--accent-luxury)]">●</span>
              <span>
                {demoMode
                  ? "شبیه‌ساز فعال (تغییر به GPS واقعی)"
                  : "GPS واقعی فعال (تغییر به شبیه‌ساز)"}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="انصراف از حرکت"
              className="flex min-h-[42px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
            >
              انصراف
            </button>
          </div>
        </header>

        {/* Hero Telemetry + Live Map */}
        <main className="my-3 flex flex-col gap-3.5">
          {/* Real Live Slippy Map */}
          <LiveWalkMap
            coords={coords}
            theme={theme}
            demoMode={demoMode}
            gpsLabel={gpsStatus}
          />

          {/* Distance & Timer */}
          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  مسافت طی‌شده
                </p>
                <div className="mt-1 flex items-baseline gap-2" dir="ltr">
                  <span className="tabular-nums text-[44px] font-black leading-none tracking-tight text-[var(--ink-primary)]">
                    {formatDecimal(distanceKm, 2)}
                  </span>
                  <span className="text-base font-extrabold text-[var(--accent-kinetic)]">
                    km
                  </span>
                </div>
              </div>

              <div className="text-left" dir="ltr">
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  TIME
                </p>
                <p className="tabular-nums mt-1 text-2xl font-extrabold text-[var(--ink-primary)]">
                  {formatDuration(elapsedSec)}
                </p>
              </div>
            </div>

            {/* Live Optimal Speed Zone Bar */}
            <div className="mt-4 border-t border-[var(--border-hairline)] pt-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-medium text-[var(--ink-muted)]">
                    سرعت:
                  </span>
                  <span
                    dir="ltr"
                    className="tabular-nums text-lg font-black"
                    style={{
                      color: inOptimalZone
                        ? "var(--accent-kinetic)"
                        : "var(--accent-danger)",
                    }}
                  >
                    {formatDecimal(currentSpeedKmh, 1)} km/h
                  </span>
                </div>

                <span
                  className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                  style={{
                    backgroundColor: inOptimalZone
                      ? "rgba(13, 138, 78, 0.14)"
                      : "rgba(217, 45, 32, 0.14)",
                    color: inOptimalZone
                      ? "var(--accent-kinetic)"
                      : "var(--accent-danger)",
                  }}
                >
                  {inOptimalZone
                    ? `بازه طلایی (${activeSneaker.minSpeedKmh}–${activeSneaker.maxSpeedKmh})`
                    : `خارج از بازه (${activeSneaker.minSpeedKmh}–${activeSneaker.maxSpeedKmh})`}
                </span>
              </div>

              <div
                dir="ltr"
                className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]"
              >
                <div
                  className="absolute top-0 bottom-0 rounded-full opacity-35"
                  style={{
                    left: `${zoneLeftPct}%`,
                    width: `${zoneWidthPct}%`,
                    backgroundColor: "var(--accent-kinetic)",
                  }}
                />
                <div
                  className="absolute top-0 bottom-0 w-2 -translate-x-1/2 rounded-full transition-all duration-200"
                  style={{
                    left: `${markerLeftPct}%`,
                    backgroundColor: inOptimalZone
                      ? "var(--accent-kinetic)"
                      : "var(--accent-danger)",
                  }}
                />
              </div>

              {demoMode && (
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    تنظیم سرعت شبیه‌ساز:
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDemoTargetSpeed((s) =>
                          Math.max(1.5, Number((s - 0.8).toFixed(1)))
                        )
                      }
                      aria-label="کاهش سرعت شبیه‌ساز"
                      className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-sm font-bold text-[var(--ink-primary)]"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDemoTargetSpeed((s) =>
                          Math.min(18, Number((s + 0.8).toFixed(1)))
                        )
                      }
                      aria-label="افزایش سرعت شبیه‌ساز"
                      className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-sm font-bold text-[var(--ink-primary)]"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Energy & Live PULSE Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                انرژی مصرف‌شده
              </p>
              <p className="tabular-nums mt-1 text-xl font-black text-[var(--ink-primary)]">
                {formatDecimal(energyBurned, 2)}
              </p>
              <p className="tabular-nums mt-0.5 text-[11px] text-[var(--ink-muted)]">
                از {formatDecimal(energyCurrent, 1)} انرژی موجود
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                پاداش زنده
              </p>
              <p
                dir="ltr"
                className="tabular-nums mt-1 text-right text-xl font-black text-[var(--accent-kinetic)]"
              >
                +{formatNumber(livePulse)} PULSE
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[var(--accent-luxury)]">
                {activeSneaker.name}
              </p>
            </div>
          </div>
        </main>

        {/* Bottom Controls */}
        <footer className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="flex min-h-[54px] min-w-[104px] items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-sm font-bold text-[var(--ink-primary)] transition hover:bg-[var(--bg-elevated)]"
          >
            {isPaused ? "ادامه" : "توقف موقت"}
          </button>

          <button
            type="button"
            onClick={handleFinishWalk}
            className="flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent-kinetic)] px-5 text-base font-extrabold text-[var(--accent-on-kinetic)] transition active:scale-[0.99]"
          >
            <span>توقف و پایان حرکت</span>
          </button>
        </footer>
      </div>
    </div>
  );
}

export default LiveWalkHud;
