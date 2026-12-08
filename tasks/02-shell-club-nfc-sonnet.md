# Task 02 — Luxury App Shell, 5-Tab Bottom Nav, GAMO Club, Subscriptions & Metal NFC Lace Tag
**Assigned Provider & Model:** `Grok Build` -> `Claude Sonnet 5.5 (Medium)` *(Exclusive Grok Build model)*
**Run Phase:** Phase 2 (Parallel with Task 03 & Task 04)
**Exclusive File Ownership:** `src/components/layout/*`, `src/components/club/*`
**DO NOT EDIT:** `src/types/*`, `src/data/*`, `src/lib/*`, `src/store/*`, `src/components/walk/*`, `src/components/sneakers/*`, `src/components/challenges/*`, `src/components/market/*`

## Objective
Craft the ultra-refined **WHOOP × Equinox** mobile-first shell and the **GAMO Club (`کلاب`)** experience — including the flagship **Metal NFC Lace Tag** showcase, subscription tiers, SMAC Turing Score health gauge, and instant Dark/Light theme switcher.

## Deliverables
1. **`src/components/layout/AppShell.tsx`:**
   - Fullscreen on mobile (`100vw`), centered sleek `max-w-[430px]` luxury device container on desktop with subtle obsidian ambient backdrop.
   - Syncs `document.documentElement.dataset.theme = theme` smoothly.
2. **`src/components/layout/TopLuxuryBar.tsx`:**
   - Slim `56px` architectural sticky header (`border-b border-[var(--border-hairline)]`).
   - Right: crisp **گامو** wordmark (`font-extrabold`) + tiny `GAMO` Latin sub-mark.
   - Left: compact pill showing `PULSE` + `تومان` balances (English `tabular-nums`), SMAC Turing Score green dot (`104`), and a `44×44px` Dark/Light theme toggle button.
3. **`src/components/layout/BottomNav.tsx`:**
   - Fixed bottom thumb-zone navigation (`64px` + safe area), 5 tabs: `حرکت`, `کفش‌ها`, `چالش‌ها`, `مارکت`, `کلاب`.
   - Active tab gets razor-sharp `var(--accent-kinetic)` indicator line and refined `1.4px` Lucide icons.
4. **`src/components/club/ClubView.tsx`:**
   - **Metal NFC Lace Tag Showcase:** Interactive brushed-titanium / matte-black metallic dubrae card engraved with `GAMO • CLUB #0418` and NFC wave icon. Shows unlock status (`اشتراک پرو` or `کفش سطح 10+`), interactive **"پیش‌نمایش پروفایل عمومی NFC"** modal (simulates what someone sees when tapping their phone to the runner's shoe!), and **"ثبت درخواست ارسال تگ فلزی"** action.
   - **Subscription Tiers (`رایگان` / `پلاس 149,000 تومان` / `پرو 299,000 تومان`):** Clean architectural cards showing daily energy cap (`2 / 6 / 12`), box slots, market fee (`6% / 4% / 3%`), and 1-tap interactive upgrade via `useGamo()`.
   - **SMAC Turing Score Panel:** Visual `0–120` Traffic Light bar (Green `81–120`, Red `0–80`) explaining outdoor GPS integrity.
   - **Dual-Theme Switcher Card:** Instant switch between **دارک لاکچری** and **روشن مینیمال**.

## Acceptance Criteria
- Strict English digits (`0-9`) everywhere (`tabular-nums`), IRANYekan weight hierarchy, works flawlessly in both `dark` and `light` themes.
- `npx tsc --noEmit 2>&1 | head -c 4000` passes with 0 errors. Report in <= 5 lines.
