"use client";

import React, { useState } from "react";
import {
  calculateLevelUpCostPulse,
  formatDecimal,
  formatNumber,
  formatPulse,
  SNEAKER_RARITY_LABELS,
  SNEAKER_TYPE_LABELS,
  SUBSCRIPTION_PLANS,
} from "@/lib/economy";
import { SneakerVisual } from "@/components/sneakers/SneakerVisual";
import { useGamo } from "@/store/gamo";
import type { ActionResult, MysteryBox, Sneaker, SneakerRarity } from "@/types/gamo";

const RARITY_STYLES: Record<SneakerRarity, { border: string; badgeBg: string; badgeText: string }> = {
  starter: {
    border: "border-[var(--border-hairline)]",
    badgeBg: "bg-[var(--bg-elevated)]",
    badgeText: "text-[var(--ink-secondary)]",
  },
  common: {
    border: "border-[var(--border-hairline)]",
    badgeBg: "bg-[var(--bg-elevated)]",
    badgeText: "text-[var(--ink-primary)]",
  },
  uncommon: {
    border: "border-emerald-600/30",
    badgeBg: "bg-emerald-600/12",
    badgeText: "text-emerald-700",
  },
  rare: {
    border: "border-[var(--accent-luxury)]/45",
    badgeBg: "bg-[var(--accent-luxury)]/15",
    badgeText: "text-[var(--accent-luxury)]",
  },
  epic: {
    border: "border-amber-600/45",
    badgeBg: "bg-amber-500/15",
    badgeText: "text-amber-700",
  },
};

function StatBar({
  label,
  value,
  accentHex,
}: {
  label: string;
  value: number;
  accentHex: string;
}) {
  const pct = Math.min(100, Math.max(4, value));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-[var(--ink-muted)]">{label}</span>
        <span className="font-bold tabular-nums text-[var(--ink-primary)]">
          {formatNumber(value)}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
        <div
          className="h-full rounded-full transition-all duration-200"
          style={{ width: `${pct}%`, backgroundColor: accentHex }}
        />
      </div>
    </div>
  );
}

