"use client";

import {
  Camera,
  Check,
  Copy,
  Edit3,
  Gift,
  Link2,
  LogIn,
  LogOut,
  Nfc,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import {
  formatDecimal,
  formatNumber,
  formatToman,
  SUBSCRIPTION_PLANS,
} from "@/lib/economy";
import { useGamo } from "@/store/gamo";
import type { ActionResult, SubscriptionTier, ThemeMode } from "@/types/gamo";

const PLAN_ORDER: SubscriptionTier[] = ["free", "plus", "pro"];

const PLAN_TITLES: Record<SubscriptionTier, string> = {
  free: "رایگان",
  plus: "پلاس",
  pro: "پرو",
};

const THEMES: { id: ThemeMode; title: string; mark: string }[] = [
  { id: "light", title: "روشن مینیمال", mark: "LIGHT" },
  { id: "dark", title: "دارک لاکچری", mark: "DARK" },
];

function compressAvatarToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("image failed"));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ClubView() {
  const {
    theme,
    setTheme,
    user,
    setAuthModalOpen,
    updateProfile,
    logoutUser,
    subscription,
    upgradeSubscription,
    turingScore,
    streakDays,
    activeSneaker,
    nfcTagClaimed,
    claimNfcTag,
    leaderboard,
  } = useGamo();

  const [notice, setNotice] = useState<ActionResult | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(user.fullName);
  const [draftUsername, setDraftUsername] = useState(user.username);
  const [draftCity, setDraftCity] = useState(user.city);
  const [copiedType, setCopiedType] = useState<"code" | "link" | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    setDraftName(user.fullName);
    setDraftUsername(user.username);
    setDraftCity(user.city);
  }, [user.fullName, user.username, user.city]);

  const runner = leaderboard.find((entry) => entry.isCurrentUser);
  const sneakerUnlocked = activeSneaker.level >= 10;
  const proUnlocked = subscription === "pro";
  const nfcUnlocked = proUnlocked || sneakerUnlocked;
  const healthy = turingScore >= 81;
  const scorePct = Math.max(0, Math.min(100, (turingScore / 120) * 100));

  const getInviteLink = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/?ref=${user.referralCode}`;
    }
    return `/?ref=${user.referralCode}`;
  };

  useEffect(() => {
    if (!profileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [profileOpen]);

  const unlockLabel = proUnlocked
    ? "اشتراک پرو"
    : sneakerUnlocked
      ? "کفش سطح 10+"
      : "قفل";

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressAvatarToDataUrl(file);
      setNotice(updateProfile({ avatarDataUrl: dataUrl }));
    } catch {
      setNotice({ ok: false, message: "بارگذاری عکس پروفایل ناموفق بود." });
    } finally {
      e.target.value = "";
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateProfile({
      fullName: draftName,
      username: draftUsername,
      city: draftCity,
    });
    setNotice(res);
    setEditingProfile(false);
  };

  const handleCopy = async (text: string, kind: "code" | "link") => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Fallback handled visually
    }
    setCopiedType(kind);
    window.setTimeout(() => setCopiedType(null), 2200);
  };

  return (
    <div className="flex flex-col gap-5 py-2 pb-6">
      {notice && (
        <div
          role="status"
          className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-[13px] font-medium leading-6 ${
            notice.ok
              ? "border-[var(--accent-kinetic)]/40 bg-[var(--bg-surface)] text-[var(--ink-primary)]"
              : "border-[var(--accent-danger)]/50 bg-[var(--accent-danger)]/10 text-[var(--accent-danger)]"
          }`}
        >
          <span>{notice.message}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="بستن"
            className="grid size-8 shrink-0 place-items-center rounded-full text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* 1. User Profile & Avatar Card */}
      <section
        aria-labelledby="profile-heading"
        className="rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <div className="grid size-[74px] place-items-center overflow-hidden rounded-full border-2 border-[var(--accent-luxury)]/60 bg-[var(--bg-elevated)] text-[var(--ink-primary)]">
              {user.avatarDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarDataUrl}
                  alt={user.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User size={28} strokeWidth={1.6} className="text-[var(--ink-muted)]" />
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="تغییر عکس پروفایل"
              className="absolute -bottom-0.5 -left-0.5 grid size-8 place-items-center rounded-full border-2 border-[var(--bg-surface)] bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)] shadow-sm transition active:scale-95"
            >
              <Camera size={14} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1
                id="profile-heading"
                className="truncate text-[18px] font-extrabold text-[var(--ink-primary)]"
              >
                {user.fullName}
              </h1>
              {user.isLoggedIn && (
                <span className="shrink-0 rounded-full bg-[var(--accent-kinetic)]/12 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-kinetic)]">
                  احراز شده
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)]" dir="ltr">
              @{user.username} · {user.city}
            </p>
            {user.phone && (
              <p className="tabular-nums mt-0.5 text-[11px] text-[var(--ink-muted)]" dir="ltr">
                {user.phone}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditingProfile((v) => !v)}
            className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 text-xs font-bold text-[var(--ink-primary)] transition hover:border-[var(--accent-luxury)]/50"
          >
            <Edit3 size={14} />
            <span>{editingProfile ? "بستن ویرایش" : "ویرایش پروفایل"}</span>
          </button>

          {user.avatarDataUrl && (
            <button
              type="button"
              onClick={() => setNotice(updateProfile({ avatarDataUrl: undefined }))}
              aria-label="حذف عکس پروفایل"
              className="grid size-[42px] shrink-0 place-items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-muted)] hover:text-[var(--accent-danger)]"
            >
              <Trash2 size={15} />
            </button>
          )}

          {user.isLoggedIn ? (
            <button
              type="button"
              onClick={() => {
                logoutUser();
                setNotice({ ok: true, message: "از حساب کاربری خارج شدید." });
              }}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-danger)]/35 bg-[var(--accent-danger)]/8 px-3 text-xs font-bold text-[var(--accent-danger)]"
            >
              <LogOut size={14} />
              <span>خروج</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-kinetic)] px-3 text-xs font-extrabold text-[var(--accent-on-kinetic)]"
            >
              <LogIn size={14} />
              <span>ورود / ثبت‌نام</span>
            </button>
          )}
        </div>

        {editingProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-4 flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-4"
          >
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--ink-secondary)]">
                نام نمایشی (روی استوری و پروفایل)
              </label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--ink-primary)] focus:border-[var(--accent-kinetic)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[var(--ink-secondary)]">
                  نام کاربری
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={draftUsername}
                  onChange={(e) => setDraftUsername(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-left text-xs font-semibold text-[var(--ink-primary)] focus:border-[var(--accent-kinetic)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[var(--ink-secondary)]">
                  شهر
                </label>
                <input
                  type="text"
                  value={draftCity}
                  onChange={(e) => setDraftCity(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--ink-primary)] focus:border-[var(--accent-kinetic)] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[44px] w-full rounded-xl bg-[var(--accent-kinetic)] text-xs font-extrabold text-[var(--accent-on-kinetic)]"
            >
              ذخیره تغییرات پروفایل
            </button>
          </form>
        )}
      </section>

      {/* 2. Invite & Referral Code Card */}
      <section
        aria-labelledby="referral-heading"
        className="rounded-[24px] border border-[var(--accent-luxury)]/35 bg-[var(--bg-surface)] p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <Gift size={16} className="text-[var(--accent-luxury)]" />
              <h2
                id="referral-heading"
                className="text-[16px] font-extrabold text-[var(--ink-primary)]"
              >
                دعوت از دوستان و کد رفرال
              </h2>
            </div>
            <p className="mt-1 text-xs leading-5 text-[var(--ink-secondary)]">
              کد اختصاصی خودت را برای دوستان بفرست تا با دعوت تو عضو گامو شوند.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[var(--ink-primary)]">
            {formatNumber(user.invitedCount)} دعوت
          </span>
        </div>

        <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-dashed border-[var(--accent-luxury)]/55 bg-[var(--bg-canvas)] px-4 py-3">
          <div>
            <span className="block text-[10px] font-semibold text-[var(--ink-muted)]">
              کد دعوت اختصاصی شما
            </span>
            <span
              dir="ltr"
              className="tabular-nums mt-0.5 block text-[19px] font-black tracking-[0.14em] text-[var(--ink-primary)]"
            >
              {user.referralCode}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleCopy(user.referralCode, "code")}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-kinetic)] px-3.5 text-xs font-bold text-[var(--accent-on-kinetic)] transition active:scale-95"
          >
            {copiedType === "code" ? <Check size={14} /> : <Copy size={14} />}
            <span>{copiedType === "code" ? "کپی شد" : "کپی کد"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleCopy(getInviteLink(), "link")}
          className="mt-2.5 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 text-xs font-bold text-[var(--ink-primary)] transition hover:border-[var(--accent-luxury)]/50"
        >
          {copiedType === "link" ? <Check size={14} /> : <Link2 size={14} />}
          <span>
            {copiedType === "link"
              ? "لینک دعوت کپی شد"
              : "کپی لینک مستقیم دعوت"}
          </span>
        </button>

        <div className="mt-3 flex items-center justify-between rounded-xl bg-[var(--bg-canvas)] px-3 py-2 text-[11px] text-[var(--ink-muted)]">
          <span>قوانین پاداش رفرال به‌زودی فعال می‌شود</span>
          {user.referredBy && (
            <span dir="ltr" className="tabular-nums font-bold text-[var(--accent-luxury)]">
              معرف: {user.referredBy}
            </span>
          )}
        </div>
      </section>

      {/* 3. Metal NFC Lace Tag */}
      <section aria-labelledby="nfc-heading" className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <h2 id="nfc-heading" className="text-[17px] font-bold text-[var(--ink-primary)]">
            تگ فلزی NFC
          </h2>
          <span className="rounded-full border border-[var(--accent-luxury)]/50 px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-luxury)]">
            {unlockLabel}
          </span>
        </div>

        <article
          className="relative overflow-hidden rounded-[22px] border border-[var(--accent-luxury)]/35 px-5 pb-5 pt-4"
          style={{
            background:
              theme === "dark"
                ? "linear-gradient(165deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 28%, rgba(0,0,0,0.28) 100%), repeating-linear-gradient(90deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 3px), linear-gradient(155deg, #3c404a 0%, #171a21 42%, #0c0e13 100%)"
                : "linear-gradient(165deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0) 36%, rgba(80,60,30,0.12) 100%), repeating-linear-gradient(90deg, rgba(80,60,30,0.06) 0 1px, transparent 1px 3px), linear-gradient(155deg, #f4f1ea 0%, #d9d3c6 48%, #c2baab 100%)",
          }}
        >
          <div
            className="mx-auto mb-5 size-3 rounded-full border border-black/50 bg-black/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]"
            aria-hidden
          />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                className="text-[12px] font-semibold tracking-[0.22em] tabular-nums"
                style={{
                  color: theme === "dark" ? "rgba(245,245,243,0.78)" : "rgba(14,16,20,0.62)",
                  textShadow:
                    theme === "dark"
                      ? "0 1px 0 rgba(0,0,0,0.65)"
                      : "0 1px 0 rgba(255,255,255,0.7)",
                }}
                dir="ltr"
              >
                GAMO • CLUB #0418
              </p>
              <p
                className="mt-2 text-[11px] font-medium"
                style={{
                  color: theme === "dark" ? "rgba(212,184,134,0.9)" : "rgba(90,62,24,0.86)",
                }}
              >
                METAL LACE TAG
              </p>
            </div>
            <Nfc
              strokeWidth={1.4}
              size={28}
              className="text-[var(--accent-luxury)]"
              aria-hidden
            />
          </div>
          <p
            className="mt-6 text-[12px] leading-6"
            style={{
              color: theme === "dark" ? "rgba(245,245,243,0.72)" : "rgba(14,16,20,0.7)",
            }}
          >
            {nfcUnlocked
              ? "باز شده با " + unlockLabel + ". ضربه گوشی، پروفایل عمومی دونده را نشان می‌دهد."
              : "باز شدن با اشتراک پرو یا کفش سطح 10+."}
          </p>
        </article>

        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="flex min-h-11 items-center justify-center rounded-2xl border border-[var(--accent-luxury)] px-4 text-[13px] font-semibold text-[var(--accent-luxury)]"
          >
            پیش‌نمایش پروفایل عمومی NFC
          </button>
          <button
            type="button"
            disabled={nfcTagClaimed}
            onClick={() => setNotice(claimNfcTag())}
            className={`flex min-h-11 items-center justify-center rounded-2xl bg-[var(--accent-luxury)] px-4 text-[13px] font-bold disabled:opacity-45 ${
              theme === "dark" ? "text-[#14110c]" : "text-white"
            }`}
          >
            {nfcTagClaimed ? "سفارش ارسال ثبت شد" : "ثبت درخواست ارسال تگ فلزی"}
          </button>
        </div>
      </section>

      {/* 4. Subscriptions */}
      <section aria-labelledby="plans-heading" className="flex flex-col gap-3">
        <h2 id="plans-heading" className="text-[17px] font-bold text-[var(--ink-primary)]">
          اشتراک
        </h2>
        <div className="flex flex-col gap-2">
          {PLAN_ORDER.map((tier) => {
            const plan = SUBSCRIPTION_PLANS[tier];
            const current = subscription === tier;
            return (
              <article
                key={tier}
                className={`rounded-2xl border bg-[var(--bg-surface)] p-4 ${
                  current
                    ? "border-[var(--accent-luxury)]"
                    : "border-[var(--border-hairline)]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[16px] font-bold text-[var(--ink-primary)]">
                      {PLAN_TITLES[tier]}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{plan.badge}</p>
                  </div>
                  <p className="text-[13px] font-extrabold tabular-nums text-[var(--ink-primary)]">
                    {plan.priceToman === 0 ? "0 تومان" : formatToman(plan.priceToman)}
                  </p>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-[var(--bg-elevated)] px-1 py-2">
                    <dt className="text-[10px] text-[var(--ink-muted)]">انرژی روزانه</dt>
                    <dd className="mt-0.5 text-[13px] font-bold tabular-nums">
                      {formatNumber(plan.dailyEnergy)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-elevated)] px-1 py-2">
                    <dt className="text-[10px] text-[var(--ink-muted)]">اسلات جعبه</dt>
                    <dd className="mt-0.5 text-[13px] font-bold tabular-nums">
                      {formatNumber(plan.boxSlots)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-elevated)] px-1 py-2">
                    <dt className="text-[10px] text-[var(--ink-muted)]">کارمزد مارکت</dt>
                    <dd className="mt-0.5 text-[13px] font-bold tabular-nums">
                      {formatNumber(plan.marketFeePercent)}%
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  disabled={current}
                  onClick={() => setNotice(upgradeSubscription(tier))}
                  className="mt-3 flex min-h-11 w-full items-center justify-center rounded-2xl bg-[var(--bg-elevated)] text-[13px] font-semibold text-[var(--ink-primary)] disabled:opacity-60"
                >
                  {current ? "اشتراک فعال" : "فعال‌سازی"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. SMAC Turing Score */}
      <section
        aria-labelledby="smac-heading"
        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="smac-heading" className="text-[17px] font-bold text-[var(--ink-primary)]">
              امتیاز تورینگ SMAC
            </h2>
            <p className="mt-1 text-[12px] leading-6 text-[var(--ink-secondary)]">
              سلامت GPS و ضدتقلب. چراغ سبز از 81 تا 120 است و زیر 81 چراغ قرمز می‌ماند.
            </p>
          </div>
          <p className="text-[22px] font-extrabold tabular-nums text-[var(--ink-primary)]">
            {formatNumber(turingScore)}
            <span className="text-[12px] font-medium text-[var(--ink-muted)]">/120</span>
          </p>
        </div>
        <div
          className="relative mt-4 h-2 rounded-full bg-[var(--bg-elevated)]"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={120}
          aria-valuenow={turingScore}
          aria-label="امتیاز تورینگ"
        >
          <div
            className="absolute inset-y-0 right-0 rounded-full"
            style={{
              width: `${scorePct}%`,
              background: healthy ? "var(--accent-kinetic)" : "var(--accent-danger)",
            }}
          />
          <span
            className="absolute -top-1 h-4 w-px bg-[var(--ink-muted)]"
            style={{ right: "67.5%" }}
            aria-hidden
          />
        </div>
        <div className="mt-2 flex justify-between text-[10px] tabular-nums text-[var(--ink-muted)]">
          <span>0</span>
          <span className="text-[var(--accent-danger)]">80</span>
          <span className="text-[var(--accent-kinetic)]">81–120</span>
          <span>120</span>
        </div>
      </section>

      {/* 6. Theme Switcher */}
      <section
        aria-labelledby="theme-heading"
        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
      >
        <h2 id="theme-heading" className="text-[17px] font-bold text-[var(--ink-primary)]">
          پوسته
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {THEMES.map((item) => {
            const selected = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setTheme(item.id)}
                className={`flex min-h-11 flex-col items-center justify-center rounded-2xl border px-2 transition-colors duration-200 ${
                  selected
                    ? "border-[var(--ink-primary)] bg-[var(--bg-elevated)]"
                    : "border-[var(--border-hairline)] bg-transparent"
                }`}
              >
                <span className="text-[13px] font-semibold text-[var(--ink-primary)]">
                  {item.title}
                </span>
                <span className="mt-0.5 text-[10px] tracking-[0.16em] text-[var(--ink-muted)]">
                  {item.mark}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* NFC Public Profile Modal */}
      {profileOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button
            type="button"
            aria-label="بستن پیش‌نمایش"
            className="absolute inset-0 bg-black/60"
            onClick={() => setProfileOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 w-full max-w-[430px] rounded-t-[28px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-4"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] tracking-[0.16em] text-[var(--accent-luxury)]">
                  NFC TAP
                </p>
                <h3 id={titleId} className="text-[16px] font-bold text-[var(--ink-primary)]">
                  پروفایل عمومی
                </h3>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setProfileOpen(false)}
                aria-label="بستن"
                className="grid size-11 place-items-center rounded-full text-[var(--ink-primary)]"
              >
                <X strokeWidth={1.4} size={18} />
              </button>
            </div>
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center gap-3">
                {user.avatarDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarDataUrl}
                    alt={user.fullName}
                    className="size-12 rounded-full border border-[var(--accent-luxury)] object-cover"
                  />
                ) : (
                  <div className="grid size-12 place-items-center rounded-full border border-[var(--accent-luxury)]/50 bg-[var(--bg-elevated)] text-sm font-bold text-[var(--accent-luxury)]">
                    {user.fullName.slice(0, 1)}
                  </div>
                )}
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] tabular-nums text-[var(--accent-luxury)]" dir="ltr">
                    GAMO • CLUB #0418
                  </p>
                  <p className="text-[17px] font-bold text-[var(--ink-primary)]">
                    {user.fullName}
                  </p>
                  <p className="text-[12px] text-[var(--ink-muted)]" dir="ltr">
                    @{user.username} · {user.city}
                  </p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2">
                  <dt className="text-[10px] text-[var(--ink-muted)]">امتیاز تورینگ</dt>
                  <dd className="mt-0.5 text-[14px] font-bold tabular-nums">
                    {formatNumber(turingScore)}
                    <span className="text-[11px] font-medium text-[var(--ink-muted)]">/120</span>
                  </dd>
                </div>
                <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2">
                  <dt className="text-[10px] text-[var(--ink-muted)]">کیلومتر هفته</dt>
                  <dd className="mt-0.5 text-[14px] font-bold tabular-nums">
                    {formatDecimal(runner?.weeklyKm ?? 0, 1)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2">
                  <dt className="text-[10px] text-[var(--ink-muted)]">پیوستگی</dt>
                  <dd className="mt-0.5 text-[14px] font-bold tabular-nums">
                    {formatNumber(streakDays)} روز
                  </dd>
                </div>
                <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2">
                  <dt className="text-[10px] text-[var(--ink-muted)]">کفش فعال</dt>
                  <dd className="mt-0.5 truncate text-[13px] font-bold">
                    {activeSneaker.name}
                    <span className="ms-1 tabular-nums text-[var(--ink-muted)]">
                      L{formatNumber(activeSneaker.level)}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
