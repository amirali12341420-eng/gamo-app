"use client";

import { ArrowRight, Crown, HelpCircle, LogIn } from "lucide-react";
import { openGamoTour } from "@/components/layout/OnboardingTour";
import { formatNumber } from "@/lib/economy";
import { useGamo } from "@/store/gamo";
import type { AppTab } from "@/types/gamo";

const PAGE_TITLES: Record<AppTab, string> = {
  walk: "گامو",
  sneakers: "کمد کفش‌ها",
  challenges: "چالش‌ها",
  market: "فروشگاه",
  club: "کلاب و پروفایل",
};

export function TopLuxuryBar() {
  const {
    activeTab,
    setActiveTab,
    pulseBalance,
    turingScore,
    user,
    setAuthModalOpen,
  } = useGamo();
  const healthy = turingScore >= 81;
  const isClub = activeTab === "club";

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 px-4 backdrop-blur-md">
      {/* Right: Clear Location / Brand */}
      <div className="flex min-w-0 items-center gap-2">
        {isClub ? (
          <button
            type="button"
            onClick={() => setActiveTab("walk")}
            aria-label="بازگشت به حرکت"
            className="grid size-11 -ms-2 place-items-center rounded-full text-[var(--ink-primary)] transition hover:bg-[var(--bg-elevated)]"
          >
            <ArrowRight size={18} strokeWidth={1.5} />
          </button>
        ) : null}
        <div className="flex flex-col leading-none">
          <span className="truncate text-[17px] font-extrabold tracking-tight text-[var(--ink-primary)]">
            {PAGE_TITLES[activeTab]}
          </span>
          {activeTab === "walk" && (
            <span className="mt-0.5 text-[9px] font-semibold tracking-[0.26em] text-[var(--accent-luxury)]">
              GAMO CLUB
            </span>
          )}
        </div>
      </div>

      {/* Left: Balance Pill + Login/Help + Profile Avatar */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("market")}
          aria-label="موجودی پالس و فروشگاه"
          className="flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 transition hover:border-[var(--accent-luxury)]/50"
        >
          <span className="tabular-nums text-xs font-bold text-[var(--ink-primary)]">
            {formatNumber(pulseBalance)}
          </span>
          <span className="text-[10px] font-bold text-[var(--accent-luxury)]">
            PULSE
          </span>
        </button>

        {!user.isLoggedIn ? (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            aria-label="ورود یا ثبت‌نام"
            className="flex h-9 items-center gap-1 rounded-full bg-[var(--accent-kinetic)] px-3 text-[11px] font-bold text-[var(--accent-on-kinetic)] transition active:scale-[0.98]"
          >
            <LogIn size={13} strokeWidth={2} />
            <span>ورود</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={openGamoTour}
            aria-label="راهنمای اپ"
            className="grid size-10 place-items-center rounded-full text-[var(--ink-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]"
          >
            <HelpCircle size={18} strokeWidth={1.5} />
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveTab(isClub ? "walk" : "club")}
          aria-label="کلاب، پروفایل و تنظیمات"
          aria-current={isClub ? "page" : undefined}
          className={`relative grid size-10 place-items-center overflow-hidden rounded-full border transition ${
            isClub
              ? "border-[var(--accent-luxury)] bg-[var(--accent-luxury)]/15 text-[var(--accent-luxury)]"
              : "border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent-luxury)]/60"
          }`}
        >
          {user.avatarDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarDataUrl}
              alt={user.fullName}
              className="h-full w-full object-cover"
            />
          ) : (
            <Crown size={17} strokeWidth={1.5} />
          )}
          <span
            title={`امتیاز تورینگ ${turingScore}`}
            className="absolute right-0.5 top-0.5 size-2.5 rounded-full ring-2 ring-[var(--bg-canvas)]"
            style={{ backgroundColor: healthy ? "#0D8A4E" : "var(--accent-danger)" }}
          />
        </button>
      </div>
    </header>
  );
}
