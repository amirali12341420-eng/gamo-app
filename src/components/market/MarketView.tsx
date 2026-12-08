"use client";

import React, { useMemo, useState } from "react";
import { SneakerVisual } from "@/components/sneakers/SneakerVisual";
import {
  calculateCashoutEstimateToman,
  formatDecimal,
  formatNumber,
  formatPulse,
  formatToman,
  getMarketFeePercent,
  SNEAKER_RARITY_LABELS,
  SNEAKER_TYPE_LABELS,
  SUBSCRIPTION_PLANS,
} from "@/lib/economy";
import { useGamo } from "@/store/gamo";
import type { ActionResult, SneakerRarity, SneakerType, SponsorReward } from "@/types/gamo";

type MarketSubTab = "sneakers" | "rewards" | "cashout";

const TYPE_FILTERS: Array<{ id: "all" | SneakerType; label: string }> = [
  { id: "all", label: "همه دسته‌ها" },
  { id: "walker", label: "واکر" },
  { id: "jogger", label: "جاگر" },
  { id: "runner", label: "رانر" },
  { id: "trainer", label: "ترینر" },
];

const RARITY_FILTERS: Array<{ id: "all" | SneakerRarity; label: string }> = [
  { id: "all", label: "همه" },
  { id: "common", label: "معمولی" },
  { id: "uncommon", label: "کمیاب" },
  { id: "rare", label: "نایاب" },
  { id: "epic", label: "اپیک" },
];

function generateVoucherCode(reward: SponsorReward): string {
  const prefix = reward.id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 5).toUpperCase();
  const suffix = String(1000 + ((reward.costPulse * 37 + reward.remaining * 19) % 9000));
  return `GAMO-${prefix}-${suffix}`;
}

