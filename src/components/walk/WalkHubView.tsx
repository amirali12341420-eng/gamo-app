"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Clock, HelpCircle, Play, Sparkles, X, Zap } from "lucide-react";
import { openGamoTour } from "@/components/layout/OnboardingTour";
import { SneakerVisual } from "@/components/sneakers/SneakerVisual";
import { LiveWalkHud } from "@/components/walk/LiveWalkHud";
import { StoryCardModal } from "@/components/walk/StoryCardModal";
import {
  formatDecimal,
  formatDuration,
  formatNumber,
  getFitnessMultiplier,
  SNEAKER_RARITY_LABELS,
  SNEAKER_TYPE_LABELS,
} from "@/lib/economy";
import { useGamo } from "@/store/gamo";
import type { WalkRecord } from "@/types/gamo";

export function WalkHubView() {
  const {
    theme,
    sneakers,
    activeSneaker,
    setActiveSneakerId,
    energyCurrent,
    energyMax,
    pulseBalance,
    streakDays,
    walkHistory,
    setActiveTab,
  } = useGamo();

  const [isWalking, setIsWalking] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<WalkRecord | null>(null);

  const fitness = getFitnessMultiplier(streakDays);
  const energyPct = energyMax > 0 ? Math.min(100, (energyCurrent / energyMax) * 100) : 0;
  const dailyPulseCap = 300;
  const todayPulse = Math.min(dailyPulseCap, Math.round((pulseBalance % 240) + 45));
  const pulsePct = Math.min(100, (todayPulse / dailyPulseCap) * 100);

  const activeIdx = Math.max(
    0,
    sneakers.findIndex((s) => s.id === activeSneaker.id)
  );

  const cycleSneaker = (dir: -1 | 1) => {
    if (sneakers.length <= 1) return;
    const nextIdx = (activeIdx + dir + sneakers.length) % sneakers.length;
    setActiveSneakerId(sneakers[nextIdx].id);
  };

  return (
    <div className="flex min-h-[calc(100dvh-156px)] flex-col justify-between gap-5 py-1">
      {/* 1. Gallery-Lit 3D Sneaker Stage */}
      <section aria-label="کفش فعال" className="flex flex-col items-center">
        <div
          className="relative flex w-full flex-col items-center overflow-hidden rounded-[32px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 pb-5 pt-4 shadow-[0_12px_32px_rgba(17,19,23,0.04)]"
        >
          {/* Minimal Floating Header Badges */}
          <div className="z-10 flex w-full items-center justify-between">
            <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 px-3 py-1 text-[11px] font-bold text-[var(--accent-luxury)] backdrop-blur-xs">
              {SNEAKER_RARITY_LABELS[activeSneaker.rarity]}
            </span>
            <span className="tabular-nums rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 px-3 py-1 text-[11px] font-extrabold text-[var(--ink-primary)] backdrop-blur-xs">
              LVL {formatNumber(activeSneaker.level)}
            </span>
          </div>

          {/* Warm Studio Pedestal Backdrop */}
          <div
            className={`relative mt-3 flex w-full items-center justify-between rounded-[26px] px-1 py-3 ${
              theme === "light" ? "bg-[#F3F2EE]" : "bg-[#141720]"
            }`}
            style={{
              backgroundImage: `radial-gradient(ellipse 68% 60% at 50% 48%, ${activeSneaker.accentHex}1F, transparent 72%)`,
            }}
          >
            <button
              type="button"
              onClick={() => cycleSneaker(-1)}
              disabled={sneakers.length <= 1}
              aria-label="کفش قبلی"
              className="z-10 grid size-10 shrink-0 place-items-center rounded-full bg-[var(--bg-surface)]/80 text-[var(--ink-secondary)] shadow-xs backdrop-blur-xs transition hover:text-[var(--ink-primary)] disabled:opacity-25"
            >
              <ChevronRight size={19} strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={() => setShowDetails(true)}
              aria-label="مشاهده جزئیات کفش"
              className="flex flex-1 flex-col items-center transition duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <SneakerVisual sneaker={activeSneaker} size="xl" />
            </button>

            <button
              type="button"
              onClick={() => cycleSneaker(1)}
              disabled={sneakers.length <= 1}
              aria-label="کفش بعدی"
              className="z-10 grid size-10 shrink-0 place-items-center rounded-full bg-[var(--bg-surface)]/80 text-[var(--ink-secondary)] shadow-xs backdrop-blur-xs transition hover:text-[var(--ink-primary)] disabled:opacity-25"
            >
              <ChevronLeft size={19} strokeWidth={1.7} />
            </button>
          </div>

          {/* Sneaker Identity & Speed Pill */}
          <div className="mt-4 flex flex-col items-center text-center">
            <h1 className="text-[19px] font-black tracking-tight text-[var(--ink-primary)]">
              {activeSneaker.name}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--ink-muted)]">
              <span className="font-semibold text-[var(--ink-secondary)]">
                {SNEAKER_TYPE_LABELS[activeSneaker.type]}
              </span>
              {activeSneaker.colorway && (
                <>
                  <span>·</span>
                  <span>{activeSneaker.colorway}</span>
                </>
              )}
              <span>·</span>
              <span
                dir="ltr"
                className="tabular-nums rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]"
              >
                {activeSneaker.minSpeedKmh}–{activeSneaker.maxSpeedKmh} km/h
              </span>
            </div>

            {/* Carousel Dots + Stats Trigger */}
            <div className="mt-3 flex items-center gap-3">
              {sneakers.length > 1 && (
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {sneakers.map((s, idx) => (
                    <span
                      key={s.id}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeIdx
                          ? "w-4 bg-[var(--ink-primary)]"
                          : "w-1.5 bg-[var(--ink-muted)]/35"
                      }`}
                    />
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                className="text-[11px] font-semibold text-[var(--accent-luxury)] underline-offset-4 hover:underline"
              >
                آمار کفش
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Two Ultra-Clean Progress Bars (Energy + Daily PULSE Cap) */}
      <section aria-label="وضعیت انرژی و پاداش" className="flex flex-col gap-3.5 px-1">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
              <Zap size={14} strokeWidth={1.8} className="text-[var(--accent-kinetic)]" />
              <span>انرژی روزانه</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="tabular-nums rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-luxury)]">
                {fitness.label}
              </span>
              <span dir="ltr" className="tabular-nums font-bold text-[var(--ink-primary)]">
                {formatDecimal(energyCurrent, 1)} / {formatDecimal(energyMax, 1)}
              </span>
            </div>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--accent-kinetic)] transition-all duration-300"
              style={{ width: `${energyPct}%` }}
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-[var(--ink-secondary)]">
              <Sparkles size={14} strokeWidth={1.6} className="text-[var(--accent-luxury)]" />
              <span>سقف پالس امروز</span>
            </span>
            <span dir="ltr" className="tabular-nums font-semibold text-[var(--ink-secondary)]">
              {formatNumber(todayPulse)} / {formatNumber(dailyPulseCap)} PULSE
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--accent-luxury)] transition-all duration-300"
              style={{ width: `${pulsePct}%` }}
            />
          </div>
        </div>
      </section>

      {/* 3. Primary Action + Quiet Secondary Links */}
      <section aria-label="شروع حرکت" className="flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={() => setIsWalking(true)}
          className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-full bg-[var(--accent-kinetic)] px-6 text-base font-extrabold text-[var(--accent-on-kinetic)] shadow-[0_10px_24px_rgba(13,138,78,0.22)] transition active:scale-[0.98]"
        >
          <Play size={18} fill="currentColor" strokeWidth={1.5} />
          <span>شروع حرکت</span>
        </button>

        <div className="flex items-center justify-center gap-5 text-xs text-[var(--ink-muted)]">
          <button
            type="button"
            onClick={openGamoTour}
            className="flex min-h-10 items-center gap-1.5 font-medium transition hover:text-[var(--ink-primary)]"
          >
            <HelpCircle size={14} strokeWidth={1.5} />
            <span>چطور کار می‌کند؟</span>
          </button>
          <span className="h-3 w-px bg-[var(--border-hairline)]" aria-hidden />
          <button
            type="button"
            onClick={() => setShowHistory(true)}
            className="flex min-h-10 items-center gap-1.5 font-medium transition hover:text-[var(--ink-primary)]"
          >
            <Clock size={14} strokeWidth={1.5} />
            <span>تاریخچه ({formatNumber(walkHistory.length)})</span>
          </button>
        </div>
      </section>

      {/* Progressive Disclosure Sheet: Active Sneaker Stats */}
      {showDetails && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="جزئیات کفش فعال"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-xs"
          onClick={() => setShowDetails(false)}
        >
          <div
            className="w-full max-w-[430px] rounded-t-3xl border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[var(--ink-primary)]">
                  {activeSneaker.name}
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  سطح {formatNumber(activeSneaker.level)} · {SNEAKER_TYPE_LABELS[activeSneaker.type]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                aria-label="بستن"
                className="grid size-11 place-items-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-elevated)]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                { label: "بهره‌وری", value: activeSneaker.stats.efficiency },
                { label: "شانس", value: activeSneaker.stats.luck },
                { label: "استایل", value: activeSneaker.stats.charm },
                { label: "کارما", value: activeSneaker.stats.karma },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
                >
                  <span className="text-[11px] text-[var(--ink-muted)]">{stat.label}</span>
                  <p className="tabular-nums mt-1 text-lg font-extrabold text-[var(--ink-primary)]">
                    {formatNumber(stat.value)}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowDetails(false);
                setActiveTab("sneakers");
              }}
              className="mt-5 min-h-12 w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-bold text-[var(--ink-primary)] transition hover:border-[var(--accent-luxury)]"
            >
              مدیریت و ارتقای کفش در کمد
            </button>
          </div>
        </div>
      )}

      {/* Progressive Disclosure Sheet: Recent Walks */}
      {showHistory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تاریخچه حرکت‌ها"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-xs"
          onClick={() => setShowHistory(false)}
        >
          <div
            className="max-h-[75dvh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[var(--ink-primary)]">
                تاریخچه حرکت‌ها
              </h2>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                aria-label="بستن"
                className="grid size-11 place-items-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-elevated)]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {walkHistory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setShowHistory(false);
                    setSelectedRecord(item);
                  }}
                  className="flex min-h-[60px] w-full items-center justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3 text-right transition hover:border-[var(--accent-luxury)]/50"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span dir="ltr" className="tabular-nums text-sm font-extrabold text-[var(--ink-primary)]">
                        {formatDecimal(item.distanceKm, 2)} km
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)]">· {item.dateLabel}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                      <span className="tabular-nums">{formatDuration(item.durationSec)}</span> ·{" "}
                      <span dir="ltr" className="tabular-nums">{formatDecimal(item.avgSpeedKmh, 1)} km/h</span>
                    </p>
                  </div>
                  <span dir="ltr" className="tabular-nums text-xs font-extrabold text-[var(--accent-luxury)]">
                    +{formatNumber(item.pulseEarned)} PULSE
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Live GPS HUD with Real Map */}
      {isWalking && (
        <LiveWalkHud
          onClose={() => setIsWalking(false)}
          onComplete={(record) => {
            setIsWalking(false);
            setSelectedRecord(record);
          }}
        />
      )}

      {/* Luxury Instagram Story Card Modal */}
      {selectedRecord && (
        <StoryCardModal
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </div>
  );
}

export default WalkHubView;
