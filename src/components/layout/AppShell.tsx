"use client";

import { useEffect, type ReactNode } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { BottomNav } from "@/components/layout/BottomNav";
import { OnboardingTour } from "@/components/layout/OnboardingTour";
import { TopLuxuryBar } from "@/components/layout/TopLuxuryBar";
import { useGamo } from "@/store/gamo";

export function AppShell({ children }: { children?: ReactNode }) {
  const { theme } = useGamo();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div
      className={`relative min-h-dvh w-full overflow-x-hidden transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        theme === "light" ? "bg-[#ECECE7]" : "bg-[#05060A]"
      }`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            theme === "light"
              ? "radial-gradient(ellipse 72% 42% at 50% -8%, rgba(154,120,64,0.10), transparent 58%)"
              : "radial-gradient(ellipse 72% 42% at 50% -8%, rgba(212,184,134,0.09), transparent 58%)",
        }}
      />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-[0_0_0_1px_var(--border-hairline)] transition-[background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
        <TopLuxuryBar />
        <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-4 pb-[calc(84px+env(safe-area-inset-bottom))]">
          {children}
        </main>
        <BottomNav />
        <OnboardingTour />
        <AuthModal />
      </div>
    </div>
  );
}
