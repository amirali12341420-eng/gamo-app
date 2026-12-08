"use client";

import React, { useState } from "react";
import { formatDecimal, formatNumber, formatToman } from "@/lib/economy";
import { useGamo } from "@/store/gamo";
import type { ActionResult, PvpChallenge } from "@/types/gamo";

const WEEKLY_LEAGUE_PRIZES: Record<number, string> = {
  1: "500 PULSE + نشان طلایی",
  2: "300 PULSE",
  3: "150 PULSE",
};

function estimatePayoutPerFinisher(challenge: PvpChallenge): number {
  const netPool = challenge.totalPoolToman * (1 - challenge.platformFeePercent / 100);
  const finishers = Math.max(1, challenge.activeFinishers);
  return Math.floor(netPool / finishers);
}

function ChallengeCard({
  challenge,
  tomanBalance,
  onJoin,
}: {
  challenge: PvpChallenge;
  tomanBalance: number;
  onJoin: (id: string) => void;
}) {
  const estimatedPayout = estimatePayoutPerFinisher(challenge);
  const progressPct = Math.min(
    100,
    Math.round((challenge.completedDays / Math.max(1, challenge.durationDays)) * 100)
  );
  const canAfford = tomanBalance >= challenge.entryToman;

  return (
    <article
      className={`rounded-2xl border bg-[var(--bg-surface)] p-4 transition-colors ${
        challenge.joined
          ? "border-[var(--accent-kinetic)]/70"
          : "border-[var(--border-hairline)]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[var(--accent-luxury)]">
              {formatNumber(challenge.durationDays)} روزه
            </span>
            <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[var(--ink-secondary)]">
              {formatNumber(challenge.dailyTargetSteps)} گام / روز
            </span>
            {challenge.joined && (
              <span className="rounded-full bg-[var(--accent-kinetic)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-on-kinetic)]">
                عضو فعال
              </span>
            )}
          </div>

          <h3 className="mt-2 text-[16px] font-bold text-[var(--ink-primary)]">
            {challenge.title}
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">{challenge.subtitle}</p>
        </div>

        <div className="shrink-0 text-left">
          <span className="block text-[10px] text-[var(--ink-muted)]">ورودی تعهد</span>
          <span className="text-[13px] font-extrabold tabular-nums text-[var(--ink-primary)]">
            {formatToman(challenge.entryToman)}
          </span>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-xl bg-[var(--bg-elevated)] p-2.5 text-center">
        <div>
          <span className="block text-[10px] text-[var(--ink-muted)]">کل استخر</span>
          <span className="mt-0.5 block text-[12px] font-bold tabular-nums text-[var(--ink-primary)]">
            {formatToman(challenge.totalPoolToman)}
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-[var(--ink-muted)]">تکمیل‌کنندگان فعال</span>
          <span className="mt-0.5 block text-[12px] font-bold tabular-nums text-[var(--ink-primary)]">
            {formatNumber(challenge.activeFinishers)} / {formatNumber(challenge.participants)}
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-[var(--ink-muted)]">سهم برآوردی</span>
          <span className="mt-0.5 block text-[12px] font-bold tabular-nums text-[var(--accent-luxury)]">
            {formatToman(estimatedPayout)}
          </span>
        </div>
      </div>

      {challenge.joined ? (
        <div className="mt-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-[var(--ink-secondary)]">پیشرفت تعهد شما</span>
            <span className="font-bold tabular-nums text-[var(--ink-primary)]">
              {formatNumber(challenge.completedDays)} از {formatNumber(challenge.durationDays)} روز
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--accent-kinetic)] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <span className="text-[11px] tabular-nums text-[var(--ink-muted)]">
            کارمزد شفاف پلتفرم: {formatNumber(challenge.platformFeePercent)}%
          </span>
          <button
            type="button"
            onClick={() => onJoin(challenge.id)}
            className={`min-h-[44px] rounded-xl px-4 text-[13px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-kinetic)] ${
              canAfford
                ? "bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)] hover:opacity-90 active:scale-[0.99]"
                : "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]"
            }`}
          >
            ورود به چالش
          </button>
        </div>
      )}
    </article>
  );
}

export function ChallengesView() {
  const { challenges, joinChallenge, leaderboard, tomanBalance } = useGamo();
  const [feedback, setFeedback] = useState<ActionResult | null>(null);

  const joinedCount = challenges.filter((c) => c.joined).length;

  const handleJoin = (id: string) => {
    setFeedback(joinChallenge(id));
  };

  return (
    <section className="space-y-5 pb-6" aria-label="چالش‌های تعهدی و لیگ هفتگی">
      <header className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[19px] font-extrabold text-[var(--ink-primary)]">
              استخر چالش تعهدی (PvP)
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
              سپرده تعهد تومانی بگذارید و پاداش بازنده‌های انصرافی را تقسیم کنید
            </p>
          </div>
          <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-[11px] font-bold tabular-nums text-[var(--accent-luxury)]">
            {formatNumber(joinedCount)} چالش فعال
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-[12px]">
          <span className="text-[var(--ink-muted)]">موجودی کیف پول تومان</span>
          <span className="font-extrabold tabular-nums text-[var(--ink-primary)]">
            {formatToman(tomanBalance)}
          </span>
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
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[14px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-kinetic)]"
          >
            ×
          </button>
        </div>
      )}

      <div className="space-y-3">
        {challenges.map((challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            tomanBalance={tomanBalance}
            onJoin={handleJoin}
          />
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-bold text-[var(--ink-primary)]">
              لیگ هفتگی رایگان
            </h3>
            <p className="text-[11px] text-[var(--ink-muted)]">
              رتبه‌بندی بر اساس مسافت و امتیاز سلامت تورینگ
            </p>
          </div>
          <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-secondary)]">
            بدون ورودی
          </span>
        </div>

        <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {leaderboard.map((entry) => {
            const prize = WEEKLY_LEAGUE_PRIZES[entry.rank] ?? "50 PULSE";
            const isTopThree = entry.rank <= 3;

            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between gap-3 px-3.5 py-3 ${
                  entry.isCurrentUser ? "bg-[var(--bg-elevated)]" : ""
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[12px] font-extrabold tabular-nums ${
                      isTopThree
                        ? "bg-[var(--accent-luxury)]/20 text-[var(--accent-luxury)]"
                        : "bg-[var(--bg-elevated)] text-[var(--ink-muted)]"
                    }`}
                  >
                    #{formatNumber(entry.rank)}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[13px] font-bold text-[var(--ink-primary)]">
                        {entry.name}
                      </span>
                      {entry.isCurrentUser && (
                        <span className="rounded bg-[var(--accent-kinetic)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-on-kinetic)]">
                          شما
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                      <span>{entry.city}</span>
                      <span className="tabular-nums">استریک {formatNumber(entry.streakDays)} روز</span>
                      <span className="tabular-nums text-emerald-400">
                        کارما {formatNumber(entry.turingScore)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-left">
                  <span
                    className="block text-[13px] font-extrabold tabular-nums text-[var(--ink-primary)]"
                    dir="ltr"
                  >
                    {formatDecimal(entry.weeklyKm, 1)} km
                  </span>
                  <span className="block text-[10px] font-medium tabular-nums text-[var(--accent-luxury)]">
                    {prize}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
