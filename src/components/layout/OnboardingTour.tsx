"use client";

import { useEffect, useState } from "react";
import { Award, Coins, Footprints, Navigation, X } from "lucide-react";

const TOUR_STORAGE_KEY = "gamo-tour-seen-v1";

interface TourStep {
  title: string;
  subtitle: string;
  badge: string;
  icon: typeof Footprints;
}

const STEPS: TourStep[] = [
  {
    badge: "مرحله 1 از 4",
    title: "کفشت را بشناس",
    subtitle:
      "با کفش رایگان شروع می‌کنی. هر کفش سرعت بهینه خودش را دارد (مثلاً 4 تا 10 km/h)؛ روی صفحه اصلی با فلش‌ها می‌توانی کفش فعال را عوض کنی.",
    icon: Footprints,
  },
  {
    badge: "مرحله 2 از 4",
    title: "انرژی = زمان پاداش حرکت",
    subtitle:
      "هر 1 انرژی معادل 5 دقیقه پیاده‌روی یا دویدن با GPS است. کافی است دکمه «شروع حرکت» را بزنی تا سکه PULSE بگیری.",
    icon: Navigation,
  },
  {
    badge: "مرحله 3 از 4",
    title: "تبدیل PULSE به جایزه و تومان",
    subtitle:
      "با PULSE کفشت را ارتقا بده، کد تخفیف برندها و بسته اینترنت بگیر، یا آخر هفته در استخر نقدی آن را به تومان تبدیل کن.",
    icon: Coins,
  },
  {
    badge: "مرحله 4 از 4",
    title: "کارت استوری و تگ فلزی NFC کلاب",
    subtitle:
      "پایان هر حرکت کارت استوری لاکچری اینستاگرام بگیر. با اشتراک پرو یا کفش سطح 10+، تگ فلزی NFC بند کفش گامو برایت باز می‌شود.",
    icon: Award,
  },
];

export function openGamoTour() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("gamo:open-tour"));
  }
}

export function OnboardingTour() {
  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(TOUR_STORAGE_KEY);
      if (!seen) {
        setOpen(true);
      }
    } catch {
      // Ignore storage errors
    }

    const handleOpen = () => {
      setStepIndex(0);
      setOpen(true);
    };
    window.addEventListener("gamo:open-tour", handleOpen);
    return () => window.removeEventListener("gamo:open-tour", handleOpen);
  }, []);

  const closeTour = () => {
    setOpen(false);
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  if (!open) return null;

  const current = STEPS[stepIndex];
  const Icon = current.icon;
  const isLast = stepIndex === STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gamo-tour-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="w-full max-w-[390px] rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-[var(--ink-primary)]">
        <div className="flex items-center justify-between">
          <span className="tabular-nums rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-luxury)]">
            {current.badge}
          </span>
          <button
            type="button"
            onClick={closeTour}
            aria-label="بستن راهنما"
            className="grid size-11 place-items-center rounded-full text-[var(--ink-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-6 flex flex-col items-center text-center">
          <div className="grid size-16 place-items-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--accent-kinetic)]">
            <Icon size={28} strokeWidth={1.5} />
          </div>

          <h2
            id="gamo-tour-title"
            className="mt-5 text-xl font-extrabold tracking-tight text-[var(--ink-primary)]"
          >
            {current.title}
          </h2>
          <p className="mt-3 text-[13px] leading-6 text-[var(--ink-secondary)]">
            {current.subtitle}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-center gap-1.5" aria-hidden>
          {STEPS.map((step, i) => (
            <span
              key={step.title}
              className="h-1.5 rounded-full transition-all duration-200"
              style={{
                width: i === stepIndex ? "24px" : "6px",
                backgroundColor:
                  i === stepIndex ? "var(--accent-kinetic)" : "var(--border-hairline)",
              }}
            />
          ))}
        </div>

        <div className="mt-6 flex items-center gap-2">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="min-h-12 flex-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 text-xs font-semibold text-[var(--ink-primary)] transition hover:opacity-90"
            >
              قبلی
            </button>
          ) : (
            <button
              type="button"
              onClick={closeTour}
              className="min-h-12 flex-1 rounded-full border border-[var(--border-hairline)] bg-transparent px-4 text-xs font-medium text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
            >
              رد کردن
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (isLast) {
                closeTour();
              } else {
                setStepIndex((i) => Math.min(STEPS.length - 1, i + 1));
              }
            }}
            className="min-h-12 flex-[1.6] rounded-full bg-[var(--accent-kinetic)] px-5 text-xs font-extrabold text-[var(--accent-on-kinetic)] transition active:scale-[0.98]"
          >
            {isLast ? "شروع با گامو" : "بعدی"}
          </button>
        </div>
      </div>
    </div>
  );
}