function SneakerCard({
  sneaker,
  isActive,
  canRecycle,
  pulseBalance,
  onSelect,
  onLevelUp,
  onRequestRecycle,
}: {
  sneaker: Sneaker;
  isActive: boolean;
  canRecycle: boolean;
  pulseBalance: number;
  onSelect: () => void;
  onLevelUp: () => void;
  onRequestRecycle: () => void;
}) {
  const rarityStyle = RARITY_STYLES[sneaker.rarity];
  const levelCost = calculateLevelUpCostPulse(sneaker.level);
  const isMaxLevel = sneaker.level >= sneaker.maxLevel;
  const canAffordLevel = pulseBalance >= levelCost && !isMaxLevel;

  return (
    <article
      className={`overflow-hidden rounded-[24px] border bg-[var(--bg-surface)] p-4 transition-colors duration-200 ${
        isActive ? "border-[var(--accent-kinetic)] shadow-[0_8px_24px_rgba(13,138,78,0.08)]" : rarityStyle.border
      }`}
    >
      {/* Top Studio Banner + Identity */}
      <div className="flex items-center gap-3.5">
        <SneakerVisual sneaker={sneaker} size="md" framed />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${rarityStyle.badgeBg} ${rarityStyle.badgeText}`}
            >
              {SNEAKER_RARITY_LABELS[sneaker.rarity]}
            </span>
            <span className="inline-flex items-center rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)]">
              {SNEAKER_TYPE_LABELS[sneaker.type]}
            </span>
            {isActive && (
              <span className="inline-flex items-center rounded-full bg-[var(--accent-kinetic)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-on-kinetic)]">
                فعال
              </span>
            )}
          </div>

          <h3 className="truncate text-[16px] font-extrabold text-[var(--ink-primary)]">
            {sneaker.name}
          </h3>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[var(--ink-muted)]">
            <span className="tabular-nums font-bold text-[var(--ink-secondary)]">
              LVL {formatNumber(sneaker.level)}/{formatNumber(sneaker.maxLevel)}
            </span>
            <span className="tabular-nums" dir="ltr">
              {formatDecimal(sneaker.minSpeedKmh, 1)}–{formatDecimal(sneaker.maxSpeedKmh, 1)} km/h
            </span>
          </div>

          {sneaker.bonusEnergy > 0 && (
            <span className="inline-block tabular-nums text-[11px] font-bold text-[var(--accent-luxury)]">
              +{formatNumber(sneaker.bonusEnergy)} انرژی دائمی
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
        <StatBar label="بهره‌وری" value={sneaker.stats.efficiency} accentHex={sneaker.accentHex} />
        <StatBar label="شانس" value={sneaker.stats.luck} accentHex={sneaker.accentHex} />
        <StatBar label="استایل" value={sneaker.stats.charm} accentHex={sneaker.accentHex} />
        <StatBar label="کارما" value={sneaker.stats.karma} accentHex={sneaker.accentHex} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onSelect}
          disabled={isActive}
          className={`min-h-[44px] flex-1 rounded-xl px-3 text-[13px] font-bold transition-all duration-200 ${
            isActive
              ? "cursor-default bg-[var(--bg-elevated)] text-[var(--ink-muted)]"
              : "bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)] hover:opacity-90 active:scale-[0.99]"
          }`}
        >
          {isActive ? "انتخاب‌شده" : "انتخاب برای حرکت"}
        </button>

        <button
          type="button"
          onClick={onLevelUp}
          disabled={isMaxLevel}
          className={`min-h-[44px] flex-1 rounded-xl border px-3 text-[12px] font-bold tabular-nums transition-all duration-200 ${
            isMaxLevel
              ? "cursor-not-allowed border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-muted)]"
              : canAffordLevel
                ? "border-[var(--accent-luxury)]/50 bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent-luxury)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]"
          }`}
        >
          {isMaxLevel ? "حداکثر سطح" : `ارتقا (${formatPulse(levelCost)})`}
        </button>

        {canRecycle && (
          <button
            type="button"
            onClick={onRequestRecycle}
            aria-label={`بازیافت ${sneaker.name}`}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--accent-danger)]/35 bg-[var(--accent-danger)]/10 px-3 text-[12px] font-semibold text-[var(--accent-danger)] transition-colors hover:bg-[var(--accent-danger)]/20"
          >
            بازیافت
          </button>
        )}
      </div>
    </article>
  );
}

function MysteryBoxSlot({
  box,
  slotIndex,
  isLockedByPlan,
  onOpen,
}: {
  box?: MysteryBox;
  slotIndex: number;
  isLockedByPlan: boolean;
  onOpen: (boxId: string) => void;
}) {
  if (!box) {
    return (
      <div className="flex min-h-[116px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-center">
        <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
          جایگاه {formatNumber(slotIndex + 1)}
        </span>
        <span className="mt-1 text-[11px] text-[var(--ink-muted)]">
          {isLockedByPlan ? "ارتقا اشتراک برای بازگشایی" : "خالی • آماده دریافت"}
        </span>
      </div>
    );
  }

  const rarityStyle = RARITY_STYLES[box.rarity];
  return (
    <div
      className={`flex min-h-[116px] flex-col justify-between rounded-2xl border bg-[var(--bg-surface)] p-3 ${rarityStyle.border}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${rarityStyle.badgeBg} ${rarityStyle.badgeText}`}
        >
          جعبه {SNEAKER_RARITY_LABELS[box.rarity]}
        </span>
        <span className="text-[10px] font-medium text-[var(--ink-muted)]">
          {box.unlockReady ? "آماده" : "در حال بازگشایی"}
        </span>
      </div>

      <p className="mt-1.5 text-[11px] text-[var(--ink-secondary)]">
        {box.unlockReady ? "حاوی پاداش ویژه PULSE" : "تکمیل زمان انتظار برای باز کردن"}
      </p>

      <button
        type="button"
        onClick={() => onOpen(box.id)}
        disabled={!box.unlockReady}
        className={`mt-2 min-h-[44px] w-full rounded-xl px-2 text-[12px] font-bold tabular-nums transition-all ${
          box.unlockReady
            ? "bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)] hover:opacity-90"
            : "cursor-not-allowed bg-[var(--bg-elevated)] text-[var(--ink-muted)]"
        }`}
      >
        {box.unlockReady ? `باز کردن (${formatPulse(box.costPulse)})` : "قفل موقت"}
      </button>
    </div>
  );
}

export function SneakerLockerView() {
  const {
    sneakers,
    activeSneakerId,
    setActiveSneakerId,
    levelUpSneaker,
    recycleSneaker,
    mysteryBoxes,
    openMysteryBox,
    pulseBalance,
    subscription,
  } = useGamo();

  const [feedback, setFeedback] = useState<ActionResult | null>(null);
  const [recycleTarget, setRecycleTarget] = useState<Sneaker | null>(null);

  const plan = SUBSCRIPTION_PLANS[subscription];

  const handleLevelUp = (id: string) => {
    setFeedback(levelUpSneaker(id));
  };

  const handleOpenBox = (id: string) => {
    setFeedback(openMysteryBox(id));
  };

  const handleConfirmRecycle = () => {
    if (!recycleTarget) return;
    const res = recycleSneaker(recycleTarget.id);
    setFeedback(res);
    setRecycleTarget(null);
  };

  return (
    <section className="space-y-5 pb-6" aria-label="کمد کفش‌ها و جعبه‌ها">
      <header className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[19px] font-extrabold text-[var(--ink-primary)]">
              کمد کفش‌های گامو
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
              مدیریت کفش فعال، ارتقای سطح و بازگشایی جعبه‌های شانس
            </p>
          </div>
          <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-[12px] font-bold tabular-nums text-[var(--ink-primary)]">
            {formatNumber(sneakers.length)} کفش
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2">
            <span className="block text-[11px] text-[var(--ink-muted)]">موجودی پالس</span>
            <span className="mt-0.5 block text-[14px] font-extrabold tabular-nums text-[var(--ink-primary)]">
              {formatPulse(pulseBalance)}
            </span>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2">
            <span className="block text-[11px] text-[var(--ink-muted)]">جعبه‌های شانس</span>
            <span className="mt-0.5 block text-[14px] font-extrabold tabular-nums text-[var(--accent-luxury)]">
              {formatNumber(mysteryBoxes.length)} / {formatNumber(plan.boxSlots)} اسلات
            </span>
          </div>
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-[12px] font-semibold ${
            feedback.ok
              ? "border-[var(--accent-kinetic)]/40 bg-[var(--bg-surface)] text-[var(--ink-primary)]"
              : "border-[var(--accent-danger)]/40 bg-[var(--accent-danger)]/10 text-[var(--accent-danger)]"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="بستن پیام"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[14px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            ×
          </button>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-bold text-[var(--ink-primary)]">کلکسیون کفش‌ها</h3>
          <span className="text-[11px] text-[var(--ink-muted)]">
            کفش استارتر غیرقابل بازیافت است
          </span>
        </div>

        <div className="space-y-3">
          {sneakers.map((sneaker) => (
            <SneakerCard
              key={sneaker.id}
              sneaker={sneaker}
              isActive={sneaker.id === activeSneakerId}
              canRecycle={!sneaker.isStarter && sneakers.length > 1}
              pulseBalance={pulseBalance}
              onSelect={() => setActiveSneakerId(sneaker.id)}
              onLevelUp={() => handleLevelUp(sneaker.id)}
              onRequestRecycle={() => setRecycleTarget(sneaker)}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-[var(--ink-primary)]">
            جایگاه جعبه‌های شانس (4 اسلات)
          </h3>
          <span className="text-[11px] tabular-nums text-[var(--ink-muted)]">
            سهمیه اشتراک {plan.name}: {formatNumber(plan.boxSlots)} اسلات
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[0, 1, 2, 3].map((slotIndex) => (
            <MysteryBoxSlot
              key={slotIndex}
              slotIndex={slotIndex}
              box={mysteryBoxes[slotIndex]}
              isLockedByPlan={slotIndex >= plan.boxSlots}
              onOpen={handleOpenBox}
            />
          ))}
        </div>
      </div>

      {recycleTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recycle-modal-title"
        >
          <div className="w-full max-w-[400px] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <h3
              id="recycle-modal-title"
              className="text-[17px] font-extrabold text-[var(--ink-primary)]"
            >
              تایید بازیافت کفش
            </h3>
            <p className="mt-2 text-[13px] leading-6 text-[var(--ink-secondary)]">
              آیا از سوزاندن و بازیافت دائمی{" "}
              <strong className="text-[var(--ink-primary)]">{recycleTarget.name}</strong> مطمئن
              هستید؟ این عملیات قابل بازگشت نیست.
            </p>

            <div className="mt-3 rounded-xl bg-[var(--bg-elevated)] p-3 text-[12px] text-[var(--ink-primary)]">
              <span className="block font-bold text-[var(--accent-luxury)]">پاداش بازیافت:</span>
              <ul className="mt-1.5 space-y-1 tabular-nums text-[var(--ink-secondary)]">
                <li>• +2 انرژی اضافه فوری</li>
                <li>• +50 PULSE اعتبار آنی</li>
              </ul>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmRecycle}
                className="min-h-[44px] flex-1 rounded-xl bg-[var(--accent-danger)] px-4 text-[13px] font-bold text-white transition-opacity hover:opacity-90"
              >
                تایید و بازیافت
              </button>
              <button
                type="button"
                onClick={() => setRecycleTarget(null)}
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 text-[13px] font-semibold text-[var(--ink-primary)]"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
