"use client";

import React, { useState } from "react";
import { ArrowRight, KeyRound, Phone, Sparkles, User, X } from "lucide-react";
import { useGamo } from "@/store/gamo";

type AuthMode = "register" | "login";
type AuthStep = "phone" | "verify";

const POPULAR_CITIES = ["تهران", "شیراز", "اصفهان", "مشهد", "تبریز", "کرج"];

export function AuthModal() {
  const { isAuthModalOpen, setAuthModalOpen, user, loginUser } = useGamo();

  const [mode, setMode] = useState<AuthMode>("register");
  const [step, setStep] = useState<AuthStep>("phone");
  const [phone, setPhone] = useState(user.phone || "");
  const [otp, setOtp] = useState("");
  const [fullName, setFullName] = useState(
    user.fullName && user.fullName !== "دونده گامو" ? user.fullName : ""
  );
  const [username, setUsername] = useState(
    user.username && user.username !== "gamo_runner" ? user.username : ""
  );
  const [city, setCity] = useState(user.city || "تهران");
  const [referredBy, setReferredBy] = useState(user.referredBy || "");
  const [error, setError] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const normalizeDigits = (val: string) =>
    val.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeDigits(phone).replace(/\D/g, "");
    if (!/^09\d{9}$/.test(cleaned)) {
      setError("شماره موبایل معتبر با 09 وارد کنید (11 رقم).");
      return;
    }
    setPhone(cleaned);
    setError(null);
    setStep("verify");
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = normalizeDigits(otp).replace(/\D/g, "");
    if (cleanOtp.length !== 4) {
      setError("کد تایید 4 رقمی را وارد کنید (کد تست: 1234).");
      return;
    }
    if (mode === "register" && fullName.trim().length < 2) {
      setError("نام و نام خانوادگی را وارد کنید.");
      return;
    }

    const res = loginUser({
      phone,
      fullName: fullName.trim() || user.fullName || "دونده گامو",
      username: username.trim() || `runner_${phone.slice(-4)}`,
      city: city.trim() || "تهران",
      referredBy: referredBy.trim() || undefined,
    });

    if (res.ok) {
      setError(null);
      setStep("phone");
      setOtp("");
      setAuthModalOpen(false);
    } else {
      setError(res.message);
    }
  };

  const handleClose = () => {
    setError(null);
    setAuthModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-3 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="ورود و ثبت‌نام گامو"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-[406px] overflow-hidden rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] text-[var(--accent-luxury)]">
              GAMO CLUB ACCESS
            </p>
            <h2 className="mt-1 text-[20px] font-extrabold text-[var(--ink-primary)]">
              {mode === "register" ? "ساخت حساب گامو" : "ورود به حساب"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="بستن"
            className="grid size-11 place-items-center rounded-full text-[var(--ink-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition ${
              mode === "register"
                ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                : "text-[var(--ink-muted)]"
            }`}
          >
            ثبت‌نام جدید
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition ${
              mode === "login"
                ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                : "text-[var(--ink-muted)]"
            }`}
          >
            ورود با موبایل
          </button>
        </div>

        {step === "phone" ? (
          <form onSubmit={handleSendOtp} className="mt-5 flex flex-col gap-4">
            <div>
              <label
                htmlFor="gamo-auth-phone"
                className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]"
              >
                شماره موبایل
              </label>
              <div className="relative">
                <input
                  id="gamo-auth-phone"
                  type="tel"
                  inputMode="numeric"
                  dir="ltr"
                  placeholder="09123456789"
                  value={phone}
                  onChange={(e) => setPhone(normalizeDigits(e.target.value))}
                  className="tabular-nums h-12 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 ps-11 text-left text-sm font-bold text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--accent-kinetic)] focus:outline-none"
                />
                <Phone
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                کد تایید پیامکی برای ورود سریع ارسال می‌شود (در نسخه دمو کد 1234 فعال است).
              </p>
            </div>

            {error && (
              <p className="rounded-xl border border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/10 px-3 py-2 text-xs font-semibold text-[var(--accent-danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-kinetic)] px-4 text-sm font-extrabold text-[var(--accent-on-kinetic)] transition active:scale-[0.99]"
            >
              <span>دریافت کد تایید</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="mt-4 flex flex-col gap-3.5">
            <div className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-xs">
              <span className="text-[var(--ink-secondary)]">
                شماره: <strong dir="ltr" className="tabular-nums text-[var(--ink-primary)]">{phone}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setError(null);
                }}
                className="flex items-center gap-1 font-bold text-[var(--accent-luxury)]"
              >
                <ArrowRight size={13} />
                <span>ویرایش</span>
              </button>
            </div>

            <div>
              <label
                htmlFor="gamo-auth-otp"
                className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
              >
                کد تایید 4 رقمی
              </label>
              <div className="relative">
                <input
                  id="gamo-auth-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  dir="ltr"
                  placeholder="1234"
                  value={otp}
                  onChange={(e) => setOtp(normalizeDigits(e.target.value))}
                  className="tabular-nums h-12 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 ps-11 text-center text-lg font-extrabold tracking-[0.4em] text-[var(--ink-primary)] focus:border-[var(--accent-kinetic)] focus:outline-none"
                />
                <KeyRound
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                />
              </div>
              <p className="mt-1 text-[11px] text-[var(--accent-kinetic)]">
                کد تست دمو: <strong className="tabular-nums">1234</strong>
              </p>
            </div>

            {mode === "register" && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="gamo-auth-name"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
                    >
                      نام نمایشی (روی استوری و پروفایل)
                    </label>
                    <div className="relative">
                      <input
                        id="gamo-auth-name"
                        type="text"
                        placeholder="مثلاً: آرش راد"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="h-11 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--ink-primary)] focus:border-[var(--accent-kinetic)] focus:outline-none"
                      />
                      <User
                        size={14}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="gamo-auth-username"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
                    >
                      نام کاربری
                    </label>
                    <input
                      id="gamo-auth-username"
                      type="text"
                      dir="ltr"
                      placeholder="arash_run"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="h-11 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-left text-xs font-semibold text-[var(--ink-primary)] focus:border-[var(--accent-kinetic)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    شهر
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_CITIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCity(c)}
                        className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                          city === c
                            ? "border-[var(--accent-kinetic)] bg-[var(--accent-kinetic)]/12 text-[var(--accent-kinetic)]"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-muted)]"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="gamo-auth-ref"
                    className="mb-1 flex items-center gap-1 text-xs font-semibold text-[var(--ink-secondary)]"
                  >
                    <Sparkles size={12} className="text-[var(--accent-luxury)]" />
                    <span>کد دعوت / رفرال (اختیاری)</span>
                  </label>
                  <input
                    id="gamo-auth-ref"
                    type="text"
                    dir="ltr"
                    placeholder="GAMO-XXXX"
                    value={referredBy}
                    onChange={(e) => setReferredBy(e.target.value.toUpperCase())}
                    className="tabular-nums h-11 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-left text-xs font-bold tracking-wider text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--accent-luxury)] focus:outline-none"
                  />
                </div>
              </>
            )}

            {error && (
              <p className="rounded-xl border border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/10 px-3 py-2 text-xs font-semibold text-[var(--accent-danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-1 flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[var(--accent-kinetic)] px-4 text-sm font-extrabold text-[var(--accent-on-kinetic)] transition active:scale-[0.99]"
            >
              {mode === "register" ? "تایید و ورود به گامو" : "تایید و ورود"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