export function MarketView() {
  const {
    marketSneakers,
    buyMarketSneaker,
    rewards,
    redeemReward,
    weeklyPoolToman,
    totalBurnedPoolPulse,
    userBurnedPoolPulse,
    burnPulseForCashout,
    tomanBalance,
    pulseBalance,
    subscription,
    turingScore,
  } = useGamo();

  const [subTab, setSubTab] = useState<MarketSubTab>("sneakers");
  const [typeFilter, setTypeFilter] = useState<"all" | SneakerType>("all");
  const [rarityFilter, setRarityFilter] = useState<"all" | SneakerRarity>("all");
  const [feedback, setFeedback] = useState<ActionResult | null>(null);
  const [voucherModal, setVoucherModal] = useState<{
    reward: SponsorReward;
    code: string;
    copied: boolean;
  } | null>(null);

  const [burnAmount, setBurnAmount] = useState<number>(() =>
    Math.min(200, Math.max(0, pulseBalance))
  );

  const clampedBurn = Math.min(pulseBalance, Math.max(0, burnAmount));
  const marketFeePercent = getMarketFeePercent(subscription);
  const activePlanName = SUBSCRIPTION_PLANS[subscription].name;

  const filteredSneakers = useMemo(() => {
    return marketSneakers.filter((s) => {
      const matchType = typeFilter === "all" || s.type === typeFilter;
      const matchRarity = rarityFilter === "all" || s.rarity === rarityFilter;
      return matchType && matchRarity;
    });
  }, [marketSneakers, typeFilter, rarityFilter]);

  const estimatedCashoutToman = useMemo(
    () => calculateCashoutEstimateToman(clampedBurn, weeklyPoolToman, totalBurnedPoolPulse),
    [clampedBurn, weeklyPoolToman, totalBurnedPoolPulse]
  );

  const handleBuySneaker = (id: string) => {
    setFeedback(buyMarketSneaker(id));
  };

  const handleRedeemReward = (reward: SponsorReward) => {
    const res = redeemReward(reward.id);
    setFeedback(res);
    if (res.ok) {
      setVoucherModal({
        reward,
        code: generateVoucherCode(reward),
        copied: false,
      });
    }
  };

  const handleCopyVoucher = async () => {
    if (!voucherModal) return;
    try {
      await navigator.clipboard?.writeText(voucherModal.code);
      setVoucherModal((prev) => (prev ? { ...prev, copied: true } : null));
    } catch {
      setVoucherModal((prev) => (prev ? { ...prev, copied: true } : null));
    }
  };

  const handleBurnCashout = () => {
    const res = burnPulseForCashout(clampedBurn);
    setFeedback(res);
    if (res.ok) {
      setBurnAmount(0);
    }
  };

  return (
    <section className="space-y-4 pb-6" aria-label="بازارچه، جوایز و استخر نقدی">
      <header className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[19px] font-extrabold text-[var(--ink-primary)]">مارکت گامو</h2>
            <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
              کالکشن 40 مدل کفش، جوایز اسپانسری و استخر نقدی هفتگی
            </p>
          </div>
          <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[var(--accent-luxury)]">
            کارمزد {formatNumber(marketFeePercent)}%
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2">
            <span className="block text-[11px] text-[var(--ink-muted)]">کیف پول تومان</span>
            <span className="mt-0.5 block text-[13px] font-extrabold tabular-nums text-[var(--ink-primary)]">
              {formatToman(tomanBalance)}
            </span>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2">
            <span className="block text-[11px] text-[var(--ink-muted)]">موجودی پالس</span>
            <span className="mt-0.5 block text-[13px] font-extrabold tabular-nums text-[var(--accent-kinetic)]">
              {formatPulse(pulseBalance)}
            </span>
          </div>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="بخش‌های مارکت"
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "sneakers"}
          onClick={() => setSubTab("sneakers")}
          className={`min-h-[44px] rounded-xl px-2 text-[12px] font-bold transition-colors ${
            subTab === "sneakers"
              ? "bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)]"
              : "text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]"
          }`}
        >
          بازارچه کفش
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "rewards"}
          onClick={() => setSubTab("rewards")}
          className={`min-h-[44px] rounded-xl px-2 text-[12px] font-bold transition-colors ${
            subTab === "rewards"
              ? "bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)]"
              : "text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]"
          }`}
        >
          باشگاه جوایز
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "cashout"}
          onClick={() => setSubTab("cashout")}
          className={`min-h-[44px] rounded-xl px-2 text-[12px] font-bold transition-colors ${
            subTab === "cashout"
              ? "bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)]"
              : "text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]"
          }`}
        >
          استخر نقدی هفتگی
        </button>
      </div>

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

      {subTab === "sneakers" && (
        <div className="space-y-3">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTypeFilter(f.id)}
                className={`min-h-[38px] rounded-full border px-3.5 text-[11px] font-bold transition-colors ${
                  typeFilter === f.id
                    ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Rarity Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {RARITY_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setRarityFilter(filter.id)}
                className={`min-h-[36px] rounded-xl border px-3 text-[11px] font-semibold transition-colors ${
                  rarityFilter === filter.id
                    ? "border-[var(--accent-kinetic)] bg-[var(--accent-kinetic)]/12 text-[var(--accent-kinetic)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[12px] text-[var(--ink-secondary)]">
            کارمزد معاملات شما با اشتراک <strong>{activePlanName}</strong> برابر{" "}
            <strong className="tabular-nums text-[var(--accent-luxury)]">
              {formatNumber(marketFeePercent)}%
            </strong>{" "}
            است (رایگان 6% • پلاس 4% • پرو 3%).
          </div>

          {filteredSneakers.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center text-[13px] text-[var(--ink-muted)]">
              کفشی در این دسته‌بندی باقی نمانده است.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSneakers.map((item) => {
                const price = item.priceToman ?? 0;
                const canAfford = tomanBalance >= price;
                return (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <SneakerVisual sneaker={item} size="md" framed />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-[var(--accent-luxury)]/12 px-2.5 py-0.5 text-[10px] font-bold text-[var(--accent-luxury)]">
                            {SNEAKER_RARITY_LABELS[item.rarity]}
                          </span>
                          <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)]">
                            {SNEAKER_TYPE_LABELS[item.type]}
                          </span>
                        </div>
                        <h3 className="mt-1.5 truncate text-[15px] font-extrabold text-[var(--ink-primary)]">
                          {item.name}
                        </h3>
                        {item.colorway && (
                          <p className="truncate text-[11px] text-[var(--ink-muted)]">
                            {item.colorway}
                          </p>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 text-[11px] text-[var(--ink-muted)]">
                          <span className="tabular-nums" dir="ltr">
                            {formatDecimal(item.minSpeedKmh, 1)}–{formatDecimal(item.maxSpeedKmh, 1)} km/h
                          </span>
                          <span className="tabular-nums font-bold text-[var(--accent-luxury)]">
                            +{formatNumber(item.bonusEnergy)} انرژی
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl bg-[var(--bg-elevated)] p-2 text-center text-[11px]">
                      <div>
                        <span className="block text-[var(--ink-muted)]">بهره‌وری</span>
                        <span className="font-bold tabular-nums text-[var(--ink-primary)]">
                          {formatNumber(item.stats.efficiency)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[var(--ink-muted)]">شانس</span>
                        <span className="font-bold tabular-nums text-[var(--ink-primary)]">
                          {formatNumber(item.stats.luck)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[var(--ink-muted)]">استایل</span>
                        <span className="font-bold tabular-nums text-[var(--ink-primary)]">
                          {formatNumber(item.stats.charm)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[var(--ink-muted)]">کارما</span>
                        <span className="font-bold tabular-nums text-[var(--ink-primary)]">
                          {formatNumber(item.stats.karma)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] text-[var(--ink-muted)]">قیمت فروش</span>
                        <span className="text-[14px] font-extrabold tabular-nums text-[var(--ink-primary)]">
                          {formatToman(price)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBuySneaker(item.id)}
                        className={`min-h-[44px] rounded-xl px-5 text-[13px] font-bold transition-all ${
                          canAfford
                            ? "bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)] hover:opacity-90"
                            : "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        خرید کفش
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {subTab === "rewards" && (
        <div className="space-y-3">
          {rewards.map((reward) => {
            const canAfford = pulseBalance >= reward.costPulse && reward.remaining > 0;
            return (
              <article
                key={reward.id}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12px] font-extrabold text-[var(--accent-luxury)]">
                        {reward.brand}
                      </span>
                      <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)]">
                        {reward.badge}
                      </span>
                    </div>
                    <h3 className="mt-1 text-[14px] font-bold text-[var(--ink-primary)]">
                      {reward.title}
                    </h3>
                    <span className="mt-0.5 block text-[11px] text-[var(--ink-muted)]">
                      {reward.category} •{" "}
                      <span className="tabular-nums">{formatNumber(reward.remaining)} عدد باقی‌مانده</span>
                    </span>
                  </div>

                  <span className="shrink-0 rounded-xl bg-[var(--bg-elevated)] px-2.5 py-1 text-[12px] font-extrabold tabular-nums text-[var(--ink-primary)]">
                    {formatPulse(reward.costPulse)}
                  </span>
                </div>

                <div className="mt-3.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRedeemReward(reward)}
                    disabled={reward.remaining <= 0}
                    className={`min-h-[44px] w-full rounded-xl px-4 text-[13px] font-bold transition-all ${
                      reward.remaining <= 0
                        ? "cursor-not-allowed bg-[var(--bg-elevated)] text-[var(--ink-muted)]"
                        : canAfford
                          ? "bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)] hover:opacity-90"
                          : "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {reward.remaining <= 0 ? "ناموجود" : "دریافت کد جایزه"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {subTab === "cashout" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--accent-luxury)]/45 bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[var(--accent-luxury)]/15 px-2.5 py-1 text-[11px] font-bold text-[var(--accent-luxury)]">
                20% سود واقعی پلتفرم
              </span>
              <span className="text-[11px] tabular-nums text-[var(--ink-muted)]">
                امتیاز تورینگ: {formatNumber(turingScore)}/120
              </span>
            </div>

            <span className="mt-3 block text-[12px] text-[var(--ink-muted)]">
              موجودی استخر نقدی این هفته
            </span>
            <p className="mt-1 text-[24px] font-black tabular-nums text-[var(--accent-luxury)]">
              {formatToman(weeklyPoolToman)}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[var(--bg-elevated)] p-2.5 text-[11px]">
              <div>
                <span className="block text-[var(--ink-muted)]">کل پالس سوزانده‌شده</span>
                <span className="mt-0.5 block font-bold tabular-nums text-[var(--ink-primary)]">
                  {formatPulse(totalBurnedPoolPulse)}
                </span>
              </div>
              <div>
                <span className="block text-[var(--ink-muted)]">سهم سوزانده‌شده شما</span>
                <span className="mt-0.5 block font-bold tabular-nums text-[var(--ink-primary)]">
                  {formatPulse(userBurnedPoolPulse)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="burn-pulse-slider" className="text-[14px] font-bold text-[var(--ink-primary)]">
                مقدار پالس برای سوزاندن
              </label>
              <span className="text-[14px] font-extrabold tabular-nums text-[var(--accent-kinetic)]">
                {formatPulse(clampedBurn)}
              </span>
            </div>

            <input
              id="burn-pulse-slider"
              type="range"
              min={0}
              max={Math.max(0, pulseBalance)}
              step={10}
              value={clampedBurn}
              onChange={(e) => setBurnAmount(Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer accent-[var(--accent-kinetic)]"
            />

            <div className="mt-3 grid grid-cols-3 gap-2">
              {[25, 50, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setBurnAmount(Math.floor((pulseBalance * pct) / 100))}
                  className="min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[12px] font-bold tabular-nums text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  {formatNumber(pct)}%
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] px-3.5 py-3">
              <span className="text-[12px] text-[var(--ink-secondary)]">سهم تومانی برآوردی شما</span>
              <span className="text-[16px] font-black tabular-nums text-[var(--ink-primary)]">
                {formatToman(estimatedCashoutToman)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleBurnCashout}
              disabled={clampedBurn <= 0}
              className={`mt-4 min-h-[48px] w-full rounded-xl px-4 text-[14px] font-extrabold transition-all ${
                clampedBurn > 0
                  ? "bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)] hover:opacity-90 active:scale-[0.99]"
                  : "cursor-not-allowed bg-[var(--bg-elevated)] text-[var(--ink-muted)]"
              }`}
            >
              سوزاندن پالس و دریافت تومان
            </button>
          </div>
        </div>
      )}

      {voucherModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="voucher-modal-title"
        >
          <div className="w-full max-w-[400px] rounded-2xl border border-[var(--accent-luxury)]/50 bg-[var(--bg-surface)] p-5">
            <span className="rounded-full bg-[var(--accent-luxury)]/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-luxury)]">
              کد جایزه صادر شد
            </span>
            <h3
              id="voucher-modal-title"
              className="mt-2 text-[17px] font-extrabold text-[var(--ink-primary)]"
            >
              {voucherModal.reward.brand} — {voucherModal.reward.title}
            </h3>

            <div className="mt-4 rounded-xl border border-dashed border-[var(--accent-luxury)]/60 bg-[var(--bg-elevated)] p-3.5 text-center">
              <span className="block text-[11px] text-[var(--ink-muted)]">کد اختصاصی شما</span>
              <span
                dir="ltr"
                className="mt-1 block text-[18px] font-black tracking-wider tabular-nums text-[var(--ink-primary)]"
              >
                {voucherModal.code}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyVoucher}
                className="min-h-[44px] flex-1 rounded-xl bg-[var(--accent-kinetic)] px-4 text-[13px] font-bold text-[var(--accent-on-kinetic)]"
              >
                {voucherModal.copied ? "کپی شد" : "کپی کد"}
              </button>
              <button
                type="button"
                onClick={() => setVoucherModal(null)}
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 text-[13px] font-semibold text-[var(--ink-primary)]"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
