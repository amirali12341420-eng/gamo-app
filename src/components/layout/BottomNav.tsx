"use client";

import { Activity, Footprints, Store, Trophy, type LucideIcon } from "lucide-react";
import { useGamo } from "@/store/gamo";
import type { AppTab } from "@/types/gamo";

const TABS: { id: Exclude<AppTab, "club">; label: string; icon: LucideIcon }[] = [
  { id: "walk", label: "حرکت", icon: Activity },
  { id: "sneakers", label: "کفش‌ها", icon: Footprints },
  { id: "challenges", label: "چالش‌ها", icon: Trophy },
  { id: "market", label: "فروشگاه", icon: Store },
];

export function BottomNav() {
  const { activeTab, setActiveTab } = useGamo();

  return (
    <nav
      aria-label="ناوبری اصلی"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto flex w-full max-w-[430px] border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/96 backdrop-blur-md"
      style={{
        height: "calc(64px + env(safe-area-inset-bottom))",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {TABS.map((tab) => {
        const active = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-current={active ? "page" : undefined}
            className="relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-kinetic)]"
          >
            {active && (
              <span
                className="absolute top-0 h-[2px] w-7 rounded-full bg-[var(--accent-kinetic)]"
                aria-hidden
              />
            )}
            <Icon
              strokeWidth={active ? 1.8 : 1.4}
              size={20}
              className={active ? "text-[var(--ink-primary)]" : "text-[var(--ink-muted)]"}
            />
            <span
              className={
                active
                  ? "font-bold text-[var(--ink-primary)]"
                  : "font-medium text-[var(--ink-muted)]"
              }
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
